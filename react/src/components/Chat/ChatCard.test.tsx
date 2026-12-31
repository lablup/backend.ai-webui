/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ChatCard from './ChatCard';
import type { ChatData } from './ChatModel';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// The `ai` package reads it at import time.
vi.hoisted(() => vi.stubGlobal('TransformStream', class {}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const aiAgent = vi.hoisted(() => ({
  binding: undefined as { endpoint_url?: string } | undefined,
}));

const appMessage = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: appMessage }) },
}));

vi.mock('../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({
    agents: [{ id: 'agent-1' }],
    getEndpointBinding: () => aiAgent.binding,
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

vi.mock('../../hooks/reactQueryAlias', () => ({
  useTanQuery: () => ({ data: models.result, isLoading: false }),
}));

vi.mock('./ChatHeader', () => ({ default: () => null }));
vi.mock('./ChatMessages', () => ({ default: () => null }));
vi.mock('./ChatInput', () => ({
  default: ({ disabled }: { disabled?: boolean }) => (
    <>
      <input aria-label="draft" />
      <button disabled={disabled}>send</button>
    </>
  ),
}));

const renderCard = (
  deploymentId?: string,
  {
    url = null,
    agentId,
    purpose,
  }: { url?: string | null; agentId?: string; purpose?: string } = {},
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
  const tree = () => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ChatCard
          project={null}
          chat={{
            id: 'chat-1',
            sync: false,
            usingParameters: false,
            parameters: {} as ChatData['parameters'],
            messages: [],
            provider: { deploymentId, agentId },
          }}
        />
      </Suspense>
    </RelayEnvironmentProvider>
  );
  const view = render(tree());
  return Object.assign(environment, {
    rerenderCard: () => view.rerender(tree()),
  });
};

beforeEach(() => {
  appMessage.error.mockClear();
  aiAgent.binding = undefined;
  models.result = undefined;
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
