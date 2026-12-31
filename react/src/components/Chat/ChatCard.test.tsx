/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ChatCard from './ChatCard';
import type { ChatData } from './ChatModel';
import {
  clearCustomEndpointApiKey,
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
} from './customEndpointKeyStore';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import * as _ from 'lodash-es';
import { Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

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

const aiAgent = vi.hoisted(() => ({
  binding: undefined as { endpoint_url?: string } | undefined,
  bindings: {} as Record<
    string,
    { endpoint_url?: string; endpoint_id?: string; endpoint_token?: string }
  >,
}));

const appMessage = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: appMessage }) },
}));

vi.mock('../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({
    agents: [{ id: 'agent-1' }, { id: 'agent-2' }, { id: 'agent-3' }],
    getEndpointBinding: (id: string) => aiAgent.bindings[id] ?? aiAgent.binding,
  }),
}));

const models = vi.hoisted(() => ({
  result: undefined as
    | {
        data: Array<{ id: string }>;
        error?: number;
        tokenError?: string;
      }
    | undefined,
}));

// Sends the model list request once per query key; the answer is `models.result`.
vi.mock('../../hooks/reactQueryAlias', async () => {
  const { useEffect, useEffectEvent } = await import('react');
  return {
    useTanQuery: ({
      queryKey,
      queryFn,
    }: {
      queryKey: unknown[];
      queryFn: () => Promise<unknown>;
    }) => {
      const send = useEffectEvent(() => void queryFn());
      const key = JSON.stringify(queryKey);
      useEffect(() => send(), [key]);
      return { data: models.result, isLoading: false };
    },
  };
});

vi.mock('./ChatHeader', () => ({
  default: ({
    onChangeAgent,
    onChangeDeployment,
    onSelectCustomEndpoint,
  }: {
    onChangeAgent: (agent: { id: string }) => void;
    onChangeDeployment: (deploymentId: string) => void;
    onSelectCustomEndpoint: () => void;
  }) => (
    <>
      <button
        onClick={() =>
          onChangeDeployment('00000000-0000-4000-8000-000000000002')
        }
      >
        other deployment
      </button>
      <button onClick={onSelectCustomEndpoint}>custom endpoint</button>
      {['agent-1', 'agent-2', 'agent-3'].map((id) => (
        <button key={id} onClick={() => onChangeAgent({ id })}>
          {id}
        </button>
      ))}
    </>
  ),
}));
vi.mock('./ChatMessages', () => ({ default: () => null }));
vi.mock('./ChatInput', () => ({
  default: ({
    disabled,
    onSendMessage,
  }: {
    disabled?: boolean;
    onSendMessage: (content: string) => void;
  }) => (
    <>
      {/* A synced send from another panel skips `disabled`. */}
      <button onClick={() => onSendMessage('hello')}>synced send</button>
      <input aria-label="draft" />
      <button disabled={disabled} onClick={() => onSendMessage('hello')}>
        send
      </button>
    </>
  ),
}));

const renderCard = (
  deploymentId?: string,
  {
    url = null,
    agentId,
    purpose,
    baseURL,
    basePath,
  }: {
    basePath?: string;
    url?: string | null;
    agentId?: string;
    purpose?: string;
    baseURL?: string;
  } = {},
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        url,
        ingressFrontends: {
          items: purpose
            ? [
                {
                  ingressId: 'ing-1',
                  url,
                  ingressGatewayGroupPurpose: purpose,
                  previousAddress: null,
                },
              ]
            : [],
        },
      }),
    }),
  );
  const StatefulChatCard = () => {
    const [chat, setChat] = useState<ChatData>({
      id: 'chat-1',
      sync: false,
      usingParameters: false,
      parameters: {} as ChatData['parameters'],
      messages: [],
      provider: { deploymentId, agentId, baseURL, basePath },
    });
    return (
      <ChatCard
        project={null}
        chat={chat}
        fetchOnClient
        onUpdateChat={(data) => setChat((prev) => _.merge({}, prev, data))}
      />
    );
  };
  const tree = () => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <StatefulChatCard />
      </Suspense>
    </RelayEnvironmentProvider>
  );
  const view = render(tree());
  return Object.assign(environment, {
    rerenderCard: () => view.rerender(tree()),
  });
};

const fetchMock = vi.fn<typeof fetch>();
const requestsTo = (origin: string, path: string) =>
  fetchMock.mock.calls
    .filter(([input]) => String(input).startsWith(`${origin}${path}`))
    .map(([, init]) => new Headers(init?.headers).get('authorization'));

beforeEach(() => {
  appMessage.error.mockClear();
  aiAgent.binding = undefined;
  aiAgent.bindings = {};
  models.result = undefined;
  clearCustomEndpointApiKey('chat-1');
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => new Response('', { status: 401 }));
  vi.stubGlobal('fetch', fetchMock);
});

describe('ChatCard without a base URL', () => {
  it('asks to select a deployment before one is selected', async () => {
    renderCard();

    expect(
      await screen.findByText('chatui.SelectDeploymentToStart'),
    ).toBeInTheDocument();
    expect(screen.queryByText('error.InvalidBaseURL')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'send' })).toBeDisabled();
  });

  it('says that a selected deployment has no address', async () => {
    renderCard('00000000-0000-4000-8000-000000000001');

    expect(
      await screen.findByText('chatui.NoDeploymentAddress'),
    ).toBeInTheDocument();
  });
});

describe('ChatCard of a deployment that lists no model', () => {
  const DEPLOYMENT = '00000000-0000-4000-8000-000000000001';
  const url = 'https://app.example.com/';

  it('shows why no token was issued instead of the missing model', async () => {
    models.result = {
      data: [],
      error: -1,
      tokenError: 'chatui.NoAppPermission',
    };

    renderCard(DEPLOYMENT, { url });

    expect(
      await screen.findByText('chatui.NoAppPermission'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('chatui.CannotFindModel'),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText('modelService.Token')).toBeNull();
    expect(screen.getByRole('button', { name: 'send' })).toBeDisabled();
  });

  it('tells a 401 of the app apart', async () => {
    models.result = { data: [], error: 401 };

    renderCard(DEPLOYMENT, { url, purpose: 'AUTHENTICATED' });

    expect(
      await screen.findByText('chatui.UnauthorizedByApp'),
    ).toBeInTheDocument();
  });

  it('does not blame the app for a 401 of a request without a token', async () => {
    models.result = { data: [], error: 401 };

    renderCard(DEPLOYMENT, { url });

    expect(
      await screen.findByText('chatui.CannotFindModel'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('chatui.UnauthorizedByApp'),
    ).not.toBeInTheDocument();
  });

  it('reads the deployment again on a model refresh', async () => {
    models.result = { data: [] };
    const environment = renderCard(DEPLOYMENT, { url });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'button.RefreshModelInformation',
      }),
    );

    await waitFor(() =>
      expect(
        environment.mock
          .getAllOperations()
          .map((operation) => operation.request.node.params.name),
      ).toContain('ChatCardQuery'),
    );
  });

  it('keeps the chat and the draft when the reread fails', async () => {
    models.result = { data: [] };
    const environment = renderCard(DEPLOYMENT, { url });
    fireEvent.change(await screen.findByLabelText('draft'), {
      target: { value: 'half written' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'button.RefreshModelInformation' }),
    );
    act(() =>
      environment.mock.rejectMostRecentOperation(new Error('Failed to fetch')),
    );

    // A query that kept the failure would throw on this render.
    environment.rerenderCard();
    expect(screen.getByLabelText('draft')).toHaveValue('half written');
    await waitFor(() =>
      expect(appMessage.error).toHaveBeenCalledWith('Failed to fetch'),
    );
  });

  it('keeps the draft and recovers when the reread answers a field error', async () => {
    models.result = { data: [] };
    const environment = renderCard(DEPLOYMENT, { url });
    fireEvent.change(await screen.findByLabelText('draft'), {
      target: { value: 'half written' },
    });
    const refresh = () =>
      fireEvent.click(
        screen.getByRole('button', { name: 'button.RefreshModelInformation' }),
      );

    refresh();
    act(() =>
      environment.mock.resolveMostRecentOperation({
        data: { deployment: null },
        errors: [
          {
            message: 'masked',
            path: ['deployment'],
            extensions: { rawErrorMessage: 'The server is down.' },
          },
        ],
      } as never),
    );

    expect(await screen.findByText('The server is down.')).toBeInTheDocument();
    expect(appMessage.error).toHaveBeenCalledWith('The server is down.');
    expect(screen.queryByText('error.InvalidBaseURL')).not.toBeInTheDocument();
    expect(screen.getByLabelText('draft')).toHaveValue('half written');

    models.result = { data: [{ id: 'model-1' }] };
    refresh();
    act(() =>
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          Deployment: () => ({ url, ingressFrontends: { items: [] } }),
        }),
      ),
    );

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'send' })).toBeEnabled(),
    );
    expect(screen.queryByText('The server is down.')).not.toBeInTheDocument();
    expect(screen.getByLabelText('draft')).toHaveValue('half written');
  });

  it('keeps the key field for an AI agent with its own address', async () => {
    aiAgent.binding = { endpoint_url: url };
    models.result = { data: [], error: 401 };

    renderCard(undefined, { agentId: 'agent-1' });

    expect(
      await screen.findByLabelText('modelService.Token'),
    ).toBeInTheDocument();
    expect(screen.getByText('chatui.CannotFindModel')).toBeInTheDocument();
  });
});

describe('ChatCard changing its AI agent', () => {
  const A = 'https://a.example.com';
  const B = 'https://b.example.com';
  const DEPLOYMENT = '00000000-0000-4000-8000-000000000001';

  const keyInput = () => screen.getByLabelText('modelService.Token');
  const changeAgent = (id: string) =>
    fireEvent.click(screen.getByRole('button', { name: id }));
  // Types a key on an agent that lists no model, then lets the models arrive.
  const enterKey = async (key: string) => {
    fireEvent.change(await screen.findByLabelText('modelService.Token'), {
      target: { value: key },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'button.RefreshModelInformation' }),
    );
    await waitFor(() => expect(getCustomEndpointApiKey('chat-1', A)).toBe(key));
  };
  const sendTo = async (origin: string) => {
    models.result = { data: [{ id: 'model-1' }] };
    const before = requestsTo(origin, '/chat/completions').length;
    fireEvent.click(screen.getByRole('button', { name: 'send' }));
    await waitFor(() =>
      expect(requestsTo(origin, '/chat/completions').length).toBeGreaterThan(
        before,
      ),
    );
  };

  beforeEach(() => {
    aiAgent.bindings = {
      'agent-1': { endpoint_url: A },
      'agent-2': { endpoint_url: B },
      'agent-3': { endpoint_id: DEPLOYMENT },
    };
    models.result = { data: [] };
  });

  it('sends no key of the previous agent, both ways', async () => {
    renderCard(undefined, { agentId: 'agent-1' });
    await enterKey('key-of-a');
    await waitFor(() =>
      expect(requestsTo(A, '/models')).toContain('Bearer key-of-a'),
    );

    changeAgent('agent-2');

    await waitFor(() => expect(requestsTo(B, '/models')).not.toEqual([]));
    expect(requestsTo(B, '/models').join()).not.toContain('key-of-a');
    expect(keyInput()).toHaveValue('');
    await sendTo(B);
    expect(requestsTo(B, '/chat/completions').join()).not.toContain('key-of-a');

    fetchMock.mockClear();
    models.result = { data: [] };
    changeAgent('agent-1');

    await waitFor(() => expect(requestsTo(A, '/models')).not.toEqual([]));
    expect(requestsTo(A, '/models').join()).not.toContain('key-of-a');
    expect(keyInput()).toHaveValue('');
    await sendTo(A);
    expect(requestsTo(A, '/chat/completions').join()).not.toContain('key-of-a');
  });

  it('clears the key for an agent bound to a deployment', async () => {
    // Answers the first query, which is the one of the deployment.
    renderCard(undefined, { agentId: 'agent-1', url: B });
    await enterKey('key-of-a');

    changeAgent('agent-3');

    await waitFor(() => expect(requestsTo(B, '/models')).not.toEqual([]));
    expect(getCustomEndpointApiKey('chat-1', A)).toBeUndefined();
    expect(requestsTo(B, '/models').join()).not.toContain('key-of-a');
  });

  it('drops typed text for an agent at the same address', async () => {
    aiAgent.bindings['agent-2'] = { endpoint_url: A };
    renderCard(undefined, { agentId: 'agent-1' });
    fireEvent.change(await screen.findByLabelText('modelService.Token'), {
      target: { value: 'key-of-a' },
    });

    changeAgent('agent-2');

    await waitFor(() => expect(keyInput()).toHaveValue(''));
  });

  it('keeps the key when the agent in use is picked again', async () => {
    renderCard(undefined, { agentId: 'agent-1' });
    await enterKey('key-of-a');

    changeAgent('agent-1');

    expect(getCustomEndpointApiKey('chat-1', A)).toBe('key-of-a');
  });
});

describe('ChatCard with a key or token of another address', () => {
  const A = 'https://a.example.com';
  const B = 'https://b.example.com';
  const DEPLOYMENT = '00000000-0000-4000-8000-000000000001';

  const sendTo = async (origin: string) => {
    models.result = { data: [{ id: 'model-1' }] };
    fireEvent.click(screen.getByRole('button', { name: 'send' }));
    await waitFor(() =>
      expect(requestsTo(origin, '/chat/completions')).not.toEqual([]),
    );
  };
  const enterKey = async (key: string) => {
    fireEvent.change(await screen.findByLabelText('modelService.Token'), {
      target: { value: key },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'button.RefreshModelInformation' }),
    );
    await waitFor(() =>
      expect(requestsTo(A, '/models')).toContain(`Bearer ${key}`),
    );
  };

  beforeEach(() => {
    models.result = { data: [] };
  });

  it('keeps the key on the same address', async () => {
    aiAgent.bindings = { 'agent-1': { endpoint_url: A } };
    renderCard(undefined, { agentId: 'agent-1' });
    await enterKey('key-of-a');

    await sendTo(A);

    expect(requestsTo(A, '/chat/completions')).toEqual(['Bearer key-of-a']);
  });

  it('sends no key after the address of the agent changes', async () => {
    aiAgent.bindings = { 'agent-1': { endpoint_url: A } };
    const environment = renderCard(undefined, { agentId: 'agent-1' });
    await enterKey('key-of-a');
    fireEvent.change(screen.getByLabelText('modelService.Token'), {
      target: { value: 'half typed' },
    });

    aiAgent.bindings = { 'agent-1': { endpoint_url: B } };
    environment.rerenderCard();

    await waitFor(() => expect(requestsTo(B, '/models')).not.toEqual([]));
    expect(screen.getByLabelText('modelService.Token')).toHaveValue('');
    await sendTo(B);
    expect(requestsTo(B, '/models').join()).not.toContain('key-of-a');
    expect(requestsTo(B, '/chat/completions').join()).not.toContain('key-of-a');
  });

  it('sends no saved token of an agent to an entered address', async () => {
    aiAgent.bindings = {
      'agent-1': { endpoint_id: DEPLOYMENT, endpoint_token: 'saved-token' },
    };
    fetchMock.mockImplementation(async () =>
      Response.json({ data: [{ id: 'model-1' }] }),
    );
    renderCard(undefined, { url: A });
    fireEvent.click(await screen.findByRole('button', { name: 'agent-1' }));
    await waitFor(() =>
      expect(requestsTo(A, '/models')).toContain('Bearer saved-token'),
    );

    fireEvent.click(screen.getByRole('button', { name: 'custom endpoint' }));
    fireEvent.change(screen.getByLabelText('chatui.customEndpoint.BaseURL'), {
      target: { value: `${B}/v1` },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'chatui.customEndpoint.Connect' }),
    );

    // The probe of the form, then the model list of the chat.
    await waitFor(() => expect(requestsTo(B, '/v1/models')).toHaveLength(2));
    expect(requestsTo(B, '/v1/models').join()).not.toContain('saved-token');
  });

  it('sends no saved token of an agent to another deployment', async () => {
    aiAgent.bindings = {
      'agent-1': { endpoint_id: DEPLOYMENT, endpoint_token: 'saved-token' },
    };
    const environment = renderCard(undefined, { url: A });
    fireEvent.click(await screen.findByRole('button', { name: 'agent-1' }));
    await waitFor(() =>
      expect(requestsTo(A, '/models')).toContain('Bearer saved-token'),
    );
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({ url: B, ingressFrontends: { items: [] } }),
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'other deployment' }));

    await waitFor(() => expect(requestsTo(B, '/models')).not.toEqual([]));
    await sendTo(B);
    expect(requestsTo(B, '/models').join()).not.toContain('saved-token');
    expect(requestsTo(B, '/chat/completions').join()).not.toContain(
      'saved-token',
    );
  });
});

describe('ChatCard with a direct address', () => {
  const A = 'https://a.example.com';
  const B = 'https://b.example.com';

  const connect = () =>
    fireEvent.click(
      screen.getByRole('button', { name: 'chatui.customEndpoint.Connect' }),
    );
  const changeURL = (value: string) =>
    fireEvent.change(screen.getByLabelText('chatui.customEndpoint.BaseURL'), {
      target: { value },
    });
  const openForm = async () => {
    setCustomEndpointApiKey('chat-1', 'key-of-a', `${A}/v1`);
    renderCard('', { baseURL: `${A}/v1` });
    fireEvent.click(
      await screen.findByRole('button', { name: 'custom endpoint' }),
    );
    expect(screen.getByLabelText('chatui.customEndpoint.ApiKey')).toHaveValue(
      'key-of-a',
    );
    fetchMock.mockClear();
  };

  beforeEach(() => {
    models.result = { data: [{ id: 'model-1' }] };
    fetchMock.mockImplementation(async () =>
      Response.json({ data: [{ id: 'model-1' }] }),
    );
  });

  it('empties the filled key when the address is edited', async () => {
    await openForm();

    changeURL(`${B}/v1`);
    expect(screen.getByLabelText('chatui.customEndpoint.ApiKey')).toHaveValue(
      '',
    );
    connect();

    // The probe of the form, then the model list of the chat.
    await waitFor(() => expect(requestsTo(B, '/v1/models')).toHaveLength(2));
    expect(requestsTo(B, '/v1/models').join()).not.toContain('key-of-a');
  });

  it('keeps a typed key when the address is edited', async () => {
    await openForm();

    fireEvent.change(screen.getByLabelText('chatui.customEndpoint.ApiKey'), {
      target: { value: 'key-of-b' },
    });
    changeURL(`${B}/v1`);
    connect();

    await waitFor(() =>
      expect(requestsTo(B, '/v1/models')).toContain('Bearer key-of-b'),
    );
  });

  it('keeps the filled key for the same address on Enter', async () => {
    await openForm();

    fireEvent.keyDown(screen.getByLabelText('chatui.customEndpoint.ApiKey'), {
      key: 'Enter',
    });

    await waitFor(() =>
      expect(requestsTo(A, '/v1/models')).toContain('Bearer key-of-a'),
    );
  });

  it('empties the key filled again after the address changed', async () => {
    await openForm();
    // The form stays up while the chat lists no model.
    models.result = { data: [] };
    fireEvent.change(screen.getByLabelText('chatui.customEndpoint.ApiKey'), {
      target: { value: 'key-of-b' },
    });
    changeURL(`${B}/v1`);
    connect();
    await waitFor(() => expect(requestsTo(B, '/v1/models')).toHaveLength(2));
    expect(screen.getByLabelText('chatui.customEndpoint.BaseURL')).toHaveValue(
      `${B}/v1`,
    );
    expect(screen.getByLabelText('chatui.customEndpoint.ApiKey')).toHaveValue(
      'key-of-b',
    );

    changeURL(`${A}/v1`);

    expect(screen.getByLabelText('chatui.customEndpoint.ApiKey')).toHaveValue(
      '',
    );
  });

  it('keeps the filled key on the retry with /v1', async () => {
    setCustomEndpointApiKey('chat-1', 'key-of-a', A);
    fetchMock.mockImplementation(async () => new Response('', { status: 404 }));
    renderCard('', { baseURL: A });
    fireEvent.click(
      await screen.findByRole('button', { name: 'custom endpoint' }),
    );
    connect();
    fetchMock.mockClear();

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'chatui.customEndpoint.error.RetryWithV1',
      }),
    );

    await waitFor(() =>
      expect(requestsTo(A, '/v1/models')).toContain('Bearer key-of-a'),
    );
  });

  // Picking an agent keeps the direct address of the chat.
  it('sends no token of an agent picked on a direct address', async () => {
    aiAgent.bindings = {
      'agent-1': {
        endpoint_id: '00000000-0000-4000-8000-000000000001',
        endpoint_token: 'saved-token',
      },
    };
    renderCard('', { baseURL: `${B}/v1` });

    fireEvent.click(await screen.findByRole('button', { name: 'agent-1' }));
    models.result = { data: [{ id: 'model-1' }] };
    fireEvent.click(screen.getByRole('button', { name: 'send' }));

    await waitFor(() =>
      expect(requestsTo(B, '/v1/chat/completions')).not.toEqual([]),
    );
    expect(requestsTo(B, '/v1/').join()).not.toContain('saved-token');
  });

  // A legacy agent can hold a token and no address.
  it.each([
    { deploymentId: undefined, endpoint_id: undefined },
    { deploymentId: '', endpoint_id: '' },
  ])(
    'sends no token of an agent without an address to it ($endpoint_id)',
    async ({ deploymentId, endpoint_id }) => {
      aiAgent.bindings = {
        'agent-1': { endpoint_id, endpoint_token: 'saved-token' },
      };

      renderCard(deploymentId, { agentId: 'agent-1', baseURL: `${B}/v1` });

      await waitFor(() => expect(requestsTo(B, '/v1/models')).not.toEqual([]));
      expect(requestsTo(B, '/v1/models').join()).not.toContain('saved-token');
    },
  );
});

describe('ChatCard with a base path naming another server', () => {
  const A = 'https://a.example.com';
  const DEPLOYMENT = '00000000-0000-4000-8000-000000000001';
  const requestsOn = (host: string) =>
    fetchMock.mock.calls
      .filter(([input]) => new URL(String(input)).host === host)
      .map(([input, init]) => ({
        url: String(input),
        key: new Headers(init?.headers).get('authorization'),
      }));
  const otherHosts = () =>
    fetchMock.mock.calls
      .map(([input]) => new URL(String(input)).host)
      .filter((host) => host !== 'a.example.com');
  const send = async () => {
    models.result = { data: [{ id: 'model-1' }] };
    fireEvent.click(screen.getByRole('button', { name: 'send' }));
    await waitFor(() =>
      expect(
        requestsOn('a.example.com').some(({ url }) =>
          url.endsWith('/chat/completions'),
        ),
      ).toBe(true),
    );
  };

  beforeEach(() => {
    models.result = { data: [{ id: 'model-1' }] };
  });

  const paths = [
    'https://b.example.com/v1',
    '//b.example.com/v1',
    '\\\\b.example.com\\v1',
    'https://a.example.com//b.example.com/v1',
    '/\\/b.example.com',
  ];

  it.each(paths)(
    'keeps the saved token of an agent on its server (%s)',
    async (basePath) => {
      aiAgent.bindings = {
        'agent-1': { endpoint_url: A, endpoint_token: 'saved-token' },
      };

      renderCard(undefined, { agentId: 'agent-1', basePath });
      await waitFor(() =>
        expect(requestsOn('a.example.com').map(({ key }) => key)).toContain(
          'Bearer saved-token',
        ),
      );
      await send();

      expect(otherHosts()).toEqual([]);
    },
  );

  it.each(paths)(
    'keeps the token of a deployment agent on the deployment (%s)',
    async (basePath) => {
      aiAgent.bindings = {
        'agent-1': { endpoint_id: DEPLOYMENT, endpoint_token: 'saved-token' },
      };

      renderCard(DEPLOYMENT, { url: A, agentId: 'agent-1', basePath });
      await waitFor(() =>
        expect(requestsOn('a.example.com').map(({ key }) => key)).toContain(
          'Bearer saved-token',
        ),
      );
      await send();

      expect(otherHosts()).toEqual([]);
    },
  );

  it.each([
    { url: A, deploymentId: undefined, agent: { endpoint_url: A } },
    { url: A, deploymentId: DEPLOYMENT, agent: { endpoint_id: DEPLOYMENT } },
  ])(
    'sends the token to the v1 path ($agent)',
    async ({ url, deploymentId, agent }) => {
      aiAgent.bindings = {
        'agent-1': { ...agent, endpoint_token: 'saved-token' },
      };

      renderCard(deploymentId, { url, agentId: 'agent-1', basePath: 'v1' });
      await waitFor(() =>
        expect(requestsOn('a.example.com')).toContainEqual({
          url: `${A}/v1/models`,
          key: 'Bearer saved-token',
        }),
      );
      await send();

      expect(requestsOn('a.example.com')).toContainEqual({
        url: `${A}/v1/chat/completions`,
        key: 'Bearer saved-token',
      });
    },
  );

  it('sends nothing from a synced send of a panel without an address', async () => {
    aiAgent.bindings = {
      'agent-1': { endpoint_id: DEPLOYMENT, endpoint_token: 'saved-token' },
    };
    renderCard(DEPLOYMENT, { url: null, agentId: 'agent-1' });

    fireEvent.click(await screen.findByRole('button', { name: 'synced send' }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
