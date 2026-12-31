/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import CustomEndpointForm from './CustomEndpointForm';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const URL_LABEL = 'chatui.customEndpoint.BaseURL';
const KEY_LABEL = 'chatui.customEndpoint.ApiKey';

const setURL = async (url: string) => {
  await userEvent.clear(screen.getByLabelText(URL_LABEL));
  await userEvent.type(screen.getByLabelText(URL_LABEL), url);
  await userEvent.tab();
};

describe('CustomEndpointForm', () => {
  const mockFetch = vi.fn(async () => new Response(null, { status: 500 }));
  beforeEach(() => {
    mockFetch.mockClear();
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks for the key again when the address changes to another server', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example/v1"
        apiKey="first-key"
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');

    await setURL('https://second.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });

  it('keeps the key when only the path of the address changes', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example/v1"
        apiKey="first-key"
        onSubmit={vi.fn()}
      />,
    );

    await userEvent.type(screen.getByLabelText(URL_LABEL), '/openai');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');
  });

  it('keeps the key when the same server is typed again', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example/v1"
        apiKey="first-key"
        onSubmit={vi.fn()}
      />,
    );

    await setURL('https://first.example/openai/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('first-key');
  });

  it('connects without the key of the previous server when Enter is pressed in the address field', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example/v1"
        apiKey="first-key"
        onSubmit={vi.fn()}
      />,
    );

    await userEvent.clear(screen.getByLabelText(URL_LABEL));
    await userEvent.type(
      screen.getByLabelText(URL_LABEL),
      'https://second.example/v1{Enter}',
    );
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));

    const [url, init] = mockFetch.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('https://second.example/v1/models');
    expect(new Headers(init.headers).get('authorization')).toBeNull();
  });

  it('keeps a key that is typed before the address for that address only', async () => {
    render(<CustomEndpointForm onSubmit={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(KEY_LABEL), 'new-key');
    await setURL('https://second.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('new-key');

    await setURL('https://third.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });

  it('asks for the key again when the address changes before the key is used', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example/v1"
        isApiKeyMissing
        onSubmit={vi.fn()}
      />,
    );
    await userEvent.type(screen.getByLabelText(KEY_LABEL), 'first-key');

    await setURL('https://second.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });

  it('drops the result of the previous address when the address changes', async () => {
    render(
      <CustomEndpointForm
        baseURL="https://first.example"
        initialFailure={{ kind: 'http', status: 404 }}
        onSubmit={vi.fn()}
      />,
    );
    expect(
      screen.getByText('chatui.customEndpoint.error.RetryWithV1'),
    ).toBeInTheDocument();

    await setURL('https://second.example/v1');

    expect(
      screen.queryByText('chatui.customEndpoint.error.RetryWithV1'),
    ).not.toBeInTheDocument();
  });

  it('asks for the key again after a failed connection to another server', async () => {
    render(<CustomEndpointForm onSubmit={vi.fn()} />);
    await setURL('https://first.example/v1');
    await userEvent.type(screen.getByLabelText(KEY_LABEL), 'first-key');
    await userEvent.click(screen.getByText('chatui.customEndpoint.Connect'));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());

    await setURL('https://second.example/v1');

    expect(screen.getByLabelText(KEY_LABEL)).toHaveValue('');
  });
});
