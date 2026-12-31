/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatMessage } from '../../../../components/Chat/ChatModel';
import { useHistory } from './ChatHistory';
import { createChatHistoryStore } from './chatHistoryStore';
import { act, renderHook } from '@testing-library/react';
import 'fake-indexeddb/auto';

const mockNavigate = vi.fn();

vi.mock('../../../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({}),
  useWebUINavigate: () => mockNavigate,
}));
vi.mock('../../../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/project/default/${path}`,
}));

const textMessage = (
  id: string,
  role: ChatMessage['role'],
  text: string,
): ChatMessage => ({ id, role, parts: [{ type: 'text', text }] });

const question = textMessage('m1', 'user', 'hello');
const answer = textMessage('m2', 'assistant', 'hi there');

const store = createChatHistoryStore('https://server.example|user');

const renderHistory = (id: string) =>
  renderHook(() =>
    useHistory(store, id, { basePath: 'v1', modelId: 'model-a' }),
  );

/**
 * A chat whose question is stored. `stale` holds the callbacks of the render
 * that has not seen anything saved afterwards.
 */
const setupStoredChat = () => {
  const { result, unmount } = renderHistory('new');
  const panelId = result.current.chat!.chats[0].id;
  act(() => result.current.saveChatMessage(panelId, question));
  const stale = result.current;
  return { result, unmount, stale, panelId, chatId: stale.chat!.id };
};

const storedMessageIds = (chatId: string, panelIndex = 0) =>
  store.get(chatId)?.chats[panelIndex].messages.map(({ id }) => id);

describe('useHistory', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('keeps an answer saved just before a setting changes', () => {
    const { result, stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.updateChatData(panelId, { provider: { modelId: 'model-b' } });
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(store.get(chatId)?.chats[0].provider.modelId).toBe('model-b');
    expect(result.current.chat).toEqual(store.get(chatId));
  });

  it('keeps an answer saved just before the chat is renamed', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.renameChat('My chat');
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(store.get(chatId)?.label).toBe('My chat');
  });

  it('keeps an answer saved just before a panel is added', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.addChatData(panelId);
    });

    expect(store.get(chatId)?.chats).toHaveLength(2);
    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(storedMessageIds(chatId, 1)).toEqual([]);
  });

  it('starts an added panel from the setting the source panel has just been given', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.updateChatData(panelId, { provider: { modelId: 'model-b' } });
      stale.addChatData(panelId);
    });

    expect(store.get(chatId)?.chats[1].provider.modelId).toBe('model-b');
  });

  it('keeps an answer saved just before another panel is removed', () => {
    const { result, panelId, chatId } = setupStoredChat();
    act(() => result.current.addChatData(panelId));
    const stale = result.current;
    const otherPanelId = stale.chat!.chats[1].id;

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.removeChatData(otherPanelId);
    });

    expect(store.get(chatId)?.chats.map(({ id }) => id)).toEqual([panelId]);
    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
  });

  it('clears only the chosen panel and keeps an answer just saved in another', () => {
    const { result, panelId, chatId } = setupStoredChat();
    act(() => result.current.addChatData(panelId));
    const otherPanelId = result.current.chat!.chats[1].id;
    act(() => result.current.saveChatMessage(otherPanelId, question));
    const stale = result.current;

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.clearChatMessage(otherPanelId);
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(storedMessageIds(chatId, 1)).toEqual([]);
  });

  it('titles a chat with the first non-empty line of its first message', () => {
    const { result } = renderHistory('new');
    const { id, chats } = result.current.chat!;
    const longQuestion = textMessage(
      'm1',
      'user',
      '\n  \r\n  Review this file \r\nline 2\nline 3',
    );

    act(() => result.current.saveChatMessage(chats[0].id, longQuestion));
    act(() => result.current.saveChatMessage(chats[0].id, answer));

    expect(store.get(id)?.label).toBe('Review this file');
  });

  it('stores a new chat on its first change and opens its own URL', () => {
    const { result } = renderHistory('new');
    const { id, chats } = result.current.chat!;
    expect(store.get(id)).toBeUndefined();

    act(() => result.current.updateChatData(chats[0].id, { sync: false }));

    expect(store.get(id)?.chats[0].sync).toBe(false);
    expect(mockNavigate).toHaveBeenCalledWith(`/project/default/chat/${id}`, {
      replace: true,
    });
  });

  it('shows an answer that lands after the page was left and opened again', () => {
    const { unmount, stale, panelId, chatId } = setupStoredChat();
    unmount();
    const { result: reopened } = renderHistory(chatId);
    const { result: other } = renderHistory('new');
    const otherChatId = other.current.chat!.id;

    act(() => stale.saveChatMessage(panelId, answer));

    expect(
      reopened.current.chat?.chats[0].messages.map(({ id }) => id),
    ).toEqual(['m1', 'm2']);
    expect(reopened.current.chat).toEqual(store.get(chatId));
    expect(other.current.chat?.id).toBe(otherChatId);
  });

  it('does not bring back a chat removed from the history', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.removeHistory(chatId);
      stale.updateChatData(panelId, { sync: false });
    });

    expect(store.get(chatId)).toBeUndefined();
  });
});
