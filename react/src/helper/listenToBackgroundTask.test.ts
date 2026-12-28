/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { listenToBackgroundTask } from './index';
// jsdom has no ReadableStream.
import { ReadableStream } from 'node:stream/web';

const sse = (event: string, data: object = {}) =>
  `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

/** An event stream that sends `chunks`, then closes unless `keepOpen`. */
const streamOf = (chunks: string[], { keepOpen = false } = {}) => ({
  headers: new Headers({ 'content-type': 'text/event-stream' }),
  body: new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      if (!keepOpen) controller.close();
    },
  }),
});

const listen = () => {
  const handlers = {
    onUpdated: vi.fn(),
    onDone: vi.fn(),
    onFailed: vi.fn(),
    onTaskFailed: vi.fn(),
    onTaskCancelled: vi.fn(),
    onConnectionLost: vi.fn(),
  };
  return { handlers, stop: listenToBackgroundTask('task-1', handlers) };
};

const TEN_MINUTES = 10 * 60 * 1000;

describe('listenToBackgroundTask', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('backendaiclient', {
      newSignedRequest: (_method: string, uri: string) => ({
        uri,
        headers: new Headers(),
      }),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reports the end of the task and does not connect again', async () => {
    fetchMock.mockImplementation(async () =>
      streamOf([sse('bgtask_done'), sse('server_close')]),
    );
    const { handlers } = listen();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(handlers.onDone).toHaveBeenCalledTimes(1);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['the request fails', async () => Promise.reject(new TypeError('offline'))],
    ['the stream closes early', async () => streamOf([sse('server_close')])],
  ])('connects again when %s and reports the result', async (_name, drop) => {
    fetchMock
      .mockImplementationOnce(drop)
      .mockImplementation(async () => streamOf([sse('bgtask_done')]));
    const { handlers } = listen();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(handlers.onDone).toHaveBeenCalledTimes(1);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reports a lost connection once when it cannot connect again', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    const { handlers } = listen();

    await vi.advanceTimersByTimeAsync(30_000);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(TEN_MINUTES);
    expect(handlers.onConnectionLost).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });

  it('starts the attempts over after a progress event', async () => {
    // Every stream reports progress and drops: the task is still followed.
    for (let i = 0; i < 20; i++) {
      fetchMock.mockImplementationOnce(async () =>
        streamOf([sse('bgtask_updated', { current_progress: i })]),
      );
    }
    fetchMock.mockImplementation(async () => streamOf([sse('bgtask_done')]));
    const { handlers } = listen();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(handlers.onUpdated).toHaveBeenCalledTimes(20);
    expect(handlers.onDone).toHaveBeenCalledTimes(1);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();
  });

  it('keeps the connection on a keep-alive comment', async () => {
    fetchMock.mockImplementation(async () =>
      streamOf([': ping\r\n\r\n'], { keepOpen: true }),
    );
    const { stop } = listen();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    stop();
  });

  it('stops for good when the caller stops it between two attempts', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    const { handlers, stop } = listen();
    await vi.advanceTimersByTimeAsync(500);
    stop();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();
  });
});
