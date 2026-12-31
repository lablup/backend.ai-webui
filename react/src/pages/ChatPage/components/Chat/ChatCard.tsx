/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ChatCardQuery } from '../../../../__generated__/ChatCardQuery.graphql';
import { App } from '../../../../app-shim';
import {
  ChatData,
  ChatMessage,
  ChatModel,
  ChatProviderData,
  DEFAULT_BASE_PATH,
  getAIErrorMessage,
  getLatestUserMessage,
  isCustomEndpointProvider,
  withoutStorageDroppedAttachments,
} from '../../../../components/Chat/ChatModel';
import {
  setCustomEndpointApiKey,
  useCustomEndpointApiKey,
} from '../../../../components/Chat/customEndpointKeyStore';
import { fetchOpenAIModels } from '../../../../components/Chat/openAIModels';
import { CATALOG_FETCH_LIMIT } from '../../../../helper/const-vars';
import { useAIAgent } from '../../../../hooks/useAIAgent';
import type { ProjectContextOrNull } from '../../../../types/projectContext';
import AgentKeyRejectedBanner from './AgentKeyRejectedBanner';
import PureChatHeader from './ChatHeader';
import PureChatInput from './ChatInput';
import ChatMessages from './ChatMessages';
import CustomEndpointForm from './CustomEndpointForm';
import { CustomModelForm } from './CustomModelForm';
import type { DeploymentSearchScope } from './ScopedDeploymentSelect';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { useChat } from '@ai-sdk/react';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  APICallError,
  DefaultChatTransport,
  convertToModelMessages,
  extractReasoningMiddleware,
  streamText,
  wrapLanguageModel,
} from 'ai';
import {
  BAICard,
  BAIFlex,
  BAILogger,
  filterOutNullAndUndefined,
  toGlobalId,
  useBAILogger,
  useEventNotStable,
  useRefreshedLazyLoadQuery,
  useUpdatableState,
  useTanQuery,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { memo, useEffect, useRef, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

// Astryx `Card` has no `title`/`styles` slots, so the header/body split below
// is hand-composed; callers pass only `style`.
interface ChatCardProps {
  project: ProjectContextOrNull;
  deploymentScope?: DeploymentSearchScope | null;
  style?: React.CSSProperties;
  chat: ChatData;
  onUpdateChat?: (partialChat: DeepPartial<ChatData>) => void;
  onRemoveChat?: (chat: ChatData) => void;
  onAddChat?: (chat: ChatData) => void;
  onChangeDeployment?: (deploymentId: string) => void;
  onChangeModel?: (modelId: string) => void;
  onChangeAgent?: (agentId: string) => void;
  onChangeSync?: (sync: boolean) => void;
  onSaveMessage?: (message: ChatMessage) => void;
  onClearMessage?: (chat: ChatData) => void;
  closable?: boolean;
  cloneable?: boolean;
  fetchOnClient?: boolean;
  defaultDeploymentId?: string;
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // `FileReader.result` is typed `string | ArrayBuffer | null`; only a
      // string is a valid data URL. Reject instead of casting so a malformed
      // read can never produce an invalid `url` downstream.
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader did not return a data URL string.'));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('Failed to read the file.'));
    // Without an abort handler the Promise would hang forever if the read is
    // aborted (e.g. the file becomes unavailable mid-read).
    reader.onabort = () => reject(new Error('File reading was aborted.'));
    reader.readAsDataURL(file);
  });
}

function useModels(
  provider: ChatProviderData,
  fetchKey: string,
  baseURL?: string,
  effectiveApiKey?: string,
) {
  const { t } = useTranslation();
  const getModelsErrorMessage = (status?: number) => {
    switch (status) {
      case 401:
        return t('error.UnauthorizedToken');
      case 404:
        return t('error.NotFoundBasePath');
      case 500:
        return t('error.InternalServerError');
      case 503:
        return t('error.ServiceUnavailable');
      default:
        return t('error.UnknownError');
    }
  };

  const { data: modelsResult, isLoading: isLoadingModels } = useTanQuery<{
    data: Array<ChatModel>;
    error?: number;
  }>({
    queryKey: ['models', fetchKey, baseURL, effectiveApiKey],
    queryFn: async () => {
      if (!baseURL) {
        return { data: [] };
      }
      try {
        const result = await fetchOpenAIModels(baseURL, effectiveApiKey);
        return {
          data: result.data,
          error: result.error
            ? result.error.kind === 'http'
              ? result.error.status
              : -1
            : undefined,
        };
      } catch {
        return { data: [], error: -1 };
      }
    },
  });

  const modelId =
    provider.modelId &&
    _.includes(_.map(modelsResult?.data || [], 'id'), provider.modelId)
      ? provider.modelId
      : (modelsResult?.data?.[0]?.id ?? 'custom');

  const modelsError = modelsResult?.error
    ? getModelsErrorMessage(modelsResult.error)
    : undefined;
  const modelsErrorStatus = modelsResult?.error;

  return {
    // useTanQuery leaves `data` undefined until the query settles; normalize to
    // an empty array so consumers (ChatHeader, the CustomModelForm gate) keep a
    // stable `ChatModel[]` shape. `isLoadingModels` distinguishes the in-flight
    // window from a genuinely empty result.
    models: modelsResult?.data ?? [],
    modelId,
    modelsError,
    modelsErrorStatus,
    isLoadingModels,
  } as const;
}

function withoutStorageDroppedAttachmentsInBody(
  init?: RequestInit,
): RequestInit | undefined {
  if (!_.isString(init?.body)) return init;
  try {
    const body = JSON.parse(init.body);
    if (!_.isArray(body?.messages)) return init;
    return {
      ...init,
      body: JSON.stringify({
        ...body,
        messages: withoutStorageDroppedAttachments(body.messages),
      }),
    };
  } catch {
    return init;
  }
}

const ChatHeader = PureChatHeader;

const ChatInput = React.memo(PureChatInput);

// The agent editor stores the ID as typed.
const normalizeDeploymentId = (id?: string) => id?.trim().toLowerCase();

function createBaseURL(
  logger: BAILogger,
  basePath?: string,
  deploymentUrl?: string | null,
) {
  if (!deploymentUrl) return undefined;
  try {
    // Only the path is taken from `basePath`, which is typed by hand.
    const { pathname, search } = new URL(basePath ?? '', deploymentUrl);
    const baseURL = new URL(deploymentUrl);
    baseURL.pathname = pathname;
    baseURL.search = search;
    baseURL.hash = '';
    return baseURL.toString();
  } catch {
    logger.error('Invalid base URL:', basePath, 'deploymentUrl', deploymentUrl);
  }
}

const PureChatCard: React.FC<ChatCardProps> = ({
  project,
  deploymentScope,
  chat,
  onUpdateChat,
  closable,
  cloneable,
  fetchOnClient,
  onRemoveChat,
  onAddChat,
  onSaveMessage,
  onClearMessage,
  style,
}) => {
  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { message: appMessage } = App.useApp();
  const deploymentResult = useRefreshedLazyLoadQuery<ChatCardQuery>(
    graphql`
      query ChatCardQuery($deploymentId: ID!, $tokenLimit: Int!) {
        deployment(id: $deploymentId) @catch {
          id
          entityId
          networkAccess {
            endpointUrl
          }
          replicaState {
            desiredReplicaCount
          }
          # Same list DeploymentTokenSelect offers; expiry is filtered client-side.
          accessTokens(
            orderBy: [{ field: CREATED_AT, direction: DESC }]
            limit: $tokenLimit
          ) @catch(to: NULL) {
            edges {
              node {
                token
                createdAt
                expiresAt
              }
            }
          }
          ...ChatHeader_Deployment
        }
      }
    `,
    {
      // `chat.provider.deploymentId` holds the deployment's local UUID (it also
      // travels through the `deploymentId` URL param), while the Strawberry
      // `deployment(id:)` field takes the global Relay ID. The empty string
      // goes with `isSkipped` below, which sends no request.
      deploymentId: chat.provider.deploymentId
        ? toGlobalId('ModelDeployment', chat.provider.deploymentId)
        : '',
      tokenLimit: CATALOG_FETCH_LIMIT,
    },
    { isSkipped: !chat.provider.deploymentId },
  );
  const deployment = deploymentResult.deployment.ok
    ? deploymentResult.deployment.value
    : null;
  const hasNoDesiredReplicas =
    deployment?.replicaState.desiredReplicaCount === 0;
  // Consumers below address the deployment by its local UUID, as the chat
  // provider and the `deploymentId` URL param do.
  const deploymentId = deployment?.entityId;

  const { token } = useTheme();

  const [isPendingUpdate, startUpdateTransition] = useTransition();

  const dropContainerRef = useRef<HTMLDivElement>(null);
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);

  const { agents, getEndpointBinding } = useAIAgent();
  const agent = agents.find((a) => a.id === chat.provider.agentId);
  const agentEndpoint = agent ? getEndpointBinding(agent.id) : undefined;
  const agentEndpointUrl = agentEndpoint?.endpoint_url;

  // A custom endpoint's key is per chat panel and memory-only; the persisted
  // provider record carries the URL alone.
  const isCustomEndpoint =
    !agentEndpointUrl && isCustomEndpointProvider(chat.provider);
  const customApiKey = useCustomEndpointApiKey(chat.id);
  const [isCustomFormOpen, setIsCustomFormOpen] = useState(false);
  // A stored key that is not one of the deployment's valid tokens (none,
  // expired, deleted) yields to the newest valid one. DeploymentTokenSelect
  // refetches the same field, so a token created later joins this list.
  const now = dayjs();
  const validDeploymentTokens = deployment?.accessTokens
    ? filterOutNullAndUndefined(
        deployment.accessTokens.edges?.map((edge) => edge?.node),
      ).filter(
        (node) =>
          node.token && (!node.expiresAt || dayjs(node.expiresAt).isAfter(now)),
      )
    : undefined;
  // The token in use stays while it is valid: another one starts `useChat` over.
  const [tokenInUse, setTokenInUse] = useState(chat.provider.apiKey);
  const isValidToken = (token?: string) =>
    !!validDeploymentTokens?.some((node) => node.token === token);
  const deploymentApiKey =
    !validDeploymentTokens || isValidToken(chat.provider.apiKey)
      ? chat.provider.apiKey
      : isValidToken(tokenInUse)
        ? tokenInUse
        : _.maxBy(validDeploymentTokens, 'createdAt')?.token;
  if (deploymentApiKey !== tokenInUse) setTokenInUse(deploymentApiKey);
  const isAgentDeployment =
    !!deploymentId &&
    normalizeDeploymentId(agentEndpoint?.endpoint_id) === deploymentId;
  const isAgentKeyInUse =
    !!agentEndpointUrl ||
    (!isCustomEndpoint && isAgentDeployment && !!agentEndpoint?.endpoint_token);
  // Each address has its own key: the agent's URL or deployment the agent's
  // key, a custom URL the key entered for it.
  const effectiveApiKey = agentEndpointUrl
    ? agentEndpoint.endpoint_token
    : isCustomEndpoint
      ? customApiKey
      : (isAgentDeployment && agentEndpoint?.endpoint_token) ||
        deploymentApiKey;

  const baseURL = isCustomEndpoint
    ? chat.provider.baseURL
    : createBaseURL(
        logger,
        chat.provider.basePath,
        agentEndpointUrl || deployment?.networkAccess.endpointUrl,
      );
  const { models, modelId, modelsError, modelsErrorStatus, isLoadingModels } =
    useModels(chat.provider, fetchKey, baseURL, effectiveApiKey);
  const showCustomEndpointForm =
    isCustomFormOpen ||
    (isCustomEndpoint && !isLoadingModels && _.isEmpty(models));
  // `models` is empty while a fetch is in flight, so the form (and its "cannot
  // find model" banner) follows the last settled result: hidden on a first
  // load, kept through a refresh started from it. A deployment with no desired
  // replicas shows it at once, for its warning.
  const modelFormOwner = agentEndpointUrl || deploymentId;
  const hasNoModels =
    !!baseURL &&
    !isCustomEndpoint &&
    !!(deployment || agentEndpointUrl) &&
    _.isEmpty(models);
  const [settledModelForm, setSettledModelForm] = useState<{
    owner?: string;
    show: boolean;
  }>({ show: false });
  if (
    !isLoadingModels &&
    (settledModelForm.owner !== modelFormOwner ||
      settledModelForm.show !== hasNoModels)
  ) {
    setSettledModelForm({ owner: modelFormOwner, show: hasNoModels });
  }
  const showModelForm = isLoadingModels
    ? hasNoModels &&
      (hasNoDesiredReplicas ||
        (settledModelForm.show && settledModelForm.owner === modelFormOwner))
    : hasNoModels;
  const isApiKeyMissing =
    isCustomEndpoint && !customApiKey && modelsErrorStatus === 401;

  const [input, setInput] = useState('');
  const [isAgentKeyRejected, setIsAgentKeyRejected] = useState(false);

  // Because there is an issue(https://github.com/vercel/ai/issues/8956) with useChat that does not run a new transport without an id change,
  // we have to change the id and use fetch by utilizing useEventNotStable.
  const useChatId = `chat-${baseURL}-${modelId}-${effectiveApiKey}`;
  // An answer is stored when it is complete, so not while it streams and not
  // when it was stopped.
  const hasUnstoredAnswerRef = useRef(false);

  const { error, messages, stop, status, sendMessage, setMessages } = useChat({
    experimental_throttle: 100,
    messages: chat.messages,
    id: useChatId,
    transport: new DefaultChatTransport({
      api: baseURL,
      body: {
        modelId: modelId,
      },
      headers: effectiveApiKey
        ? { Authorization: `Bearer ${effectiveApiKey}` }
        : undefined,
      fetch: useEventNotStable(async (input, init) => {
        hasUnstoredAnswerRef.current = true;
        // For custom models or client-side fetching, handle directly
        if (
          fetchOnClient ||
          modelId === 'custom' ||
          agentEndpointUrl ||
          isCustomEndpoint
        ) {
          const provider = createOpenAICompatible({
            name: 'backend-ai',
            baseURL: baseURL ?? '',
            apiKey: effectiveApiKey || (agentEndpointUrl ? undefined : 'dummy'),
          });

          setIsAgentKeyRejected(false);
          try {
            const body = JSON.parse(init?.body as string);
            const result = streamText({
              abortSignal: init?.signal || undefined,
              model: wrapLanguageModel({
                model: provider.chatModel(modelId),
                middleware: [
                  extractReasoningMiddleware({
                    tagName: 'think',
                  }),
                  // The openai-compatible provider does not advertise any
                  // `supportedUrls`, so the AI SDK treats a `data:` image
                  // attachment as a remote asset and tries to *download* it,
                  // failing with "Failed to download data:image/...". Advertise
                  // that the model accepts image URLs inline so the SDK passes
                  // the data URL straight through as an `image_url` part.
                  {
                    overrideSupportedUrls: () => ({
                      'image/*': [/^data:/, /^https?:\/\//],
                    }),
                  },
                ],
              }),
              messages: convertToModelMessages(
                withoutStorageDroppedAttachments(body?.messages ?? []),
              ),
              system: agent?.systemPrompt || undefined,
              ...(chat.usingParameters ? chat.parameters : {}),
            });

            const userMessage = getLatestUserMessage(body.messages);
            if (userMessage) {
              onSaveMessage?.(userMessage);
            }

            return result.toUIMessageStreamResponse({
              // Surface the model-reported output token count on the final
              // message so ChatTokenCounter can use the exact usage value for
              // TPS instead of the gpt-tokenizer estimate. Only emitted on the
              // 'finish' event (usage is not known mid-stream).
              messageMetadata: ({ part }) => {
                if (part.type === 'finish') {
                  return { outputTokens: part.totalUsage.outputTokens };
                }
              },
              onError: (error) => {
                if (
                  isAgentKeyInUse &&
                  APICallError.isInstance(error) &&
                  (error.statusCode === 401 || error.statusCode === 403)
                ) {
                  setIsAgentKeyRejected(true);
                }
                return getAIErrorMessage(error);
              },
              onFinish: (event) => {
                if (!event.isAborted && event.responseMessage) {
                  hasUnstoredAnswerRef.current = false;
                  onSaveMessage?.(event.responseMessage);
                }
              },
            });
          } catch (error) {
            logger.error('Client-side streaming error:', error);
            // Fallback to regular fetch
            return fetch(input, withoutStorageDroppedAttachmentsInBody(init));
          }
        }

        // Default fetch for server endpoints — the request body carries the
        // UI messages as-is, so strip the storage placeholders here too.
        return fetch(input, withoutStorageDroppedAttachmentsInBody(init));
      }),
    }),
  });

  const isStreaming = status === 'streaming' || status === 'submitted';

  // TPS measurement window follows the standard LLM inference convention:
  // start when the first output token arrives (status transitions to
  // 'streaming') and stop when streaming ends (success, abort, or error).
  // This excludes file upload, network RTT, and prefill (TTFT), so the
  // displayed TPS reflects pure decode rate — the same definition used by
  // vLLM, Ollama, NVIDIA GenAI-Perf, etc.
  useEffect(() => {
    if (status === 'streaming' && startTime === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- TPS timer; pre-existing in FR-2854 scope, refactor in follow-up
      setStartTime(Date.now());
    }
  }, [status, startTime]);

  useEffect(() => {
    if (!isStreaming && startTime !== null && endTime === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- TPS timer; pre-existing in FR-2854 scope, refactor in follow-up
      setEndTime(Date.now());
    }
  }, [isStreaming, startTime, endTime]);

  // Helper function to handle message sending with files
  const handleSendMessage = async (textContent: string, files?: File[]) => {
    setStartTime(null);
    setEndTime(null);

    const parts: Array<
      | { type: 'text'; text: string }
      | { type: 'file'; url: string; mediaType: string; filename?: string }
    > = [];

    // Add text content if present
    if (textContent) {
      parts.push({ type: 'text', text: textContent });
    }

    // Add files if present.
    // Encode each file as a base64 data URL rather than an object URL: a
    // `blob:` URL is only resolvable inside the document that created it, so it
    // cannot be read once the attachment is forwarded to the model endpoint
    // through the openai-compatible provider. A data URL inlines the bytes and
    // is delivered to the model as-is.
    if (files && files.length > 0) {
      // `onSendMessage` is fired from ChatInput without awaiting, so a
      // rejection here would surface as an unhandled promise rejection.
      // Catch the read failure, surface it to the user, and abort the send
      // rather than forwarding a half-built message to the model.
      try {
        const fileParts = await Promise.all(
          files.map(async (file) => ({
            type: 'file' as const,
            url: await readFileAsDataURL(file),
            mediaType: file.type || 'application/octet-stream',
            filename: file.name,
          })),
        );
        parts.push(...fileParts);
      } catch (error) {
        logger.error('Failed to read attached file(s) as data URL:', error);
        appMessage.error(t('theme.FailedToReadFile'));
        return;
      }
    }

    // Send with parts array if we have content
    if (parts.length > 0) {
      await sendMessage({ parts });
    }
  };

  useEffect(() => {
    // prevent to show the error message as failed fetching in the first time
    if (modelsError && fetchKey !== 'first') {
      appMessage.error(`Error fetching models: ${modelsError}`, 5);
    }
  }, [modelsError, fetchKey, appMessage]);

  useEffect(() => {
    // useChat starts over with the stored messages.
    hasUnstoredAnswerRef.current = false;
  }, [useChatId]);

  const hadMessagesRef = useRef(false);
  useEffect(() => {
    // Another tab can have cleared the chat. A new chat starts empty as well,
    // and its first question is shown before it is stored.
    const isCleared = hadMessagesRef.current && chat.messages.length === 0;
    hadMessagesRef.current = chat.messages.length > 0;
    if (chat.messages.length > 0 || isCleared) {
      const hasUnstoredAnswer = hasUnstoredAnswerRef.current;
      setMessages((shownMessages) => {
        const lastShown = shownMessages.at(-1);
        return hasUnstoredAnswer && lastShown?.role === 'assistant'
          ? [...chat.messages, lastShown]
          : chat.messages;
      });
    }
  }, [setMessages, chat.messages]);

  return (
    // A full-bleed panel: no card padding, the header and body are its two rows.
    <BAICard
      ref={dropContainerRef}
      padding={0}
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...style,
      }}
    >
      <BAIFlex
        direction="column"
        align="stretch"
        style={{ flex: 1, minHeight: 0 }}
      >
        <BAIFlex
          direction="column"
          align="stretch"
          style={{
            zIndex: 1,
            paddingInline: token('--spacing-4'),
            paddingRight: token('--spacing-2'),
            paddingBlock: token('--spacing-2'),
            borderBottom: `1px solid ${token('--color-border')}`,
          }}
        >
          <ChatHeader
            project={project}
            deploymentScope={deploymentScope}
            // model
            models={models}
            modelId={modelId}
            onChangeModel={(modelId) => {
              onUpdateChat?.({
                provider: {
                  modelId,
                },
              });
            }}
            // agent
            agents={agents}
            agent={agent}
            onChangeAgent={(agent) => {
              const binding = getEndpointBinding(agent.id);
              const keepsAddress = binding?.endpoint_url
                ? binding.endpoint_url === agentEndpointUrl
                : !agentEndpointUrl &&
                  (!binding?.endpoint_id ||
                    normalizeDeploymentId(binding.endpoint_id) ===
                      deploymentId);
              // An agent without an address of its own keeps the custom endpoint.
              const hasOwnAddress = !!(
                binding?.endpoint_url || binding?.endpoint_id
              );
              if (hasOwnAddress) {
                setIsCustomFormOpen(false);
                setCustomEndpointApiKey(chat.id, undefined);
              }
              onUpdateChat?.({
                provider: {
                  agentId: agent.id,
                  baseURL: hasOwnAddress ? '' : undefined,
                  deploymentId: binding?.endpoint_url
                    ? ''
                    : binding?.endpoint_id,
                  basePath: keepsAddress ? undefined : DEFAULT_BASE_PATH,
                  // The key of an agent is read from the binding, never stored.
                  apiKey: keepsAddress ? undefined : '',
                  modelId:
                    agent.modelPreferences?.preferredModelId || undefined,
                },
              });
            }}
            // deployment
            deploymentFrgmt={deployment}
            onChangeDeployment={(nextDeploymentId) => {
              const keepsAddress =
                !isCustomEndpoint &&
                !agentEndpointUrl &&
                nextDeploymentId === deploymentId;
              setIsCustomFormOpen(false);
              setCustomEndpointApiKey(chat.id, undefined);
              onUpdateChat?.({
                provider: {
                  deploymentId: nextDeploymentId,
                  baseURL: '',
                  basePath: keepsAddress ? undefined : DEFAULT_BASE_PATH,
                  // '' rather than undefined: the chat update merges, which skips undefined.
                  apiKey: keepsAddress ? undefined : '',
                },
              });
            }}
            customEndpointURL={
              isCustomEndpoint ? chat.provider.baseURL : undefined
            }
            onSelectCustomEndpoint={() => setIsCustomFormOpen(true)}
            // sync
            sync={chat.sync}
            onChangeSync={(sync) => {
              onUpdateChat?.({
                sync,
              });
            }}
            // others
            fetchKey={fetchKey}
            closable={closable}
            cloneable={cloneable}
            onAddChat={() => {
              onAddChat?.(chat);
            }}
            onRemoveChat={() => {
              onRemoveChat?.(chat);
            }}
            onClearMessage={() => {
              stop();
              onClearMessage?.(chat);
              setMessages([]);
            }}
            parameters={chat.parameters}
            usingParameters={chat.usingParameters}
            onChangeParameter={(usingParameters, parameters) => {
              onUpdateChat?.({
                usingParameters,
                parameters,
              });
            }}
          />
        </BAIFlex>
        <BAIFlex
          direction="column"
          align="stretch"
          style={{
            backgroundColor: token('--color-fill-quaternary'),
            flex: 1,
            padding: 0,
            // `minHeight: 0` (not the old `height: '50%'`): this column owns the
            // messages/composer height budget. Without it the message list's
            // automatic minimum size is its min-content height, which lets the
            // list push the composer past the card's `overflow: hidden` edge.
            minHeight: 0,
            position: 'relative',
          }}
        >
          {showCustomEndpointForm && (
            <CustomEndpointForm
              baseURL={isCustomEndpoint ? chat.provider.baseURL : undefined}
              apiKey={isCustomEndpoint ? customApiKey : undefined}
              isApiKeyMissing={isApiKeyMissing}
              initialFailure={
                isCustomEndpoint &&
                !isCustomFormOpen &&
                !isApiKeyMissing &&
                modelsErrorStatus
                  ? modelsErrorStatus > 0
                    ? { kind: 'http', status: modelsErrorStatus }
                    : { kind: 'network' }
                  : undefined
              }
              loading={isPendingUpdate || (isCustomEndpoint && isLoadingModels)}
              onSubmit={(values) => {
                // Not in a transition: the URL and its key change together.
                // Storing the URL can throw, and no key is kept then.
                setCustomEndpointApiKey(chat.id, undefined);
                try {
                  if (onUpdateChat) {
                    onUpdateChat({
                      provider: {
                        deploymentId: '',
                        agentId: '',
                        baseURL: values.baseURL,
                        modelId: '',
                        apiKey: '',
                      },
                    });
                  }
                } catch (error) {
                  logger.error('Failed to store the custom endpoint', error);
                  appMessage.error(t('general.ErrorOccurred'));
                  return;
                }
                setCustomEndpointApiKey(chat.id, values.apiKey);
                setIsCustomFormOpen(false);
                updateFetchKey();
              }}
              onCancel={() => setIsCustomFormOpen(false)}
            />
          )}
          {showModelForm && (
            <CustomModelForm
              deploymentUrl={
                agentEndpointUrl || deployment?.networkAccess.endpointUrl || ''
              }
              basePath={chat.provider.basePath}
              token={isAgentKeyInUse ? undefined : effectiveApiKey}
              hasTokenField={!isAgentKeyInUse}
              isAgentKeyRejected={
                isAgentKeyInUse &&
                (modelsErrorStatus === 401 || modelsErrorStatus === 403)
              }
              deploymentId={deploymentId}
              currentProjectId={project?.id}
              loading={isPendingUpdate || isLoadingModels}
              hasNoDesiredReplicas={hasNoDesiredReplicas}
              onSubmit={(data) => {
                startUpdateTransition(() => {
                  updateFetchKey();
                  onUpdateChat?.({
                    provider: {
                      basePath: data.basePath,
                      apiKey: data.token,
                    },
                  });
                });
              }}
            />
          )}
          {error && isAgentKeyRejected ? (
            <AgentKeyRejectedBanner
              status="error"
              style={{
                marginBlock: token('--spacing-3'),
                marginInline: token('--spacing-4'),
              }}
            />
          ) : !_.isEmpty(error?.message) ? (
            <Banner
              role="alert"
              title={error?.message ?? ''}
              status="error"
              style={{
                marginBlock: token('--spacing-3'),
                marginInline: token('--spacing-4'),
              }}
            />
          ) : null}
          {!baseURL && !showCustomEndpointForm ? (
            <Banner
              role="alert"
              title={t('error.InvalidBaseURL')}
              status="error"
              style={{
                marginBlock: token('--spacing-3'),
                marginInline: token('--spacing-4'),
              }}
            />
          ) : null}
          <ChatMessages
            messages={messages}
            input={input}
            isStreaming={isStreaming}
            startTime={startTime}
            endTime={endTime}
          />
          <ChatInput
            disabled={!baseURL || !!modelsError || isLoadingModels}
            sync={chat.sync}
            input={input}
            setInput={setInput}
            stop={stop}
            onSendMessage={handleSendMessage}
            isStreaming={isStreaming}
            dropContainerRef={dropContainerRef}
          />
        </BAIFlex>
      </BAIFlex>
    </BAICard>
  );
};

export default memo(PureChatCard);
