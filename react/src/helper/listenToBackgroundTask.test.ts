/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { listenToBackgroundTask } from './index';
// jsdom has no ReadableStream.
import {
  ReadableStream,
  type ReadableStreamDefaultController,
} from 'node:stream/web';

const sse = (event: string, data: object = {}) =>
  `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

const KEEP_ALIVE = ': ping\r\n\r\n';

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

  it.each([
    ['a progress event', sse('bgtask_updated')],
    ['a keep-alive comment', KEEP_ALIVE],
  ])('starts the attempts over after %s', async (_name, message) => {
    for (let i = 0; i < 20; i++) {
      fetchMock.mockImplementationOnce(async () => streamOf([message]));
    }
    fetchMock.mockImplementation(async () => streamOf([sse('bgtask_done')]));
    const { handlers } = listen();
    await vi.advanceTimersByTimeAsync(TEN_MINUTES);

    expect(fetchMock).toHaveBeenCalledTimes(21);
    expect(handlers.onDone).toHaveBeenCalledTimes(1);
    expect(handlers.onConnectionLost).not.toHaveBeenCalled();
  });

  describe('after a break', () => {
    const MINUTE = 60 * 1000;

    /** The next connections stay open; returns a function that sends to them. */
    const mockOpenStream = () => {
      let stream!: ReadableStreamDefaultController;
      fetchMock.mockImplementation(async () => ({
        ...streamOf([]),
        body: new ReadableStream({ start: (c) => void (stream = c) }),
      }));
      return (chunk: string) => stream.enqueue(new TextEncoder().encode(chunk));
    };

    /** The computer sleeps: the clock moves on, the timers do not. */
    const listenAndSleep = async (duration: number) => {
      const listener = listen();
      await vi.advanceTimersByTimeAsync(0);
      vi.setSystemTime(Date.now() + duration);
      return listener;
    };

    it.each([
      ['longer than the event cache, nothing replayed', 10, [], 1],
      ['longer, an event replayed', 10, [sse('bgtask_updated')], 0],
      ['shorter, nothing replayed', 4.8, [], 0],
    ])('%s', async (_name, minutes, replayed, lostCalls) => {
      fetchMock.mockRejectedValueOnce(new TypeError('offline'));
      const send = mockOpenStream();
      const { handlers, stop } = await listenAndSleep(minutes * MINUTE);
      await vi.advanceTimersByTimeAsync(1000);
      replayed.forEach(send);
      await vi.advanceTimersByTimeAsync(15_000);
      send(KEEP_ALIVE);
      await vi.advanceTimersByTimeAsync(TEN_MINUTES);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(handlers.onConnectionLost).toHaveBeenCalledTimes(lostCalls);
      stop();
    });

    it('still reports it when a reconnect in between brought no task event', async () => {
      fetchMock
        .mockRejectedValueOnce(new TypeError('offline'))
        .mockImplementationOnce(async () => streamOf([sse('server_close')]))
        .mockImplementation(async () =>
          streamOf([KEEP_ALIVE], { keepOpen: true }),
        );
      const { handlers } = await listenAndSleep(10 * MINUTE);
      await vi.advanceTimersByTimeAsync(TEN_MINUTES);

      expect(handlers.onConnectionLost).toHaveBeenCalledTimes(1);
    });

    it('keeps a stream that survived it', async () => {
      const send = mockOpenStream();
      const { handlers } = await listenAndSleep(10 * MINUTE);
      send(KEEP_ALIVE);
      send(sse('bgtask_done'));
      await vi.advanceTimersByTimeAsync(TEN_MINUTES);

      expect(handlers.onDone).toHaveBeenCalledTimes(1);
      expect(handlers.onConnectionLost).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  it('keeps the connection on a keep-alive comment', async () => {
    fetchMock.mockImplementation(async () =>
      streamOf([KEEP_ALIVE], { keepOpen: true }),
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
