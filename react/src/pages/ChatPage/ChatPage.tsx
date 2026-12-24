/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ChatPageQuery } from '../../__generated__/ChatPageQuery.graphql';
import ChatCard from '../../components/Chat/ChatCard';
import {
  generateChatId,
  useChatHistoryStore,
  useHistory,
} from '../../components/Chat/ChatHistory';
import {
  normalizeCustomEndpointURL,
  type ChatProviderData,
} from '../../components/Chat/ChatModel';
import type { DeploymentSearchScope } from '../../components/Chat/ScopedDeploymentSelect';
import type { ChatSummary } from '../../components/Chat/chatHistoryDB';
import type { ChatHistoryStore } from '../../components/Chat/chatHistoryStore';
import { useRefreshedLazyLoadQuery } from '../../components/Chat/useRefreshedLazyLoadQuery';
import WebUINavigate from '../../components/WebUINavigate';
import { useCurrentDomain, useWebUINavigate } from '../../hooks';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useProjectPath, useRouteScope } from '../../hooks/useRouteScope';
import { useUrlProjectValidity } from '../../hooks/useUrlProjectValidity';
import type { ProjectContextOrNull } from '../../types/projectContext';
import './ChatPage.css';
import { Banner } from '@lablup/ui-common/Banner';
import { Divider } from '@lablup/ui-common/Divider';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Heading, Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIFlex,
  BAISkeleton,
  BAITable,
  BAITextInput,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  HistoryIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  XIcon,
} from 'lucide-react';
import { parseAsString, useQueryStates } from 'nuqs';
import { Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';
import { useParams } from 'react-router-dom';

function useDefaultDeploymentId(project: ProjectContextOrNull) {
  'use memo';

  const { myDeployments } = useRefreshedLazyLoadQuery<ChatPageQuery>(
    graphql`
      query ChatPageQuery($filter: DeploymentFilter) {
        myDeployments(filter: $filter, limit: 1, offset: 0) {
          edges {
            node {
              id
              entityId
            }
          }
        }
      }
    `,
    {
      // A RUNNING, traffic-active replica (FR-3303); the user's own
      // deployments in the URL project.
      filter: {
        ...(project?.id ? { projectId: { equals: project.id } } : undefined),
        replicas: {
          some: {
            status: { equals: 'RUNNING' },
            trafficStatus: { equals: 'ACTIVE' },
          },
        },
      },
    },
  );

  return myDeployments?.edges[0]?.node?.entityId;
}

export function useChatProviderData(
  defaultDeploymentId?: string,
): ChatProviderData {
  const [{ deploymentId, modelId, agentId, apiKey, baseURL }] = useQueryStates({
    deploymentId: parseAsString,
    agentId: parseAsString,
    modelId: parseAsString,
    apiKey: parseAsString,
    baseURL: parseAsString,
  });
  // `?baseURL=` opens a custom endpoint; the key is never taken from the URL.
  const customBaseURL = baseURL
    ? normalizeCustomEndpointURL(baseURL)
    : undefined;

  return {
    basePath: 'v1', // Use OpenAPI 'v1' for OpenAI compatibility basePath,
    baseURL: customBaseURL ?? '',
    deploymentId: customBaseURL
      ? ''
      : (deploymentId ?? defaultDeploymentId ?? undefined),
    agentId: agentId ?? undefined,
    modelId: modelId ?? undefined,
    apiKey: apiKey ?? undefined,
  };
}

interface ChatHistoryPanelProps {
  selectedHistoryId?: string;
  history: ChatSummary[];
  onClickClose: () => void;
  onClickRemove: (id: string) => void;
  onClickHistory: (id: string) => void;
}

// Contained by the page card (position: relative), so it overlays the whole
// card, header included. Styling: ChatPage.css.
const ChatHistoryPanel = ({
  selectedHistoryId,
  history,
  onClickClose,
  onClickRemove,
  onClickHistory,
}: ChatHistoryPanelProps) => {
  'use memo';

  const { token } = useTheme();
  const { t } = useTranslation();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <VStack
      className="chat-history-panel"
      align="stretch"
      role="complementary"
      aria-label={t('chatui.History')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClickClose();
        }
      }}
    >
      <HStack
        justify="between"
        align="center"
        gap={2}
        paddingInline={4}
        paddingBlock={3}
      >
        <Heading level={5}>{t('chatui.History')}</Heading>
        <IconButton
          ref={closeButtonRef}
          variant="ghost"
          icon={<XIcon size="1em" />}
          label={t('button.Close')}
          onClick={onClickClose}
        />
      </HStack>
      <Divider />
      <VStack
        className="chat-history-panel__body"
        align="stretch"
        isScrollable
        paddingInline={4}
        paddingBlock={2}
      >
        <BAITable
          showHeader={false}
          dataSource={history.map((item) => ({
            title: item.label,
            id: item.id,
            updatedAt: item.updatedAt,
            key: item.id,
          }))}
          columns={[
            {
              key: 'title',
              dataIndex: 'title',
              render: (title, record) => (
                <BAIFlex direction="column" gap="xs" align="stretch">
                  {/* PILOT-DECISION: antd `Badge dot` (selected-row marker) has
                      no Astryx overlay destination (MAPPING.md §3.8) —
                      self-built inline dot. */}
                  <HStack gap={1} align="center" style={{ minWidth: 0 }}>
                    {selectedHistoryId === record.id && (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-accent)',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <Text weight="semibold" maxLines={1}>
                      {title}
                    </Text>
                  </HStack>
                  <Text
                    color="secondary"
                    style={{ fontSize: token('--font-size-sm') }}
                  >
                    {dayjs(record.updatedAt).format('YYYY-MM-DD HH:mm:ss')}
                  </Text>
                </BAIFlex>
              ),
            },
            {
              key: 'actions',
              align: 'right',
              width: token('--spacing-12'),
              render: (_, record) => (
                <IconButton
                  variant="ghost"
                  icon={<TrashIcon size={token('--spacing-4')} />}
                  label={t('chatui.DeleteChattingSession')}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClickRemove(record.id);
                  }}
                />
              ),
            },
          ]}
          onRow={(record) => ({
            onClick: () => onClickHistory(record.id),
            style: { cursor: 'pointer' },
          })}
          pagination={false}
        />
      </VStack>
    </VStack>
  );
};

interface EditableChatTitleProps {
  label: string;
  editable: boolean;
  onChange: (value: string) => void;
}

// PILOT-DECISION: antd `Typography.Text editable` (click-to-rename in place)
// has no Astryx destination (MAPPING.md §3.4 — `editable` is NONE, self-build).
// Rebuilt as a minimal toggle between a `Heading` + edit `IconButton` and a
// controlled `TextInput` that commits on blur/Enter and reverts on Escape.
// `level={5}` = 16px on the restored antd type ramp — this is a BAICard title
// slot, so it matches every other card title (`BAICard` renders its own string
// titles at the same level). It was `level={3}` while Astryx's own ramp put
// 17px there; on the antd ramp heading-3 is 24px, which read as a page title.
export const EditableChatTitle: React.FC<EditableChatTitleProps> = ({
  label,
  editable,
  onChange,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(label);
  // The label can change while the editor is open (the first reply sets it), so
  // a draft that differs from it is not proof that the user typed something.
  const [isDraftTouched, setIsDraftTouched] = useState(false);

  if (!editable) {
    return (
      <Heading level={5} maxLines={1}>
        {label}
      </Heading>
    );
  }

  if (isEditing) {
    const commit = () => {
      setIsEditing(false);
      const nextLabel = draft.trim();
      if (isDraftTouched && nextLabel && nextLabel !== label) {
        onChange(nextLabel);
      }
    };
    return (
      <BAITextInput
        aria-label={t('chatui.ChatTitle')}
        value={draft}
        onChange={(value) => {
          setDraft(value);
          setIsDraftTouched(true);
        }}
        hasAutoFocus
        onEnter={commit}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            // Claims the press, so an open scrimless drawer stays open.
            e.preventDefault();
            setIsEditing(false);
          }
        }}
        onBlur={commit}
        width={280}
      />
    );
  }

  return (
    <HStack gap={1} align="center" style={{ minWidth: 0 }}>
      <Heading level={5} maxLines={1}>
        {label}
      </Heading>
      <IconButton
        variant="ghost"
        size="sm"
        icon={<PencilIcon size="1em" />}
        label={t('button.Edit')}
        onClick={() => {
          setDraft(label);
          setIsDraftTouched(false);
          setIsEditing(true);
        }}
      />
    </HStack>
  );
};

interface PureChatPageProps {
  store: ChatHistoryStore;
  id: string;
  /** Another chat was chosen and is still being read. */
  isLoadingNext: boolean;
}

const PureChatPage = ({ store, id, isLoadingNext }: PureChatPageProps) => {
  'use memo';

  const { t } = useTranslation();
  // The project comes from the URL only (ADR 0001); `/admin/chat` has none.
  const { urlProjectName, resolvedId } = useUrlProjectValidity();
  const project: ProjectContextOrNull =
    urlProjectName && resolvedId
      ? { id: resolvedId, name: urlProjectName }
      : null;
  // The route decides which deployments chat lists (ADR 0012 scopes): every
  // deployment of the domain in the admin console, of the project in the
  // project admin pages, and the user's own in the project otherwise.
  const currentDomain = useCurrentDomain();
  const routeScope = useRouteScope();
  const deploymentScope: DeploymentSearchScope | null =
    routeScope === 'admin' && currentDomain.id
      ? { domain: [{ value: currentDomain.id }] }
      : routeScope === 'projectAdmin' && project?.id
        ? { project: [{ value: project.id }] }
        : null;
  const defaultDeploymentId = useDefaultDeploymentId(project);
  const provider = useChatProviderData(defaultDeploymentId);
  const [openHistory, setOpenHistory] = useState(false);
  const [chatIntroAlertDismissed, setChatIntroAlertDismissed] =
    useBAISettingUserState('chat_intro_alert_dismissed');
  const {
    chat,
    history,
    addChatData,
    removeChatData,
    updateChatData,
    saveChatMessage,
    clearChatMessage,
    removeHistory,
    renameChat,
  } = useHistory(store, id, provider);
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const historyToggleRef = useRef<HTMLButtonElement>(null);

  const closeHistory = () => {
    setOpenHistory(false);
    historyToggleRef.current?.focus();
  };

  return (
    chat && (
      <BAIFlex
        direction="column"
        align="stretch"
        gap="sm"
        className={isLoadingNext ? 'chat-page--loading' : undefined}
        aria-busy={isLoadingNext}
        style={{ height: '100%', overflow: 'hidden', minHeight: 0 }}
      >
        {!chatIntroAlertDismissed && (
          <Banner
            role="status"
            status="info"
            title={t('chatui.intro.Title')}
            description={t('chatui.intro.Description')}
            isDismissable
            onDismiss={() => setChatIntroAlertDismissed(true)}
          />
        )}
        {/* PILOT-DECISION: Astryx `Card` is a bare container (MAPPING.md
            §5.1) — the header/body split is hand-composed (BAICardAstryx's
            generic recipe assumes a padded body, which collides with this
            page's full-bleed chat body). */}
        <BAICard
          padding={6}
          style={{
            overflow: 'hidden',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            position: 'relative',
          }}
        >
          <VStack
            gap={4}
            align="stretch"
            style={{ overflow: 'hidden', minHeight: 0, flex: 1 }}
          >
            <HStack justify="between" align="center" gap={2}>
              <EditableChatTitle
                label={chat.label}
                editable={history.some((item) => item.id === chat.id)}
                onChange={renameChat}
              />
              <BAIFlex>
                <Tooltip content={t('chatui.NewChat')}>
                  <IconButton
                    variant="ghost"
                    icon={<PlusIcon />}
                    label={t('chatui.NewChat')}
                    onClick={() => {
                      setOpenHistory(false);
                      navigate(buildProjectPath('chat'), { replace: true });
                    }}
                  />
                </Tooltip>
                <Tooltip content={t('chatui.History')}>
                  <IconButton
                    ref={historyToggleRef}
                    variant="ghost"
                    icon={<HistoryIcon />}
                    label={t('chatui.History')}
                    onClick={() => {
                      if (!openHistory) store.retryFailedLoads();
                      setOpenHistory(!openHistory);
                    }}
                  />
                </Tooltip>
              </BAIFlex>
            </HStack>
            {/* `flex: 1` + `minHeight: 0`, never `height: 100%` — this column
                shares the parent VStack's height with the title row, so
                `height: 100%` overflows it by the title row and `overflow:
                hidden` eats the composer off the bottom. */}
            <BAIFlex
              direction="column"
              align="stretch"
              style={{
                overflow: 'hidden',
                minHeight: 0,
                flex: 1,
              }}
            >
              {id && (
                <BAIFlex
                  direction="row"
                  align="stretch"
                  gap={'xs'}
                  style={{
                    overflow: 'hidden',
                    minHeight: 0,
                    flex: 1,
                  }}
                >
                  <Suspense fallback={<BAISkeleton rows={4} />}>
                    {_.map(chat.chats, (chatData) => (
                      <ChatCard
                        key={chatData.id}
                        project={project}
                        deploymentScope={deploymentScope}
                        chat={chatData}
                        onUpdateChat={(newChatProperties) => {
                          updateChatData(chatData.id, newChatProperties);
                        }}
                        fetchOnClient
                        onRemoveChat={() => {
                          removeChatData(chatData.id);
                        }}
                        onAddChat={() => {
                          addChatData(chatData.id);
                        }}
                        onSaveMessage={(message) => {
                          saveChatMessage(chatData.id, message);
                        }}
                        onClearMessage={(chatData) => {
                          clearChatMessage(chatData.id);
                        }}
                        closable={isClosable(chat.chats.length)}
                        cloneable={isClonable(chat.chats.length)}
                        style={{
                          flex: 1,
                          overflow: 'hidden',
                        }}
                      />
                    ))}
                  </Suspense>
                </BAIFlex>
              )}
            </BAIFlex>
          </VStack>
          {openHistory && (
            <ChatHistoryPanel
              selectedHistoryId={chat.id}
              history={history}
              onClickClose={closeHistory}
              onClickRemove={(historyId) => {
                const remainHistories = removeHistory(historyId);

                if (remainHistories === 0) {
                  closeHistory();
                  navigate(buildProjectPath('chat'), { replace: true });
                } else if (historyId === chat.id) {
                  const chat = history.filter(({ id }) => id !== historyId)[0];
                  navigate(buildProjectPath(`chat/${chat?.id}`), {
                    replace: true,
                  });
                }
              }}
              onClickHistory={(historyId) => {
                navigate(buildProjectPath(`chat/${historyId}`), {
                  replace: true,
                });
              }}
            />
          )}
        </BAICard>
      </BAIFlex>
    )
  );
};

function isClosable(chatLength: number) {
  return chatLength > 1;
}

function isClonable(chatLength: number) {
  return chatLength <= 10;
}

const ChatPage: React.FC = () => {
  'use memo';
  const { id } = useParams();
  // Keeps the open chat on screen while the next one is read.
  const shownId = useDeferredValue(id);
  const store = useChatHistoryStore(shownId);
  const buildProjectPath = useProjectPath();
  const isLoadingNext = shownId !== id;
  // Stands for a chat that is not stored: `createChat` gives it its own id.
  const [newChatId] = useState(generateChatId);

  if (shownId && !isLoadingNext && !store.get(shownId)) {
    return <WebUINavigate to={buildProjectPath('chat')} replace />;
  }

  return (
    <PureChatPage
      key={store.owner}
      store={store}
      id={shownId || newChatId}
      isLoadingNext={isLoadingNext}
    />
  );
};

export default ChatPage;
