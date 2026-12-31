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

const tokenOf = async (owner: string, id: string) =>
  (await reload()).getChatHistoryCache(owner).get(id)?.chats[0].provider.apiKey;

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

/** Delivers at once. Each `reload` is a tab of its own. */
class TestChannel extends EventTarget {
  static tabs = new Set<TestChannel>();
  constructor() {
    super();
    TestChannel.tabs.add(this);
  }
  postMessage(data: string) {
    TestChannel.tabs.forEach((tab) => {
      if (tab !== this)
        tab.dispatchEvent(new MessageEvent('message', { data }));
    });
  }
}

beforeEach(() => {
  TestChannel.tabs.clear();
  vi.stubGlobal('BroadcastChannel', TestChannel);
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

  it('keeps the token of a chat for a reload of the tab only', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OWNER).set('a', chatOf('a', 1));

    expect(JSON.stringify({ ...localStorage })).not.toContain('token');
    expect(await tokenOf(OWNER, 'a')).toBe('token');

    // What another tab has.
    sessionStorage.clear();
    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(await tokenOf(OWNER, 'a')).toBeUndefined();
  });

  it('gives a token only to the deployment it was chosen for', async () => {
    const { getChatHistoryCache } = await reload();
    getChatHistoryCache(OWNER).set('a', chatOf('a', 1));

    // Another tab chose another deployment for the same chat.
    const key = keyOf(OWNER);
    localStorage.setItem(
      key,
      localStorage
        .getItem(key)!
        .replace('"deploymentId":"d"', '"deploymentId":"other"'),
    );

    expect(await tokenOf(OWNER, 'a')).toBeUndefined();
  });

  it('forgets the tokens at sign-out and stores none after it', async () => {
    const { getChatHistoryCache, removeChatTokens } = await reload();
    const cache = getChatHistoryCache(OWNER);
    cache.set('a', chatOf('a', 1));

    removeChatTokens(OWNER);
    // An answer that is still arriving.
    cache.set('a', chatOf('a', 2));

    expect(JSON.stringify({ ...sessionStorage })).not.toContain('token');
    expect(await historyOf(OWNER)).toEqual(['a']);
  });

  it('forgets the tokens of the account that signs out in another tab', async () => {
    const here = await reload();
    // This tab has not opened a chat of the account yet.
    const other = await reload();
    const tokenKey = `backendaiwebui.cache.chat_tokens.${OWNER}`;
    here.getChatHistoryCache(OWNER).set('a', chatOf('a', 1));

    other.removeChatTokens(OTHER_OWNER);
    here.getChatHistoryCache(OWNER).set('a', chatOf('a', 2));
    expect(sessionStorage.getItem(tokenKey)).not.toBeNull();

    here.removeChatTokens(OWNER);
    other.getChatHistoryCache(OWNER).set('a', chatOf('a', 3));
    expect(sessionStorage.getItem(tokenKey)).toBeNull();
  });

  it('removes at sign-in the history without an account and the tokens of others', async () => {
    const old = chatOf('old', 1);
    localStorage.setItem(SHARED_KEY, JSON.stringify([['old', old]]));
    const { getChatHistoryCache, prepareChatHistoryFor } = await reload();
    getChatHistoryCache(OWNER).set('a', chatOf('a', 1));
    getChatHistoryCache(OTHER_OWNER).set('b', chatOf('b', 1));

    prepareChatHistoryFor('user-a');

    expect(localStorage.getItem(SHARED_KEY)).toBeNull();
    expect(JSON.stringify({ ...localStorage })).not.toContain('token');
    expect(await historyOf(OWNER)).toEqual(['a']);
    expect(await tokenOf(OWNER, 'a')).toBe('token');
    expect(await historyOf(OTHER_OWNER)).toEqual(['b']);
    expect(await tokenOf(OTHER_OWNER, 'b')).toBeUndefined();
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
