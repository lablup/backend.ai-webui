/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import type { AgentEndpointBinding } from '../../hooks/useAIAgent';
import ChatCard from './ChatCard';
import type { ChatData, ChatProviderData } from './ChatModel';
import {
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
} from './customEndpointKeyStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as _ from 'lodash-es';
import { Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const PANEL_ID = '/chat/panel';
const DEPLOYMENT_URL = 'https://deployment.example';
const PREVIOUS_DEPLOYMENT_URL = 'https://previous.example';
const AGENT_URL = 'https://agent.example';
const CUSTOM_URL = 'https://custom.example/v1';
const OTHER_CUSTOM_URL = 'https://other.example/v1';

let mockBinding: AgentEndpointBinding | undefined;
let mockFormValues: { baseURL: string; apiKey?: string };

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({
    agents: [{ id: 'agent', name: 'Agent' }],
    getEndpointBinding: () => mockBinding,
  }),
}));
vi.mock('../../app-shim', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../app-shim')>();
  return {
    ...original,
    App: {
      ...original.App,
      useApp: () => ({ message: { error: mockMessageError } }),
    },
  };
});
vi.mock('./ChatHeader', () => ({
  default: ({
    onSelectCustomEndpoint,
    onChangeAgent,
    onChangeDeployment,
  }: any) => (
    <>
      <button onClick={onSelectCustomEndpoint}>open form</button>
      <button onClick={() => onChangeAgent({ id: 'agent' })}>
        choose agent
      </button>
      <button onClick={() => onChangeDeployment('other-deployment')}>
        choose deployment
      </button>
      <button onClick={() => onChangeDeployment('deployment')}>
        choose the deployment in use
      </button>
    </>
  ),
}));
vi.mock('./AgentKeyRejectedBanner', () => ({
  default: () => <p>agent key rejected</p>,
}));
vi.mock('./ChatMessages', () => ({ default: () => null }));
vi.mock('./CustomModelForm', () => ({
  CustomModelForm: ({
    token,
    hasTokenField,
    isAgentKeyRejected,
    onSubmit,
  }: any) => (
    <button onClick={() => onSubmit({ basePath: 'v1', token })}>
      {isAgentKeyRejected ? 'refresh, key rejected' : 'refresh'}
      {hasTokenField && <input aria-label="token" readOnly value={token} />}
    </button>
  ),
}));
vi.mock('./ChatInput', () => ({
  default: ({ onSendMessage }: any) => (
    <button onClick={() => onSendMessage('hello')}>send</button>
  ),
}));
vi.mock('./CustomEndpointForm', () => ({
  default: ({ onSubmit }: any) => (
    // The real form checks the endpoint first, so it submits after an await.
    <button
      onClick={() =>
        Promise.resolve()
          .then(() => onSubmit(mockFormValues))
          .catch(() => {})
      }
    >
      connect
    </button>
  ),
}));

const answer = async (input: RequestInfo | URL) =>
  String(input).endsWith('/models')
    ? Response.json({ data: [{ id: 'model-a' }] })
    : new Response(
        'data: {"id":"1","choices":[{"index":0,"delta":{"content":"hi"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
        { headers: { 'content-type': 'text/event-stream' } },
      );
const mockFetch = vi.fn(answer);

/** The Authorization header of every request to the origin, by path. */
const sentKeys = (url: string) =>
  mockFetch.mock.calls
    .map((call) => call as unknown as [RequestInfo | URL, RequestInit?])
    .filter(([input]) => String(input).startsWith(new URL(url).origin))
    .map(([input, init]) => [
      new URL(String(input)).pathname,
      new Headers(init?.headers).get('authorization'),
    ]);

const mockOnUpdateChat = vi.fn();
const mockMessageError = vi.fn();
let mockStorageError: Error | undefined;

const Panel = ({ provider }: { provider: ChatProviderData }) => {
  const [chat, setChat] = useState<ChatData>({
    id: PANEL_ID,
    messages: [],
    sync: false,
    usingParameters: false,
    provider: { basePath: 'v1', ...provider },
  } as unknown as ChatData);
  return (
    <ChatCard
      fetchOnClient
      chat={chat}
      // Merges like `useHistory().updateChatData`, which changes the chat in
      // memory before it stores it.
      onUpdateChat={(data) => {
        mockOnUpdateChat(data);
        setChat((prev) => _.merge({}, prev, data));
        if (mockStorageError) throw mockStorageError;
      }}
    />
  );
};

const renderPanel = async (
  provider: Partial<ChatProviderData>,
  tokens: string[] = ['deployment-token'],
) => {
  const environment = createMockEnvironment();
  const resolveDeployment = (operation: OperationDescriptor) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => {
        const id = operation.request.variables.deploymentId;
        const isPrevious = atob(id) === 'ModelDeployment:previous';
        return {
          id,
          networkAccess: {
            endpointUrl: isPrevious ? PREVIOUS_DEPLOYMENT_URL : DEPLOYMENT_URL,
          },
          replicaState: { desiredReplicaCount: 1 },
          accessTokens: {
            edges: (isPrevious ? ['previous-token'] : tokens).map(
              (token, index) => ({
                node: {
                  token,
                  createdAt: `2026-01-0${9 - index}T00:00:00Z`,
                  expiresAt: token.startsWith('expired')
                    ? '2026-01-10T00:00:00Z'
                    : null,
                },
              }),
            ),
          },
        };
      },
    });
  // One for the first deployment, one for the deployment chosen later. The
  // queue drops a resolver by identity, so each needs its own function.
  environment.mock.queueOperationResolver((op) => resolveDeployment(op));
  environment.mock.queueOperationResolver((op) => resolveDeployment(op));
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <Panel provider={provider as ChatProviderData} />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
  });
};

const connect = async (values: { baseURL: string; apiKey?: string }) => {
  mockFormValues = values;
  await userEvent.click(screen.getByText('open form'));
  await userEvent.click(await screen.findByText('connect'));
};

/** Waits for the model list, then sends a message to the same origin. */
const sendMessageTo = async (url: string) => {
  await waitFor(() => expect(sentKeys(url).length).toBeGreaterThan(0));
  await userEvent.click(screen.getByText('send'));
  await waitFor(() =>
    expect(sentKeys(url).map(([path]) => path)).toContain(
      '/v1/chat/completions',
    ),
  );
};

/** A custom endpoint without a key gets the client library's placeholder. */
const expectNoKey = (url: string) =>
  expect(_.uniq(sentKeys(url).map(([, key]) => key))).toEqual([
    null,
    'Bearer dummy',
  ]);

describe('ChatCard request keys', () => {
  beforeEach(() => {
    mockBinding = undefined;
    mockFetch.mockReset().mockImplementation(answer);
    mockOnUpdateChat.mockClear();
    mockMessageError.mockClear();
    mockStorageError = undefined;
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    setCustomEndpointApiKey(PANEL_ID, undefined);
    vi.unstubAllGlobals();
  });

  it('calls an external agent without a key when it has none', async () => {
    mockBinding = { endpoint_url: AGENT_URL };
    await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });
    await sendMessageTo(AGENT_URL);

    expect(sentKeys(AGENT_URL)).toEqual([
      ['/v1/models', null],
      ['/v1/chat/completions', null],
    ]);
  });

  it('calls an external agent without a key when it is bound to a deployment as well', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_url: AGENT_URL };
    await renderPanel({
      agentId: 'agent',
      deploymentId: 'deployment',
      apiKey: 'deployment-token',
    });
    await sendMessageTo(AGENT_URL);

    expect(_.uniq(sentKeys(AGENT_URL).map(([, key]) => key))).toEqual([null]);
  });

  it.each([
    [401, 'refresh, key rejected'],
    [403, 'refresh, key rejected'],
    [500, 'refresh'],
  ])(
    'tells the model form when an external agent answers %i',
    async (status, form) => {
      mockBinding = { endpoint_url: AGENT_URL };
      mockFetch.mockResolvedValueOnce(new Response(null, { status }));
      await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });

      expect(await screen.findByRole('button', { name: form })).toBeVisible();
    },
  );

  it('calls an external agent with its own key', async () => {
    mockBinding = { endpoint_url: AGENT_URL, endpoint_token: 'agent-key' };
    await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });
    await sendMessageTo(AGENT_URL);

    expect(_.uniq(sentKeys(AGENT_URL).map(([, key]) => key))).toEqual([
      'Bearer agent-key',
    ]);
  });

  it('connects a custom endpoint without a key when none is entered', async () => {
    await renderPanel({
      deploymentId: 'deployment',
      apiKey: 'deployment-token',
    });
    await waitFor(() => expect(sentKeys(DEPLOYMENT_URL)).toHaveLength(1));

    await connect({ baseURL: CUSTOM_URL });
    await sendMessageTo(CUSTOM_URL);

    expectNoKey(CUSTOM_URL);
  });

  it('calls a custom endpoint only with the key entered for it', async () => {
    await renderPanel({ baseURL: CUSTOM_URL, apiKey: 'deployment-token' });
    await sendMessageTo(CUSTOM_URL);

    expectNoKey(CUSTOM_URL);
  });

  it('keeps the key of an agent for the agent when a custom endpoint is connected', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    await renderPanel({ agentId: 'agent', baseURL: CUSTOM_URL });
    await sendMessageTo(CUSTOM_URL);

    expectNoKey(CUSTOM_URL);
  });

  it.each([
    ['its own deployment', 'deployment', 'Bearer agent-key'],
    ['its own deployment, typed loosely', ' Deployment ', 'Bearer agent-key'],
    ['another deployment', 'other-deployment', 'Bearer deployment-token'],
    ['no deployment', undefined, 'Bearer deployment-token'],
  ])('picks the key for an agent bound to %s', async (_name, id, expected) => {
    mockBinding = { endpoint_id: id, endpoint_token: 'agent-key' };
    await renderPanel({
      agentId: 'agent',
      deploymentId: 'deployment',
      apiKey: 'deployment-token',
    });
    await waitFor(() => expect(sentKeys(DEPLOYMENT_URL)).toHaveLength(1));

    expect(sentKeys(DEPLOYMENT_URL)).toEqual([['/v1/models', expected]]);
  });

  it.each([
    [401, true],
    [403, true],
    [400, false],
  ])(
    'points to the agent only for a rejected key when the chat request answers %i',
    async (status, isPointed) => {
      mockBinding = { endpoint_url: AGENT_URL };
      await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });
      await waitFor(() => expect(sentKeys(AGENT_URL)).toHaveLength(1));
      mockFetch.mockImplementation(async () =>
        Response.json({ message: 'answer of the server' }, { status }),
      );
      await userEvent.click(screen.getByText('send'));

      expect(
        await screen.findByText(
          isPointed ? 'agent key rejected' : 'answer of the server',
        ),
      ).toBeVisible();
    },
  );

  it('points to the agent when the rejected chat request has no message', async () => {
    mockBinding = { endpoint_url: AGENT_URL };
    await renderPanel({ agentId: 'agent' });
    await waitFor(() => expect(sentKeys(AGENT_URL)).toHaveLength(1));
    mockFetch.mockImplementation(
      async () => new Response(null, { status: 401 }),
    );
    await userEvent.click(screen.getByText('send'));

    expect(await screen.findByText('agent key rejected')).toBeVisible();
  });

  it('points to the agent when a deployment rejects the key of its agent', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    mockFetch.mockImplementation(
      async () => new Response(null, { status: 401 }),
    );
    await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });

    expect(
      await screen.findByRole('button', { name: 'refresh, key rejected' }),
    ).toBeVisible();
  });

  it('leaves a fragment in the URL of an agent out of the requests', async () => {
    mockBinding = { endpoint_url: `${AGENT_URL}/#/docs` };
    await renderPanel({ agentId: 'agent' });
    await sendMessageTo(AGENT_URL);

    expect(sentKeys(AGENT_URL).map(([path]) => path)).toEqual([
      '/v1/models',
      '/v1/chat/completions',
    ]);
  });

  it.each([
    ['an external agent', { endpoint_url: AGENT_URL }],
    ['an agent bound to a deployment', { endpoint_id: 'deployment' }],
  ])('leaves the key of %s out of the chat record', async (_name, binding) => {
    mockBinding = { ...binding, endpoint_token: 'agent-key' };
    mockFetch.mockResolvedValueOnce(Response.json({ data: [] }));
    await renderPanel({ agentId: 'agent', deploymentId: 'deployment' });

    await userEvent.click(await screen.findByText('refresh'));

    expect(screen.queryByLabelText('token')).not.toBeInTheDocument();
    expect(mockOnUpdateChat).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(mockOnUpdateChat.mock.calls)).not.toContain(
      'agent-key',
    );
  });

  it('shows only the custom endpoint form when a custom endpoint has no models', async () => {
    mockBinding = { endpoint_id: 'deployment' };
    mockFetch.mockImplementation(async () => Response.json({ data: [] }));
    await renderPanel({
      agentId: 'agent',
      deploymentId: 'deployment',
      baseURL: CUSTOM_URL,
    });

    expect(await screen.findByText('connect')).toBeVisible();
    expect(screen.queryByText('refresh')).not.toBeInTheDocument();
  });

  it('shows an error and keeps no key when a custom endpoint cannot be stored', async () => {
    setCustomEndpointApiKey(PANEL_ID, 'first-key');
    await renderPanel({ baseURL: CUSTOM_URL });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));

    mockStorageError = new Error('The quota has been exceeded.');
    await connect({ baseURL: OTHER_CUSTOM_URL, apiKey: 'second-key' });
    await waitFor(() => expect(sentKeys(OTHER_CUSTOM_URL)).toHaveLength(1));

    expect(sentKeys(OTHER_CUSTOM_URL)).toEqual([['/v1/models', null]]);
    expect(JSON.stringify(sentKeys(CUSTOM_URL))).not.toContain('second-key');
    expect(mockMessageError).toHaveBeenCalledTimes(1);
  });

  it('calls the deployment of an agent chosen while a custom endpoint is connected', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    setCustomEndpointApiKey(PANEL_ID, 'custom-key');
    await renderPanel({ baseURL: CUSTOM_URL });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));

    await userEvent.click(screen.getByText('choose agent'));
    await sendMessageTo(DEPLOYMENT_URL);

    expect(sentKeys(CUSTOM_URL)).toHaveLength(1);
    expect(_.uniq(sentKeys(DEPLOYMENT_URL).map(([, key]) => key))).toEqual([
      'Bearer agent-key',
    ]);
  });

  it('forgets the custom endpoint for an agent with an external URL', async () => {
    mockBinding = { endpoint_url: AGENT_URL, endpoint_token: 'agent-key' };
    setCustomEndpointApiKey(PANEL_ID, 'custom-key');
    await renderPanel({ baseURL: CUSTOM_URL });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));

    await userEvent.click(screen.getByText('choose agent'));
    await sendMessageTo(AGENT_URL);

    expect(mockOnUpdateChat.mock.lastCall?.[0].provider.baseURL).toBe('');
    expect(getCustomEndpointApiKey(PANEL_ID)).toBeUndefined();
  });

  it('keeps the custom endpoint for an agent without an address of its own', async () => {
    setCustomEndpointApiKey(PANEL_ID, 'custom-key');
    await renderPanel({ baseURL: CUSTOM_URL });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));

    await userEvent.click(screen.getByText('choose agent'));
    await sendMessageTo(CUSTOM_URL);

    expect(_.uniq(sentKeys(CUSTOM_URL).map(([, key]) => key))).toEqual([
      'Bearer custom-key',
    ]);
  });

  it('leaves the key of an agent chosen in the header out of the chat record', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    await renderPanel({ deploymentId: 'deployment' });

    await userEvent.click(screen.getByText('choose agent'));

    expect(mockOnUpdateChat).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(mockOnUpdateChat.mock.calls)).not.toContain(
      'agent-key',
    );
  });

  it.each([
    'https://other.example/v1',
    '//other.example/v1',
    'https://other.example//third.example/../v1',
  ])(
    'keeps requests on the origin of the deployment (base path %#)',
    async (basePath) => {
      await renderPanel({ deploymentId: 'deployment', basePath });
      await waitFor(() => expect(mockFetch).toHaveBeenCalled());

      expect(
        mockFetch.mock.calls.map(([input]) => new URL(String(input)).origin),
      ).toEqual([DEPLOYMENT_URL]);
    },
  );

  it.each([
    ['an external agent', 'choose agent', { endpoint_url: AGENT_URL }, false],
    [
      'an agent of another deployment',
      'choose agent',
      { endpoint_id: 'other-deployment' },
      false,
    ],
    ['an agent without an address', 'choose agent', undefined, true],
    [
      'an agent of the same deployment, typed loosely',
      'choose agent',
      { endpoint_id: ' Deployment ' },
      true,
    ],
    ['another deployment', 'choose deployment', undefined, false],
    ['the deployment in use', 'choose the deployment in use', undefined, true],
  ])(
    'keeps the base path and the chosen token only for the same address: %s',
    async (_name, button, binding, isKept) => {
      mockBinding = binding;
      await renderPanel({
        deploymentId: 'deployment',
        basePath: 'openai/v2',
        apiKey: 'deployment-token',
      });

      await userEvent.click(screen.getByText(button));

      const [{ provider }] = mockOnUpdateChat.mock.calls[0];
      // The chat update merges, which skips undefined.
      expect([provider.basePath, provider.apiKey]).toEqual(
        isKept ? [undefined, undefined] : ['v1', ''],
      );
    },
  );

  it('starts without a stored token when the agent before had its own key', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    await renderPanel({
      agentId: 'agent',
      deploymentId: 'deployment',
      apiKey: 'stored-token',
    });

    await userEvent.click(screen.getByText('choose agent'));

    expect(mockOnUpdateChat.mock.calls[0][0].provider.apiKey).toBe('');
  });

  it('shows the answer of a custom endpoint that rejects its own key', async () => {
    mockBinding = { endpoint_id: 'deployment', endpoint_token: 'agent-key' };
    await renderPanel({
      agentId: 'agent',
      deploymentId: 'deployment',
      baseURL: CUSTOM_URL,
    });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));
    mockFetch.mockImplementation(async () =>
      Response.json({ message: 'answer of the server' }, { status: 401 }),
    );
    await userEvent.click(screen.getByText('send'));

    expect(await screen.findByText('answer of the server')).toBeVisible();
    expect(screen.queryByText('agent key rejected')).not.toBeInTheDocument();
  });

  it('gives each custom endpoint its own key when one replaces another', async () => {
    setCustomEndpointApiKey(PANEL_ID, 'first-key');
    await renderPanel({ baseURL: CUSTOM_URL });
    await waitFor(() => expect(sentKeys(CUSTOM_URL)).toHaveLength(1));

    await connect({ baseURL: OTHER_CUSTOM_URL, apiKey: 'second-key' });
    await sendMessageTo(OTHER_CUSTOM_URL);

    expect(_.uniq(sentKeys(CUSTOM_URL).map(([, key]) => key))).toEqual([
      'Bearer first-key',
    ]);
    expect(_.uniq(sentKeys(OTHER_CUSTOM_URL).map(([, key]) => key))).toEqual([
      'Bearer second-key',
    ]);
    expect(getCustomEndpointApiKey(PANEL_ID)).toBe('second-key');
  });

  it.each([
    ['the chosen token', 'older-token', 'Bearer older-token'],
    [
      'the newest valid token when none is chosen',
      undefined,
      'Bearer newer-token',
    ],
    [
      'the newest valid token in place of a deleted one',
      'deleted-token',
      'Bearer newer-token',
    ],
    [
      'the newest valid token in place of an expired one',
      'expired-token',
      'Bearer newer-token',
    ],
  ])('calls a deployment with %s', async (_name, apiKey, expected) => {
    await renderPanel({ deploymentId: 'deployment', apiKey }, [
      'expired-token',
      'newer-token',
      'older-token',
    ]);
    await waitFor(() => expect(sentKeys(DEPLOYMENT_URL)).toHaveLength(1));

    expect(sentKeys(DEPLOYMENT_URL)).toEqual([['/v1/models', expected]]);
  });

  it('calls a deployment without a key when it has no valid token', async () => {
    await renderPanel(
      { deploymentId: 'deployment', apiKey: 'deleted-token' },
      [],
    );
    await waitFor(() => expect(sentKeys(DEPLOYMENT_URL)).toHaveLength(1));

    expect(sentKeys(DEPLOYMENT_URL)).toEqual([['/v1/models', null]]);
  });

  it('calls a newly chosen deployment with its own token', async () => {
    await renderPanel({ deploymentId: 'previous', apiKey: 'previous-token' });
    await waitFor(() =>
      expect(sentKeys(PREVIOUS_DEPLOYMENT_URL)).toHaveLength(1),
    );

    await userEvent.click(screen.getByText('choose deployment'));
    await waitFor(() => expect(sentKeys(DEPLOYMENT_URL)).toHaveLength(1));

    expect(sentKeys(DEPLOYMENT_URL)).toEqual([
      ['/v1/models', 'Bearer deployment-token'],
    ]);
  });
});
