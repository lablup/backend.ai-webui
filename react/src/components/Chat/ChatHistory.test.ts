/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  createLocalStorageCache,
  getChatById,
  useHistory,
} from './ChatHistory';
import type { ChatMessage } from './ChatModel';
import { act, renderHook } from '@testing-library/react';

const mockNavigate = vi.fn();

vi.mock('../../hooks', () => ({ useWebUINavigate: () => mockNavigate }));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/project/default/${path}`,
}));

const textMessage = (
  id: string,
  role: ChatMessage['role'],
  text: string,
): ChatMessage => ({ id, role, parts: [{ type: 'text', text }] });

const question = textMessage('m1', 'user', 'hello');
const answer = textMessage('m2', 'assistant', 'hi there');

const renderHistory = (id: string) =>
  renderHook(() => useHistory(id, { basePath: 'v1', modelId: 'model-a' }));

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
  getChatById(chatId)?.chats[panelIndex].messages.map(({ id }) => id);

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
    expect(getChatById(chatId)?.chats[0].provider.modelId).toBe('model-b');
    expect(result.current.chat).toEqual(getChatById(chatId));
  });

  it('keeps an answer saved just before the chat is renamed', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.renameChat('My chat');
    });

    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(getChatById(chatId)?.label).toBe('My chat');
  });

  it('keeps an answer saved just before a panel is added', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.saveChatMessage(panelId, answer);
      stale.addChatData(panelId);
    });

    expect(getChatById(chatId)?.chats).toHaveLength(2);
    expect(storedMessageIds(chatId)).toEqual(['m1', 'm2']);
    expect(storedMessageIds(chatId, 1)).toEqual([]);
  });

  it('starts an added panel from the setting the source panel has just been given', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.updateChatData(panelId, { provider: { modelId: 'model-b' } });
      stale.addChatData(panelId);
    });

    expect(getChatById(chatId)?.chats[1].provider.modelId).toBe('model-b');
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

    expect(getChatById(chatId)?.chats.map(({ id }) => id)).toEqual([panelId]);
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

    expect(getChatById(id)?.label).toBe('Review this file');
  });

  it('stores a new chat on its first change and opens its own URL', () => {
    const { result } = renderHistory('new');
    const { id, chats } = result.current.chat!;
    expect(getChatById(id)).toBeUndefined();

    act(() => result.current.updateChatData(chats[0].id, { sync: false }));

    expect(getChatById(id)?.chats[0].sync).toBe(false);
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
    expect(reopened.current.chat).toEqual(getChatById(chatId));
    expect(other.current.chat?.id).toBe(otherChatId);
  });

  it('does not bring back a chat removed from the history', () => {
    const { stale, panelId, chatId } = setupStoredChat();

    act(() => {
      stale.removeHistory(chatId);
      stale.updateChatData(panelId, { sync: false });
    });

    expect(getChatById(chatId)).toBeUndefined();
  });
});

interface Entry {
  updatedAt: string;
  parts: Array<Record<string, unknown>>;
}

const quotaError = () => {
  const error = new Error('The quota has been exceeded.');
  error.name = 'QuotaExceededError';
  return error;
};

const entry = (updatedAt: string, payloadChars = 8): Entry => ({
  updatedAt,
  parts: [
    { type: 'text', text: 'hello' },
    {
      type: 'file',
      url: `data:image/png;base64,${'A'.repeat(payloadChars)}`,
      mediaType: 'image/png',
      filename: 'shot.png',
    },
  ],
});

const oldestFirst = (a: Entry, b: Entry) =>
  new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();

type SetItemMock = ReturnType<
  typeof vi.fn<(key: string, value: string) => void>
>;

const lastWrittenValue = (setItem: SetItemMock) =>
  setItem.mock.calls.at(-1)?.[1] as string;

describe('createLocalStorageCache persistence', () => {
  let setItem: SetItemMock;
  let removeItem: ReturnType<typeof vi.fn<(key: string) => void>>;

  beforeEach(() => {
    localStorage.clear();
    setItem = vi.fn<(key: string, value: string) => void>();
    removeItem = vi.fn<(key: string) => void>();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(setItem);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(removeItem);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stores the full payload while it fits', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);

    expect(cache.set('a', entry('2026-01-01T00:00:00.000Z'))).toEqual({
      status: 'ok',
      unpersistedKeys: [],
    });
    expect(lastWrittenValue(setItem)).toContain(
      'data:image/png;base64,AAAAAAAA',
    );
  });

  it('drops inlined attachments when the quota is exceeded', () => {
    setItem.mockImplementation((_key: string, value: string) => {
      if (value.includes('data:')) {
        throw quotaError();
      }
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);

    const result = cache.set('a', entry('2026-01-01T00:00:00.000Z'));

    expect(result).toEqual({
      status: 'attachments-dropped',
      unpersistedKeys: [],
    });
    const persisted = JSON.parse(lastWrittenValue(setItem));
    expect(persisted[0][1].parts[1]).toEqual({
      type: 'file',
      url: '',
      mediaType: 'image/png',
      filename: 'shot.png',
    });
    // The live copy keeps the payload so the open conversation still renders.
    expect(cache.get('a')?.parts[1].url).toBe('data:image/png;base64,AAAAAAAA');
  });

  it('drops inlined attachments once they exceed the size budget, before the browser throws', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);

    const result = cache.set('a', entry('2026-01-01T00:00:00.000Z', 2_100_000));

    expect(result.status).toBe('attachments-dropped');
    expect(lastWrittenValue(setItem)).not.toContain('data:');
  });

  it('leaves the least recently updated entries out of the stored copy, but keeps them in memory', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('old', entry('2026-01-01T00:00:00.000Z'));
    cache.set('mid', entry('2026-01-02T00:00:00.000Z'));

    // Only a single remaining entry fits from now on.
    setItem.mockImplementation((_key: string, value: string) => {
      if (JSON.parse(value).length > 1) {
        throw quotaError();
      }
    });

    const result = cache.set('new', entry('2026-01-03T00:00:00.000Z'));

    expect(result).toEqual({
      status: 'entries-unpersisted',
      unpersistedKeys: ['old', 'mid'],
    });
    expect(
      JSON.parse(lastWrittenValue(setItem)).map(([key]: [string]) => key),
    ).toEqual(['new']);
    // The history sidebar must not lose conversations mid-session.
    expect(cache.getAll().map(({ id }) => id)).toEqual(['old', 'mid', 'new']);
  });

  it('leaves out only the attachment that does not fit', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('old', entry('2026-01-01T00:00:00.000Z'));

    const result = cache.set(
      'new',
      entry('2026-01-02T00:00:00.000Z', 2_100_000),
    );

    expect(result.status).toBe('attachments-dropped');
    const stored = new Map<string, Entry>(
      JSON.parse(lastWrittenValue(setItem)),
    );
    expect(stored.get('old')?.parts[1].url).toContain('data:image/png');
    expect(stored.get('new')?.parts[1].url).toBe('');
  });

  it('leaves out only the large image of an entry that also holds a small one', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    const small = entry('2026-01-01T00:00:00.000Z').parts;
    const large = entry('2026-01-01T00:00:00.000Z', 2_100_000).parts;

    expect(
      cache.set('a', {
        updatedAt: '2026-01-01T00:00:00.000Z',
        parts: [...small, ...large, ...small],
      }).status,
    ).toBe('attachments-dropped');
    const [[, stored]] = JSON.parse(lastWrittenValue(setItem));
    expect(
      stored.parts
        .filter((part: Entry['parts'][number]) => part.type === 'file')
        .map((part: Entry['parts'][number]) => part.url),
    ).toEqual([small[1].url, '', small[1].url]);
  });

  it('leaves out attachments before entries when the browser has less room than the budget', () => {
    setItem.mockImplementation((_key, value) => {
      if (value.length > 1_500_000) throw quotaError();
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    const text = (updatedAt: string, chars: number, imageChars?: number) => ({
      updatedAt,
      parts: [
        { type: 'text', text: 'A'.repeat(chars) },
        ...(imageChars ? [entry(updatedAt, imageChars).parts[1]] : []),
      ],
    });
    cache.set('old', text('2026-01-01T00:00:00.000Z', 700_000));

    expect(
      cache.set('new', text('2026-01-02T00:00:00.000Z', 750_000, 400_000)),
    ).toEqual({ status: 'attachments-dropped', unpersistedKeys: [] });
    expect(
      JSON.parse(lastWrittenValue(setItem)).map(([key]: [string]) => key),
    ).toEqual(['old', 'new']);
  });

  it('leaves out an oversized entry rather than the smaller ones around it', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    const oversized: Entry = {
      updatedAt: '2026-01-02T00:00:00.000Z',
      parts: [{ type: 'text', text: 'A'.repeat(2_100_000) }],
    };
    cache.set('small', entry('2026-01-01T00:00:00.000Z'));
    expect(cache.set('oversized', oversized).status).toBe('failed');

    expect(cache.set('new', entry('2026-01-03T00:00:00.000Z'))).toEqual({
      status: 'entries-unpersisted',
      unpersistedKeys: ['oversized'],
    });
    expect(
      JSON.parse(lastWrittenValue(setItem)).map(([key]: [string]) => key),
    ).toEqual(['small', 'new']);
  });

  it('stores left-out entries and attachments again once a delete makes room', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    const text = (updatedAt: string): Entry => ({
      updatedAt,
      parts: [{ type: 'text', text: 'A'.repeat(900_000) }],
    });
    cache.set('image', entry('2026-01-01T00:00:00.000Z', 300_000));
    cache.set('b', text('2026-01-02T00:00:00.000Z'));
    expect(cache.set('c', text('2026-01-03T00:00:00.000Z')).status).toBe(
      'attachments-dropped',
    );
    expect(cache.set('d', text('2026-01-04T00:00:00.000Z'))).toEqual({
      status: 'entries-unpersisted',
      unpersistedKeys: ['b'],
    });

    cache.delete('d');
    expect(cache.delete('c')).toEqual({ status: 'ok', unpersistedKeys: [] });
    const stored = new Map<string, Entry>(
      JSON.parse(lastWrittenValue(setItem)),
    );
    expect(Array.from(stored.keys())).toEqual(['image', 'b']);
    expect(stored.get('image')?.parts[1].url).toContain('data:image/png');
  });

  it('never throws out of set(), and keeps the stored copy when nothing fits', () => {
    setItem.mockImplementation(() => {
      throw quotaError();
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);

    expect(() =>
      cache.set('a', entry('2026-01-01T00:00:00.000Z')),
    ).not.toThrow();
    expect(cache.set('b', entry('2026-01-02T00:00:00.000Z'))).toEqual({
      status: 'failed',
      unpersistedKeys: [],
    });
    // A previously persisted, still-valid copy is never wiped.
    expect(removeItem).not.toHaveBeenCalled();
    expect(cache.getAll().map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('keeps the full payload path after a write failure that stored nothing', () => {
    setItem.mockImplementation(() => {
      throw quotaError();
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);

    expect(cache.set('a', entry('2026-01-01T00:00:00.000Z')).status).toBe(
      'failed',
    );

    // Storage recovers: the next write must retry the full payload rather than
    // reporting `ok` while silently storing stripped attachments.
    setItem.mockImplementation(() => {});

    expect(cache.set('b', entry('2026-01-02T00:00:00.000Z'))).toEqual({
      status: 'ok',
      unpersistedKeys: [],
    });
    expect(lastWrittenValue(setItem)).toContain('data:image/png;base64,');
  });

  it('does not throw out of delete()', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('a', entry('2026-01-01T00:00:00.000Z'));

    setItem.mockImplementation(() => {
      throw quotaError();
    });

    expect(() => cache.delete('a')).not.toThrow();
    expect(cache.size()).toBe(0);
  });

  it('lets a resumed conversation back into the stored copy', () => {
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('old', entry('2026-01-01T00:00:00.000Z'));

    // Only a single entry fits from now on.
    setItem.mockImplementation((_key: string, value: string) => {
      if (JSON.parse(value).length > 1) {
        throw quotaError();
      }
    });
    expect(cache.set('new', entry('2026-01-02T00:00:00.000Z')).status).toBe(
      'entries-unpersisted',
    );

    // Resuming 'old' makes it the newest, so it is stored and 'new' is evicted.
    const result = cache.set('old', entry('2026-01-03T00:00:00.000Z'));

    expect(result).toEqual({
      status: 'entries-unpersisted',
      unpersistedKeys: ['new'],
    });
    expect(
      JSON.parse(lastWrittenValue(setItem)).map(([key]: [string]) => key),
    ).toEqual(['old']);
  });

  it('stores attachments again once the last chat is deleted', () => {
    setItem.mockImplementation((_key: string, value: string) => {
      if (value.includes('data:')) {
        throw quotaError();
      }
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('a', entry('2026-01-01T00:00:00.000Z'));

    // The UI removes chats one by one through delete(), never clear().
    cache.delete('a');
    setItem.mockImplementation(() => {});

    expect(cache.set('b', entry('2026-01-02T00:00:00.000Z'))).toEqual({
      status: 'ok',
      unpersistedKeys: [],
    });
    expect(lastWrittenValue(setItem)).toContain('data:image/png;base64,');
  });

  it('stores attachments again after clear()', () => {
    setItem.mockImplementation((_key: string, value: string) => {
      if (value.includes('data:')) {
        throw quotaError();
      }
    });
    const cache = createLocalStorageCache<Entry>('test.cache', oldestFirst);
    cache.set('a', entry('2026-01-01T00:00:00.000Z'));

    cache.clear();
    setItem.mockImplementation(() => {});

    expect(cache.set('b', entry('2026-01-02T00:00:00.000Z'))).toEqual({
      status: 'ok',
      unpersistedKeys: [],
    });
    expect(lastWrittenValue(setItem)).toContain('data:image/png;base64,');
  });
});
