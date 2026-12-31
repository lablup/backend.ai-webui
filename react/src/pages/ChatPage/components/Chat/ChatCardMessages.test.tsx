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
import { Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({ agents: [], getEndpointBinding: () => undefined }),
}));
vi.mock('./ChatHeader', () => ({ default: () => null }));
vi.mock('./ChatInput', () => ({
  default: ({ onSendMessage, stop }: any) => (
    <>
      <button onClick={() => onSendMessage('question 2')}>send</button>
      <button onClick={stop}>stop</button>
    </>
  ),
}));
vi.mock('./ChatMessages', () => ({
  default: ({ messages }: { messages: Array<ChatMessage> }) => (
    <ul>
      {messages.map(({ parts }, index) => (
        <li key={index}>
          {parts
            .map((part) => (part.type === 'text' ? part.text : ''))
            .join('')}
        </li>
      ))}
    </ul>
  ),
}));

const textMessage = (
  id: string,
  role: ChatMessage['role'],
  text: string,
): ChatMessage => ({ id, role, parts: [{ type: 'text', text }] });

let answer: ReadableStreamDefaultController<Uint8Array> | undefined;
const streamAnswer = (content: string, finishReason: string | null = null) =>
  answer?.enqueue(
    new TextEncoder().encode(
      `data: ${JSON.stringify({ id: '1', choices: [{ index: 0, delta: { content }, finish_reason: finishReason }] })}\n\n`,
    ),
  );

const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
  if (String(input).endsWith('/models')) {
    return Response.json({ data: [{ id: 'model-a' }] });
  }
  if (String(input).endsWith('/chat/completions')) {
    return new Response(
      new ReadableStream<Uint8Array>({
        start: (controller) => {
          answer = controller;
        },
      }),
      { headers: { 'content-type': 'text/event-stream' } },
    );
  }
  return Response.json({});
});

const stopRequest = async () => {
  await userEvent.click(screen.getByText('stop'));
  // Not `lastCall`: i18next loads its translation file through the same `fetch`.
  const chatRequest = mockFetch.mock.calls.findLast(([input]) =>
    String(input).endsWith('/chat/completions'),
  ) as unknown as [string, RequestInit];
  expect(chatRequest[1].signal?.aborted).toBe(true);
};

/** Stores messages like `useHistory`: only finished answers are saved. */
const Panel = () => {
  const [chat, setChat] = useState({
    id: 'panel',
    messages: [textMessage('q1', 'user', 'question 1')],
    sync: false,
    usingParameters: false,
    provider: { baseURL: 'https://custom.example/v1', modelId: 'model-a' },
  } as unknown as ChatData);
  const save = (message: ChatMessage) =>
    setChat((prev) => ({ ...prev, messages: [...prev.messages, message] }));
  return (
    <>
      <button onClick={() => save(textMessage('a1', 'assistant', 'answer 1'))}>
        store late answer
      </button>
      <button onClick={() => setChat((prev) => ({ ...prev, messages: [] }))}>
        clear in another tab
      </button>
      <ChatCard project={null} chat={chat} onSaveMessage={save} />
    </>
  );
};

const shownMessages = () =>
  screen.queryAllByRole('listitem').map(({ textContent }) => textContent);

/** The card draws at most every 100 ms, so this waits for the last change. */
const settledMessages = async () => {
  await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
  return shownMessages();
};

const renderPanel = async () => {
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={createMockEnvironment()}>
          <Suspense fallback={null}>
            <Panel />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
  });
  await waitFor(() => expect(mockFetch).toHaveBeenCalled());
};

const askAndReceive = async (partialAnswer: string) => {
  await renderPanel();
  await userEvent.click(screen.getByText('send'));
  await waitFor(() => expect(answer).toBeDefined());
  streamAnswer(partialAnswer);
  await screen.findByText(partialAnswer);
};

describe('ChatCard messages', () => {
  beforeEach(() => {
    answer = undefined;
    mockFetch.mockClear();
    vi.stubGlobal('fetch', mockFetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps the answer being streamed when a late answer is stored', async () => {
    await askAndReceive('answer');

    await userEvent.click(screen.getByText('store late answer'));
    expect(await settledMessages()).toEqual([
      'question 1',
      'question 2',
      'answer 1',
      'answer',
    ]);

    streamAnswer(' 2', 'stop');
    answer?.close();
    await screen.findByText('answer 2');
    expect(await settledMessages()).toEqual([
      'question 1',
      'question 2',
      'answer 1',
      'answer 2',
    ]);
  });

  it('adds no empty answer when a request is stopped before its first word', async () => {
    await renderPanel();
    await userEvent.click(screen.getByText('send'));
    await waitFor(() => expect(answer).toBeDefined());
    expect(await settledMessages()).toEqual(['question 1', 'question 2']);

    await stopRequest();
    await userEvent.click(screen.getByText('store late answer'));

    expect(await settledMessages()).toEqual([
      'question 1',
      'question 2',
      'answer 1',
    ]);
  });

  it('shows no messages when another tab cleared the chat', async () => {
    await renderPanel();
    expect(await settledMessages()).toEqual(['question 1']);

    await userEvent.click(screen.getByText('clear in another tab'));

    expect(await settledMessages()).toEqual([]);
  });

  it('keeps the answer being streamed when another tab cleared the chat', async () => {
    await askAndReceive('answer');

    await userEvent.click(screen.getByText('clear in another tab'));

    expect(await settledMessages()).toEqual(['answer']);
  });

  it('keeps a stopped answer when a late answer is stored', async () => {
    await askAndReceive('partial');

    await stopRequest();
    await userEvent.click(screen.getByText('store late answer'));

    expect(await settledMessages()).toEqual([
      'question 1',
      'question 2',
      'answer 1',
      'partial',
    ]);
  });
});
