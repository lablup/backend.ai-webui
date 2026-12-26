/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { setMyAppConfigs, useMyAppConfig } from '../../hooks/useAppConfig';
import {
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
  useCustomEndpointApiKey,
} from '../Chat/customEndpointKeyStore';
import WebUIAssistantConnectModal from './WebUIAssistantConnectModal';
import {
  setCustomConnectionThisLoad,
  useCustomConnectionThisLoad,
} from './customConnectionThisLoad';
import {
  WEBUI_ASSISTANT_CONFIG_KEY,
  getAssistantKeyId,
  type WebUIAssistantConnection,
} from './webUIAssistantPrompt';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import * as _ from 'lodash-es';
import { useEffect } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
const mockMessageError = vi.fn();
vi.mock('../../app-shim', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../app-shim')>();
  return {
    ...original,
    App: {
      ...original.App,
      useApp: () => ({
        message: { error: mockMessageError, success: vi.fn() },
      }),
    },
  };
});
vi.mock('../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => path,
}));
vi.mock('../Chat/MyDeploymentSelect', () => ({ default: () => null }));
vi.mock('../Chat/DeploymentTokenSelect', () => ({ default: () => null }));

const FIRST = 'https://first.example/v1';
const SECOND = 'https://second.example/v1';

describe('WebUIAssistantConnectModal', () => {
  /** Every address and key that were on screen together, as the chat gets them. */
  let shown: Array<[string | undefined, string | undefined]>;
  let connectedURL: string | undefined;
  const Connection = () => {
    const [connection] = useMyAppConfig<WebUIAssistantConnection>(
      'userConfig',
      WEBUI_ASSISTANT_CONFIG_KEY,
    );
    const apiKey = useCustomEndpointApiKey(
      getAssistantKeyId(connection?.baseURL),
    );
    const baseURL = connection?.baseURL;
    connectedURL = useCustomConnectionThisLoad();
    useEffect(() => {
      shown.push([baseURL, apiKey]);
    }, [baseURL, apiKey]);
    return null;
  };

  const connectToSecond = async () => {
    const environment = createMockEnvironment();
    const store = createStore();
    setMyAppConfigs(store, [
      {
        configName: 'userConfig',
        config: {
          [WEBUI_ASSISTANT_CONFIG_KEY]: { baseURL: FIRST, hasApiKey: true },
        },
      },
    ]);
    const onRequestClose = vi.fn();
    render(
      <Provider store={store}>
        <RelayEnvironmentProvider environment={environment}>
          <Connection />
          <WebUIAssistantConnectModal open onRequestClose={onRequestClose} />
        </RelayEnvironmentProvider>
      </Provider>,
    );
    const input = await screen.findByLabelText('chatui.customEndpoint.BaseURL');
    await userEvent.clear(input);
    await userEvent.type(input, SECOND);
    await userEvent.tab();
    await userEvent.type(
      screen.getByLabelText('chatui.customEndpoint.ApiKey'),
      'second-key{Enter}',
    );
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    return { environment, onRequestClose };
  };

  beforeEach(() => {
    shown = [];
    setCustomConnectionThisLoad(FIRST);
    mockMessageError.mockClear();
    setCustomEndpointApiKey(getAssistantKeyId(FIRST), 'first-key');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ data: [{ id: 'model-a' }] })),
    );
  });
  afterEach(() => {
    setCustomEndpointApiKey(getAssistantKeyId(FIRST), undefined);
    setCustomEndpointApiKey(getAssistantKeyId(SECOND), undefined);
    vi.unstubAllGlobals();
  });

  it('changes the address and its key together', async () => {
    const { environment, onRequestClose } = await connectToSecond();
    await act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: { myAtomicBulkUpsertAppConfigFragments: { items: [] } },
      });
    });
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));

    expect(shown).toEqual([
      [FIRST, 'first-key'],
      [SECOND, 'second-key'],
    ]);
    expect(connectedURL).toBe(SECOND);
  });

  it('goes back to the previous address and its key when the change is not stored', async () => {
    const { environment, onRequestClose } = await connectToSecond();
    await act(async () => {
      environment.mock.rejectMostRecentOperation(new Error('boom'));
    });

    await waitFor(() => expect(_.last(shown)).toEqual([FIRST, 'first-key']));
    expect(_.uniqWith(shown, _.isEqual)).toEqual([
      [FIRST, 'first-key'],
      [SECOND, 'second-key'],
    ]);
    expect(getCustomEndpointApiKey(getAssistantKeyId(SECOND))).toBeUndefined();
    expect(connectedURL).toBe(FIRST);
    expect(mockMessageError).toHaveBeenCalledTimes(1);
    expect(onRequestClose).not.toHaveBeenCalled();

    // The form keeps what was entered, so the user can try again.
    const input = screen.getByLabelText('chatui.customEndpoint.BaseURL');
    expect(input).toHaveValue(SECOND);
    await userEvent.type(input, '{Enter}');
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(_.last(shown)).toEqual([SECOND, 'second-key']);
  });
});
