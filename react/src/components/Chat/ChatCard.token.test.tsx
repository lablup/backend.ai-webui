/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import ChatCard from './ChatCard';
import type { ChatData, ChatMessage } from './ChatModel';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks/useAIAgent', () => ({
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

const START = new Date('2026-03-01T10:00:00Z');
const token = (
  name: string,
  createdAt: string,
  expiresAt: string | null = null,
) => ({ node: { token: name, createdAt, expiresAt } });
const OLD_TOKEN = token('old-token', '2026-01-01T00:00:00Z');
const NEW_TOKEN = token('new-token', '2026-02-01T00:00:00Z');
const EXPIRING_TOKEN = token(
  'expiring-token',
  '2026-02-01T00:00:00Z',
  '2026-03-01T10:01:00Z',
);

const mockFetch = vi.fn(
  async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).endsWith('/models')) {
      return Response.json({ data: [{ id: 'model-a' }] });
    }
    const key = new Headers(init?.headers).get('authorization');
    if (key === 'Bearer expiring-token' && Date.now() > +START + 60_000) {
      return Response.json({ message: 'token expired' }, { status: 401 });
    }
    return new Response(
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
    );
  },
);

const usedTokens = (path: string) =>
  mockFetch.mock.calls
    .filter(([input]) => String(input).endsWith(path))
    .map(([, init]) => new Headers(init?.headers).get('authorization'));

const Panel = ({ isStored }: { isStored: boolean }) => {
  const [chat, setChat] = useState(
    () =>
      ({
        id: 'panel',
        messages: [],
        sync: false,
        usingParameters: false,
        provider: {
          basePath: 'v1',
          modelId: 'model-a',
          deploymentId: 'deployment',
        },
      }) as unknown as ChatData,
  );
  return (
    <ChatCard
      chat={chat}
      fetchOnClient
      onSaveMessage={
        isStored
          ? (message) =>
              setChat((prev) => ({
                ...prev,
                messages: [...prev.messages, message],
              }))
          : undefined
      }
    />
  );
};

const openCard = async (
  edges: Array<ReturnType<typeof token>>,
  { isStored = true } = {},
) => {
  const environment = createMockEnvironment();
  const payload = (
    operation: OperationDescriptor,
    tokens: Array<ReturnType<typeof token>>,
  ) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        id: btoa('ModelDeployment:deployment'),
        networkAccess: { endpointUrl: 'https://endpoint.example' },
        replicaState: { desiredReplicaCount: 1 },
        accessTokens: { edges: tokens },
      }),
    });
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback="loading">
            <Panel isStored={isStored} />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
  });
  const operation = environment.mock.getMostRecentOperation();
  await act(async () =>
    environment.mock.resolve(operation, payload(operation, edges)),
  );
  await waitFor(() => expect(usedTokens('/models')).toHaveLength(1));
  return {
    /** What a refetch of the token select writes to the store. */
    listTokens: (...tokens: Array<ReturnType<typeof token>>) =>
      act(async () =>
        environment.commitPayload(
          operation,
          (payload(operation, tokens) as { data: any }).data,
        ),
      ),
  };
};

// The card draws at most every 100 ms.
const settle = () => act(() => vi.advanceTimersByTimeAsync(200));
const passExpiry = () => act(() => vi.advanceTimersByTimeAsync(120_000));
const send = () =>
  userEvent
    .setup({ advanceTimers: vi.advanceTimersByTime })
    .click(screen.getByText('send'));

describe('ChatCard deployment token', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true, now: START });
    mockFetch.mockClear();
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('keeps the answer being streamed when a newer token is listed', async () => {
    const { listTokens } = await openCard([OLD_TOKEN]);
    await send();
    expect(await screen.findByText('partial answer')).toBeVisible();

    await listTokens(NEW_TOKEN, OLD_TOKEN);
    await settle();

    expect(screen.getByText('partial answer')).toBeVisible();
    expect(usedTokens('/models')).toEqual(['Bearer old-token']);
  });

  it('answers a question sent after the token in use has expired', async () => {
    await openCard([EXPIRING_TOKEN, OLD_TOKEN]);
    expect(usedTokens('/models')).toEqual(['Bearer expiring-token']);

    await passExpiry();
    await send();
    await settle();

    expect(usedTokens('/chat/completions')).toEqual(['Bearer old-token']);
    expect(screen.getByText('partial answer')).toBeVisible();
  });

  it('keeps the answer being streamed when the token in use expires', async () => {
    await openCard([EXPIRING_TOKEN, OLD_TOKEN]);
    await send();
    expect(await screen.findByText('partial answer')).toBeVisible();

    await passExpiry();

    expect(screen.getByText('partial answer')).toBeVisible();
    expect(usedTokens('/models')).toEqual(['Bearer expiring-token']);
  });

  it('keeps a chat that is not stored when the token in use expires', async () => {
    await openCard([EXPIRING_TOKEN, OLD_TOKEN], { isStored: false });
    await send();
    expect(await screen.findByText('partial answer')).toBeVisible();

    await passExpiry();
    await send();
    await settle();

    expect(screen.getAllByText('question')).toHaveLength(2);
    expect(usedTokens('/chat/completions').at(-1)).toBe('Bearer old-token');
  });

  it('shows the answer of the server when the only token has expired', async () => {
    await openCard([EXPIRING_TOKEN]);
    await passExpiry();
    await send();
    await settle();

    expect(screen.getByText('token expired')).toBeVisible();
    expect(screen.getByText('question')).toBeVisible();
  });
});
