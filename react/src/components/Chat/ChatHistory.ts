/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../app-shim';
import { useSuspendedBackendaiClient, useWebUINavigate } from '../../hooks';
import { useProjectPath } from '../../hooks/useRouteScope';
import {
  DEFAULT_CHAT_PARAMETERS,
  type ChatData,
  type ChatProviderData,
  type ChatMessage,
} from './ChatModel';
import {
  getChatHistoryCache,
  getChatHistoryOwner,
  type ChatHistoryCache,
} from './chatHistoryStorage';
import { copyCustomEndpointApiKey } from './customEndpointKeyStore';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { customAlphabet } from 'nanoid/non-secure';
import { useEffect, useCallback, useRef, useState } from 'react';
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

// Chat history cache and hook to manage chat list and update chat history
export interface ChatHistoryData {
  id: string;
  label: string;
  chats: ChatData[];
  updatedAt: string;
}

/** The history of the signed-in account. */
export function useChatHistoryCache() {
  'use memo';
  const client = useSuspendedBackendaiClient();
  return getChatHistoryCache(
    getChatHistoryOwner(client._config.endpoint, client.user_uuid),
  );
}

/** The chat goes on in memory when the browser does not store it. */
function useReportStoreError(chatHistoryCache: ChatHistoryCache) {
  'use memo';
  const { logger } = useBAILogger();
  const { message } = App.useApp();
  const { t } = useTranslation();

  return (error: unknown) => {
    if (!error) return;
    logger.error('Chat history could not be stored', error);
    if (chatHistoryCache.shouldNotify()) {
      message.warning(t('chatui.HistoryCannotBeStored'));
    }
  };
}

// A reply can be saved through a page that was left while it streamed. The page
// open now shows its own copy of the chat, so it has to hear about that save.
const backgroundSaveListeners = new Set<
  (chatHistoryCache: ChatHistoryCache, chat: ChatHistoryData) => void
>();

export function useHistory(
  chatHistoryCache: ChatHistoryCache,
  id: string,
  provider: ChatProviderData,
) {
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

  const reportStoreError = useReportStoreError(chatHistoryCache);

  const removeHistory = useCallback(
    (id: string) => {
      reportStoreError(chatHistoryCache.delete(id));
      if (activeChatIdRef.current === id) {
        activeChatIdRef.current = undefined;
      }
      setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);

      return chatHistoryCache.size();
    },
    [chatHistoryCache, reportStoreError],
  );

  const updateHistory = useCallback(
    (data: ChatHistoryData, { select = true }: { select?: boolean } = {}) => {
      const mergedData: ChatHistoryData = _.merge({}, data, {
        updatedAt: new Date().toISOString(),
      });

      reportStoreError(chatHistoryCache.set(data.id, mergedData));
      if (select) {
        activeChatIdRef.current = mergedData.id;
        setChat({ ...mergedData });
      } else {
        backgroundSaveListeners.forEach((onSaved) =>
          onSaved(chatHistoryCache, mergedData),
        );
      }
      setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    },
    [chatHistoryCache, reportStoreError],
  );

  // Builds the next state from the stored record: this render's `chat` can miss
  // messages saved since. Only a chat that is not stored yet starts from `chat`.
  const updateLatestChat = useCallback(
    (
      getNextChat: (latestChat: ChatHistoryData) => ChatHistoryData | undefined,
    ) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const storedChat = chatHistoryCache.get(chat.id);
      const isActiveChat = activeChatIdRef.current === chat.id;
      // Removed from the history, or left before it was ever stored.
      if (!storedChat && !isActiveChat) return;

      const nextChat = getNextChat(storedChat ?? chat);
      if (!nextChat) return;

      updateHistory(nextChat, { select: isActiveChat });
      if (isActiveChat && !storedChat) {
        webuiNavigate(buildProjectPath(`chat/${chat.id}`), { replace: true });
      }
    },
    [
      chat,
      chatHistoryCache,
      updateHistory,
      webuiNavigate,
      buildProjectPath,
      logger,
    ],
  );

  const updateLatestChatData = useCallback(
    (id: string, getNextChatData: (latestChatData: ChatData) => ChatData) => {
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
    },
    [updateLatestChat, logger],
  );

  const renameChat = useCallback(
    (label: string) => {
      updateLatestChat((latestChat) => ({ ...latestChat, label }));
    },
    [updateLatestChat],
  );

  const addChatData = useCallback(
    (id: string) => {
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
    },
    [updateLatestChat, logger],
  );

  const removeChatData = useCallback(
    (id: string) => {
      updateLatestChat((latestChat) => ({
        ...latestChat,
        chats: latestChat.chats.filter((item) => item.id !== id),
      }));
    },
    [updateLatestChat],
  );

  const updateChatData = useCallback(
    (id: string, data: DeepPartial<ChatData>) => {
      updateLatestChatData(id, (latestChatData) =>
        _.merge({}, latestChatData, data),
      );
    },
    [updateLatestChatData],
  );

  const saveChatMessage = useCallback(
    (id: string, message: ChatMessage) => {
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
    },
    [updateLatestChat, logger],
  );

  const clearChatMessage = useCallback(
    (id: string) => {
      updateLatestChatData(id, (latestChatData) => ({
        ...latestChatData,
        messages: [],
      }));
    },
    [updateLatestChatData],
  );

  useEffect(() => {
    const onSaved = (
      savedCache: ChatHistoryCache,
      savedChat: ChatHistoryData,
    ) => {
      // Another account's reply is not shown here.
      if (savedCache !== chatHistoryCache) return;
      if (activeChatIdRef.current === savedChat.id) setChat(savedChat);
      setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    };
    backgroundSaveListeners.add(onSaved);
    return () => {
      backgroundSaveListeners.delete(onSaved);
    };
  }, [chatHistoryCache]);

  useEffect(() => {
    // Create a new chat history if it doesn't exist
    const cachedChat = chatHistoryCache.get(id);
    const chat = cachedChat ? cachedChat : createChat({ provider });

    activeChatIdRef.current = chat.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- legacy id-change re-init kept as-is
    setChat(chat);
    setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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

export function createChatData({ provider }: { provider: ChatProviderData }) {
  return {
    id: generateChatDataId('/chat'),
    sync: true,
    usingParameters: false,
    parameters: DEFAULT_CHAT_PARAMETERS,
    provider: provider,
    messages: [],
  };
}

export function createChat({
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
