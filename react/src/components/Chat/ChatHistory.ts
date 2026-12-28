/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App, type MessageApi } from '../../app-shim';
import { useWebUINavigate } from '../../hooks';
import { useProjectPath } from '../../hooks/useRouteScope';
import {
  DEFAULT_CHAT_PARAMETERS,
  type ChatData,
  type ChatProviderData,
  type ChatMessage,
} from './ChatModel';
import { copyCustomEndpointApiKey } from './customEndpointKeyStore';
import { useBAILogger, type BAILogger } from 'backend.ai-ui';
import type { TFunction } from 'i18next';
import * as _ from 'lodash-es';
import { customAlphabet } from 'nanoid/non-secure';
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

// Utils for chat history cache
const createIdGenerator = () => {
  const generator = customAlphabet(
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    8,
  );
  return (prefix: string) => `${prefix}/${generator()}`;
};

const generateChatDataId = createIdGenerator();

const DEFAULT_CHAT_LABEL = 'Chat';

function getFirstLine(text: string) {
  return text
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .find(Boolean);
}

export function generateChatId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

type CachePersistStatus =
  'ok' | 'attachments-dropped' | 'entries-unpersisted' | 'failed';

interface CachePersistResult {
  status: CachePersistStatus;
  /** Kept in memory for this session, but left out of the stored copy. */
  unpersistedKeys: string[];
}

const INLINED_ATTACHMENT_URL_PREFIX = 'data:';

// localStorage is ~5 MB per origin for the whole WebUI (the spec suggests that
// figure and every current browser applies it), shared with 27 other
// `setItem` call sites. Chat history takes a slice instead of the budget.
const MAX_PERSISTED_CHARS = 2_000_000;

function isInlinedFilePart(value: unknown): value is { url: string } {
  return (
    _.isPlainObject(value) &&
    _.get(value, 'type') === 'file' &&
    _.isString(_.get(value, 'url')) &&
    _.startsWith(_.get(value, 'url'), INLINED_ATTACHMENT_URL_PREFIX)
  );
}

// JSON replacer keeping an attachment's identity (type/mediaType/filename) but
// dropping the inlined base64 payload, which is what blows the quota.
function withoutInlinedAttachments(isDropped: (part: object) => boolean) {
  return (_key: string, value: unknown) =>
    isInlinedFilePart(value) && isDropped(value)
      ? { ...value, url: '' }
      : value;
}

export function createLocalStorageCache<T>(
  cacheName: string,
  // Ascending by recency (oldest first); Map insertion order without it.
  compareRecency?: (a: T, b: T) => number,
) {
  const cache = new Map<string, T>(
    JSON.parse(localStorage.getItem(cacheName) ?? '[]'),
  );

  const write = (serialized: string) => {
    if (serialized.length > MAX_PERSISTED_CHARS) return false;
    try {
      localStorage.setItem(cacheName, serialized);
      return true;
    } catch {
      // QuotaExceededError, or a browser refusing storage entirely.
      return false;
    }
  };

  // Degrades the stored copy instead of throwing. Text comes before
  // attachments, and both are kept from the newest on, skipping what does not
  // fit. Every call starts over, so freed space is used again.
  const persist = (): CachePersistResult => {
    const entries = Array.from(cache.entries());
    if (write(JSON.stringify(entries))) {
      return { status: 'ok', unpersistedKeys: [] };
    }

    const newestFirst = entries
      .map((entry) => {
        const attachments: Array<{ part: object; size: number }> = [];
        const text = JSON.stringify(
          entry,
          withoutInlinedAttachments((part) => {
            const url = JSON.stringify(_.get(part, 'url'));
            attachments.unshift({ part, size: url.length - 2 });
            return true;
          }),
        );
        return { key: entry[0], value: entry[1], text, attachments };
      })
      .reverse();
    if (compareRecency) {
      newestFirst.sort((a, b) => compareRecency(b.value, a.value));
    }

    // The newest entry is the conversation the user is in: without it the
    // previously stored copy is worth more than a new one.
    const minBudget = (newestFirst[0]?.text.length ?? 0) + 2;
    let budget = MAX_PERSISTED_CHARS;
    while (minBudget <= budget) {
      const storedKeys = new Set<string>();
      let textSize = 1;
      for (const { key, text } of newestFirst) {
        if (textSize + text.length + 1 > budget) continue;
        storedKeys.add(key);
        textSize += text.length + 1;
      }

      const droppedParts = new Set<object>();
      let size = textSize;
      for (const { key, attachments } of newestFirst) {
        if (!storedKeys.has(key)) continue;
        for (const attachment of attachments) {
          if (size + attachment.size > budget) {
            droppedParts.add(attachment.part);
          } else {
            size += attachment.size;
          }
        }
      }

      const serialized = JSON.stringify(
        entries.filter(([key]) => storedKeys.has(key)),
        withoutInlinedAttachments((part) => droppedParts.has(part)),
      );
      if (write(serialized)) {
        const unpersistedKeys = entries
          .map(([key]) => key)
          .filter((key) => !storedKeys.has(key));
        return {
          status: unpersistedKeys.length
            ? 'entries-unpersisted'
            : droppedParts.size
              ? 'attachments-dropped'
              : 'ok',
          unpersistedKeys,
        };
      }
      if (size <= minBudget) break;
      // The browser has less room than the budget; how much is not readable.
      // Every text is tried without attachments before an entry is left out.
      budget = Math.max(
        size > textSize ? textSize : minBudget,
        Math.floor(size * 0.75),
      );
    }

    return { status: 'failed', unpersistedKeys: [] };
  };

  return {
    cache,
    set(key: string, value: T) {
      cache.set(key, value);

      return persist();
    },
    get(key: string) {
      return cache.get(key);
    },
    size() {
      return cache.size;
    },
    delete(key: string) {
      cache.delete(key);

      return persist();
    },
    clear: () => {
      cache.clear();
      localStorage.removeItem(cacheName);
    },
    getAll() {
      return Array.from(cache.entries()).map(([key, value]) => ({
        id: key,
        ...value,
      }));
    },
  };
}

// Chat history cache and hook to manage chat list and update chat history
export interface ChatHistoryData {
  id: string;
  label: string;
  chats: ChatData[];
  updatedAt: string;
}

const chatHistoryCache = createLocalStorageCache<ChatHistoryData>(
  'backendaiwebui.cache.chat_history',
  (a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
);

const PERSIST_NOTICE_I18N_KEYS: Partial<Record<CachePersistStatus, string>> = {
  'attachments-dropped': 'chatui.HistoryAttachmentsNotStored',
  'entries-unpersisted': 'chatui.HistoryOlderChatsNotStored',
  failed: 'chatui.HistoryNotStored',
};

interface PersistReportContext {
  logger: BAILogger;
  message: MessageApi;
  t: TFunction;
}

// Every saved message reports, so the toast is raised only when the status
// changes. It outlives the page, like the cache it describes.
let lastReportedStatus: CachePersistStatus = 'ok';

function reportPersistResult(
  result: CachePersistResult,
  { logger, message, t }: PersistReportContext,
) {
  switch (result.status) {
    case 'attachments-dropped':
      logger.warn(
        'Chat history exceeded its browser storage budget or the storage quota; attachments were dropped from the stored history.',
      );
      break;
    case 'entries-unpersisted':
      logger.warn(
        'Chat history exceeded its browser storage budget or the storage quota; these chats are no longer stored:',
        result.unpersistedKeys,
      );
      break;
    case 'failed':
      logger.error(
        'Chat history could not be stored; the latest changes will not survive a reload.',
      );
      break;
  }

  const noticeKey = PERSIST_NOTICE_I18N_KEYS[result.status];
  if (noticeKey && lastReportedStatus !== result.status) {
    message.warning(t(noticeKey));
  }
  lastReportedStatus = result.status;
}

// A reply can be saved through a page that was left while it streamed. The page
// open now shows its own copy of the chat, so it has to hear about that save.
const backgroundSaveListeners = new Set<(chat: ChatHistoryData) => void>();

export function useHistory(id: string, provider: ChatProviderData) {
  const { logger } = useBAILogger();
  const { message } = App.useApp();
  const { t } = useTranslation();
  const [history, setHistory] = useState<ChatHistoryData[]>([]);
  const [chat, setChat] = useState<ChatHistoryData | undefined>(undefined);
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const activeChatIdRef = useRef<string | undefined>(undefined);
  useEffect(
    () => () => {
      activeChatIdRef.current = undefined;
    },
    [],
  );

  const removeHistory = (id: string) => {
    reportPersistResult(chatHistoryCache.delete(id), {
      logger,
      message,
      t,
    });
    if (activeChatIdRef.current === id) {
      activeChatIdRef.current = undefined;
    }
    setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);

    return chatHistoryCache.size();
  };

  const updateHistory = (
    data: ChatHistoryData,
    { select = true }: { select?: boolean } = {},
  ) => {
    const mergedData: ChatHistoryData = _.merge({}, data, {
      updatedAt: new Date().toISOString(),
    });

    reportPersistResult(chatHistoryCache.set(data.id, mergedData), {
      logger,
      message,
      t,
    });
    if (select) {
      activeChatIdRef.current = mergedData.id;
      setChat({ ...mergedData });
    } else {
      backgroundSaveListeners.forEach((onSaved) => onSaved(mergedData));
    }
    setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
  };

  // Builds the next state from the stored record: this render's `chat` can miss
  // messages saved since. Only a chat that is not stored yet starts from `chat`.
  const updateLatestChat = (
    getNextChat: (latestChat: ChatHistoryData) => ChatHistoryData | undefined,
  ) => {
    if (!chat) {
      logger.error('Chat history is not initialized.');
      return;
    }

    const storedChat = getChatById(chat.id);
    const isActiveChat = activeChatIdRef.current === chat.id;
    // Removed from the history, or left before it was ever stored.
    if (!storedChat && !isActiveChat) return;

    const nextChat = getNextChat(storedChat ?? chat);
    if (!nextChat) return;

    updateHistory(nextChat, { select: isActiveChat });
    if (isActiveChat && !storedChat) {
      webuiNavigate(buildProjectPath(`chat/${chat.id}`), { replace: true });
    }
  };

  const updateLatestChatData = (
    id: string,
    getNextChatData: (latestChatData: ChatData) => ChatData,
  ) => {
    updateLatestChat((latestChat) => {
      if (!latestChat.chats.some((item) => item.id === id)) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return undefined;
      }

      return {
        ...latestChat,
        chats: latestChat.chats.map((item) =>
          item.id === id ? getNextChatData(item) : item,
        ),
      };
    });
  };

  const renameChat = (label: string) => {
    updateLatestChat((latestChat) => ({ ...latestChat, label }));
  };

  const addChatData = (id: string) => {
    updateLatestChat((latestChat) => {
      const index = latestChat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return undefined;
      }

      const { provider } = latestChat.chats[index];
      const chatData = createChatData({ provider });
      copyCustomEndpointApiKey(id, chatData.id);

      // insert next to the origin chat
      const chats = [...latestChat.chats];
      chats.splice(index + 1, 0, chatData);
      return { ...latestChat, chats };
    });
  };

  const removeChatData = (id: string) => {
    updateLatestChat((latestChat) => ({
      ...latestChat,
      chats: latestChat.chats.filter((item) => item.id !== id),
    }));
  };

  const updateChatData = (id: string, data: DeepPartial<ChatData>) => {
    updateLatestChatData(id, (latestChatData) =>
      _.merge({}, latestChatData, data),
    );
  };

  const saveChatMessage = (id: string, message: ChatMessage) => {
    updateLatestChat((latestChat) => {
      const index = latestChat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return undefined;
      }

      const chatData = latestChat.chats[index];
      const lastMessage = chatData.messages.at(-1);

      const messages =
        message.id && lastMessage?.id === message.id
          ? [
              ...chatData.messages.slice(0, -1),
              { ...lastMessage, parts: message.parts },
            ]
          : [...chatData.messages, message];

      let label = latestChat.label;
      if (
        index === 0 &&
        message.role === 'assistant' &&
        latestChat.label === DEFAULT_CHAT_LABEL
      ) {
        const title = messages
          .filter((item) => item.role === 'user')
          .map((item) =>
            getFirstLine(
              (item.parts ?? [])
                .filter((part) => part.type === 'text')
                .map((part) => part.text)
                .join(''),
            ),
          )
          .find(Boolean);

        if (title) {
          label = title;
        }
      }

      const chats = [...latestChat.chats];
      chats[index] = { ...chatData, messages };
      return { ...latestChat, chats, label };
    });
  };

  const clearChatMessage = (id: string) => {
    updateLatestChatData(id, (latestChatData) => ({
      ...latestChatData,
      messages: [],
    }));
  };

  useEffect(() => {
    const onSaved = (savedChat: ChatHistoryData) => {
      if (activeChatIdRef.current === savedChat.id) setChat(savedChat);
      setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    };
    backgroundSaveListeners.add(onSaved);
    return () => {
      backgroundSaveListeners.delete(onSaved);
    };
  }, []);

  useEffect(() => {
    // Create a new chat history if it doesn't exist
    const cachedChat = getChatById(id);
    const chat = cachedChat ? cachedChat : createChat({ provider });

    activeChatIdRef.current = chat.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- legacy id-change re-init kept as-is
    setChat(chat);
    setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Only a new chat that is not stored yet takes a changed default deployment.
  const applyDefaultProvider = useEffectEvent(() => {
    startTransition(() =>
      setChat((shownChat) => {
        if (
          !shownChat ||
          getChatById(shownChat.id) ||
          shownChat.chats[0]?.provider.deploymentId === provider.deploymentId
        ) {
          return shownChat;
        }
        return {
          ...shownChat,
          chats: shownChat.chats.map((item) => ({ ...item, provider })),
        };
      }),
    );
  });
  useEffect(() => {
    applyDefaultProvider();
  }, [provider.deploymentId]);

  return {
    chat,
    addChatData,
    removeChatData,
    updateChatData,
    saveChatMessage,
    clearChatMessage,
    history,
    removeHistory,
    renameChat,
  };
}

export function getChatById(id: string) {
  return chatHistoryCache.get(id);
}

function createChatData({ provider }: { provider: ChatProviderData }) {
  return {
    id: generateChatDataId('/chat'),
    sync: true,
    usingParameters: false,
    parameters: DEFAULT_CHAT_PARAMETERS,
    provider: provider,
    messages: [],
  };
}

function createChat({
  chats,
  provider,
}: {
  chats?: ChatData[];
  provider: ChatProviderData;
}) {
  const dateTime = new Date();
  const id = generateChatId();
  const newChats: ChatHistoryData = {
    id,
    label: DEFAULT_CHAT_LABEL,
    chats: chats ?? [createChatData({ provider })],
    updatedAt: dateTime.toISOString(),
  };

  return newChats;
}

function sortHistoryByUpdatedAt(a: ChatHistoryData, b: ChatHistoryData) {
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}
