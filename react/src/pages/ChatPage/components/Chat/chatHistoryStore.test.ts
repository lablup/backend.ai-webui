/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatMessage } from '../../../../components/Chat/ChatModel';
import {
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
} from '../../../../components/Chat/customEndpointKeyStore';
import type { ChatHistoryData } from './ChatHistory';
import {
  createChatHistoryStore,
  getChatHistoryOwner,
  getChatHistoryStore,
} from './chatHistoryStore';
import { waitFor } from '@testing-library/react';
import 'fake-indexeddb/auto';
import { deleteDB } from 'idb';

const DB_NAME = 'backendaiwebui.chat_history';
const OWNER = 'https://server.example|user-a';
const OTHER_OWNER = 'https://server.example|user-b';
const SHARED_KEY = 'backendaiwebui.cache.chat_history';

const image = (size: number, letter = 'A') =>
  `data:image/png;base64,${letter.repeat(size)}`;

const question = (id: string, text: string, urls: string[] = []) =>
  ({
    id,
    role: 'user',
    parts: [
      { type: 'text', text },
      ...urls.map((url) => ({
        type: 'file',
        mediaType: 'image/png',
        filename: 'shot.png',
        url,
      })),
    ],
  }) as ChatMessage;

/** `day` orders the chats: a higher one was used later. */
const chatOf = (
  id: string,
  day: number,
  messages: ChatMessage[] = [question('m1', `hello from ${id}`)],
  provider = {},
) =>
  ({
    id,
    label: `Chat ${id}`,
    updatedAt: new Date(Date.UTC(2026, 0, day)).toISOString(),
    chats: [
      {
        id: `/chat/${id}`,
        provider: { basePath: 'v1', ...provider },
        messages,
      },
    ],
  }) as unknown as ChatHistoryData;

const urlsOf = (chat?: ChatHistoryData) =>
  chat?.chats[0].messages.flatMap(({ parts }) =>
    parts.flatMap((part) => (part.type === 'file' ? part.url : [])),
  );

/** What a reload shows: a new store reads everything from the database. */
const reload = async (id?: string, owner = OWNER) => {
  const store = createChatHistoryStore(owner);
  await store.load(id);
  return store;
};
const listedIds = (store: ReturnType<typeof createChatHistoryStore>) =>
  store.getSummaries().map(({ id }) => id);

const openPageOn = (
  store: ReturnType<typeof createChatHistoryStore>,
  chatId: string,
) => {
  const onChange = vi.fn();
  store.openPage({ getActiveChatId: () => chatId, onChange });
  return onChange;
};

const quotaError = () =>
  new DOMException('The quota has been exceeded.', 'QuotaExceededError');

beforeEach(async () => {
  localStorage.clear();
  await deleteDB(DB_NAME);
});
afterEach(() => {
  setCustomEndpointApiKey('/chat/a', undefined);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('storing a chat', () => {
  it('brings chats and their attachments back after a reload, newest first', async () => {
    const store = await reload();
    const urls = [image(3_000_000), image(3_000_000, 'B')];
    const chat = chatOf('new', 2, [question('m1', 'look', urls)]);
    await store.set(chatOf('old', 1));
    expect(await store.set(chat)).toEqual({ status: 'ok' });

    const reloaded = await reload('new');

    expect(listedIds(reloaded)).toEqual(['new', 'old']);
    expect(reloaded.get('new')).toEqual(chat);
  });

  it('writes an attachment once, however many messages follow it', async () => {
    const store = await reload();
    const first = question('m1', 'look', [image(100)]);
    await store.set(chatOf('a', 1, [first]));
    const put = vi.spyOn(IDBObjectStore.prototype, 'put');

    await store.set(chatOf('a', 2, [first, question('m2', 'and now?')]));

    expect(JSON.stringify(put.mock.calls)).not.toContain('data:image');
    expect(urlsOf((await reload('a')).get('a'))).toEqual([image(100)]);
  });

  it('drops the attachments of messages that were cleared', async () => {
    const store = await reload();
    await store.set(chatOf('a', 1, [question('m1', 'look', [image(100)])]));
    await store.set(chatOf('a', 2, []));
    await store.set(chatOf('a', 3, [question('m1', 'again', [image(90)])]));

    expect(urlsOf((await reload('a')).get('a'))).toEqual([image(90)]);
  });

  it('stores an attachment that replaces another of the same length', async () => {
    const store = await reload();
    await store.set(chatOf('a', 1, [question('m1', 'look', [image(100)])]));
    await store.set(
      chatOf('a', 2, [question('m1', 'look', [image(100, 'B')])]),
    );

    expect(urlsOf((await reload('a')).get('a'))).toEqual([image(100, 'B')]);
  });

  it('stores no deployment token and keeps it for the open chat', async () => {
    const store = await reload();
    await store.set(
      chatOf('a', 1, [], { deploymentId: 'deployment', apiKey: 'token' }),
    );

    expect(store.get('a')?.chats[0].provider.apiKey).toBe('token');
    const provider = (await reload('a')).get('a')?.chats[0].provider;
    expect(provider).toEqual({ basePath: 'v1', deploymentId: 'deployment' });
  });

  it('stores the latest of several quick changes', async () => {
    const store = await reload();

    await Promise.all([
      store.set(chatOf('a', 1, [question('m1', 'first')])),
      store.set(chatOf('a', 2, [question('m1', 'second')])),
    ]);

    expect((await reload('a')).get('a')).toEqual(store.get('a'));
  });

  it('reads a chat again after a failed read', async () => {
    await (await reload()).set(chatOf('a', 1));
    const store = await reload();
    vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementationOnce(() => {
      throw new Error('The connection was closed.');
    });
    await store.load('a');
    expect(store.get('a')).toBeUndefined();

    store.retryFailedLoads();
    await store.load('a');

    expect(store.get('a')).toEqual(chatOf('a', 1));
  });

  it('reads the list again after a failed read', async () => {
    await (await reload()).set(chatOf('a', 1));
    const getAll = vi
      .spyOn(IDBObjectStore.prototype, 'getAll')
      .mockImplementation(() => {
        throw new Error('The connection was closed.');
      });
    const store = await reload();
    const onChange = openPageOn(store, 'other');
    expect(listedIds(store)).toEqual([]);

    getAll.mockRestore();
    store.retryFailedLoads();

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(listedIds(store)).toEqual(['a']);
  });

  it('keeps a newer change when the list is read again', async () => {
    await (await reload()).set(chatOf('a', 1));
    const getAll = vi
      .spyOn(IDBObjectStore.prototype, 'getAll')
      .mockImplementation(() => {
        throw new Error('The connection was closed.');
      });
    const store = await reload();
    getAll.mockRestore();
    const onChange = openPageOn(store, 'other');
    const put = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(() => {
        throw quotaError();
      });
    await store.set({ ...chatOf('a', 2), label: 'Renamed' });
    put.mockRestore();
    onChange.mockClear();

    store.retryFailedLoads();

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(store.getSummaries()[0].label).toBe('Renamed');
  });

  it('does not wait for a chat that was just removed', async () => {
    const store = await reload();
    store.set(chatOf('a', 1));
    const deleting = store.delete('a');

    expect(store.load('a')).toMatchObject({ status: 'fulfilled' });
    await deleting;
    expect(store.get('a')).toBeUndefined();
  });

  it('keeps a removed chat removed, also when a save was still waiting', async () => {
    const store = await reload();
    await Promise.all([store.set(chatOf('a', 1)), store.delete('a')]);

    const reloaded = await reload('a');
    expect(listedIds(reloaded)).toEqual([]);
    expect(reloaded.get('a')).toBeUndefined();
  });
});

describe('removing a chat', () => {
  it('does not bring it back when it was being read', async () => {
    await (await reload()).set(chatOf('a', 1));
    const store = await reload();

    const loading = store.load('a');
    const removing = store.delete('a');
    await Promise.all([loading, removing]);

    expect(store.get('a')).toBeUndefined();
    expect(listedIds(store)).toEqual([]);
  });

  it('works while localStorage is blocked', async () => {
    await (await reload()).set(chatOf('a', 1));
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked.', 'SecurityError');
    });

    const store = await reload();

    expect(store.getLoadError()).toBeUndefined();
    expect(listedIds(store)).toEqual(['a']);
    expect(await store.delete('a')).toEqual({ status: 'ok' });
  });
});

describe('accounts', () => {
  it('gives each account its own history', async () => {
    await (await reload()).set(chatOf('a', 1));
    await (await reload(undefined, OTHER_OWNER)).set(chatOf('b', 1));

    expect(listedIds(await reload('b'))).toEqual(['a']);
    expect((await reload('b')).get('b')).toBeUndefined();
    expect(listedIds(await reload(undefined, OTHER_OWNER))).toEqual(['b']);
  });

  it('keeps the localStorage history that the browser has no room for', async () => {
    const key = `${SHARED_KEY}.${OWNER}`;
    localStorage.setItem(key, JSON.stringify([['a', chatOf('a', 1)]]));
    const put = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(() => {
        throw quotaError();
      });

    const store = await reload('a');
    expect(store.get('a')).toEqual(chatOf('a', 1));
    expect(localStorage.getItem(key)).not.toBeNull();

    put.mockRestore();
    expect((await reload('a')).get('a')).toEqual(chatOf('a', 1));
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('removes a chat that is still in localStorage for good, and keeps no token there', async () => {
    const key = `${SHARED_KEY}.${OWNER}`;
    const provider = { deploymentId: 'd', apiKey: 'token' };
    localStorage.setItem(
      key,
      JSON.stringify(
        ['a', 'b'].map((id) => [id, chatOf(id, 1, undefined, provider)]),
      ),
    );
    const put = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(() => {
        throw quotaError();
      });
    const store = await reload();
    expect(localStorage.getItem(key)).toContain('Chat a');
    expect(localStorage.getItem(key)).not.toContain('token');

    await store.delete('a');
    put.mockRestore();

    expect(listedIds(await reload())).toEqual(['b']);
  });

  it('names an account by server and user', () => {
    const owner = getChatHistoryOwner('https://server.example/', 'user-a');
    expect(owner).toBe(OWNER);
    expect(getChatHistoryOwner('https://server.example', 'user-a')).toBe(owner);
    expect(getChatHistoryOwner('https://server.example:8090', 'user-a'))
      .not //
      .toBe(owner);
  });

  it('keeps the chats of an act-as tab apart, for each admin', () => {
    const actAs = (actorId: string) => {
      sessionStorage.setItem(
        'backendaiwebui.actAs',
        JSON.stringify({ userId: 'user-a', email: '', name: '', actorId }),
      );
      return getChatHistoryOwner('https://server.example', 'user-a');
    };
    const owners = [OWNER, actAs('admin-1'), actAs('admin-2')];
    sessionStorage.clear();

    expect(new Set(owners).size).toBe(3);
  });

  it('removes the entry from before accounts had their own history', () => {
    localStorage.setItem(SHARED_KEY, '[]');
    getChatHistoryStore('https://server.example|first-use');

    expect(localStorage.getItem(SHARED_KEY)).toBeNull();
  });

  it('moves the localStorage history of the account over once', async () => {
    const key = `${SHARED_KEY}.${OWNER}`;
    const stored = await reload();
    await stored.set(chatOf('newer', 5, [question('m1', 'kept')]));
    localStorage.setItem(
      key,
      JSON.stringify([
        ['a', chatOf('a', 1, [question('m1', 'look', [image(100)])])],
        ['newer', chatOf('newer', 2)],
      ]),
    );

    await reload();

    expect(localStorage.getItem(key)).toBeNull();
    const reloaded = await reload('a');
    expect(listedIds(reloaded)).toEqual(['newer', 'a']);
    expect(urlsOf(reloaded.get('a'))).toEqual([image(100)]);
    expect((await reload('newer')).get('newer')).toEqual(stored.get('newer'));
  });
});

describe('limits', () => {
  const limits = { account: 5_000, total: 9_000 };
  const withImage = (id: string, day: number, size: number) =>
    chatOf(id, day, [question('m1', 'look', [image(size)])]);

  it('removes attachments of the oldest chats before any chat', async () => {
    const store = createChatHistoryStore(OWNER, limits);
    await store.load();
    await store.set(withImage('old', 1, 1_900));
    await store.set(withImage('mid', 2, 1_900));

    expect(await store.set(withImage('new', 3, 1_900))).toEqual({
      status: 'attachments-removed',
    });

    expect(listedIds(await reload())).toEqual(['new', 'mid', 'old']);
    expect(urlsOf((await reload('old')).get('old'))).toEqual(['']);
    expect(urlsOf((await reload('mid')).get('mid'))).toEqual([image(1_900)]);
  });

  it('removes the oldest chats next, but not one that is open', async () => {
    const store = createChatHistoryStore(OWNER, limits);
    await store.load();
    const text = (id: string, day: number) =>
      chatOf(id, day, [question('m1', 'A'.repeat(2_000))]);
    const onChange = openPageOn(store, 'open');
    await store.set(text('open', 1));
    await store.set(text('old', 2));

    expect(await store.set(text('new', 3))).toEqual({
      status: 'chats-removed',
    });

    expect(listedIds(store)).toEqual(['new', 'open']);
    expect(onChange).toHaveBeenCalled();
    expect(listedIds(await reload())).toEqual(['new', 'open']);
  });

  it('removes nothing when that would not be enough', async () => {
    const store = createChatHistoryStore(OWNER, limits);
    await store.load();
    openPageOn(store, 'open');
    await store.set(withImage('old', 1, 1_000));

    await store.set(withImage('open', 2, 7_000));

    expect(urlsOf((await reload('old')).get('old'))).toEqual([image(1_000)]);
  });

  it('keeps a chat that changes while another one is stored', async () => {
    const store = createChatHistoryStore(OWNER, limits);
    await store.load();
    const text = (id: string, day: number, size: number) =>
      chatOf(id, day, [question('m1', 'A'.repeat(size))]);
    await store.set(text('left', 1, 1_500));
    await store.set(text('old', 2, 1_500));

    const saving = store.set(text('open', 3, 1_500));
    const reply = store.set(text('left', 4, 1_600));
    await Promise.all([saving, reply]);

    const reloaded = await reload('left');
    expect(listedIds(reloaded)).toEqual(['left', 'open']);
    expect(reloaded.get('left')).toEqual(text('left', 4, 1_600));
  });

  it('takes from other accounts only for the limit of all accounts', async () => {
    const other = createChatHistoryStore(OTHER_OWNER, limits);
    await other.load();
    await other.set(withImage('b1', 1, 2_000));
    await other.set(withImage('b2', 3, 2_000));
    const store = createChatHistoryStore(OWNER, limits);
    await store.load();
    await store.set(withImage('a1', 2, 2_000));

    expect(await store.set(withImage('a2', 4, 2_000))).toEqual({
      status: 'ok',
    });

    const urls = await Promise.all([
      reload('b1', OTHER_OWNER).then((reloaded) => urlsOf(reloaded.get('b1'))),
      reload('b2', OTHER_OWNER).then((reloaded) => urlsOf(reloaded.get('b2'))),
      reload('a1').then((reloaded) => urlsOf(reloaded.get('a1'))),
    ]);
    expect(urls).toEqual([[''], [image(2_000)], [image(2_000)]]);
  });
});

describe('a browser that refuses to store', () => {
  /** Refuses an attachment that is longer than `room`. */
  const limitAttachmentsTo = (room: number) => {
    const { put } = IDBObjectStore.prototype;
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value,
      ...key
    ) {
      if (this.name === 'attachments' && value.length > room) {
        throw quotaError();
      }
      return put.call(this, value, ...key);
    });
  };

  it('makes room with attachments of the oldest chats and stores the new one', async () => {
    const store = await reload();
    const look = (id: string, day: number, size = 5_000) =>
      chatOf(id, day, [question('m1', 'look', [image(size)])]);
    await store.set(look('old', 1, 6_000));
    await store.set(look('mid', 2));
    const { put } = IDBObjectStore.prototype;
    let isFull = true;
    vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementationOnce(
      function (this: IDBObjectStore, key) {
        isFull = false;
        return this.delete(key);
      },
    );
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value,
      ...key
    ) {
      if (isFull) throw quotaError();
      return put.call(this, value, ...key);
    });

    expect(await store.set(look('new', 3))).toEqual({
      status: 'attachments-removed',
    });

    const stored = await Promise.all(
      ['new', 'mid', 'old'].map(async (id) =>
        urlsOf((await reload(id)).get(id)),
      ),
    );
    expect(stored).toEqual([[image(5_000)], [image(5_000)], ['']]);
  });

  it('makes room for a long chat, of which most text is stored already', async () => {
    const store = await reload();
    await store.set(chatOf('old', 1, [question('m1', 'A', [image(5_000)])]));
    await store.set(chatOf('mid', 2, [question('m1', 'A', [image(5_000)])]));
    const long = question('m1', 'B'.repeat(20_000));
    await store.set(chatOf('long', 3, [long]));
    const { put, delete: remove } = IDBObjectStore.prototype;
    let isFull = true;
    vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(function (
      this: IDBObjectStore,
      ...args
    ) {
      isFull = false;
      return remove.apply(this, args);
    });
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      ...args
    ) {
      if (isFull) throw quotaError();
      return put.apply(this, args);
    });

    const saved = await store.set(
      chatOf('long', 4, [long, question('m2', 'and now?')]),
    );

    expect(saved.status).not.toBe('failed');
    expect((await reload('long')).get('long')?.chats[0].messages).toHaveLength(
      2,
    );
    // Only the new text needs room.
    expect(urlsOf((await reload('old')).get('old'))).toEqual(['']);
    expect(urlsOf((await reload('mid')).get('mid'))).toEqual([image(5_000)]);
  });

  it('makes room once for a save, also when that does not help', async () => {
    const store = await reload();
    await store.set(chatOf('old', 1, [question('m1', 'A', [image(6_000)])]));
    await store.set(chatOf('mid', 2, [question('m1', 'A', [image(6_000)])]));
    const { put } = IDBObjectStore.prototype;
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      ...args
    ) {
      if (this.name !== 'summaries') throw quotaError();
      return put.apply(this, args);
    });

    await store.set(chatOf('new', 3, [question('m1', 'look', [image(5_000)])]));

    expect(urlsOf((await reload('mid')).get('mid'))).toEqual([image(6_000)]);
  });

  it('keeps the older chats when removing them does not help', async () => {
    const store = await reload();
    await store.set(chatOf('old', 1));
    await store.set(chatOf('mid', 2, [question('m1', 'A', [image(50)])]));
    limitAttachmentsTo(100);

    for (const day of [3, 4, 5]) {
      const message = question('m1', 'look', [image(5_000)]);
      await store.set(chatOf(`new${day}`, day, [message]));
    }

    expect(listedIds(await reload())).toEqual([
      'new5',
      'new4',
      'new3',
      'mid',
      'old',
    ]);
  });

  it('leaves out an attachment that does not fit', async () => {
    const store = await reload();
    await store.set(chatOf('old', 1, [question('m1', 'look', [image(50)])]));
    limitAttachmentsTo(100);

    expect(
      await store.set(chatOf('new', 2, [question('m1', 'look', [image(500)])])),
    ).toEqual({ status: 'attachments-removed' });

    const reloaded = await reload('new');
    expect(reloaded.get('new')?.chats[0].messages[0].parts[0]).toEqual({
      type: 'text',
      text: 'look',
    });
    expect(urlsOf(reloaded.get('new'))).toEqual(['']);
    // The open chat still has it.
    expect(urlsOf(store.get('new'))).toEqual([image(500)]);
  });

  it('keeps the stored attachments of the chat when a new one does not fit', async () => {
    const store = await reload();
    const first = question('m1', 'look', [image(50)]);
    await store.set(chatOf('a', 1, [first]));
    limitAttachmentsTo(100);

    await store.set(
      chatOf('a', 2, [first, question('m2', 'and this', [image(5_000)])]),
    );

    expect(urlsOf((await reload('a')).get('a'))).toEqual([image(50), '']);
  });

  it('stores the text when the browser refuses to make room as well', async () => {
    const store = await reload();
    await store.set(chatOf('old', 1, [question('m1', 'look', [image(6_000)])]));
    const { put } = IDBObjectStore.prototype;
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value,
      ...key
    ) {
      if (this.name === 'attachments' || value.id === 'old') throw quotaError();
      return put.call(this, value, ...key);
    });

    expect(
      await store.set(
        chatOf('new', 2, [question('m1', 'look', [image(5_000)])]),
      ),
    ).toEqual({ status: 'attachments-removed' });

    expect(urlsOf((await reload('new')).get('new'))).toEqual(['']);
    expect(urlsOf((await reload('old')).get('old'))).toEqual([image(6_000)]);
  });

  it('goes on in memory when nothing can be stored', async () => {
    vi.stubGlobal('indexedDB', undefined);
    const store = await reload();
    const chat = chatOf('a', 1);

    expect(await store.set(chat)).toMatchObject({ status: 'failed' });

    expect(store.get('a')).toBeDefined();
    expect(store.get('a')).toEqual(chat);
    expect(listedIds(store)).toEqual(['a']);
    expect(store.getLoadError()).toBeDefined();
  });

  it('stores again once the browser allows it', async () => {
    vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => {
      throw new DOMException('Access is denied.', 'SecurityError');
    });
    const store = await reload();
    expect(store.getLoadError()).toBeDefined();

    expect(await store.set(chatOf('a', 1))).toEqual({ status: 'ok' });
    expect(listedIds(await reload())).toEqual(['a']);
  });

  it('tells the user about a problem once', async () => {
    const store = await reload();
    expect(store.shouldNotify('failed')).toBe(true);
    expect(store.shouldNotify('failed')).toBe(false);
    expect(store.shouldNotify('chats-removed')).toBe(true);
  });
});

describe('two tabs', () => {
  it('keep each other’s changes to different chats', async () => {
    const [tabA, tabB] = [await reload(), await reload()];
    const onChange = openPageOn(tabB, 'b');

    await Promise.all([tabA.set(chatOf('a', 1)), tabB.set(chatOf('b', 2))]);

    await waitFor(() => expect(listedIds(tabB)).toEqual(['b', 'a']));
    expect(onChange).toHaveBeenCalled();
    expect(listedIds(await reload())).toEqual(['b', 'a']);
  });

  it('show the same chat as the other tab left it', async () => {
    const first = question('m1', 'first');
    const [tabA, tabB] = [await reload(), await reload()];
    await tabA.set(chatOf('a', 1, [first]));
    await waitFor(() => expect(listedIds(tabB)).toEqual(['a']));
    await tabB.load('a');
    const onChange = openPageOn(tabB, 'a');

    await tabA.set(chatOf('a', 2, [first, question('m2', 'second')]));

    await waitFor(() => expect(tabB.get('a')).toEqual(tabA.get('a')));
    expect(onChange).toHaveBeenLastCalledWith(tabA.get('a'));
  });

  it.each([
    ['the same address', {}, 'token', 'custom-key'],
    [
      'another endpoint',
      { baseURL: 'https://b.example' },
      undefined,
      undefined,
    ],
    ['another agent', { agentId: 'agent-b' }, undefined, undefined],
    ['another deployment', { deploymentId: 'b' }, undefined, undefined],
  ])(
    'keep a key with its address when the other tab saves %s',
    async (name, change, token, customKey) => {
      // Stores of earlier tests still listen, so this account is its own.
      const owner = `${OWNER} ${name}`;
      const address = {
        agentId: 'agent-a',
        deploymentId: 'a',
        baseURL: 'https://a.example',
      };
      const here = await reload(undefined, owner);
      await here.set(chatOf('a', 1, [], { ...address, apiKey: 'token' }));
      setCustomEndpointApiKey('/chat/a', 'custom-key');
      const onChange = openPageOn(here, 'a');

      const there = await reload('a', owner);
      await there.set(chatOf('a', 2, [], { ...address, ...change }));
      await waitFor(() =>
        expect(onChange).toHaveBeenCalledWith(
          expect.objectContaining({ id: 'a' }),
        ),
      );

      expect(here.get('a')?.chats[0].provider).toMatchObject(change);
      expect(here.get('a')?.chats[0].provider.apiKey).toBe(token);
      expect(getCustomEndpointApiKey('/chat/a')).toBe(customKey);
    },
  );

  it('keep a change that could not be stored when the other tab saves the chat', async () => {
    const owner = `${OWNER} unsaved`;
    const here = await reload(undefined, owner);
    await here.set(chatOf('a', 1));
    const onChange = openPageOn(here, 'a');
    const there = await reload('a', owner);
    const unsaved = chatOf('a', 2, [question('m2', 'only here')]);
    const put = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(() => {
        throw quotaError();
      });
    expect(await here.set(unsaved)).toMatchObject({ status: 'failed' });
    put.mockRestore();

    await there.set(chatOf('a', 3, [question('m3', 'only there')]));
    await waitFor(() =>
      expect(here.getSummaries()[0].updatedAt).toBe(chatOf('a', 3).updatedAt),
    );
    await here.set(chatOf('b', 4));

    expect(here.get('a')).toEqual(unsaved);
    expect(onChange).not.toHaveBeenCalledWith(expect.anything());
  });

  it('keep a removed chat out of the list when an earlier change arrives late', async () => {
    const owner = `${OWNER} removed before the message`;
    const here = await reload(undefined, owner);
    await here.set(chatOf('b', 1));
    const onChange = openPageOn(here, 'b');
    await here.delete('a');
    const late = chatOf('a', 2);

    const channel = new BroadcastChannel('backendaiwebui.chat_history');
    channel.postMessage({
      owner,
      id: 'a',
      summary: { id: 'a', label: late.label, updatedAt: late.updatedAt },
    });
    channel.close();
    // A later change of another tab shows that the first one has arrived.
    await (await reload(undefined, owner)).set(chatOf('c', 3));
    await waitFor(() => expect(listedIds(here)).toContain('c'));

    expect(onChange).toHaveBeenCalled();
    expect(listedIds(here)).toEqual(['c', 'b']);
  });

  it('keep the newer title when an earlier change arrives late', async () => {
    const owner = `${OWNER} newer title`;
    const here = await reload(undefined, owner);
    await here.set({ ...chatOf('a', 2), label: 'New title' });

    const channel = new BroadcastChannel('backendaiwebui.chat_history');
    const { label, updatedAt } = chatOf('a', 1);
    channel.postMessage({
      owner,
      id: 'a',
      summary: { id: 'a', label, updatedAt },
    });
    channel.close();
    // A later change of another tab shows that the first one has arrived.
    await (await reload(undefined, owner)).set(chatOf('c', 3));
    await waitFor(() => expect(listedIds(here)).toContain('c'));

    expect(here.getSummaries()).toContainEqual(
      expect.objectContaining({ id: 'a', label: 'New title' }),
    );
  });

  it('list a removed chat again when the other tab stores it again', async () => {
    const owner = `${OWNER} stored again`;
    const here = await reload(undefined, owner);
    await here.set(chatOf('a', 1));
    const there = await reload('a', owner);
    await here.delete('a');

    await there.set(chatOf('a', 2));

    await waitFor(() => expect(listedIds(here)).toEqual(['a']));
  });

  it('keep a change that could not be stored when the other tab removes the chat', async () => {
    const owner = `${OWNER} unsaved and removed`;
    const here = await reload(undefined, owner);
    await here.set(chatOf('a', 1));
    const onChange = openPageOn(here, 'other');
    const there = await reload('a', owner);
    const put = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(() => {
        throw quotaError();
      });
    await here.set(chatOf('a', 2, [question('m2', 'only here')]));
    put.mockRestore();

    await there.delete('a');
    await there.set(chatOf('b', 3));
    await waitFor(() => expect(onChange).toHaveBeenCalled());

    expect(here.get('a')).toEqual(
      chatOf('a', 2, [question('m2', 'only here')]),
    );
    expect(listedIds(here)).toEqual(['b', 'a']);
  });

  it('forget a chat the other tab removed, unless it is open here', async () => {
    const tabA = await reload();
    await tabA.set(chatOf('a', 1));
    await tabA.set(chatOf('b', 2));
    const tabB = await reload('a');
    await tabB.load('b');
    openPageOn(tabB, 'b');

    await Promise.all([tabA.delete('a'), tabA.delete('b')]);

    await waitFor(() => expect(listedIds(tabB)).toEqual([]));
    expect(tabB.get('a')).toBeUndefined();
    expect(tabB.get('b')).toBeDefined();
  });
});
