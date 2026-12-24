/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import WebUIAssistantEndpointForm, {
  type WebUIAssistantEndpointFormHandle,
} from './WebUIAssistantEndpointForm';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const URL_LABEL = 'chatui.customEndpoint.BaseURL';
const KEY_LABEL = 'chatui.customEndpoint.ApiKey';
const RETRY_LABEL = 'chatui.customEndpoint.error.RetryWithV1';

const setURL = async (url: string) => {
  await userEvent.clear(screen.getByLabelText(URL_LABEL));
  await userEvent.type(screen.getByLabelText(URL_LABEL), url);
  await userEvent.tab();
};

describe('WebUIAssistantEndpointForm', () => {
  const mockFetch = vi.fn(async () => new Response(null, { status: 404 }));
  beforeEach(() => {
    mockFetch.mockClear();
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderSaved = () => {
    const ref = createRef<WebUIAssistantEndpointFormHandle>();
    render(
      <WebUIAssistantEndpointForm
        ref={ref}
        baseURL="https://first.example/v1"
        apiKey="first-key"
        onSubmit={vi.fn()}
      />,
    );
    return ref;
  };

  it('asks for the key again when the address changes to another server', async () => {
    renderSaved();
    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');

    await setURL('https://second.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });

  it('keeps the key when only the path of the address changes', async () => {
    renderSaved();

    await setURL('https://first.example/openai/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');
  });

  it('keeps the key while the user is in another window with a half-typed address', async () => {
    renderSaved();
    const input = screen.getByLabelText(URL_LABEL);
    await userEvent.clear(input);
    await userEvent.type(input, 'https://first.exam');

    // A window switch blurs the input, which stays the active element.
    fireEvent.blur(input);
    expect(input).toHaveFocus();
    await userEvent.type(input, 'ple/openai/v1');
    await userEvent.tab();

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');
  });

  it('keeps a key that is typed before the address for that address only', async () => {
    render(<WebUIAssistantEndpointForm onSubmit={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(KEY_LABEL), 'new-key');
    await setURL('https://second.example/v1');
    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('new-key');

    await setURL('https://third.example/v1');
    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });

  it.each(['Enter', 'the button of the modal'])(
    'connects to another server without the previous key with %s',
    async (way) => {
      const ref = renderSaved();
      const input = screen.getByLabelText(URL_LABEL);
      await userEvent.clear(input);
      await userEvent.type(input, 'https://second.example/v1');

      if (way === 'Enter') await userEvent.keyboard('{Enter}');
      else await act(async () => ref.current?.submit());
      await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));

      const [url, init] = mockFetch.mock.calls[0] as unknown as [
        string,
        RequestInit,
      ];
      expect(url).toBe('https://second.example/v1/models');
      expect(new Headers(init.headers).get('authorization')).toBeFalsy();
    },
  );

  it('drops the result of the previous address when the address changes', async () => {
    render(<WebUIAssistantEndpointForm onSubmit={vi.fn()} />);
    await userEvent.type(
      screen.getByLabelText(URL_LABEL),
      'https://first.example{Enter}',
    );
    expect(await screen.findByText(RETRY_LABEL)).toBeInTheDocument();

    await setURL('https://second.example');

    expect(screen.queryByText(RETRY_LABEL)).not.toBeInTheDocument();
  });
});
