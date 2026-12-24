/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import ChatPageQuery from '../../__generated__/ChatPageQuery.graphql';
import type { ChatHistoryData } from '../../components/Chat/ChatHistory';
import type { ChatData } from '../../components/Chat/ChatModel';
import {
  createChatHistoryStore,
  getChatHistoryOwner,
  getChatHistoryStore,
} from '../../components/Chat/chatHistoryStore';
import ChatPage, { EditableChatTitle } from './ChatPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'fake-indexeddb/auto';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import {
  createOperationDescriptor,
  type OperationDescriptor,
} from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../components/Chat/ChatCard', () => ({
  default: ({ chat }: { chat: ChatData }) => (
    <>
      <span>{chat.provider.deploymentId}</span>
      <input aria-label={chat.id} />
    </>
  ),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useCurrentDomain: () => ({ id: undefined, name: 'default' }),
  useSuspendedBackendaiClient: () => mockClient,
}));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [true, vi.fn()],
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/${path}`,
  useRouteScope: () => 'project',
}));
vi.mock('../../hooks/useUrlProjectValidity', () => ({
  useUrlProjectValidity: () => ({}),
}));

const mockClient = {
  _config: { endpoint: 'https://server.example' },
  user_uuid: 'user',
};

const startEditing = async (label: string) => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { rerender } = render(
    <EditableChatTitle label={label} editable onChange={onChange} />,
  );
  await user.click(screen.getByRole('button'));
  return {
    user,
    onChange,
    input: screen.getByRole('textbox'),
    setLabel: (nextLabel: string) =>
      rerender(
        <EditableChatTitle label={nextLabel} editable onChange={onChange} />,
      ),
  };
};

describe('EditableChatTitle', () => {
  it('keeps the automatic title when an untouched editor closes after the first reply', async () => {
    const { user, onChange, input, setLabel } = await startEditing('Chat');
    expect(input).toHaveValue('Chat');

    setLabel('Review this file');
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('heading')).toHaveTextContent('Review this file');
  });

  it('does not rename a multi-line title when the editor closes untouched', async () => {
    const { user, onChange } = await startEditing('line 1\nline 2');

    await user.keyboard('{Enter}');

    expect(onChange).not.toHaveBeenCalled();
  });

  it('renames the chat to the typed title', async () => {
    const { user, onChange, input } = await startEditing('Chat');

    await user.clear(input);
    await user.type(input, ' My chat {Enter}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('My chat');
  });

  it('saves the starting title when it is typed again after the first reply set another', async () => {
    const { user, onChange, input, setLabel } = await startEditing('Chat');

    setLabel('Review this file');
    await user.clear(input);
    await user.type(input, 'Chat{Enter}');

    expect(onChange).toHaveBeenCalledWith('Chat');
  });
});

describe('ChatPage', () => {
  const storedChat = (id: string) =>
    ({
      id,
      label: `Title of ${id}`,
      updatedAt: '2026-01-01T00:00:00.000Z',
      chats: [],
    }) as ChatHistoryData;

  const accountStore = (userId: string) =>
    getChatHistoryStore(
      getChatHistoryOwner(mockClient._config.endpoint, userId),
    );

  const withDefaultDeployment =
    (id: string) => (operation: OperationDescriptor) =>
      MockPayloadGenerator.generate(operation, {
        ModelDeployment: () => ({ id, entityId: id }),
      });

  /** Holds the default deployment of an earlier visit, `deployment-a`. */
  const environmentOfEarlierVisit = () => {
    const environment = createMockEnvironment();
    const lastQuery = createOperationDescriptor(ChatPageQuery, {
      filter: {
        replicas: {
          some: {
            status: { equals: 'RUNNING' },
            trafficStatus: { equals: 'ACTIVE' },
          },
        },
      },
    });
    environment.retain(lastQuery);
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() - 60_000);
    environment.commitPayload(lastQuery, {
      myDeployments: {
        edges: [{ node: { id: 'deployment-a', entityId: 'deployment-a' } }],
      },
    });
    now.mockRestore();
    return environment;
  };

  const renderPageIn = async (
    environment: ReturnType<typeof createMockEnvironment>,
    path: string,
  ) => {
    const router = createMemoryRouter(
      [
        {
          path: '/chat/:id?',
          Component: () => (
            <NuqsAdapter>
              <Suspense fallback="loading">
                <ChatPage />
              </Suspense>
            </NuqsAdapter>
          ),
        },
      ],
      { initialEntries: [path] },
    );
    await act(async () => {
      render(
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} useTransitions={false} />
        </RelayEnvironmentProvider>,
      );
    });
    return router;
  };

  const renderPage = (path: string) => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(
      withDefaultDeployment('deployment-a'),
    );
    return renderPageIn(environment, path);
  };

  it('keeps the open chat on screen while the chosen one is read', async () => {
    mockClient.user_uuid = 'switching';
    const store = accountStore('switching');
    await store.set(storedChat('first'));
    const router = await renderPage('/chat/first');
    expect(await screen.findByText('Title of first')).toBeVisible();

    let finishLoading = () => {};
    const secondLoad = new Promise<void>((resolve) => {
      finishLoading = () => {
        store.set(storedChat('second'));
        resolve();
      };
    });
    const load = store.load;
    vi.spyOn(store, 'load').mockImplementation((id) =>
      id === 'second' ? secondLoad : load(id),
    );
    await act(() => router.navigate('/chat/second'));

    expect(screen.getByText('Title of first')).toBeVisible();
    expect(screen.queryByText('loading')).not.toBeInTheDocument();

    await act(async () => finishLoading());
    expect(await screen.findByText('Title of second')).toBeVisible();
  });

  it('keeps a new chat on screen while the chosen one is read', async () => {
    mockClient.user_uuid = 'leaving-new';
    const store = accountStore('leaving-new');
    const router = await renderPage('/chat');
    const input = await screen.findByRole('textbox');
    await userEvent.type(input, 'draft');
    const load = store.load;
    vi.spyOn(store, 'load').mockImplementation((id) =>
      id === 'slow' ? new Promise(() => {}) : load(id),
    );

    await act(() => router.navigate('/chat/slow'));

    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('draft');
  });

  it('reads a stored chat that is not in memory yet', async () => {
    mockClient.user_uuid = 'returning';
    // Written by another store, as before a reload.
    await createChatHistoryStore(accountStore('returning').owner).set(
      storedChat('earlier'),
    );
    const consoleError = vi.spyOn(console, 'error');
    const router = await renderPage('/chat');
    await act(() => router.navigate('/chat/earlier'));

    expect(await screen.findByText('Title of earlier')).toBeVisible();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('gives a new chat the current default deployment, and a stored chat its own', async () => {
    mockClient.user_uuid = 'default-deployment';
    await accountStore('default-deployment').set({
      ...storedChat('kept'),
      chats: [
        { id: 'panel', messages: [], provider: { deploymentId: 'chosen' } },
      ] as unknown as ChatData[],
    });
    const environment = environmentOfEarlierVisit();
    const router = await renderPageIn(environment, '/chat');
    expect(await screen.findByText('deployment-a')).toBeVisible();
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'draft');
    await act(async () =>
      environment.mock.resolveMostRecentOperation(
        withDefaultDeployment('deployment-b'),
      ),
    );

    expect(await screen.findByText('deployment-b')).toBeVisible();
    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('draft');

    await act(() => router.navigate('/chat/kept'));
    expect(await screen.findByText('chosen')).toBeVisible();
  });

  it('keeps the chat on screen when the default deployment cannot be requested again', async () => {
    mockClient.user_uuid = 'refresh-failed';
    await accountStore('refresh-failed').set(storedChat('kept'));
    const environment = environmentOfEarlierVisit();
    const router = await renderPageIn(environment, '/chat');

    await act(async () =>
      environment.mock.rejectMostRecentOperation(new Error('No connection')),
    );
    await act(() => router.navigate('/chat/kept'));

    expect(await screen.findByText('Title of kept')).toBeVisible();
  });

  it('opens a new chat for one that is not stored', async () => {
    mockClient.user_uuid = 'missing';
    const router = await renderPage('/chat/unknown');

    await waitFor(() => expect(router.state.location.pathname).toBe('/chat'));
    expect(await screen.findByText('Chat')).toBeVisible();
  });
});
