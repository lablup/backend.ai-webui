/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// The stored copy of the chat history: IndexedDB, one record per chat (ADR 0062).
import type { ChatHistoryData } from './ChatHistory';
import type { ChatData, ChatMessage } from './ChatModel';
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
  /** The chat itself is stored, but there was no room for its attachments. */
  isTextOnly: boolean;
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

/** Splits a chat into the record to store and its inlined attachments. */
const splitChat = (chat: ChatHistoryData) => {
  const attachments = new Map<string, string>();
  const record = mapPanels(chat, (panel) => ({
    ...panel,
    // The deployment's tokens are looked up again when the chat opens.
    provider: _.omit(panel.provider, 'apiKey'),
    messages: mapFileURLs(panel, (url, partId) => {
      if (!url.startsWith('data:')) return url;
      // The length tells a replaced attachment from the stored one.
      const attachmentId = `${partId}/${url.length}`;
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

const writeChat = (
  owner: string,
  chat: ChatHistoryData,
  { isTextOnly }: { isTextOnly: boolean },
) => {
  const { record, attachments } = splitChat(chat);
  if (isTextOnly) attachments.clear();

  return transact('readwrite', async (tx) => {
    const store = tx.objectStore('attachments');
    const storedIds = (await store.getAllKeys(chatRange(owner, chat.id))).map(
      ([, , attachmentId]) => attachmentId,
    );
    const addedIds = _.difference([...attachments.keys()], storedIds);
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

const sizeOf = (summaries: StoredSummary[]) =>
  _.sumBy(summaries, (item) => item.textSize + item.attachmentSize);

/** Attachments of the oldest chats go first, then the oldest chats. */
const evict = async (
  tx: Transaction<'readwrite'>,
  candidates: StoredSummary[],
  excess: number,
): Promise<Eviction> => {
  const oldestFirst = _.sortBy(candidates, 'updatedAt');
  const evicted: Eviction = { attachmentsOf: [], chats: [] };
  let remaining = excess;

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

const mergeEvictions = (evictions: Eviction[]): Eviction => ({
  attachmentsOf: evictions.flatMap((eviction) => eviction.attachmentsOf),
  chats: evictions.flatMap((eviction) => eviction.chats),
});

/**
 * Stores a chat and keeps the history inside its limits. Chats in `keptIds`,
 * the ones open on a page, are never removed. Throws when the browser refuses.
 */
export async function saveChat(
  owner: string,
  chat: ChatHistoryData,
  {
    keptIds,
    limits,
  }: { keptIds: ReadonlySet<string>; limits: ChatHistoryLimits },
): Promise<SaveOutcome> {
  const isRemovable = (summary: StoredSummary) =>
    summary.owner !== owner ||
    (summary.id !== chat.id && !keptIds.has(summary.id));
  const evictions: Eviction[] = [];
  let isTextOnly = false;

  for (;;) {
    try {
      await writeChat(owner, chat, { isTextOnly });
      break;
    } catch (error) {
      if (!isQuotaError(error)) throw error;
      const needed = JSON.stringify(chat).length;
      const eviction = await transact('readwrite', async (tx) => {
        const all = await tx.objectStore('summaries').getAll();
        return evict(tx, all.filter(isRemovable), needed);
      });
      evictions.push(eviction);
      if (eviction.attachmentsOf.length || eviction.chats.length) continue;
      if (isTextOnly) throw error;
      isTextOnly = true;
    }
  }

  evictions.push(
    await transact('readwrite', async (tx) => {
      const own = (await tx.objectStore('summaries').getAll()).filter(
        (summary) => summary.owner === owner,
      );
      return evict(tx, own.filter(isRemovable), sizeOf(own) - limits.account);
    }),
    await transact('readwrite', async (tx) => {
      const all = await tx.objectStore('summaries').getAll();
      return evict(tx, all.filter(isRemovable), sizeOf(all) - limits.total);
    }),
  );
  return { ...mergeEvictions(evictions), isTextOnly };
}
