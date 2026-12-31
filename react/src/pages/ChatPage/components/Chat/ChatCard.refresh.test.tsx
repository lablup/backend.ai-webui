/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import type {
  ChatData,
  ChatMessage,
} from '../../../../components/Chat/ChatModel';
import ChatCard from './ChatCard';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({ agents: [], getEndpointBinding: () => undefined }),
}));
vi.mock('./ChatHeader', () => ({ default: () => null }));
vi.mock('./ChatInput', () => ({
  default: ({ onSendMessage }: { onSendMessage: (text: string) => void }) => (
    <button onClick={() => onSendMessage('question')}>send</button>
  ),
}));
vi.mock('./ChatMessages', () => ({
  default: ({ messages }: { messages: Array<ChatMessage> }) =>
    messages.map(({ id, parts }) => (
      <p key={id}>
        {parts.map((part) => (part.type === 'text' ? part.text : '')).join('')}
      </p>
    )),
}));

const ENDPOINT_URL = 'https://endpoint.example';

const token = (name: string, createdAt: string) => ({
  node: { token: name, createdAt, expiresAt: null },
});
const OLD_TOKEN = token('old-token', '2026-01-01T00:00:00Z');
const NEW_TOKEN = token('new-token', '2026-02-01T00:00:00Z');

const mockFetch = vi.fn(
  async (input: RequestInfo | URL, _init?: RequestInit) =>
    String(input).endsWith('/models')
      ? Response.json({ data: [{ id: 'model-a' }] })
      : new Response(
          new ReadableStream<Uint8Array>({
            // Never ends: the answer is still being streamed.
            start: (controller) =>
              controller.enqueue(
                new TextEncoder().encode(
                  `data: ${JSON.stringify({ id: '1', choices: [{ index: 0, delta: { content: 'partial answer' }, finish_reason: null }] })}\n\n`,
                ),
              ),
          }),
          { headers: { 'content-type': 'text/event-stream' } },
        ),
);

const setup = (provider: Partial<ChatData['provider']>) => {
  const environment = createMockEnvironment();
  const chat = {
    id: 'panel',
    messages: [],
    sync: false,
    usingParameters: false,
    provider: { basePath: 'v1', modelId: 'model-a', ...provider },
  } as unknown as ChatData;
  const openCard = () =>
    act(async () =>
      render(
        <QueryClientProvider client={new QueryClient()}>
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback="loading">
              <ChatCard project={null} chat={chat} fetchOnClient />
            </Suspense>
          </RelayEnvironmentProvider>
        </QueryClientProvider>,
      ),
    );
  const answerTokens = (...edges: Array<ReturnType<typeof token>>) =>
    act(async () =>
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          ModelDeployment: () => ({
            id: 'deployment',
            entityId: 'deployment',
            networkAccess: { endpointUrl: ENDPOINT_URL },
            replicaState: { desiredReplicaCount: 1 },
            accessTokens: { edges },
          }),
        }),
      ),
    );
  return { environment, openCard, answerTokens };
};

// Only the endpoint's requests: i18next asks for its translation file through
// the same `fetch`, and tries again 350 ms after the first failure.
const usedTokens = () =>
  mockFetch.mock.calls
    .filter(
      ([input]) =>
        new URL(String(input), window.location.href).origin === ENDPOINT_URL,
    )
    .map(([, init]) => new Headers(init?.headers).get('authorization'));

describe('ChatCard, opened again', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses a token created since the last visit', async () => {
    const { openCard, answerTokens } = setup({ deploymentId: 'deployment' });
    const { unmount } = await openCard();
    await answerTokens();
    unmount();

    await openCard();
    await answerTokens(NEW_TOKEN);

    await waitFor(() => expect(usedTokens().at(-1)).toBe('Bearer new-token'));
  });

  it('keeps the answer being streamed when a newer token is listed', async () => {
    const { openCard, answerTokens } = setup({ deploymentId: 'deployment' });
    const { unmount } = await openCard();
    await answerTokens(OLD_TOKEN);
    unmount();

    await openCard();
    await userEvent.click(await screen.findByText('send'));
    expect(await screen.findByText('partial answer')).toBeVisible();
    await answerTokens(NEW_TOKEN, OLD_TOKEN);

    // The card draws at most every 100 ms.
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(screen.getByText('partial answer')).toBeVisible();
    expect(usedTokens()).not.toContain('Bearer new-token');
  });

  it('requests no deployment when none is chosen', async () => {
    const { environment, openCard } = setup({
      baseURL: 'https://custom.example/v1',
    });
    await openCard();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
