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
      }
      setHistory([...chatHistoryCache.getAll().sort(sortHistoryByUpdatedAt)]);
    },
    [chatHistoryCache, reportStoreError],
  );

  const addChatData = useCallback(
    ({ provider, id }: ChatData) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const chatData = createChatData({ provider });
      copyCustomEndpointApiKey(id, chatData.id);

      // find origin chat position to insert next to the origin chat
      const index = chat.chats.findIndex((chat) => chat.id === id);

      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return;
      }

      chat.chats.splice(index + 1, 0, chatData);

      if (!chatHistoryCache.get(id)) {
        updateHistory({ ...chat });
        webuiNavigate(buildProjectPath(`chat/${chat.id}`), { replace: true });
        return;
      }

      updateHistory({ ...chat });
    },
    [
      chat,
      chatHistoryCache,
      webuiNavigate,
      buildProjectPath,
      updateHistory,
      logger,
    ],
  );

  const removeChatData = useCallback(
    (id: string) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const index = chat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        return;
      }

      // eslint-disable-next-line react-hooks/immutability -- intentional in-place mutation of cached chat data
      chat.chats = chat.chats.filter((chat) => chat.id !== id);

      updateHistory({ ...chat });
    },
    [chat, updateHistory, logger],
  );

  const updateChatData = useCallback(
    (id: string, data: DeepPartial<ChatData>) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const index = chat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return;
      }

      // eslint-disable-next-line react-hooks/immutability -- intentional in-place mutation of cached chat data
      chat.chats[index] = _.merge({}, chat.chats[index], data);

      const currentChat = chatHistoryCache.get(chat.id);
      if (currentChat) {
        // If the chat is already in the cache, update it
        currentChat.chats[index] = chat.chats[index];
        updateHistory(currentChat);
      } else {
        updateHistory({ ...chat });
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

  const saveChatMessage = useCallback(
    (id: string, message: ChatMessage) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const cachedChat = chatHistoryCache.get(chat.id);
      const isActiveChat = activeChatIdRef.current === chat.id;
      if (!cachedChat && !isActiveChat) return;
      const baseChat = cachedChat ?? chat;

      const index = baseChat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return;
      }

      const chatData = baseChat.chats[index];
      const lastMessage = chatData.messages.at(-1);

      const messages =
        message.id && lastMessage?.id === message.id
          ? [
              ...chatData.messages.slice(0, -1),
              { ...lastMessage, parts: message.parts },
            ]
          : [...chatData.messages, message];

      const chats = [...baseChat.chats];
      chats[index] = { ...chatData, messages };

      let label = baseChat.label;
      if (
        index === 0 &&
        message.role === 'assistant' &&
        baseChat.label === DEFAULT_CHAT_LABEL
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

      updateHistory({ ...baseChat, chats, label }, { select: isActiveChat });
      if (isActiveChat && !cachedChat) {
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

  const clearChatMessage = useCallback(
    (id: string) => {
      if (!chat) {
        logger.error('Chat history is not initialized.');
        return;
      }

      const index = chat.chats.findIndex((item) => item.id === id);
      if (index === -1) {
        logger.error(`Chat with id ${id} not found in cache.`);
        return;
      }

      const chatData = chat.chats.find((item) => item.id === id);
      if (!chatData) {
        logger.error(`Chat with id ${id} not found in chat history.`);
        return;
      }

      // eslint-disable-next-line react-hooks/immutability -- intentional in-place mutation of cached chat data
      chat.chats[index].messages = [];

      updateHistory({ ...chat });
    },
    [chat, updateHistory, logger],
  );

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
    updateHistory,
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
