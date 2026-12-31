/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import {
  clearCustomEndpointApiKey,
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
} from '../Chat/customEndpointKeyStore';
import WebUIAssistantConnectModal from './WebUIAssistantConnectModal';
import { WEBUI_ASSISTANT_KEY_ID } from './webUIAssistantPrompt';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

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
vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: { success: vi.fn(), error: vi.fn() } }) },
}));
vi.mock('../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => path,
}));

const config = vi.hoisted(() => ({
  saved: { baseURL: '' },
  set: vi.fn(async () => {}),
}));
vi.mock('../../hooks/useAppConfig', () => ({
  useMyAppConfig: () => [config.saved, config.set],
}));

const A = 'https://a.example.com/v1';
const B = 'https://b.example.com/v1';
const fetchMock = vi.fn<typeof fetch>();

const renderModal = (savedURL: string) => {
  config.saved = { baseURL: savedURL };
  render(
    <RelayEnvironmentProvider environment={createMockEnvironment()}>
      <WebUIAssistantConnectModal open onRequestClose={() => {}} />
    </RelayEnvironmentProvider>,
  );
};
const keyInput = () => screen.getByLabelText('chatui.customEndpoint.ApiKey');
const connect = () =>
  fireEvent.click(
    screen.getByRole('button', { name: 'webuiAssistant.Connect' }),
  );
const sent = () =>
  fetchMock.mock.calls.map(([input, init]) => [
    String(input),
    new Headers(init?.headers).get('authorization'),
  ]);

describe('WebUIAssistantConnectModal key of a custom endpoint', () => {
  beforeEach(() => {
    clearCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID);
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () =>
      Response.json({ data: [{ id: 'model-1' }] }),
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fills the key of the saved address and sends it there', async () => {
    setCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, 'key-of-a', A);
    renderModal(A);

    expect(keyInput()).toHaveValue('key-of-a');
    connect();

    await waitFor(() =>
      expect(getCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, A)).toBe(
        'key-of-a',
      ),
    );
    expect(sent()).toEqual([[`${A}/models`, 'Bearer key-of-a']]);
  });

  it('fills no key of another address', async () => {
    setCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, 'key-of-a', A);
    renderModal(B);

    expect(keyInput()).toHaveValue('');
    connect();

    await waitFor(() => expect(sent()).toEqual([[`${B}/models`, '']]));
  });

  it('connects again with a key typed after a reload', async () => {
    renderModal(A);

    fireEvent.change(keyInput(), { target: { value: 'key-of-a' } });
    connect();

    await waitFor(() =>
      expect(getCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, A)).toBe(
        'key-of-a',
      ),
    );
    expect(sent()).toEqual([[`${A}/models`, 'Bearer key-of-a']]);
  });
});
