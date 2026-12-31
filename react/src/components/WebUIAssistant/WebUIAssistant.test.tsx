/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { webUIAssistantToggleRequestState } from '../../hooks/useShellPanels';
import {
  clearCustomEndpointApiKey,
  setCustomEndpointApiKey,
} from '../Chat/customEndpointKeyStore';
import WebUIAssistant from './WebUIAssistant';
import { setCustomConnectionThisLoad } from './customConnectionThisLoad';
import { WEBUI_ASSISTANT_KEY_ID } from './webUIAssistantPrompt';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { MemoryRouter } from 'react-router-dom';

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

const connection = vi.hoisted(() => ({ baseURL: '' }));

vi.mock('../../hooks/useAppConfig', () => ({
  useMyAppConfig: () => [connection],
}));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: (name: string) => [
    name === 'experimental_webui_assistant' ? true : undefined,
    vi.fn(),
  ],
}));
vi.mock('../../hooks/useCurrentLanguage', () => ({
  useCurrentLanguage: () => ['en'],
}));
vi.mock('./WebUIAssistantChat', () => ({
  default: ({ baseURL, apiKey }: { baseURL: string; apiKey?: string }) => (
    <div>{`chat ${baseURL} ${apiKey ?? 'without key'}`}</div>
  ),
}));

const A = 'https://a.example.com/v1';
const B = 'https://b.example.com/v1';

const openAssistant = () => {
  const store = createStore();
  render(
    <Provider store={store}>
      <MemoryRouter>
        <WebUIAssistant />
      </MemoryRouter>
    </Provider>,
  );
  act(() => store.set(webUIAssistantToggleRequestState, 1));
};

describe('WebUIAssistant key of a custom endpoint', () => {
  beforeEach(() => {
    clearCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID);
    setCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, 'key-of-a', A);
  });

  it('gives the chat the key of the saved address', async () => {
    connection.baseURL = A;
    setCustomConnectionThisLoad(A);

    openAssistant();

    expect(await screen.findByText(`chat ${A} key-of-a`)).toBeInTheDocument();
  });

  // The connect modal saves the new address before it stores the new key.
  it('gives the chat no key of another address', async () => {
    connection.baseURL = B;
    setCustomConnectionThisLoad(B);

    openAssistant();

    expect(
      await screen.findByText(`chat ${B} without key`),
    ).toBeInTheDocument();
  });
});
