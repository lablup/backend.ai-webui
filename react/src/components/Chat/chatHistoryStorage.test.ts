/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatHistoryData } from './ChatHistory';

const SHARED_KEY = 'backendaiwebui.cache.chat_history';
const OWNER = 'https://server.example|user-a';
const OTHER_OWNER = 'https://server.example|user-b';
const THIRD_OWNER = 'https://server.example|user-c';
const keyOf = (owner: string) => `${SHARED_KEY}.${owner}`;

/** `day` orders the chats: a higher one was used later. */
const chatOf = (id: string, day: number, text = 'hello') =>
  ({
    id,
    label: `Chat ${id}`,
    updatedAt: new Date(Date.UTC(2026, 0, day)).toISOString(),
    chats: [
      {
        id: `/chat/${id}`,
        provider: { basePath: 'v1', deploymentId: 'd', apiKey: 'token' },
        messages: [{ id: 'm1', role: 'user', parts: [{ type: 'text', text }] }],
      },
    ],
  }) as unknown as ChatHistoryData;

/** What a reload gives: the module starts over and reads localStorage. */
const reload = async () => {
  vi.resetModules();
  return import('./chatHistoryStorage');
};
const historyOf = async (owner: string) =>
  (await reload())
    .getChatHistoryCache(owner)
    .getAll()
    .map(({ id }) => id);

/** Refuses to hold more than `room` characters. */
const limitStorageTo = (room: number) => {
  const { setItem } = Storage.prototype;
  return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    const used = Object.keys(this)
      .filter((other) => other !== key)
      .reduce((sum, other) => sum + (this.getItem(other)?.length ?? 0), 0);
    if (used + value.length > room) {
      throw new DOMException('Full.', 'QuotaExceededError');
    }
    setItem.call(this, key, value);
  });
};

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('chat history storage', () => {
  it('gives each account its own history', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OWNER).set('a', chatOf('a', 1));
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 2));

    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
  });

  it('names an account by server and user', async () => {
    const { getChatHistoryOwner } = await reload();

    expect(getChatHistoryOwner('https://server.example/', 'user-a')).toBe(
      OWNER,
    );
    expect(getChatHistoryOwner('https://server.example/api/', 'user-a')).toBe(
      'https://server.example/api|user-a',
    );
  });

  it('keeps the chats of an act-as tab apart, for each admin', async () => {
    const ownerFor = async (actorId?: string) => {
      const { getChatHistoryOwner } = await reload();
      const target = { userId: 'user-a', email: 'a@b.c', name: 'A', actorId };
      sessionStorage.setItem('backendaiwebui.actAs', JSON.stringify(target));
      return getChatHistoryOwner('https://server.example', 'user-a');
    };

    expect(await ownerFor('admin-1')).toBe(`${OWNER}|act-as|admin-1`);
    expect(await ownerFor('admin-2')).toBe(`${OWNER}|act-as|admin-2`);
    sessionStorage.clear();
  });

  it('removes the entry from before accounts had their own, tokens included', async () => {
    localStorage.setItem(SHARED_KEY, JSON.stringify([['a', chatOf('a', 1)]]));

    expect(await historyOf(OWNER)).toEqual([]);

    expect(localStorage.getItem(SHARED_KEY)).toBeNull();
    expect(JSON.stringify({ ...localStorage })).not.toContain('token');
  });

  it('starts empty when the stored history cannot be read', async () => {
    localStorage.setItem(keyOf(OWNER), '{broken');

    expect(await historyOf(OWNER)).toEqual([]);
  });

  it('makes room with the least recently used account', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 3));
    getChatHistoryCache(THIRD_OWNER).set('c', chatOf('c', 2));
    limitStorageTo(1_000);

    const error = getChatHistoryCache(OWNER).set(
      'a',
      chatOf('a', 4, 'A'.repeat(300)),
    );

    expect(error).toBeUndefined();
    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
    expect(await historyOf(THIRD_OWNER)).toEqual([]);
  });

  it('keeps the other accounts when removing them does not help', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1));
    limitStorageTo(1_000);
    const cache = getChatHistoryCache(OWNER);

    const error = cache.set('a', chatOf('a', 2, 'A'.repeat(5_000)));

    expect(error).toMatchObject({ name: 'QuotaExceededError' });
    expect(cache.get('a')).toBeDefined();
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
  });

  it('goes on in memory when storage is blocked', async () => {
    const { getChatHistoryCache, removeStoredChatTokens } = await reload();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked.', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked.', 'SecurityError');
    });
    const cache = getChatHistoryCache(OWNER);

    expect(cache.set('a', chatOf('a', 1))).toBeDefined();
    expect(cache.get('a')).toEqual(chatOf('a', 1));
    expect(removeStoredChatTokens).not.toThrow();
  });

  it('keeps the chats without their tokens after a logout', async () => {
    const { getChatHistoryCache, removeStoredChatTokens } = await reload();
    const cache = getChatHistoryCache(OWNER);
    cache.set('a', chatOf('a', 1));
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1));
    localStorage.setItem(SHARED_KEY, JSON.stringify([['c', chatOf('c', 1)]]));
    localStorage.setItem(keyOf(THIRD_OWNER), '[["broken", {}]]');

    removeStoredChatTokens();
    // An answer that finishes before the page reloads.
    cache.set('a', chatOf('a', 2));

    expect(JSON.stringify({ ...localStorage })).not.toContain('token');
    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
  });
});
