/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import CustomEndpointForm from './CustomEndpointForm';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

// jsdom has no web streams; the `ai` package reads them at import time.
vi.hoisted(() => {
  const streams = process.getBuiltinModule('node:stream/web');
  vi.stubGlobal('ReadableStream', streams.ReadableStream);
  vi.stubGlobal('TransformStream', streams.TransformStream);
  vi.stubGlobal('TextDecoderStream', streams.TextDecoderStream);
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const A = 'https://a.example.com';
const B = 'https://b.example.com';
const fetchMock = vi.fn<typeof fetch>();

const renderForm = (props: { baseURL?: string; apiKey?: string } = {}) =>
  render(<CustomEndpointForm {...props} onSubmit={() => {}} />);
const connect = async () => {
  const button = screen.getByRole('button', {
    name: 'chatui.customEndpoint.Connect',
  });
  await waitFor(() => expect(button).not.toHaveAttribute('aria-busy', 'true'));
  fireEvent.click(button);
};

describe('CustomEndpointForm', () => {
  const keyInput = () => screen.getByLabelText('chatui.customEndpoint.ApiKey');
  const typeKey = (value: string) =>
    fireEvent.change(keyInput(), { target: { value } });
  const typeURL = (value: string) =>
    fireEvent.change(screen.getByLabelText('chatui.customEndpoint.BaseURL'), {
      target: { value },
    });
  // Moving the focus, as leaving the field does.
  const blurURL = () =>
    act(() => {
      screen.getByLabelText('chatui.customEndpoint.BaseURL').focus();
      keyInput().focus();
    });
  const sent = () =>
    fetchMock.mock.calls.map(([input, init]) => [
      String(input),
      new Headers(init?.headers).get('authorization'),
    ]);
  const waitForRequests = (count: number) =>
    waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(count));
  // The retry button and the fields are disabled while a probe runs.
  const waitForFailure = () => screen.findByRole('alert');

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => new Response('', { status: 401 }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('empties the filled key when the address is edited', async () => {
    renderForm({ baseURL: `${A}/v1`, apiKey: 'key-of-a' });

    typeURL(`${B}/v1`);
    expect(keyInput()).toHaveValue('');
    await connect();

    await waitForRequests(1);
    expect(sent()).toEqual([[`${B}/v1/models`, '']]);
  });

  it('sends the filled key to its own address', async () => {
    renderForm({ baseURL: `${A}/v1`, apiKey: 'key-of-a' });

    await connect();

    await waitForRequests(1);
    expect(sent()).toEqual([[`${A}/v1/models`, 'Bearer key-of-a']]);
  });

  it('keeps a typed key that was not tried yet', async () => {
    renderForm();

    typeURL(`${A}/v1`);
    typeKey('key-of-b');
    typeURL(`${B}/v1`);
    blurURL();
    await connect();

    await waitForRequests(1);
    expect(sent()).toEqual([[`${B}/v1/models`, 'Bearer key-of-b']]);
  });

  it('empties a tried key for another server', async () => {
    renderForm();
    typeURL(`${A}/v1`);
    typeKey('key-of-a');
    await connect();
    await waitForFailure();

    typeURL(`${B}/v1`);
    blurURL();
    expect(keyInput()).toHaveValue('');
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${B}/v1/models`, '']);
  });

  it('empties a tried key on connect without leaving the address', async () => {
    renderForm();
    typeURL(`${A}/v1`);
    typeKey('key-of-a');
    await connect();
    await waitForFailure();

    typeURL(`${B}/v1`);
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${B}/v1/models`, '']);
  });

  it('empties a filled key that was edited and put back', async () => {
    renderForm({ baseURL: `${A}/v1`, apiKey: 'key-of-a' });

    typeKey('key-of-ax');
    typeKey('key-of-a');
    typeURL(`${B}/v1`);
    await connect();

    await waitForRequests(1);
    expect(sent()).toEqual([[`${B}/v1/models`, '']]);
  });

  it('keeps a key typed again after it was emptied', async () => {
    renderForm();
    typeURL(`${A}/v1`);
    typeKey('shared-key');
    await connect();
    await waitForFailure();
    typeURL(`${B}/v1`);
    blurURL();

    typeKey('shared-key');
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${B}/v1/models`, 'Bearer shared-key']);
  });

  it('keeps a tried key for another path of the same server', async () => {
    renderForm();
    typeURL(`${A}/v1`);
    typeKey('key-of-a');
    await connect();
    await waitForFailure();

    typeURL(`${A}/openai/v1`);
    blurURL();
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${A}/openai/v1/models`, 'Bearer key-of-a']);
  });

  it('keeps a tried key on the retry with /v1', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 404 }));
    renderForm();
    typeURL(A);
    typeKey('key-of-a');
    await connect();

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'chatui.customEndpoint.error.RetryWithV1',
      }),
    );

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${A}/v1/models`, 'Bearer key-of-a']);
  });

  it('drops the retry of the failed address once it is edited', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 404 }));
    renderForm();
    typeURL(A);
    await connect();
    await screen.findByRole('button', {
      name: 'chatui.customEndpoint.error.RetryWithV1',
    });

    typeURL(B);

    expect(
      screen.queryByRole('button', {
        name: 'chatui.customEndpoint.error.RetryWithV1',
      }),
    ).not.toBeInTheDocument();
  });

  it('empties a tried key brought back by editing after another attempt', async () => {
    renderForm({ baseURL: `${A}/v1`, apiKey: 'key-of-a' });
    typeKey('key-of-ax');
    typeURL(`${B}/v1`);
    await connect();
    await waitForFailure();

    typeKey('key-of-a');
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${B}/v1/models`, '']);
  });

  // The chat switched to another connection while the form was open.
  it('forgets the tried key when the form starts over', async () => {
    const view = renderForm({ baseURL: `${A}/v1` });
    typeKey('shared-key');
    await connect();
    await waitForFailure();

    view.rerender(<CustomEndpointForm onSubmit={() => {}} />);
    typeKey('shared-key');
    typeURL(`${B}/v1`);
    await connect();

    await waitForRequests(2);
    expect(sent()[1]).toEqual([`${B}/v1/models`, 'Bearer shared-key']);
  });
});
