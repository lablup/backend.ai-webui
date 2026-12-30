/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  IngressTokenError,
  createIngressFetch,
  type IngressAccess,
} from '../../helper/ingressTokenFetch';
import { pageToolRegistry } from '../../helper/pageToolRegistry';
import { useWebUILocation } from '../../hooks';
import { useTanQuery } from '../../hooks/reactQueryAlias';
import { useHelpURL, useManualBaseURL } from '../../hooks/useHelpURL';
import ChatMessageContent from '../Chat/ChatMessageContent';
import {
  getAIErrorMessage,
  type ChatMessage as ChatUIMessage,
} from '../Chat/ChatModel';
import { fetchOpenAIModels, type ModelsFetchError } from '../Chat/openAIModels';
import {
  actionTargetId,
  isNoopAction,
  type DashboardAssistantAction,
} from '../DashboardPanels/assistantActions';
import {
  dashboardAgentAtom,
  type DashboardAgent,
} from '../DashboardPanels/dashboardAgent';
import {
  buildDashboardChatPrompt,
  dashboardExamplesOf,
  describeDashboardAction,
  answersFromManual,
  looksLikeQuestion,
  parseDashboardChatReply,
} from '../DashboardPanels/dashboardChat';
import {
  SEARCH_MANUAL_TOOL,
  probeToolCalling,
  searchManualResult,
  streamToolChat,
} from './assistantToolChat';
import { generateAssistantText } from './generateAssistantText';
import { loadHostedManual } from './hostedManual';
import type { ManualSection } from './manualSection';
import { streamChatCompletion } from './streamChatCompletion';
import {
  WEBUI_ASSISTANT_PROFILE,
  WEBUI_ASSISTANT_TOOL_PROFILE,
} from './webUIAssistantProfile';
import {
  WEBUI_ASSISTANT_EXCERPT_COUNT,
  isAuthRejected,
  buildAssistantSystemPrompt,
  buildToolSystemPrompt,
  linkManualReferences,
  mergeExcerpts,
  tidyReferenceLinks,
  manualReferencesOf,
  type ManualReference,
  parseManualTarget,
} from './webUIAssistantPrompt';
import { useChat } from '@ai-sdk/react';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import {
  ChatComposer,
  ChatComposerInput,
  ChatLayoutScrollButton,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageList,
  ChatMessageMetadata,
  ChatSystemMessage,
  ChatToolCalls,
  type ChatToolCallItem,
  useChatNewMessages,
  useChatStreamScroll,
} from '@lablup/ui-common/Chat';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { IconButton } from '@lablup/ui-common/IconButton';
import { List, ListItem } from '@lablup/ui-common/List';
import { Spinner } from '@lablup/ui-common/Spinner';
import { Text } from '@lablup/ui-common/Text';
import { Timestamp } from '@lablup/ui-common/Timestamp';
import { useClipboard } from '@lablup/ui-common/hooks';
import { spacingVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  DefaultChatTransport,
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  getToolName,
  isToolUIPart,
  type ModelMessage,
} from 'ai';
import { BAIFlex, useEventNotStable } from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import {
  Check,
  Copy,
  CornerDownRight,
  LocateFixed,
  MessageCircleQuestion,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRelayEnvironment } from 'react-relay';

const MODEL_POLL_INTERVAL_MS = 5000;
const TOOL_PROBE_RETRY_MS = 60_000;

const messageText = (message: ChatUIMessage) =>
  message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('');

/** Earlier turns as text only: past tool calls would crowd a small model's context. */
const TOOLS_ONLY_ANSWER = '(Used tools; no text answer.)';

const textOnlyModelMessages = (
  messages: ReadonlyArray<ChatUIMessage>,
): Array<ModelMessage> =>
  convertToModelMessages(
    messages.map((message) => {
      const parts = message.parts.filter((part) => part.type === 'text');
      // An answer that was only tool calls still takes its turn, so roles keep alternating.
      return {
        ...message,
        parts: parts.length
          ? parts
          : [{ type: 'text' as const, text: TOOLS_ONLY_ANSWER }],
      };
    }),
  );

type ToolPart = Extract<ChatUIMessage['parts'][number], { toolCallId: string }>;
const toolPartsOf = (message: ChatUIMessage): Array<ToolPart> =>
  message.parts.filter(
    (part): part is ToolPart =>
      isToolUIPart(part) || part.type === 'dynamic-tool',
  );
// Words that make a request about the dashboard, so the board is read before the model answers.
const DASHBOARD_WORDS =
  /\b(card|panel|board|dashboard|widget)s?\b|카드|패널|보드|대시보드/;

/** How many earlier dashboard messages a request carries; the board itself carries the state. */
const DASHBOARD_HISTORY_MESSAGES = 6;

/** What a dashboard answer proposed, kept on its message for display and history. */
interface DashboardTurn {
  items: Array<{
    action: DashboardAssistantAction;
    text: string;
    isNoop: boolean;
  }>;
}

interface AssistantMessageMetadata {
  dashboard?: DashboardTurn;
  /** A note in the conversation (what Apply saved), never sent to the model. */
  notice?: boolean;
  /** The manual excerpts the answer's `[n]` references point at. */
  references?: Array<ManualReference>;
  /** When the message was sent or its answer started, as an ISO string. */
  createdAt?: string;
}

const metadataOf = (message: ChatUIMessage) =>
  (message.metadata ?? {}) as AssistantMessageMetadata;

/** A dashboard answer as `useChat` reads a streamed one. */
const dashboardResponse = (
  reply: string,
  turn: DashboardTurn,
  metadata: AssistantMessageMetadata,
) =>
  createUIMessageStreamResponse({
    stream: createUIMessageStream({
      execute: ({ writer }) => {
        writer.write({
          type: 'start',
          messageMetadata: {
            ...metadata,
            dashboard: turn,
          } satisfies AssistantMessageMetadata,
        });
        if (reply) {
          writer.write({ type: 'text-start', id: 'reply' });
          writer.write({ type: 'text-delta', id: 'reply', delta: reply });
          writer.write({ type: 'text-end', id: 'reply' });
        }
        writer.write({ type: 'finish' });
      },
    }),
  });

/** Earlier dashboard requests and answers, as the agent prompt's examples expect them. */
const dashboardHistoryOf = (
  messages: ReadonlyArray<ChatUIMessage>,
): Array<ModelMessage> =>
  messages
    .flatMap((message, index): Array<ModelMessage> => {
      const turn = metadataOf(message).dashboard;
      const request = messages[index - 1];
      if (!turn || request?.role !== 'user') return [];
      return [
        { role: 'user', content: messageText(request) },
        {
          role: 'assistant',
          content: JSON.stringify({
            reply: messageText(message),
            actions: turn.items
              .filter((item) => !item.isNoop)
              .map(({ action }) =>
                action.type === 'addPanel'
                  ? { type: 'addPanel', id: action.panel.id }
                  : action.type === 'editPanel'
                    ? { type: 'editPanel', id: action.id }
                    : action,
              ),
          }),
        },
      ];
    })
    .slice(-DASHBOARD_HISTORY_MESSAGES);

/** Thrown so a failed refetch keeps the last model list instead of replacing it. */
class ModelsQueryError extends Error {
  constructor(readonly detail: ModelsFetchError) {
    super(detail.kind);
  }
}

const toJSON = (value: unknown): string => {
  try {
    return JSON.stringify(value, null, 2) ?? '';
  } catch {
    return String(value);
  }
};

/** What a tool call was given and returned, shown when its row is opened. */
const ToolCallDetail: React.FC<{
  summary?: string;
  input?: unknown;
  output?: unknown;
}> = ({ summary, input, output }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      {summary ? <Text size="sm">{summary}</Text> : null}
      {input !== undefined ? (
        <CodeBlock
          title={t('webuiAssistant.ToolInput')}
          code={toJSON(input)}
          language="json"
          size="sm"
          width="100%"
          isWrapped
          maxHeight={160}
        />
      ) : null}
      {output !== undefined ? (
        <CodeBlock
          title={t('webuiAssistant.ToolOutput')}
          code={toJSON(output)}
          language="json"
          size="sm"
          width="100%"
          isWrapped
          maxHeight={240}
        />
      ) : null}
    </BAIFlex>
  );
};

const CopyMessageButton: React.FC<{ text: string }> = ({ text }) => {
  'use memo';
  const { t } = useTranslation();
  const { copy, isCopied } = useClipboard({
    announce: t('webuiAssistant.MessageCopied'),
  });
  return (
    <IconButton
      variant="ghost"
      size="sm"
      icon={isCopied ? <Check size="1em" /> : <Copy size="1em" />}
      label={t('webuiAssistant.CopyMessage')}
      tooltip={t('webuiAssistant.CopyMessage')}
      onClick={() => void copy(text)}
    />
  );
};

interface WebUIAssistantChatProps {
  /** OpenAI-compatible base URL (`…/v1`). */
  baseURL: string;
  apiKey?: string;
  /** Set for a deployment whose address takes a token; it is issued on demand. */
  ingressAccess?: IngressAccess;
  /** Whether the panel is on screen; the model list is polled only then. */
  isVisible: boolean;
  /** Lets the user fix a connection the endpoint rejects or cannot be reached on. */
  onChangeConnection: () => void;
  /** Whether an answer is being written, for the panel's working indicator. */
  onWorkingChange?: (isWorking: boolean) => void;
  /** The model the user picked; the endpoint's first model when unset or no longer served. */
  preferredModelId?: string;
  /** The endpoint's model ids, for the panel's model picker. */
  onModelsChange?: (modelIds: Array<string>) => void;
  /** Sampling parameters the user set (the parameters button below the input). */
  parameters?: object;
  /** The panel's controls shown inside the composer, below the input (model, parameters). */
  composerActions?: React.ReactNode;
}

const styles = stylex.create({
  // Grows with its messages so the resize observer sees the growth.
  messageList: { flex: '1 0 auto' },
  // The bubble's metadata slot pulls up for a text-only row; the footer's buttons need room for their hover.
  metadata: { marginBlockStart: spacingVars['--spacing-2'] },
});

const WebUIAssistantChat: React.FC<WebUIAssistantChatProps> = ({
  baseURL: apiBaseURL,
  apiKey: token,
  ingressAccess,
  isVisible,
  onChangeConnection,
  onWorkingChange,
  preferredModelId,
  onModelsChange,
  parameters,
  composerActions,
}) => {
  'use memo';

  const { t } = useTranslation();
  const relayEnvironment = useRelayEnvironment();
  const ingressFetch = createIngressFetch(relayEnvironment, ingressAccess, {
    forbidden: t('chatui.NoAppPermission'),
    actingAs: t('chatui.NoTokenWhileActingAs'),
  });
  const location = useWebUILocation();
  // Set while a dashboard page is open: requests that change the board go to its agent.
  const dashboardAgent = useAtomValue(dashboardAgentAtom);
  const helpURL = useHelpURL();
  // `null` base: `manualUrl` is a fixed page, so the Assistant answers without a manual.
  const { baseURL: fixedOrManualBaseURL, docsLang } = useManualBaseURL();
  const isManualFixed = fixedOrManualBaseURL === null;
  const manualBaseURL = fixedOrManualBaseURL ?? '';
  const page = {
    path: location.pathname,
    manualURL: helpURL ?? undefined,
    isManualFixed,
  };

  // The docs site's search index; pages are fetched per question (ADR 0045).
  const manualQuery = useTanQuery({
    queryKey: ['webui-assistant-manual', manualBaseURL],
    queryFn: () => loadHostedManual(manualBaseURL),
    enabled: !isManualFixed,
    staleTime: Infinity,
    retry: false,
  });
  /** The loaded manual; a failed load is retried, since the chat stays mounted. */
  const currentManual = () => {
    if (isManualFixed) return undefined;
    if (!manualQuery.data && manualQuery.isError) void manualQuery.refetch();
    return manualQuery.data;
  };

  const modelsQuery = useTanQuery({
    queryKey: [
      'webui-assistant-models',
      apiBaseURL,
      token,
      ingressAccess?.ingressId,
    ],
    queryFn: async () => {
      const result = await fetchOpenAIModels(
        apiBaseURL ?? '',
        token,
        ingressFetch,
      );
      if (result.error) throw new ModelsQueryError(result.error);
      return result.data;
    },
    enabled: !!apiBaseURL,
    retry: false,
    // Poll while the panel is shown and a deployment starts up; a rejected key will not fix itself.
    refetchInterval: (query) => {
      const error = query.state.error;
      return !isVisible ||
        query.state.data?.length ||
        (error instanceof ModelsQueryError && isAuthRejected(error.detail)) ||
        (error instanceof IngressTokenError && error.isForbidden)
        ? false
        : MODEL_POLL_INTERVAL_MS;
    },
  });
  const models = modelsQuery.data ?? [];
  const modelsError =
    modelsQuery.error instanceof ModelsQueryError
      ? modelsQuery.error.detail
      : undefined;
  const tokenError =
    modelsQuery.error instanceof IngressTokenError
      ? modelsQuery.error.message
      : undefined;
  const modelId =
    models.find((model) => model.id === preferredModelId)?.id ?? models[0]?.id;
  const modelIdsKey = models.map((model) => model.id).join('\n');
  const reportModels = useEffectEvent(() =>
    onModelsChange?.(models.map((model) => model.id)),
  );
  useEffect(() => {
    reportModels();
  }, [modelIdsKey]);
  const isTokenRejected = isAuthRejected(modelsError);

  // Tool calls when the endpoint takes them; otherwise the prompt-only answers below.
  const toolsQuery = useTanQuery({
    queryKey: [
      'webui-assistant-tool-calling',
      apiBaseURL,
      token,
      ingressAccess?.ingressId,
      modelId,
    ],
    queryFn: () =>
      probeToolCalling({
        baseURL: apiBaseURL,
        apiKey: token,
        fetch: ingressFetch,
        modelId: modelId ?? '',
      }).catch(() => false),
    enabled: !!modelId,
    // A refusal may be a deployment still warming up, so it is asked again later.
    staleTime: (query) =>
      query.state.data === true ? Infinity : TOOL_PROBE_RETRY_MS,
    retry: false,
  });

  // `null` excerpts = the manual could not be read, which the prompt must not report as "nothing matched".
  const pickExcerpts = async (
    question: string,
    signal?: AbortSignal,
  ): Promise<{
    excerpts: ManualSection[] | null;
    isSearchUnreadable: boolean;
  }> => {
    const manual = currentManual();
    if (!manual) return { excerpts: null, isSearchUnreadable: false };
    // The page the user is on is the likeliest subject of "here" / "this".
    const target = helpURL ? parseManualTarget(helpURL) : null;
    const [hits, pageSections] = await Promise.all([
      manual.search(question, WEBUI_ASSISTANT_EXCERPT_COUNT, signal),
      target && manual.hasPage(target.page)
        ? manual.sectionsOf(target.page, signal)
        : [],
    ]);
    return {
      excerpts: mergeExcerpts(
        hits,
        pageSections.find((s) => s.anchor === target?.anchor) ??
          pageSections[0],
      ),
      isSearchUnreadable: hits === null,
    };
  };

  /** A request that names a card, a panel or the board itself. */
  const namesDashboard = (request: string) => {
    const text = request.toLowerCase();
    return (
      DASHBOARD_WORDS.test(text) ||
      !!dashboardAgent?.context.cards.some((card) =>
        text.includes(card.title.toLowerCase()),
      )
    );
  };

  /** A question gets the manual searched first; a request about the dashboard gets the board read first. */
  const prefetchFor = (request: string) =>
    !request
      ? []
      : looksLikeQuestion(request)
        ? [{ toolName: SEARCH_MANUAL_TOOL, input: { query: request } }]
        : pageToolRegistry.get('bai_get_current_dashboard') &&
            namesDashboard(request)
          ? [{ toolName: 'bai_get_current_dashboard', input: {} }]
          : [];

  const answerMetadata = (): AssistantMessageMetadata => ({
    createdAt: new Date().toISOString(),
  });

  /** The agent's answer, or null when the request is a question for the manual. */
  const askDashboard = async (
    agent: DashboardAgent,
    history: ReadonlyArray<ChatUIMessage>,
    request: string,
    metadata: AssistantMessageMetadata,
    abortSignal?: AbortSignal,
  ): Promise<Response | null> => {
    let answer: string;
    try {
      answer = await generateAssistantText({
        baseURL: apiBaseURL,
        apiKey: token,
        fetch: ingressFetch,
        modelId: modelId ?? '',
        system: buildDashboardChatPrompt(agent.context),
        messages: [
          ...dashboardHistoryOf(history),
          { role: 'user', content: request },
        ],
        abortSignal,
      });
    } catch (e) {
      throw new Error(getAIErrorMessage(e), { cause: e });
    }
    const { reply, actions, isQuestion } = parseDashboardChatReply(
      answer,
      agent.context,
    );
    // Changes after a new board land on that board, so the current one cannot make them no-ops.
    const newBoardIndex = actions.findIndex((a) => a.type === 'createBoard');
    const items = actions.map((action, index) => ({
      action,
      text: describeDashboardAction(action, agent.context, t),
      isNoop:
        (newBoardIndex < 0 || index < newBoardIndex) &&
        isNoopAction(action, agent.context.cards),
    }));
    const effective = items.filter((item) => !item.isNoop);
    if (
      answersFromManual({
        request,
        isQuestion,
        hasChange: effective.length > 0,
      })
    )
      return null;
    if (effective.length) agent.propose(effective.map((item) => item.action));
    return dashboardResponse(reply, { items }, metadata);
  };

  // Tool-call groups the user opened or closed, by message id.
  const [toggledGroups, setToggledGroups] = useState<Record<string, boolean>>(
    {},
  );

  // ChatMessageList does not scroll on its own (ChatLayout does), so the panel follows growth here.
  const messagesScrollRef = useRef<HTMLDivElement>(null);
  // The scroller mounts only once a model is ready; `enabled` attaches its listeners then.
  const streamScroll = useChatStreamScroll({
    scrollRef: messagesScrollRef,
    enabled: !!modelId,
  });
  const {
    contentRef: messagesContentRef,
    hasNewMessages,
    dismiss: dismissNewMessages,
  } = useChatNewMessages({
    isLocked: streamScroll.isLocked,
    onResize: streamScroll.scrollIfLocked,
  });
  const {
    messages,
    sendMessage: sendChatMessage,
    regenerate,
    status,
    stop,
    error,
  } = useChat({
    id: 'webui-assistant',
    experimental_throttle: 100,
    transport: new DefaultChatTransport({
      api: apiBaseURL,
      fetch: useEventNotStable(async (_input, init) => {
        const metadata = answerMetadata();
        const body = JSON.parse(init?.body as string);
        const uiMessages = ((body?.messages ?? []) as ChatUIMessage[]).filter(
          (message) => !metadataOf(message).notice,
        );
        const lastUser = [...uiMessages]
          .reverse()
          .find((m) => m.role === 'user');
        // Without page tools (enableWebMCP off) the prompt-only answers still edit the board.
        // Asked again when unknown or when a refusal has gone stale.
        const supportsTools =
          toolsQuery.data === true ||
          ((toolsQuery.data === undefined || toolsQuery.isStale) &&
            (await toolsQuery.refetch()).data === true);
        if (supportsTools && pageToolRegistry.list().length > 0) {
          const manual = currentManual();
          return streamToolChat({
            baseURL: apiBaseURL ?? '',
            apiKey: token,
            fetch: ingressFetch,
            modelId: modelId ?? '',
            system: buildToolSystemPrompt(
              manual
                ? WEBUI_ASSISTANT_TOOL_PROFILE.systemPrompt
                : WEBUI_ASSISTANT_TOOL_PROFILE.systemPromptWithoutManual,
              page,
            ),
            messages: textOnlyModelMessages(uiMessages),
            registry: pageToolRegistry,
            startMetadata: metadata,
            prefetch: prefetchFor(lastUser ? messageText(lastUser) : ''),
            manualSearch: manual && {
              lang: docsLang,
              search: async (query, abortSignal) =>
                searchManualResult(
                  await manual.search(
                    query,
                    WEBUI_ASSISTANT_EXCERPT_COUNT,
                    abortSignal,
                  ),
                  manual.baseURL,
                ),
            },
            abortSignal: init?.signal || undefined,
            parameters,
          });
        }
        if (dashboardAgent && lastUser) {
          const response = await askDashboard(
            dashboardAgent,
            uiMessages.slice(0, -1),
            messageText(lastUser),
            metadata,
            init?.signal || undefined,
          );
          if (response) return response;
        }
        const { excerpts, isSearchUnreadable } = await pickExcerpts(
          lastUser ? messageText(lastUser) : '',
          init?.signal || undefined,
        );
        return streamChatCompletion({
          baseURL: apiBaseURL ?? '',
          apiKey: token,
          fetch: ingressFetch,
          modelId: modelId ?? '',
          messages: uiMessages,
          abortSignal: init?.signal || undefined,
          parameters,
          system: buildAssistantSystemPrompt({
            basePrompt: WEBUI_ASSISTANT_PROFILE.systemPrompt,
            page,
            excerpts,
            isSearchUnreadable,
            manualBaseURL,
          }),
          startMetadata: {
            ...metadata,
            references: manualReferencesOf(excerpts ?? [], manualBaseURL),
          } satisfies AssistantMessageMetadata,
        });
      }),
    }),
  });

  // useChat does not abort on unmount (Clear conversation, a new connection).
  const stopOnUnmount = useEffectEvent(() => stop());
  useEffect(
    () => () => {
      stopOnUnmount();
    },
    [],
  );

  const isStreaming = status === 'streaming' || status === 'submitted';
  const reportWorking = useEffectEvent((isWorking: boolean) =>
    onWorkingChange?.(isWorking),
  );
  useEffect(() => {
    reportWorking(isStreaming);
    return () => reportWorking(false);
  }, [isStreaming]);
  const isModelReady = !!modelId;

  // Banners sit outside the observed list, and a panel shown again from display:none starts at the top.
  const followBanner = useEffectEvent(() => streamScroll.scrollIfLocked());
  useEffect(() => {
    followBanner();
  }, [error?.message]);
  const jumpToLatest = useEffectEvent(() =>
    streamScroll.scrollToBottom({ behavior: 'instant' }),
  );
  useEffect(() => {
    if (isVisible && isModelReady) jumpToLatest();
  }, [isVisible, isModelReady]);

  if (!isModelReady) {
    return (
      <BAIFlex
        direction="column"
        align="center"
        justify="center"
        gap="sm"
        style={{
          flex: '1 1 0%',
          minHeight: 0,
          overflowY: 'auto',
          padding: 'var(--spacing-3) var(--spacing-4)',
        }}
      >
        {tokenError || isTokenRejected ? (
          <Banner
            status="error"
            title={
              tokenError ??
              t(
                ingressAccess
                  ? 'chatui.UnauthorizedByApp'
                  : 'webuiAssistant.ConnectionRejected',
              )
            }
            role="alert"
          />
        ) : (
          <>
            <Spinner />
            <Text color="secondary">{t('webuiAssistant.ModelLoading')}</Text>
            {modelsError && (
              <Text color="secondary" size="sm">
                {t('webuiAssistant.EndpointUnreachable', { url: apiBaseURL })}
              </Text>
            )}
          </>
        )}
        {(tokenError || isTokenRejected || modelsError) && (
          <Button
            variant="secondary"
            label={t('webuiAssistant.ChangeConnection')}
            onClick={onChangeConnection}
          />
        )}
      </BAIFlex>
    );
  }

  const lastMessage = messages[messages.length - 1];
  const isWaitingForFirstToken =
    isStreaming && (lastMessage?.role === 'user' || !lastMessage);

  const thinking = (
    <BAIFlex gap="xs">
      <Spinner size="sm" />
      <Text color="secondary">{t('chatui.Thinking')}</Text>
    </BAIFlex>
  );

  /**
   * A tool the answer called, with what it did in the user's language.
   * `isOpen`: the answer is still streaming, so a call without output is still running.
   */
  const toolCallOf = (part: ToolPart, isOpen: boolean): ChatToolCallItem => {
    const name =
      part.type === 'dynamic-tool' ? part.toolName : getToolName(part);
    const output = (
      part.state === 'output-available' ? (part.output ?? undefined) : undefined
    ) as Record<string, unknown> | undefined;
    const detailOf = (summary?: string) =>
      summary || part.input !== undefined || output !== undefined ? (
        <ToolCallDetail summary={summary} input={part.input} output={output} />
      ) : undefined;
    const call = { key: part.toolCallId, name };
    const failed = (reason?: string): ChatToolCallItem => ({
      ...call,
      status: 'error',
      target: reason,
      errorMessage: reason,
      resultDetail: detailOf(reason),
    });
    if (part.state === 'output-error') return failed(part.errorText);
    if (part.state !== 'output-available') {
      // A call cut off by Stop or a stream error never gets its output.
      return isOpen
        ? {
            ...call,
            status: part.state === 'input-streaming' ? 'pending' : 'running',
            resultDetail: detailOf(),
          }
        : failed(error?.message);
    }
    const input = (part.input ?? {}) as Record<string, unknown>;
    const failure = (output?.error as { message?: string } | undefined)
      ?.message;
    if (failure) return failed(failure);
    // The reasons are English for the model, which explains them in the user's language.
    const rejected = output?.rejected as Array<unknown> | undefined;
    const applied = Array.isArray(output?.applied)
      ? (output.applied as Array<string>)
      : undefined;
    // A filled form or a previewed change carries a path; a refused one has none.
    const hasApplied = output?.path != null || !!applied?.length;
    if (rejected?.length && !hasApplied) {
      return failed(t('webuiAssistant.ToolRejected'));
    }
    const stats = rejected?.length
      ? t('webuiAssistant.ToolRejected')
      : undefined;
    const target = (() => {
      switch (name) {
        case 'search_manual':
          return t('webuiAssistant.ToolSearchManual', {
            query: String(input.query ?? ''),
          });
        case 'bai_navigate':
          return t('webuiAssistant.ToolNavigate', {
            page: String(output?.path ?? input.path ?? input.page ?? ''),
          });
        case 'bai_get_current_page':
          return t('webuiAssistant.ToolReadPage');
        case 'bai_get_current_dashboard':
          return t('webuiAssistant.ToolReadDashboard');
        case 'bai_prepare_dashboard':
          return output
            ? t('webuiAssistant.ToolPreviewDashboard', {
                change: applied?.join(', '),
              })
            : undefined;
        case 'bai_prepare_session':
          return output ? t('webuiAssistant.ToolPrepareSession') : undefined;
        default:
          return undefined;
      }
    })();
    return {
      ...call,
      status: 'complete',
      target,
      stats,
      resultDetail: detailOf(target),
    };
  };

  /** Time and actions under a message; `isLast` adds Regenerate and the error status. */
  const metadataView = (
    message: ChatUIMessage,
    { createdAt }: AssistantMessageMetadata,
    isLast: boolean,
  ) => {
    const isAnswer = message.role === 'assistant';
    const hasFailed = isLast && status === 'error';
    const text = messageText(message);
    // A failed send leaves the user's message last, and Regenerate sends it again.
    const canRegenerate = isLast && !isStreaming && (isAnswer || hasFailed);
    return (
      <ChatMessageMetadata
        xstyle={styles.metadata}
        timestamp={
          createdAt ? <Timestamp value={createdAt} format="time" /> : undefined
        }
        status={hasFailed ? 'error' : undefined}
        footer={
          <BAIFlex gap="xxs" align="center">
            {text.trim() ? <CopyMessageButton text={text} /> : null}
            {canRegenerate ? (
              <IconButton
                variant="ghost"
                size="sm"
                icon={<RotateCcw size="1em" />}
                label={t('webuiAssistant.Regenerate')}
                tooltip={t('webuiAssistant.Regenerate')}
                onClick={() => {
                  streamScroll.scrollToBottom();
                  void regenerate();
                }}
              />
            ) : null}
          </BAIFlex>
        }
      />
    );
  };

  const dashboardTurnView = (text: string, turn: DashboardTurn) => (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      {text ? <Text size="sm">{text}</Text> : null}
      {turn.items.length === 0 ? (
        <Text size="sm" color="secondary">
          {t('webuiAssistant.DashboardNoProposal')}
        </Text>
      ) : (
        turn.items.map(({ action, text: line, isNoop }, index) => {
          // A hidden card is not on the board to point at.
          const target =
            dashboardAgent && action.type !== 'hide'
              ? actionTargetId(action)
              : undefined;
          return (
            <BAIFlex
              key={index}
              gap="xs"
              align="center"
              justify="between"
              onMouseEnter={() => dashboardAgent?.highlight(target ?? null)}
              onMouseLeave={() => dashboardAgent?.highlight(null)}
            >
              <Text size="sm" color={isNoop ? 'secondary' : undefined}>
                {`· ${line}${
                  isNoop ? ` (${t('webuiAssistant.DashboardAlreadyDone')})` : ''
                }`}
              </Text>
              {target ? (
                <IconButton
                  variant="ghost"
                  size="sm"
                  icon={<LocateFixed size="1em" />}
                  label={t('webuiAssistant.DashboardLocateCard')}
                  tooltip={t('webuiAssistant.DashboardLocateCard')}
                  onClick={() => dashboardAgent?.reveal(target)}
                />
              ) : null}
            </BAIFlex>
          );
        })
      )}
    </BAIFlex>
  );

  const sendMessage = (message: { text: string }) => {
    streamScroll.scrollToBottom();
    sendChatMessage({
      ...message,
      metadata: {
        createdAt: new Date().toISOString(),
      } satisfies AssistantMessageMetadata,
    });
  };

  const messageItems = [
    ...messages.map((message, index) => {
      const isUser = message.role === 'user';
      const isMessageStreaming = isStreaming && index === messages.length - 1;
      const text = messageText(message);
      const metadata = metadataOf(message);
      const { dashboard, notice, references } = metadata;
      if (notice) {
        return <ChatSystemMessage key={message.id}>{text}</ChatSystemMessage>;
      }
      const toolParts = isUser ? [] : toolPartsOf(message);
      const toolCalls = toolParts.map((part) =>
        toolCallOf(part, isMessageStreaming),
      );
      // A failed or partly rejected call opens the group until the user toggles it.
      const needsAttention = toolCalls.some(
        (call) => call.status === 'error' || call.stats,
      );
      return (
        <ChatMessage key={message.id} sender={isUser ? 'user' : 'assistant'}>
          <ChatMessageBubble
            metadata={
              isMessageStreaming && !isUser
                ? undefined
                : metadataView(message, metadata, index === messages.length - 1)
            }
          >
            {toolParts.length > 0 ? (
              <ChatToolCalls
                calls={toolCalls}
                isExpanded={toggledGroups[message.id] ?? needsAttention}
                onExpandedChange={(isExpanded) =>
                  setToggledGroups((groups) => ({
                    ...groups,
                    [message.id]: isExpanded,
                  }))
                }
              />
            ) : null}
            {isUser ? (
              text
            ) : dashboard ? (
              dashboardTurnView(text, dashboard)
            ) : isMessageStreaming && !text.trim() ? (
              // A reasoning model streams its reasoning first, which has nothing to show.
              thinking
            ) : text.trim() || !toolParts.length ? (
              <ChatMessageContent isStreaming={isMessageStreaming}>
                {isMessageStreaming
                  ? linkManualReferences(text, references ?? [])
                  : tidyReferenceLinks(
                      linkManualReferences(text, references ?? []),
                    )}
              </ChatMessageContent>
            ) : null}
          </ChatMessageBubble>
        </ChatMessage>
      );
    }),
    ...(isWaitingForFirstToken
      ? [
          <ChatMessage key="thinking" sender="assistant">
            <ChatMessageBubble>{thinking}</ChatMessageBubble>
          </ChatMessage>,
        ]
      : []),
  ];

  const examples = [
    t('webuiAssistant.ExampleCreateJupyterSession'),
    t('webuiAssistant.ExampleShareFolder'),
    ...(dashboardAgent ? dashboardExamplesOf(dashboardAgent.context, t) : []),
  ];

  return (
    <>
      <BAIFlex
        direction="column"
        align="stretch"
        style={{ position: 'relative', flex: '1 1 0%', minHeight: 0 }}
      >
        <BAIFlex
          direction="column"
          align="stretch"
          gap="sm"
          ref={messagesScrollRef}
          className="webui-assistant-panel__messages"
          style={{
            flex: '1 1 0%',
            minHeight: 0,
            overflowY: 'auto',
            padding: 'var(--spacing-3) var(--spacing-4)',
          }}
        >
          {messageItems.length === 0 ? (
            <BAIFlex
              direction="column"
              align="stretch"
              justify="center"
              gap="sm"
              style={{ flex: '1 1 0%' }}
            >
              <BAIFlex
                direction="column"
                align="center"
                gap="sm"
                style={{ textAlign: 'center' }}
              >
                <MessageCircleQuestion
                  size={32}
                  // A global rule sizes SVGs to 1em, so `size` alone stays at text size.
                  style={{ fontSize: 32 }}
                  color="var(--color-text-secondary)"
                  aria-hidden
                />
                <Text color="secondary">
                  {dashboardAgent
                    ? t('webuiAssistant.DashboardChatEmpty')
                    : t('webuiAssistant.EmptyState')}
                </Text>
              </BAIFlex>
              {/* A ReactNode label wraps; a Button would cut a sentence to one line. */}
              <List density="compact" hasDividers>
                {examples.map((example) => (
                  <ListItem
                    key={example}
                    startContent={<CornerDownRight size="1em" aria-hidden />}
                    label={<Text size="sm">{example}</Text>}
                    align="first-line"
                    isDisabled={isStreaming}
                    onClick={() => sendMessage({ text: example })}
                  />
                ))}
              </List>
            </BAIFlex>
          ) : (
            <ChatMessageList
              ref={messagesContentRef}
              density="compact"
              isStreaming={isStreaming}
              xstyle={styles.messageList}
            >
              {messageItems}
            </ChatMessageList>
          )}
          {error?.message && (
            <Banner status="error" title={error.message} role="alert" />
          )}
        </BAIFlex>
        {/* The chat page's button: shows while scrolled up or when an answer grows below the fold. */}
        <ChatLayoutScrollButton
          isVisible={streamScroll.isScrolledUp || hasNewMessages}
          style={{
            position: 'absolute',
            insetInline: 0,
            insetBlockEnd: 0,
            pointerEvents: 'none',
          }}
          onClick={() => {
            dismissNewMessages();
            streamScroll.scrollToBottom();
          }}
        />
      </BAIFlex>
      <BAIFlex
        direction="column"
        align="stretch"
        gap="sm"
        style={{
          flexShrink: 0,
          borderTop: '1px solid var(--color-border)',
          padding: 'var(--spacing-3) var(--spacing-4) var(--spacing-5)',
        }}
      >
        <ChatComposer
          density="compact"
          elevation="none"
          style={
            {
              '--radius-chat': 'var(--radius-container)',
            } as React.CSSProperties
          }
          placeholder={
            dashboardAgent
              ? t('webuiAssistant.DashboardPlaceholder')
              : t('webuiAssistant.Placeholder')
          }
          isStopShown={isStreaming}
          onStop={stop}
          footerActions={composerActions}
          onSubmit={(value) => {
            if (value.trim()) sendMessage({ text: value });
          }}
          input={
            <ChatComposerInput
              label={t('webuiAssistant.Placeholder')}
              hasHistory={false}
              pasteAsToken={false}
            />
          }
        />
      </BAIFlex>
    </>
  );
};

export default WebUIAssistantChat;
