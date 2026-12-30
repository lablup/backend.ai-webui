/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import type { ChatData } from '../../components/Chat/ChatModel';
import ChatPage from './ChatPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'fake-indexeddb/auto';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../components/Chat/ChatCard', () => ({
  default: ({
    chat,
    onUpdateChat,
  }: {
    chat: ChatData;
    onUpdateChat: (data: Partial<ChatData>) => void;
  }) => (
    <>
      <span data-testid="deployment">{chat.provider.deploymentId}</span>
      <input aria-label="message" />
      <button
        onClick={() =>
          onUpdateChat({
            provider: { ...chat.provider, deploymentId: 'chosen' },
          })
        }
      >
        choose
      </button>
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

const setup = () => {
  const environment = createMockEnvironment();
  const openChat = async () => {
    const view = await act(async () => {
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
        { initialEntries: ['/chat'] },
      );
      return render(
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} useTransitions={false} />
        </RelayEnvironmentProvider>,
      );
    });
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    return view;
  };
  const answerRunning = (...ids: string[]) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: {
          myDeployments: {
            edges: ids.map((id) => ({ node: { id, entityId: id } })),
          },
        },
      });
    });
  return { environment, openChat, answerRunning };
};

describe('ChatPage, opened again', () => {
  it('selects a deployment created since the last visit', async () => {
    const { openChat, answerRunning } = setup();
    const { unmount } = await openChat();
    await answerRunning();
    expect(screen.getByTestId('deployment')).toBeEmptyDOMElement();
    unmount();

    await openChat();
    const input = screen.getByRole('textbox', { name: 'message' });
    await userEvent.type(input, 'draft');
    await answerRunning('created');

    expect(screen.getByTestId('deployment')).toHaveTextContent('created');
    expect(screen.getByRole('textbox', { name: 'message' })).toBe(input);
    expect(input).toHaveValue('draft');
  });

  it('keeps a deployment chosen before the answer arrives', async () => {
    const { openChat, answerRunning } = setup();
    const { unmount } = await openChat();
    await answerRunning('first');
    unmount();

    await openChat();
    await userEvent.click(screen.getByText('choose'));
    await answerRunning('created');

    expect(screen.getByTestId('deployment')).toHaveTextContent('chosen');
  });

  it('keeps the chat on screen when the request fails', async () => {
    const { environment, openChat, answerRunning } = setup();
    const { unmount } = await openChat();
    await answerRunning('first');
    unmount();

    await openChat();
    await act(async () =>
      environment.mock.rejectMostRecentOperation(new Error('No connection')),
    );

    expect(screen.getByTestId('deployment')).toHaveTextContent('first');
  });
});
