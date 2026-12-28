/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useHistory } from './ChatHistory';
import type { ChatMessage } from './ChatModel';
import {
  getChatHistoryCache,
  type ChatHistoryCache,
} from './chatHistoryStorage';
import { act, renderHook } from '@testing-library/react';

const { warning, navigate, buildProjectPath, t } = vi.hoisted(() => ({
  warning: vi.fn(),
  navigate: vi.fn(),
  buildProjectPath: (path: string) => path,
  t: (key: string) => key,
}));

vi.mock('../../app-shim', () => {
  const app = { message: { warning } };
  return { App: { useApp: () => app } };
});
vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: vi.fn(),
  useWebUINavigate: () => navigate,
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => buildProjectPath,
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t }),
}));

const provider = { basePath: 'v1' };

/** Every write fails, as in a browser that is full. */
const createRefusingCache = async (): Promise<ChatHistoryCache> => {
  vi.resetModules();
  const { getChatHistoryCache } = await import('./chatHistoryStorage');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full.', 'QuotaExceededError');
  });
  return getChatHistoryCache('https://server.example|user-a');
};

describe('useHistory', () => {
  beforeEach(() => {
    localStorage.clear();
    warning.mockClear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps its functions between renders when nothing changed', async () => {
    const cache = await createRefusingCache();
    const { result, rerender } = renderHook(() =>
      useHistory(cache, '', provider),
    );
    const before = result.current;

    rerender();

    expect(result.current).not.toBe(before);
    expect(result.current.renameChat).toBe(before.renameChat);
    expect(result.current.removeHistory).toBe(before.removeHistory);
    expect(result.current.saveChatMessage).toBe(before.saveChatMessage);
  });

  it('tells once that a chat cannot be stored, and goes on in memory', async () => {
    const cache = await createRefusingCache();
    const { result } = renderHook(() => useHistory(cache, '', provider));
    const { id, chats } = result.current.chat!;

    act(() => result.current.updateChatData(chats[0].id, { sync: false }));
    act(() => result.current.renameChat('My chat'));

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalledWith('chatui.HistoryCannotBeStored');
    expect(result.current.chat).toMatchObject({ id, label: 'My chat' });
    expect(result.current.history.map((item) => item.id)).toEqual([id]);
  });
});

const cache = getChatHistoryCache('https://server.example|user-a');

const textMessage = (
  id: string,
  role: ChatMessage['role'],
  text: string,
): ChatMessage => ({ id, role, parts: [{ type: 'text', text }] });

const question = textMessage('m1', 'user', 'hello');
const answer = textMessage('m2', 'assistant', 'hi there');

const renderHistory = (id: string) =>
  renderHook(() =>
    useHistory(cache, id, { basePath: 'v1', modelId: 'model-a' }),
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
  cache.get(chatId)?.chats[panelIndex].messages.map(({ id }) => id);

describe('useHistory changes', () => {
  beforeEach(() => {
    navigate.mockClear();
  });

  it('keeps an answer saved just before a setting changes', () => {
    const { result, stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.updateChatData(panelId, { provider: { modelId: 'model-b' } });
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(cache.get(chatId)?.chats[0].provider.modelId).toBe('model-b');
    expect(result.current.chat).toEqual(cache.get(chatId));
  });

  it('keeps an answer saved just before the chat is renamed', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.renameChat('My chat');
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(cache.get(chatId)?.label).toBe('My chat');
  });

  it('keeps an answer saved just before a panel is added', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.addChatData(panelId);
    });

    expect(cache.get(chatId)?.chats).toHaveLength(2);
    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(storedMessageIds(chatId, 1)).toEqual([]);
  });

  it('starts an added panel from the setting the source panel has just been given', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.updateChatData(panelId, { provider: { modelId: 'model-b' } });
      stale.addChatData(panelId);
    });

    expect(cache.get(chatId)?.chats[1].provider.modelId).toBe('model-b');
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

    expect(cache.get(chatId)?.chats.map(({ id }) => id)).toEqual([panelId]);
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

    expect(cache.get(id)?.label).toBe('Review this file');
  });

  it('stores a new chat on its first change and opens its own URL', () => {
    const { result } = renderHistory('new');
    const { id, chats } = result.current.chat!;
    expect(cache.get(id)).toBeUndefined();

    act(() => result.current.updateChatData(chats[0].id, { sync: false }));

    expect(cache.get(id)?.chats[0].sync).toBe(false);
    expect(navigate).toHaveBeenCalledWith(`chat/${id}`, {
      replace: true,
    });
  });

  it('shows an answer that lands after the page was left and opened again', () => {
    const { unmount, stale, panelId, chatId } = setupStoredChat();
    unmount();
    const { result: reopened } = renderHistory(chatId);
    const { result: other } = renderHistory('new');
    const otherChatId = other.current.chat!.id;
    const otherAccountCache = getChatHistoryCache(
      'https://server.example|user-b',
    );
    const { result: otherAccount } = renderHook(() =>
      useHistory(otherAccountCache, 'new', provider),
    );

    act(() => stale.saveChatMessage(panelId, answer));

    expect(
      reopened.current.chat?.chats[0].messages.map(({ id }) => id),
    ).toEqual(['m1', 'm2']);
    expect(reopened.current.chat).toEqual(cache.get(chatId));
    expect(other.current.chat?.id).toBe(otherChatId);
    expect(otherAccount.current.history).toEqual([]);
  });

  it('does not bring back a chat removed from the history', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.removeHistory(chatId);
      stale.updateChatData(panelId, { sync: false });
    });

    expect(cache.get(chatId)).toBeUndefined();
  });
});
