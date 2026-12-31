/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../../app-shim';
import {
  DEFAULT_CHAT_PARAMETERS,
  type ChatData,
  type ChatProviderData,
  type ChatMessage,
} from '../../../../components/Chat/ChatModel';
import { copyCustomEndpointApiKey } from '../../../../components/Chat/customEndpointKeyStore';
import {
  useSuspendedBackendaiClient,
  useWebUINavigate,
} from '../../../../hooks';
import { useProjectPath } from '../../../../hooks/useRouteScope';
import type { ChatSummary } from './chatHistoryDB';
import {
  getChatHistoryOwner,
  getChatHistoryStore,
  type ChatHistoryStore,
  type SaveResult,
  type SaveStatus,
} from './chatHistoryStore';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { customAlphabet } from 'nanoid/non-secure';
import {
  startTransition,
  use,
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

export interface ChatHistoryData {
  id: string;
  label: string;
  chats: ChatData[];
  updatedAt: string;
}

const NOTICE_I18N_KEYS: Partial<Record<SaveStatus, string>> = {
  'attachments-removed': 'chatui.HistoryAttachmentsNotStored',
  'chats-removed': 'chatui.HistoryOldestChatsRemoved',
  failed: 'chatui.HistoryCannotBeStored',
};

/** The history of the signed-in account. Suspends until `id` can be shown. */
export function useChatHistoryStore(id?: string) {
  const client = useSuspendedBackendaiClient();
  const store = getChatHistoryStore(
    getChatHistoryOwner(client._config.endpoint, client.user_uuid),
  );
  use(store.load(id));
  return store;
}

export function useHistory(
  store: ChatHistoryStore,
  id: string,
  provider: ChatProviderData,
) {
  const { logger } = useBAILogger();
  const { message } = App.useApp();
  const { t } = useTranslation();
  const [history, setHistory] = useState<ChatSummary[]>([]);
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

  const reportSaved = async (saving: Promise<SaveResult>) => {
    const { status, error } = await saving;
    if (status === 'ok') return;
    if (status === 'failed') {
      logger.error('Chat history could not be stored', error);
    } else {
      logger.warn('Chat history reached its storage limit:', status);
    }
    const noticeKey = NOTICE_I18N_KEYS[status];
    if (noticeKey && store.shouldNotify(status)) message.warning(t(noticeKey));
  };

  const removeHistory = (id: string) => {
    reportSaved(store.delete(id));
    if (activeChatIdRef.current === id) {
      activeChatIdRef.current = undefined;
    }
    const remaining = store.getSummaries();
    setHistory(remaining);

    return remaining.length;
  };

  const updateHistory = (
    data: ChatHistoryData,
    { select = true }: { select?: boolean } = {},
  ) => {
    const mergedData: ChatHistoryData = _.merge({}, data, {
      updatedAt: new Date().toISOString(),
    });

    reportSaved(store.set(mergedData));
    if (select) {
      activeChatIdRef.current = mergedData.id;
      setChat({ ...mergedData });
    } else {
      store.notifyPages(mergedData);
    }
    setHistory(store.getSummaries());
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

    const storedChat = store.get(chat.id);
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

  // A reply can be saved through a page that was left while it streamed, and
  // another tab can change the chat, so the page listens for such changes.
  useEffect(
    () =>
      store.openPage({
        getActiveChatId: () => activeChatIdRef.current,
        onChange: (savedChat) => {
          if (savedChat && activeChatIdRef.current === savedChat.id) {
            setChat(savedChat);
          }
          setHistory(store.getSummaries());
        },
      }),
    [store],
  );

  const initializeChat = useEffectEvent(() => {
    const loadError = store.getLoadError();
    if (loadError) logger.error('Stored chats could not be read', loadError);

    // Create a new chat history if it doesn't exist
    const cachedChat = store.get(id);
    const chat = cachedChat ? cachedChat : createChat({ provider });

    activeChatIdRef.current = chat.id;
    setChat(chat);
    setHistory(store.getSummaries());
  });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- legacy id-change re-init kept as-is
    initializeChat();
  }, [id]);

  // Only a new chat that is not stored yet takes a changed default deployment.
  const applyDefaultProvider = useEffectEvent(() => {
    startTransition(() =>
      setChat((shownChat) => {
        if (
          !shownChat ||
          store.get(shownChat.id) ||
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
