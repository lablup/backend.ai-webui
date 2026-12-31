/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { setCustomEndpointApiKey } from '../../../../components/Chat/customEndpointKeyStore';
import { getActAsTarget } from '../../../../helper/actAs';
import type { ChatHistoryData } from './ChatHistory';
import {
  DEFAULT_CHAT_HISTORY_LIMITS,
  deleteChat,
  loadChat,
  loadSummaries,
  saveChat,
  type ChatHistoryLimits,
  type ChatSummary,
  type RemovedChat,
} from './chatHistoryDB';
import * as _ from 'lodash-es';

// The history from before accounts had their own. Nothing says whose it is.
const SHARED_STORAGE_KEY = 'backendaiwebui.cache.chat_history';
/** Release branches keep an account's history here: `<prefix><owner>`. */
const ACCOUNT_STORAGE_KEY_PREFIX = `${SHARED_STORAGE_KEY}.`;

const CHANNEL_NAME = 'backendaiwebui.chat_history';

export type SaveStatus =
  'ok' | 'attachments-removed' | 'chats-removed' | 'failed';

export interface SaveResult {
  status: SaveStatus;
  error?: unknown;
}

/** A chat page that is on screen. */
interface OpenPage {
  getActiveChatId: () => string | undefined;
  /** `savedChat` is a chat that something other than this page has changed. */
  onChange: (savedChat?: ChatHistoryData) => void;
}

interface RemoteChange extends RemovedChat {
  /** Absent when the chat was removed. */
  summary?: ChatSummary;
}

const toSummary = ({ id, label, updatedAt }: ChatSummary): ChatSummary => ({
  id,
  label,
  updatedAt,
});

// React's `use` reads these fields and does not suspend for a finished load.
const markFulfilled = (promise: Promise<void>): Promise<void> =>
  Object.assign(promise, { status: 'fulfilled', value: undefined });

type ChatPanel = ChatHistoryData['chats'][number];

const hasSameAddress = (a?: ChatPanel, b?: ChatPanel) =>
  (['agentId', 'deploymentId', 'baseURL'] as const).every(
    (key) => (a?.provider[key] || '') === (b?.provider[key] || ''),
  );

/**
 * Tokens are not stored. A chat read again keeps the ones of this tab for each
 * panel that still has the same address.
 */
const withTokensOf = (
  chat: ChatHistoryData,
  previous: ChatHistoryData,
): ChatHistoryData => ({
  ...chat,
  chats: chat.chats.map((panel) => {
    const old = previous.chats.find(({ id }) => id === panel.id);
    const apiKey = old?.provider.apiKey;
    return apiKey && hasSameAddress(old, panel)
      ? { ...panel, provider: { ...panel.provider, apiKey } }
      : panel;
  }),
});

/**
 * The chat history of one account. Memory is what the pages read and change;
 * every change is then stored, one chat at a time (ADR 0064).
 */
export function createChatHistoryStore(
  owner: string,
  limits: ChatHistoryLimits = DEFAULT_CHAT_HISTORY_LIMITS,
) {
  const summaries = new Map<string, ChatSummary>();
  const chats = new Map<string, ChatHistoryData>();
  const pages = new Set<OpenPage>();
  const loads = new Map<string, Promise<void>>();
  const unsavedIds = new Set<string>();
  const notifiedStatuses = new Set<SaveStatus>();
  let listLoad: Promise<void> | undefined;
  let isListLoaded = false;
  let isListFailed = false;
  const failedIds = new Set<string>();
  /** Removed by this tab. A change from before the removal can arrive later. */
  const removedIds = new Set<string>();
  let loadError: unknown;
  /** False once removing older chats did not help: then no more are removed. */
  let canMakeRoom = true;

  const channel =
    typeof BroadcastChannel === 'undefined'
      ? undefined
      : new BroadcastChannel(CHANNEL_NAME);
  const announce = (change: RemoteChange) => channel?.postMessage(change);

  const isOpen = (id: string) =>
    [...pages].some((page) => page.getActiveChatId() === id);
  const notifyPages = (savedChat?: ChatHistoryData) =>
    pages.forEach((page) => page.onChange(savedChat));

  // One write at a time, so a retried write never lands on a newer one.
  let queue: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(job: () => Promise<T>): Promise<T> => {
    const result = queue.then(job);
    queue = result.catch(() => {});
    return result;
  };

  const dropFromMemory = (id: string) => {
    chats.get(id)?.chats.forEach((panel) => {
      setCustomEndpointApiKey(panel.id, undefined);
    });
    chats.delete(id);
  };

  /** Forgets a chat that is no longer stored, unless a page still shows it. */
  const forget = (id: string) => {
    summaries.delete(id);
    loads.delete(id);
    if (!isOpen(id)) dropFromMemory(id);
  };

  const save = async (chat: ChatHistoryData): Promise<SaveResult> => {
    const removed = await saveChat(owner, chat, {
      isKept: (id) => isOpen(id) || unsavedIds.has(id),
      limits,
      canMakeRoom,
    });
    if (removed.stored !== 'all') canMakeRoom = false;
    if (removed.stored !== 'nothing') {
      announce({ owner, id: chat.id, summary: toSummary(chat) });
    }
    removed.chats.forEach(announce);

    // A chat that changed during this save is stored again right after it.
    const ownChats = removed.chats.filter(
      (item) => item.owner === owner && !unsavedIds.has(item.id),
    );
    if (ownChats.length) {
      ownChats.forEach(({ id }) => forget(id));
      notifyPages();
    }
    if (removed.stored === 'nothing') {
      return { status: 'failed', error: new Error('No room in the browser') };
    }
    if (ownChats.length) return { status: 'chats-removed' };
    return removed.stored === 'text' ||
      removed.attachmentsOf.some((item) => item.owner === owner)
      ? { status: 'attachments-removed' }
      : { status: 'ok' };
  };

  /** Saves a chat of this tab. One that is not stored stays unsaved. */
  const saveOwn = async (chat: ChatHistoryData): Promise<SaveResult> => {
    unsavedIds.delete(chat.id);
    const result = await save(chat).catch((error): SaveResult => ({
      status: 'failed',
      error,
    }));
    if (result.status === 'failed' && chats.has(chat.id)) {
      unsavedIds.add(chat.id);
    }
    return result;
  };

  const accountStorageKey = ACCOUNT_STORAGE_KEY_PREFIX + owner;
  const readAccountStorage = (): Array<[string, ChatHistoryData]> => {
    try {
      return JSON.parse(localStorage.getItem(accountStorageKey) ?? '[]');
    } catch {
      // Blocked or unreadable: there is nothing to move over.
      return [];
    }
  };
  const writeAccountStorage = (
    entries: ReturnType<typeof readAccountStorage>,
  ) => {
    if (!entries.length) {
      localStorage.removeItem(accountStorageKey);
      return;
    }
    localStorage.setItem(
      accountStorageKey,
      JSON.stringify(entries, (key, value) =>
        key === 'apiKey' ? undefined : value,
      ),
    );
  };

  const importAccountStorage = async () => {
    const waiting = readAccountStorage();
    if (!waiting.length) return;
    const failed: typeof waiting = [];
    for (const [id, chat] of waiting) {
      const known = summaries.get(id);
      if (known && known.updatedAt >= chat.updatedAt) continue;
      summaries.set(id, toSummary(chat));
      chats.set(id, chat);
      const { status } = await saveOwn(chat);
      if (status === 'failed') failed.push([id, chat]);
    }
    writeAccountStorage(failed);
  };

  const listUnlessOlder = (summary: ChatSummary) => {
    const known = summaries.get(summary.id);
    if (!known || known.updatedAt < summary.updatedAt) {
      summaries.set(summary.id, summary);
    }
  };

  const readList = async () => {
    try {
      (await loadSummaries(owner)).forEach(listUnlessOlder);
      await importAccountStorage();
    } catch (error) {
      // The chat goes on without a stored history.
      loadError = error;
      isListFailed = true;
    }
    isListLoaded = true;
  };
  const loadList = () => {
    if (!listLoad) {
      const load = readList();
      listLoad = load;
      load.then(() => markFulfilled(load));
    }
    return listLoad;
  };

  const onRemoteChange = async ({
    owner: changedOwner,
    id,
    summary,
  }: RemoteChange) => {
    if (changedOwner !== owner) return;
    if (!summary) {
      // A change of this tab that is not stored yet wins.
      if (unsavedIds.has(id)) return;
      forget(id);
      notifyPages();
      return;
    }
    if (removedIds.has(id)) {
      const stored = await enqueue(() => loadSummaries(owner));
      if (!stored.some((item) => item.id === id)) return;
      removedIds.delete(id);
    }
    loads.delete(id);
    listUnlessOlder(summary);
    if (!chats.has(id)) {
      notifyPages();
      return;
    }
    await enqueue(async () => {
      const previous = chats.get(id);
      const stored = await loadChat(owner, id);
      // A change made here meanwhile is stored next and wins.
      if (!stored || unsavedIds.has(id) || chats.get(id) !== previous) return;
      stored.chats.forEach((panel) => {
        const old = previous?.chats.find((item) => item.id === panel.id);
        if (!hasSameAddress(old, panel)) {
          setCustomEndpointApiKey(panel.id, undefined);
        }
      });
      const chat = previous ? withTokensOf(stored, previous) : stored;
      chats.set(id, chat);
      notifyPages(chat);
    });
  };
  channel?.addEventListener('message', (event: MessageEvent<RemoteChange>) => {
    onRemoteChange(event.data).catch((error) => {
      loadError = error;
    });
  });

  return {
    owner,
    /**
     * The same promise for each call, as `use` needs. Never rejects; a chat that
     * cannot be read is then missing from `get`.
     */
    load: (id?: string): Promise<void> => {
      if (!id) return loadList();
      const existing = loads.get(id);
      if (existing) return existing;
      const load =
        isListLoaded && chats.has(id)
          ? markFulfilled(Promise.resolve())
          : loadList()
              .then(async () => {
                if (chats.has(id)) return;
                const chat = await loadChat(owner, id);
                // Another entry in `loads`: the chat was removed or changed.
                if (chat && !chats.has(id) && loads.get(id) === load) {
                  chats.set(id, chat);
                }
              })
              .catch((error) => {
                loadError = error;
                failedIds.add(id);
              });
      loads.set(id, load);
      load.then(() => markFulfilled(load));
      return load;
    },
    /** The next `load` of a chat that could not be read tries again. */
    retryFailedLoads: () => {
      failedIds.forEach((id) => loads.delete(id));
      failedIds.clear();
      if (!isListFailed) return;
      isListFailed = false;
      enqueue(readList).then(() => notifyPages());
    },
    getLoadError: () => loadError,
    get: (id: string) => chats.get(id),
    /** Newest first. */
    getSummaries: () => _.orderBy([...summaries.values()], 'updatedAt', 'desc'),
    set: (chat: ChatHistoryData): Promise<SaveResult> => {
      const { id } = chat;
      chats.set(id, chat);
      summaries.set(id, toSummary(chat));
      unsavedIds.add(id);
      return enqueue(async (): Promise<SaveResult> => {
        const latest = chats.get(id);
        // Stored by an earlier turn of the queue, or removed since.
        if (!unsavedIds.has(id) || !latest) return { status: 'ok' };
        return saveOwn(latest);
      });
    },
    delete: (id: string): Promise<SaveResult> => {
      dropFromMemory(id);
      summaries.delete(id);
      unsavedIds.delete(id);
      removedIds.add(id);
      // The page can still ask for it once, and must neither wait nor find it.
      loads.set(id, markFulfilled(Promise.resolve()));
      return enqueue(async (): Promise<SaveResult> => {
        await deleteChat(owner, id);
        // The list can have been read again before this turn of the queue.
        summaries.delete(id);
        announce({ owner, id });
        const waiting = readAccountStorage();
        if (waiting.some(([waitingId]) => waitingId === id)) {
          writeAccountStorage(waiting.filter(([other]) => other !== id));
        }
        return { status: 'ok' };
      }).catch((error) => ({ status: 'failed', error }));
    },
    /** True once per status: the user hears of a problem once, not per message. */
    shouldNotify: (status: SaveStatus) => {
      if (notifiedStatuses.has(status)) return false;
      notifiedStatuses.add(status);
      return true;
    },
    openPage: (page: OpenPage) => {
      pages.add(page);
      return () => {
        pages.delete(page);
      };
    },
    notifyPages,
  };
}

export type ChatHistoryStore = ReturnType<typeof createChatHistoryStore>;

const stores = new Map<string, ChatHistoryStore>();

/** The account a history belongs to: the server and the user. */
export function getChatHistoryOwner(endpoint: string, userId: string) {
  let server = endpoint;
  try {
    const { origin, pathname } = new URL(endpoint);
    server = origin + pathname.replace(/\/+$/, '');
  } catch {
    // Not a full URL: used as it is.
  }
  const actAsTarget = getActAsTarget();
  return [
    server,
    userId,
    // Chats of an act-as tab join neither the admin's nor the user's history.
    ...(actAsTarget ? ['act-as', actAsTarget.actorId ?? ''] : []),
  ].join('|');
}

export function getChatHistoryStore(owner: string) {
  const existing = stores.get(owner);
  if (existing) return existing;

  try {
    localStorage.removeItem(SHARED_STORAGE_KEY);
  } catch {
    // Storage is blocked, so there is nothing to remove.
  }
  const store = createChatHistoryStore(owner);
  stores.set(owner, store);
  return store;
}
