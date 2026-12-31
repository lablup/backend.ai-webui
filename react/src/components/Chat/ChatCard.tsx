/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ChatCardQuery } from '../../__generated__/ChatCardQuery.graphql';
import { App } from '../../app-shim';
import { getCaughtErrorMessage } from '../../helper/forbiddenError';
import {
  IngressTokenError,
  createIngressFetch,
  ingressAccessOf,
} from '../../helper/ingressTokenFetch';
import { useTanQuery } from '../../hooks/reactQueryAlias';
import { useAIAgent } from '../../hooks/useAIAgent';
import type { ProjectContextOrNull } from '../../types/projectContext';
import PureChatHeader from './ChatHeader';
import PureChatInput from './ChatInput';
import ChatMessages from './ChatMessages';
import {
  ChatData,
  ChatMessage,
  ChatModel,
  ChatProviderData,
  getAIErrorMessage,
  getLatestUserMessage,
  isCustomEndpointProvider,
} from './ChatModel';
import CustomEndpointForm from './CustomEndpointForm';
import { CustomModelForm } from './CustomModelForm';
import type { DeploymentScope } from './ScopedDeploymentSelect';
import {
  clearCustomEndpointApiKey,
  setCustomEndpointApiKey,
  useCustomEndpointApiKey,
} from './customEndpointKeyStore';
import { fetchOpenAIModels } from './openAIModels';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { useChat } from '@ai-sdk/react';
import { Banner } from '@lablup/ui-common/Banner';
import { Card } from '@lablup/ui-common/Card';
import { useTheme } from '@lablup/ui-common/theme';
import {
  DefaultChatTransport,
  convertToModelMessages,
  extractReasoningMiddleware,
  streamText,
  wrapLanguageModel,
} from 'ai';
import {
  BAIButton,
  BAIFlex,
  BAILogger,
  useBAILogger,
  useErrorMessageResolver,
  useEventNotStable,
  useUpdatableState,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCw } from 'lucide-react';
import React, { memo, useEffect, useRef, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

const chatCardQuery = graphql`
  query ChatCardQuery($deploymentId: UUID!) {
    deployment(id: $deploymentId) @catch {
      id
      entityId
      url
      replicaCount
      desiredReplicaCount
      ingressFrontends(limit: 100) {
        items {
          ingressId
          url
          ingressGatewayGroupPurpose
          previousAddress {
            ingressGatewayGroupPurpose
          }
        }
      }
      ...ChatHeader_Deployment
    }
  }
`;

// Astryx `Card` has no `title`/`styles` slots, so the header/body split below
// is hand-composed; callers pass only `style`.
interface ChatCardProps {
  project: ProjectContextOrNull;
  deploymentScope?: DeploymentScope | null;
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
  ingressFetch?: typeof fetch,
  ingressId?: string,
) {
  'use memo';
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
    tokenError?: string;
  }>({
    queryKey: ['models', fetchKey, baseURL, effectiveApiKey, ingressId],
    queryFn: async () => {
      if (!baseURL) {
        return { data: [] };
      }
      try {
        const result = await fetchOpenAIModels(
          baseURL,
          effectiveApiKey,
          ingressFetch,
        );
        return {
          data: result.data,
          error: result.error
            ? result.error.kind === 'http'
              ? result.error.status
              : -1
            : undefined,
        };
      } catch (error) {
        return {
          data: [],
          error: -1,
          tokenError:
            error instanceof IngressTokenError ? error.message : undefined,
        };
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
    tokenError: modelsResult?.tokenError,
    isLoadingModels,
  } as const;
}

const ChatHeader = PureChatHeader;

const ChatInput = React.memo(PureChatInput);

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
  'use memo';

  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { message: appMessage } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const deploymentResult = useLazyLoadQuery<ChatCardQuery>(
    chatCardQuery,
    {
      // The empty string keeps the store-only branch below from issuing a
      // network request.
      deploymentId: chat.provider.deploymentId ?? '',
    },
    {
      fetchPolicy: chat.provider.deploymentId
        ? 'store-or-network'
        : 'store-only',
    },
  );
  const deployment = deploymentResult.deployment.ok
    ? deploymentResult.deployment.value
    : null;
  // With none selected the store-only read has nothing, which is no failure.
  const readFailure =
    !chat.provider.deploymentId || deploymentResult.deployment.ok
      ? undefined
      : (getCaughtErrorMessage(deploymentResult.deployment.errors[0]) ??
        t('dialog.ErrorOccurred'));
  const hasNoDesiredReplicas =
    !!deployment &&
    (deployment.desiredReplicaCount ?? deployment.replicaCount) === 0;
  // Consumers below address the deployment by its local UUID, as the chat
  // provider and the `deploymentId` URL param do.
  const deploymentId = deployment?.entityId;

  const { token } = useTheme();

  const [isPendingUpdate, startUpdateTransition] = useTransition();

  const dropContainerRef = useRef<HTMLDivElement>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);

  const { agents, getEndpointBinding } = useAIAgent();
  const agent = agents.find((a) => a.id === chat.provider.agentId);
  const agentEndpoint = agent ? getEndpointBinding(agent.id) : undefined;
  const agentEndpointUrl = agentEndpoint?.endpoint_url;

  // The key of a custom endpoint or of an agent's own address is per chat
  // panel and memory-only; a deployment takes a token issued on demand.
  const isCustomEndpoint =
    !agentEndpointUrl && isCustomEndpointProvider(chat.provider);
  const isDeploymentChat = !agentEndpointUrl && !isCustomEndpoint;
  const keyAddress = agentEndpointUrl || chat.provider.baseURL || '';
  const customApiKey = useCustomEndpointApiKey(chat.id, keyAddress);
  const [isCustomFormOpen, setIsCustomFormOpen] = useState(false);
  // A saved token belongs to the address or the deployment saved with it.
  const agentToken =
    agentEndpointUrl ||
    (isDeploymentChat &&
      chat.provider.deploymentId &&
      chat.provider.deploymentId === agentEndpoint?.endpoint_id)
      ? agentEndpoint?.endpoint_token
      : undefined;
  const effectiveApiKey =
    agentToken || (isDeploymentChat ? undefined : customApiKey);
  const relayEnvironment = useRelayEnvironment();
  const ingressAccess =
    isDeploymentChat && !agentToken
      ? ingressAccessOf(deployment?.url, deployment?.ingressFrontends.items)
      : undefined;
  const ingressFetch = createIngressFetch(relayEnvironment, ingressAccess, {
    forbidden: t('chatui.NoAppPermission'),
    actingAs: t('chatui.NoTokenWhileActingAs'),
  });

  // Not by refetching the query above: a failed request there replaces the chat
  // with the error screen. The answer reaches it through the store.
  const rereadDeployment = () => {
    if (!chat.provider.deploymentId) return;
    return fetchQuery<ChatCardQuery>(
      relayEnvironment,
      chatCardQuery,
      { deploymentId: chat.provider.deploymentId },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .then(
        (data) => {
          // A field error answers as data, not as a failure.
          if (data && !data.deployment.ok) {
            appMessage.error(
              getCaughtErrorMessage(data.deployment.errors[0]) ??
                t('dialog.ErrorOccurred'),
            );
          }
        },
        (error: Error) => {
          appMessage.error(getErrorMessage(error));
        },
      );
  };

  const baseURL = isCustomEndpoint
    ? chat.provider.baseURL
    : createBaseURL(
        logger,
        chat.provider.basePath,
        agentEndpointUrl || deployment?.url,
      );
  const {
    models,
    modelId,
    modelsError: endpointError,
    modelsErrorStatus,
    tokenError,
    isLoadingModels,
  } = useModels(
    chat.provider,
    fetchKey,
    baseURL,
    effectiveApiKey,
    ingressFetch,
    ingressAccess?.ingressId,
  );
  const isTokenSent =
    !!ingressAccess &&
    !!baseURL &&
    new URL(baseURL).origin === ingressAccess.origin;
  // Why a deployment refused, told apart from a model list that is just empty.
  const deploymentFailure = !isDeploymentChat
    ? undefined
    : (tokenError ??
      (modelsErrorStatus === 401 && isTokenSent
        ? t('chatui.UnauthorizedByApp')
        : undefined));
  const modelsError = deploymentFailure ?? endpointError;
  const showCustomEndpointForm =
    isCustomFormOpen ||
    (isCustomEndpoint && !isLoadingModels && _.isEmpty(models));
  // `models` is empty while a fetch is in flight, so the form (and its "cannot
  // find model" banner) follows the last settled result: hidden on a first
  // load, kept through a refresh started from it. A deployment with no desired
  // replicas shows it at once, for its warning.
  const modelFormOwner = agentEndpointUrl || deploymentId;
  const hasNoModels =
    !!baseURL && !!(deployment || agentEndpointUrl) && _.isEmpty(models);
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
  const hasNoDeploymentSelected =
    !isCustomEndpoint && !agentEndpointUrl && !chat.provider.deploymentId;
  const isApiKeyMissing =
    isCustomEndpoint && !customApiKey && modelsErrorStatus === 401;

  const [input, setInput] = useState('');

  const { error, messages, stop, status, sendMessage, setMessages } = useChat({
    experimental_throttle: 100,
    messages: chat.messages,
    // Because there is an issue(https://github.com/vercel/ai/issues/8956) with useChat that does not run a new transport without an id change,
    // we have to change the id and use fetch by utilizing useEventNotStable.
    id: `chat-${baseURL}-${modelId}-${effectiveApiKey}`,
    transport: new DefaultChatTransport({
      api: baseURL,
      body: {
        modelId: modelId,
      },
      headers: {
        Authorization: effectiveApiKey ? `Bearer ${effectiveApiKey}` : '',
      },
      fetch: useEventNotStable(async (input, init) => {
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
            apiKey: effectiveApiKey || 'dummy',
            fetch: ingressFetch,
          });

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
              messages: convertToModelMessages(body?.messages),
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
                return getAIErrorMessage(error);
              },
              onFinish: (event) => {
                if (!event.isAborted && event.responseMessage) {
                  onSaveMessage?.(event.responseMessage);
                }
              },
            });
          } catch (error) {
            logger.error('Client-side streaming error:', error);
            // Fallback to regular fetch
            return ingressFetch(input, init);
          }
        }

        // Default fetch for server endpoints
        return ingressFetch(input, init);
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
    // A synced send reaches a disabled panel too; with no address the request
    // and its token would go to the WebUI's own server.
    if (!baseURL) return;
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
    if (chat.messages.length > 0) {
      setMessages(chat.messages);
    }
  }, [setMessages, chat.messages]);

  return (
    // PILOT-DECISION: Astryx `Card` is a bare container (MAPPING.md §5.1) —
    // antd's `title`/`styles.header`/`styles.body` header-vs-body split is
    // hand-composed below instead of routed through a generic BAICard
    // wrapper (this page's exact anatomy — a full-bleed body, no card
    // padding — doesn't fit the standard padded-header recipe). `ref` moves
    // from the antd Card root to the Astryx Card root; both are plain
    // `HTMLDivElement`s, so `getDropContainer` keeps working unchanged.
    <Card
      ref={dropContainerRef}
      padding={0}
      variant="default"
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
            // Cleared before the update, so no request to the new address has it.
            // The select also reports a pick of the agent already in use.
            if (agent.id !== chat.provider.agentId) {
              clearCustomEndpointApiKey(chat.id);
            }
            onUpdateChat?.({
              provider: {
                agentId: agent.id,
                deploymentId: binding?.endpoint_url ? '' : binding?.endpoint_id,
                modelId: agent.modelPreferences?.preferredModelId || undefined,
              },
            });
          }}
          // deployment
          deploymentFrgmt={deployment}
          onChangeDeployment={(deploymentId) => {
            setIsCustomFormOpen(false);
            clearCustomEndpointApiKey(chat.id);
            onUpdateChat?.({
              provider: {
                deploymentId,
                baseURL: '',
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
              startUpdateTransition(() => {
                setCustomEndpointApiKey(chat.id, values.apiKey, values.baseURL);
                setIsCustomFormOpen(false);
                updateFetchKey();
                onUpdateChat?.({
                  provider: {
                    deploymentId: '',
                    agentId: '',
                    baseURL: values.baseURL,
                    modelId: '',
                  },
                });
              });
            }}
            onCancel={() => setIsCustomFormOpen(false)}
          />
        )}
        {showModelForm && (
          <CustomModelForm
            // Two agents can share an address; typed text must not carry over.
            key={chat.provider.agentId}
            deploymentUrl={agentEndpointUrl || deployment?.url || ''}
            basePath={chat.provider.basePath}
            token={effectiveApiKey}
            hasTokenInput={!!agentEndpointUrl}
            failureReason={deploymentFailure}
            loading={isPendingUpdate || isLoadingModels}
            hasNoDesiredReplicas={hasNoDesiredReplicas}
            onSubmit={(data) => {
              startUpdateTransition(() => {
                setCustomEndpointApiKey(
                  chat.id,
                  data.token?.trim() || undefined,
                  keyAddress,
                );
                rereadDeployment();
                updateFetchKey();
                onUpdateChat?.({
                  ...chat,
                  provider: {
                    ...chat.provider,
                    basePath: data.basePath,
                  },
                });
              });
            }}
          />
        )}
        {!_.isEmpty(error?.message) ? (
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
            role={hasNoDeploymentSelected ? 'status' : 'alert'}
            title={
              (isDeploymentChat ? readFailure : undefined) ??
              t(
                hasNoDeploymentSelected
                  ? 'chatui.SelectDeploymentToStart'
                  : isDeploymentChat && deployment && !deployment.url
                    ? 'chatui.NoDeploymentAddress'
                    : 'error.InvalidBaseURL',
              )
            }
            status={hasNoDeploymentSelected ? 'info' : 'error'}
            endContent={
              isDeploymentChat && readFailure ? (
                <BAIButton
                  icon={<RotateCw size="1em" />}
                  action={async () => {
                    await rereadDeployment();
                  }}
                >
                  {t('button.RefreshModelInformation')}
                </BAIButton>
              ) : undefined
            }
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
    </Card>
  );
};

export default memo(PureChatCard);
