/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// Kept apart from the chat page, so that the login code can import it alone.
import type { ChatHistoryData } from './ChatHistory';
import * as _ from 'lodash-es';

const SHARED_KEY = 'backendaiwebui.cache.chat_history';
const ACCOUNT_KEY_PREFIX = `${SHARED_KEY}.`;
const TOKEN_KEY_PREFIX = 'backendaiwebui.cache.chat_tokens.';

type Entries = Array<[string, ChatHistoryData]>;

/** What the chat page reads from a stored chat without a check of its own. */
const isReadable = (entry: unknown) => {
  const chats: unknown = _.get(entry, [1, 'chats']);
  return (
    Array.isArray(chats) &&
    chats.every(
      (panel) =>
        _.isString(_.get(panel, 'id')) &&
        _.isPlainObject(_.get(panel, 'provider')),
    )
  );
};

const parseEntries = (value: string | null): Entries => {
  try {
    const entries: unknown = JSON.parse(value ?? '[]');
    return Array.isArray(entries) ? entries.filter(isReadable) : [];
  } catch {
    return [];
  }
};

/** Tokens go to sessionStorage, see `storeTokens`. */
const withoutTokens = (entries: Entries): Entries =>
  entries.map(([id, chat]) => [
    id,
    {
      ...chat,
      chats: chat.chats.map((panel) => ({
        ...panel,
        provider: _.omit(panel.provider, 'apiKey'),
      })),
    },
  ]);

const accountKeys = () =>
  Object.keys(localStorage).filter((key) => key.startsWith(ACCOUNT_KEY_PREFIX));

const lastUsedAt = (key: string) =>
  _.max(
    parseEntries(localStorage.getItem(key)).map(([, chat]) => chat.updatedAt),
  ) ?? '';

/** The second name is Firefox's. */
const isQuotaError = (error: unknown) =>
  ['QuotaExceededError', 'NS_ERROR_DOM_QUOTA_REACHED'].includes(
    _.get(error, 'name', ''),
  );

/** The size that did not fit even without the other histories. */
let refusedSize = Infinity;

/**
 * Stores a history. When the browser is full, the histories of other accounts
 * make room, the least recently used first. Returns the error if it still fails.
 */
const storeEntries = (key: string, entries: Entries): unknown => {
  const removed: Array<[string, string]> = [];
  try {
    const value = JSON.stringify(withoutTokens(entries));
    const trySet = () => {
      try {
        localStorage.setItem(key, value);
        refusedSize = Infinity;
        return undefined;
      } catch (error) {
        return error;
      }
    };

    let error = trySet();
    if (!isQuotaError(error) || value.length >= refusedSize) return error;
    const otherKeys = _.sortBy(_.without(accountKeys(), key), lastUsedAt);
    for (const otherKey of otherKeys) {
      removed.push([otherKey, localStorage.getItem(otherKey) ?? '[]']);
      localStorage.removeItem(otherKey);
      error = trySet();
      if (!error) return undefined;
      if (!isQuotaError(error)) break;
    }
    if (isQuotaError(error)) refusedSize = value.length;
    // Each on its own: one that is refused does not cost the next ones.
    removed.forEach(([otherKey, history]) => {
      try {
        localStorage.setItem(otherKey, history);
      } catch {
        // Not stored again.
      }
    });
    return error;
  } catch (error) {
    // Storage is blocked.
    return error;
  }
};

/** The token of a chat panel, for the deployment it was chosen for. */
type PanelTokens = Record<string, { deploymentId: string; apiKey: string }>;

/** Accounts that signed out, in this tab or in another one. */
const signedOutOwners = new Set<string>();
const signOuts =
  typeof BroadcastChannel === 'undefined'
    ? undefined
    : new BroadcastChannel('backendaiwebui.chat_sign_out');

/** Keeps the tokens for a reload of this tab. */
const storeTokens = (owner: string, chats: ChatHistoryData[]) => {
  if (signedOutOwners.has(owner)) return;
  const tokens: PanelTokens = {};
  chats
    .flatMap((chat) => chat.chats)
    .forEach(({ id, provider: { deploymentId, apiKey } }) => {
      if (deploymentId && apiKey) tokens[id] = { deploymentId, apiKey };
    });
  try {
    sessionStorage.setItem(TOKEN_KEY_PREFIX + owner, JSON.stringify(tokens));
  } catch {
    // The chat asks for the token again after a reload.
  }
};

const withTokens = (owner: string, entries: Entries): Entries => {
  let tokens: PanelTokens = {};
  try {
    tokens =
      JSON.parse(sessionStorage.getItem(TOKEN_KEY_PREFIX + owner) ?? '{}') ??
      {};
  } catch {
    // The chat asks for the token again.
  }
  return entries.map(([id, chat]) => [
    id,
    {
      ...chat,
      chats: chat.chats.map((panel) => {
        const token = tokens[panel.id];
        return token && token.deploymentId === panel.provider.deploymentId
          ? { ...panel, provider: { ...panel.provider, apiKey: token.apiKey } }
          : panel;
      }),
    },
  ]);
};

const removeTokens = (isRemoved: (key: string) => boolean) => {
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(TOKEN_KEY_PREFIX) && isRemoved(key))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // Storage is blocked, so there is nothing to remove.
  }
};

/** At sign-out. Open chats keep their token in memory until the page reloads. */
export function removeChatTokens(owner: string) {
  signedOutOwners.add(owner);
  removeTokens(() => true);
  signOuts?.postMessage(owner);
}

signOuts?.addEventListener('message', ({ data }: MessageEvent<string>) => {
  signedOutOwners.add(data);
  removeTokens((key) => key === TOKEN_KEY_PREFIX + data);
});

/** At sign-in: removes what does not name this user. */
export function prepareChatHistoryFor(userId: string) {
  signedOutOwners.clear();
  removeTokens((key) => !key.endsWith(`|${userId}`));
  try {
    // The history from before accounts had their own.
    localStorage.removeItem(SHARED_KEY);
  } catch {
    // Storage is blocked, so there is nothing to remove.
  }
}

/** The chat history of one account, in memory and in localStorage. */
function createChatHistoryCache(owner: string) {
  const key = ACCOUNT_KEY_PREFIX + owner;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(key);
  } catch {
    // Storage is blocked; the chat goes on in memory.
  }
  const cache = new Map(withTokens(owner, parseEntries(stored)));
  let isNotified = false;
  const store = () => {
    storeTokens(owner, [...cache.values()]);
    return storeEntries(key, [...cache.entries()]);
  };

  return {
    owner,
    /** Returns the error when the browser did not store the chat. */
    set: (id: string, chat: ChatHistoryData): unknown => {
      cache.set(id, chat);
      return store();
    },
    get: (id: string) => cache.get(id),
    size: () => cache.size,
    delete: (id: string): unknown => {
      cache.delete(id);
      return store();
    },
    getAll: () => [...cache.values()],
    /** True once: the user is told one time that a chat is not stored. */
    shouldNotify: () => {
      const isFirst = !isNotified;
      isNotified = true;
      return isFirst;
    },
  };
}

export type ChatHistoryCache = ReturnType<typeof createChatHistoryCache>;

const caches = new Map<string, ChatHistoryCache>();

export function getChatHistoryCache(owner: string): ChatHistoryCache {
  const existing = caches.get(owner);
  if (existing) return existing;

  const cache = createChatHistoryCache(owner);
  caches.set(owner, cache);
  return cache;
}

/** The account a history belongs to: the server and the user. */
export function getChatHistoryOwner(endpoint: string, userId: string) {
  let server = endpoint;
  try {
    const { origin, pathname } = new URL(endpoint);
    server = origin + pathname.replace(/\/+$/, '');
  } catch {
    // Not a full URL: used as it is.
  }
  return `${server}|${userId}`;
}
