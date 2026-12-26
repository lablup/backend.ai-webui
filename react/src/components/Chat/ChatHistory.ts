/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '../../hooks';
import { useProjectPath } from '../../hooks/useRouteScope';
import {
  DEFAULT_CHAT_PARAMETERS,
  type ChatData,
  type ChatProviderData,
  type ChatMessage,
} from './ChatModel';
import { copyCustomEndpointApiKey } from './customEndpointKeyStore';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { customAlphabet } from 'nanoid/non-secure';
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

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

export function generateChatId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function createLocalStorageCache<T>(cacheName: string) {
  const cache = new Map<string, T>(
    JSON.parse(localStorage.getItem(cacheName) ?? '[]'),
  );

  return {
    cache,
    set(key: string, value: T) {
      cache.set(key, value);

      localStorage.setItem(
        cacheName,
        JSON.stringify(Array.from(cache.entries())),
      );
    },
    get(key: string) {
      return cache.get(key);
    },
    size() {
      return cache.size;
    },
    delete(key: string) {
      cache.delete(key);

      localStorage.setItem(
        cacheName,
        JSON.stringify(Array.from(cache.entries())),
      );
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
);

export function useHistory(id: string, provider: ChatProviderData) {
  const { logger } = useBAILogger();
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
    chatHistoryCache.delete(id);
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

    chatHistoryCache.set(data.id, mergedData);
    if (select) {
      activeChatIdRef.current = mergedData.id;
      setChat({ ...mergedData });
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
        const textContent = messages
          .filter((item) => item.role === 'user')
          .map((item) =>
            (item.parts ?? [])
              .filter((part) => part.type === 'text')
              .map((part) => part.text)
              .join('')
              .trim(),
          )
          .find(Boolean);

        if (textContent) {
          label = textContent;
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
