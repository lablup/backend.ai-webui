/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// The stored copy of the chat history: IndexedDB, one record per chat (ADR 0064).
import type {
  ChatData,
  ChatMessage,
} from '../../../../components/Chat/ChatModel';
import type { ChatHistoryData } from './ChatHistory';
import {
  openDB,
  type DBSchema,
  type IDBPDatabase,
  type IDBPTransaction,
} from 'idb';
import * as _ from 'lodash-es';

const DB_NAME = 'backendaiwebui.chat_history';
const STORE_NAMES: ['summaries', 'chats', 'attachments'] = [
  'summaries',
  'chats',
  'attachments',
];

/** What the history list shows. */
export interface ChatSummary {
  id: string;
  label: string;
  updatedAt: string;
}

interface StoredSummary extends ChatSummary {
  owner: string;
  /** Characters. */
  textSize: number;
  attachmentSize: number;
}

interface ChatHistorySchema extends DBSchema {
  summaries: { key: [owner: string, chatId: string]; value: StoredSummary };
  chats: { key: [owner: string, chatId: string]; value: ChatHistoryData };
  /** `data:` URLs, kept apart so that saving a message does not write them again. */
  attachments: {
    key: [owner: string, chatId: string, attachmentId: string];
    value: string;
  };
}

type Mode = 'readonly' | 'readwrite';
type Transaction<M extends Mode> = IDBPTransaction<
  ChatHistorySchema,
  typeof STORE_NAMES,
  M
>;

/** In characters, attachments included. */
export interface ChatHistoryLimits {
  account: number;
  total: number;
}

export const DEFAULT_CHAT_HISTORY_LIMITS: ChatHistoryLimits = {
  account: 200_000_000,
  total: 500_000_000,
};

export interface RemovedChat {
  owner: string;
  id: string;
}

interface Eviction {
  attachmentsOf: RemovedChat[];
  chats: RemovedChat[];
}

interface SaveOutcome extends Eviction {
  /** What the browser had room for; `text` leaves the attachments out. */
  stored: 'all' | 'text' | 'nothing';
}

let connection: Promise<IDBPDatabase<ChatHistorySchema>> | undefined;

const forgetConnection = () => {
  connection = undefined;
};

const connect = async () =>
  openDB<ChatHistorySchema>(DB_NAME, 1, {
    upgrade: (db) => {
      db.createObjectStore('summaries', { keyPath: ['owner', 'id'] });
      db.createObjectStore('chats');
      db.createObjectStore('attachments');
    },
    // Another tab needs a newer version; it waits until this one closes.
    blocking: (_currentVersion, _blockedVersion, event) => {
      forgetConnection();
      (event.target as IDBDatabase).close();
    },
    terminated: forgetConnection,
  });

const getDB = async () => {
  connection ??= connect();
  try {
    return await connection;
  } catch (error) {
    // The next save tries again.
    forgetConnection();
    throw error;
  }
};

async function transact<M extends Mode, T>(
  mode: M,
  work: (tx: Transaction<M>) => Promise<T>,
): Promise<T> {
  const db = await getDB();
  const tx = db.transaction(STORE_NAMES, mode);
  const abortOnError = async () => {
    try {
      return await work(tx);
    } catch (error) {
      try {
        tx.abort();
      } catch {
        // Already aborted by the failed request.
      }
      throw error;
    }
  };
  try {
    const [result] = await Promise.all([abortOnError(), tx.done]);
    return result;
  } catch (error) {
    // A full disk aborts the transaction, and its requests only say "aborted".
    throw tx.error ?? error;
  }
}

const chatRange = (owner: string, chatId: string) =>
  // An array sorts after every string, so this covers all attachment ids.
  IDBKeyRange.bound([owner, chatId], [owner, chatId, []]);

const isQuotaError = (error: unknown) =>
  _.get(error, 'name') === 'QuotaExceededError';

const ATTACHMENT_REF_PREFIX = 'attachment:';

const mapPanels = (
  chat: ChatHistoryData,
  mapPanel: (panel: ChatData) => ChatData,
): ChatHistoryData => ({ ...chat, chats: chat.chats.map(mapPanel) });

const mapFileURLs = (
  { id: panelId, messages }: ChatData,
  mapURL: (url: string, partId: string) => string,
): ChatMessage[] =>
  messages.map((message, messageIndex) => ({
    ...message,
    parts: message.parts?.map((part, partIndex) =>
      part.type === 'file'
        ? {
            ...part,
            url: mapURL(
              part.url,
              `${panelId}/${message.id || messageIndex}/${partIndex}`,
            ),
          }
        : part,
    ),
  }));

/** Tells a replaced attachment from the stored one without reading all of it. */
const fingerprintOf = (url: string) =>
  url.length +
  _.times(32, (index) => url[Math.floor((index * url.length) / 32)]).join('');

/** Splits a chat into the record to store and its inlined attachments. */
const splitChat = (chat: ChatHistoryData) => {
  const attachments = new Map<string, string>();
  const record = mapPanels(chat, (panel) => ({
    ...panel,
    // The deployment's tokens are looked up again when the chat opens.
    provider: _.omit(panel.provider, 'apiKey'),
    messages: mapFileURLs(panel, (url, partId) => {
      if (!url.startsWith('data:')) return url;
      const attachmentId = `${partId}/${fingerprintOf(url)}`;
      attachments.set(attachmentId, url);
      return ATTACHMENT_REF_PREFIX + attachmentId;
    }),
  }));
  return { record, attachments };
};

export const loadSummaries = (owner: string): Promise<ChatSummary[]> =>
  transact('readonly', async (tx) => {
    const summaries = await tx
      .objectStore('summaries')
      .getAll(IDBKeyRange.bound([owner], [owner, []]));
    return summaries.map(({ id, label, updatedAt }) => ({
      id,
      label,
      updatedAt,
    }));
  });

/** An attachment that is not stored any more comes back with an empty `url`. */
export const loadChat = (
  owner: string,
  chatId: string,
): Promise<ChatHistoryData | undefined> =>
  transact('readonly', async (tx) => {
    const attachments = tx.objectStore('attachments');
    const range = chatRange(owner, chatId);
    const [record, keys, urls] = await Promise.all([
      tx.objectStore('chats').get([owner, chatId]),
      attachments.getAllKeys(range),
      attachments.getAll(range),
    ]);
    if (!record) return undefined;

    const urlById = new Map(
      keys.map(([, , attachmentId], index) => [attachmentId, urls[index]]),
    );
    return mapPanels(record, (panel) => ({
      ...panel,
      messages: mapFileURLs(panel, (url) =>
        url.startsWith(ATTACHMENT_REF_PREFIX)
          ? (urlById.get(url.slice(ATTACHMENT_REF_PREFIX.length)) ?? '')
          : url,
      ),
    }));
  });

const removeChat = (tx: Transaction<'readwrite'>, { owner, id }: RemovedChat) =>
  Promise.all([
    tx.objectStore('summaries').delete([owner, id]),
    tx.objectStore('chats').delete([owner, id]),
    tx.objectStore('attachments').delete(chatRange(owner, id)),
  ]);

export const deleteChat = (owner: string, chatId: string) =>
  transact('readwrite', async (tx) => {
    await removeChat(tx, { owner, id: chatId });
  });

/** With `isTextOnly`, no attachment is added; the stored ones stay. */
const writeChat = (
  owner: string,
  chat: ChatHistoryData,
  { isTextOnly }: { isTextOnly: boolean },
) => {
  const { record, attachments } = splitChat(chat);

  return transact('readwrite', async (tx) => {
    const store = tx.objectStore('attachments');
    const storedIds = (await store.getAllKeys(chatRange(owner, chat.id))).map(
      ([, , attachmentId]) => attachmentId,
    );
    const newIds = _.difference([...attachments.keys()], storedIds);
    if (isTextOnly) newIds.forEach((id) => attachments.delete(id));
    const addedIds = isTextOnly ? [] : newIds;
    const unusedIds = _.difference(storedIds, [...attachments.keys()]);

    await Promise.all([
      ...addedIds.map((id) =>
        store.put(attachments.get(id) ?? '', [owner, chat.id, id]),
      ),
      ...unusedIds.map((id) => store.delete([owner, chat.id, id])),
      tx.objectStore('chats').put(record, [owner, chat.id]),
      tx.objectStore('summaries').put({
        owner,
        id: chat.id,
        label: chat.label,
        updatedAt: chat.updatedAt,
        textSize: JSON.stringify(record).length,
        attachmentSize: _.sumBy([...attachments.values()], 'length'),
      }),
    ]);
  });
};

/** False when the browser has no room for the chat. */
const tryWriteChat = async (...args: Parameters<typeof writeChat>) => {
  try {
    await writeChat(...args);
    return true;
  } catch (error) {
    if (isQuotaError(error)) return false;
    throw error;
  }
};

/** The characters a save adds; attachments that are stored already do not count. */
const newSizeOf = async (
  tx: Transaction<'readwrite'>,
  owner: string,
  chat: ChatHistoryData,
  { isTextOnly }: { isTextOnly: boolean },
) => {
  const { record, attachments } = splitChat(chat);
  const textSize = JSON.stringify(record).length;
  if (isTextOnly) return textSize;
  const storedKeys = await tx
    .objectStore('attachments')
    .getAllKeys(chatRange(owner, chat.id));
  storedKeys.forEach(([, , attachmentId]) => attachments.delete(attachmentId));
  return textSize + _.sumBy([...attachments.values()], 'length');
};

const sizeOf = (summaries: StoredSummary[]) =>
  _.sumBy(summaries, (item) => item.textSize + item.attachmentSize);

/**
 * Attachments of the oldest chats go first, then the oldest chats. Nothing is
 * removed when all of them together are smaller than `excess`.
 */
const evict = async (
  tx: Transaction<'readwrite'>,
  candidates: StoredSummary[],
  excess: number,
): Promise<Eviction> => {
  const oldestFirst = _.sortBy(candidates, 'updatedAt');
  const evicted: Eviction = { attachmentsOf: [], chats: [] };
  let remaining = excess;
  if (excess > sizeOf(candidates)) return evicted;

  for (const summary of oldestFirst) {
    if (remaining <= 0) break;
    if (!summary.attachmentSize) continue;
    const { owner, id } = summary;
    await tx.objectStore('attachments').delete(chatRange(owner, id));
    await tx.objectStore('summaries').put({ ...summary, attachmentSize: 0 });
    remaining -= summary.attachmentSize;
    evicted.attachmentsOf.push({ owner, id });
  }
  for (const { owner, id, textSize } of oldestFirst) {
    if (remaining <= 0) break;
    await removeChat(tx, { owner, id });
    remaining -= textSize;
    evicted.chats.push({ owner, id });
  }
  return evicted;
};

/** On a full disk even a removal can be refused; then nothing was removed. */
const makeRoom = async (
  work: (tx: Transaction<'readwrite'>) => Promise<Eviction>,
): Promise<Eviction> => {
  try {
    return await transact('readwrite', work);
  } catch (error) {
    if (isQuotaError(error)) return { attachmentsOf: [], chats: [] };
    throw error;
  }
};

const hasRemoved = ({ attachmentsOf, chats }: Eviction) =>
  attachmentsOf.length + chats.length > 0;

const mergeEvictions = (evictions: Eviction[]): Eviction => ({
  attachmentsOf: evictions.flatMap((eviction) => eviction.attachmentsOf),
  chats: evictions.flatMap((eviction) => eviction.chats),
});

/**
 * Stores a chat and keeps the history inside its limits. Chats of the account
 * that `isKept` names are never removed. With `canMakeRoom`, a refused write
 * removes older chats once, for the room it needs, and tries again.
 */
export async function saveChat(
  owner: string,
  chat: ChatHistoryData,
  {
    isKept,
    limits,
    canMakeRoom,
  }: {
    isKept: (id: string) => boolean;
    limits: ChatHistoryLimits;
    canMakeRoom: boolean;
  },
): Promise<SaveOutcome> {
  const isRemovable = (summary: StoredSummary) =>
    summary.owner !== owner || (summary.id !== chat.id && !isKept(summary.id));
  const evictions: Eviction[] = [];
  let stored: SaveOutcome['stored'] = 'nothing';

  for (const isTextOnly of [false, true]) {
    const result = isTextOnly ? 'text' : 'all';
    if (await tryWriteChat(owner, chat, { isTextOnly })) {
      stored = result;
      break;
    }
    if (!canMakeRoom || evictions.some(hasRemoved)) continue;
    evictions.push(
      await makeRoom(async (tx) => {
        const needed = await newSizeOf(tx, owner, chat, { isTextOnly });
        const all = await tx.objectStore('summaries').getAll();
        // The text that is stored already is replaced and needs no new room.
        const replaced = all.find(
          (summary) => summary.owner === owner && summary.id === chat.id,
        );
        const added = needed - (replaced?.textSize ?? 0);
        return evict(tx, all.filter(isRemovable), Math.max(added, 1));
      }),
    );
    if (await tryWriteChat(owner, chat, { isTextOnly })) {
      stored = result;
      break;
    }
  }

  evictions.push(
    await makeRoom(async (tx) => {
      const own = (await tx.objectStore('summaries').getAll()).filter(
        (summary) => summary.owner === owner,
      );
      return evict(tx, own.filter(isRemovable), sizeOf(own) - limits.account);
    }),
    await makeRoom(async (tx) => {
      const all = await tx.objectStore('summaries').getAll();
      return evict(tx, all.filter(isRemovable), sizeOf(all) - limits.total);
    }),
  );
  return { ...mergeEvictions(evictions), stored };
}
