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
const limitStorageTo = (room: number, errorName = 'QuotaExceededError') => {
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
      throw new DOMException('Full.', errorName);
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

  it('stores a chat without its token, which stays in memory', async () => {
    const { getChatHistoryCache } = await reload();
    const cache = getChatHistoryCache(OWNER);
    cache.set('a', chatOf('a', 1));

    expect(cache.get('a')?.chats[0].provider.apiKey).toBe('token');
    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(JSON.stringify({ ...localStorage })).not.toContain('token');
  });

  it('starts empty when the stored history cannot be read', async () => {
    localStorage.setItem(keyOf(OWNER), '{broken');

    expect(await historyOf(OWNER)).toEqual([]);

    localStorage.setItem(
      keyOf(OWNER),
      '[1,null,["a",{}],["b",{"chats":[null]}],["c",{"chats":[{"id":"p"}]}]]',
    );
    expect(await historyOf(OWNER)).toEqual([]);
  });

  it.each(['QuotaExceededError', 'NS_ERROR_DOM_QUOTA_REACHED'])(
    'makes room with the least recently used account (%s)',
    async (errorName) => {
      const { getChatHistoryCache } = await reload();
      getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 3));
      getChatHistoryCache(THIRD_OWNER).set('c', chatOf('c', 2));
      limitStorageTo(800, errorName);

      const error = getChatHistoryCache(OWNER).set(
        'a',
        chatOf('a', 4, 'A'.repeat(300)),
      );

      expect(error).toBeUndefined();
      expect(await historyOf(OWNER)).toEqual(['a']);
      expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
      expect(await historyOf(THIRD_OWNER)).toEqual([]);
    },
  );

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

  it('leaves the other accounts alone when the error is not a full storage', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1));
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('Failed.', 'UnknownError');
      });

    const error = getChatHistoryCache(OWNER).set('a', chatOf('a', 2));
    setItem.mockRestore();

    expect(error).toMatchObject({ name: 'UnknownError' });
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
  });

  it('still makes room after an error that is not a full storage', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1));
    const cache = getChatHistoryCache(OWNER);
    const errorNames = ['QuotaExceededError', 'UnknownError'];
    const { setItem } = Storage.prototype;
    const refused = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (this: Storage, key, value) {
        const name = this === localStorage && errorNames.shift();
        if (name) throw new DOMException('Failed.', name);
        setItem.call(this, key, value);
      });
    cache.set('a', chatOf('a', 2));
    refused.mockRestore();
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);

    limitStorageTo(800);

    expect(cache.set('a', chatOf('a', 3, 'A'.repeat(500)))).toBeUndefined();
  });

  it('goes on in memory when storage is blocked', async () => {
    const { getChatHistoryCache } = await reload();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked.', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked.', 'SecurityError');
    });
    const cache = getChatHistoryCache(OWNER);

    expect(cache.set('a', chatOf('a', 1))).toBeDefined();
    expect(cache.get('a')).toEqual(chatOf('a', 1));
  });

  it('makes room again only for a history that is smaller than the refused one', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1, 'B'.repeat(400)));
    limitStorageTo(1_000);
    const cache = getChatHistoryCache(OWNER);
    const large = chatOf('a', 2, 'A'.repeat(5_000));
    cache.set('a', large);

    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');
    expect(cache.set('a', large)).toBeDefined();
    expect(removeItem).not.toHaveBeenCalled();

    expect(cache.set('a', chatOf('a', 3, 'A'.repeat(400)))).toBeUndefined();
    expect(await historyOf(OWNER)).toEqual(['a']);
  });
});
