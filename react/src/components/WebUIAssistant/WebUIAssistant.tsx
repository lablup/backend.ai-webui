/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useMyAppConfig } from '../../hooks/useAppConfig';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCurrentLanguage } from '../../hooks/useCurrentLanguage';
import {
  notificationDrawerOpenState,
  webUIAssistantDrawerOpenState,
  webUIAssistantToggleRequestState,
} from '../../hooks/useShellPanels';
import BAIErrorBoundary from '../BAIErrorBoundary';
import { DEFAULT_CHAT_PARAMETERS } from '../Chat/ChatModel';
import { useCustomEndpointApiKey } from '../Chat/customEndpointKeyStore';
import './WebUIAssistant.css';
import { useCustomConnectionThisLoad } from './customConnectionThisLoad';
import { WEBUI_ASSISTANT_PROFILE } from './webUIAssistantProfile';
import {
  WEBUI_ASSISTANT_CONFIG_KEY,
  WEBUI_ASSISTANT_KEY_ID,
  type WebUIAssistantConnection,
} from './webUIAssistantPrompt';
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuSubMenu,
} from '@lablup/ui-common/DropdownMenu';
import { Spinner } from '@lablup/ui-common/Spinner';
import {
  BAIDrawer,
  BAIFlex,
  BAIUnmountAfterClose,
  useBAILogger,
} from 'backend.ai-ui';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  Check,
  EllipsisVertical,
  EraserIcon,
  PlugZap,
  Settings,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const loadChat = () => import('./WebUIAssistantChat');
const loadConnectModal = () => import('./WebUIAssistantConnectModal');
const WebUIAssistantChat = lazy(loadChat);
const WebUIAssistantDeploymentChat = lazy(
  () => import('./WebUIAssistantDeploymentChat'),
);
const WebUIAssistantConnectModal = lazy(loadConnectModal);
// `--webui-assistant-drawer-width` in WebUIAssistant.css mirrors it.
const ASSISTANT_DRAWER_WIDTH = 400;
// Lazy: the sliders module builds its labels with `t` when it loads, which must be after i18n.
const ChatParametersSliders = lazy(() =>
  import('../Chat/ChatParametersSliders').then((module) => ({
    default: module.ChatParametersSliders,
  })),
);

/** The WebUI Assistant drawer, opened from the header's button; renders nothing until the user turns it on. */
const WebUIAssistant: React.FC = () => {
  'use memo';

  const [enabled] = useBAISettingUserState('experimental_webui_assistant');
  return enabled ? <WebUIAssistantDrawer /> : null;
};

const WebUIAssistantDrawer: React.FC = () => {
  'use memo';

  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const [lang] = useCurrentLanguage();
  const [connection] = useMyAppConfig<WebUIAssistantConnection>(
    'userConfig',
    WEBUI_ASSISTANT_CONFIG_KEY,
  );
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [preferredModelId, setPreferredModelId] = useBAISettingUserState(
    'webui_assistant_model_id',
  );
  const [parameters, setParameters] = useBAISettingUserState(
    'webui_assistant_parameters',
  );
  const [usingParameters, setUsingParameters] = useBAISettingUserState(
    'webui_assistant_using_parameters',
  );
  // The endpoint's models as the chat last fetched them, for the picker in the more menu.
  const [modelIds, setModelIds] = useState<Array<string>>([]);
  const activeModelId = modelIds.includes(preferredModelId ?? '')
    ? preferredModelId
    : modelIds[0];
  const [conversationKey, setConversationKey] = useState(0);
  const [isWorking, setIsWorking] = useState(false);
  // A link inside the modal (the deployment info button) leaves the page; the modal must not cover the new one.
  const { pathname } = useLocation();
  const [connectPathname, setConnectPathname] = useState(pathname);
  if (pathname !== connectPathname) {
    setConnectPathname(pathname);
    setIsConnectOpen(false);
  }

  const apiKey = useCustomEndpointApiKey(
    WEBUI_ASSISTANT_KEY_ID,
    connection?.baseURL ?? '',
  );
  const customBaseURLThisLoad = useCustomConnectionThisLoad();
  // A deployment reconnects after a reload; a custom endpoint asks for its key again.
  const isConnected =
    !!connection?.baseURL &&
    (!!connection.deploymentId || customBaseURLThisLoad === connection.baseURL);
  const isPanelShown = isOpen && isConnected;
  const title =
    WEBUI_ASSISTANT_PROFILE.translations[lang] || WEBUI_ASSISTANT_PROFILE.name;
  // The chat (manual index download, /models probe) mounts on first open (ADR 0045) and then stays.
  const [hasBeenShown, setHasBeenShown] = useState(false);
  if (isPanelShown && !hasBeenShown) setHasBeenShown(true);
  const closePanel = () => setIsOpen(false);

  const loadChunk = async (load: () => Promise<unknown>) => {
    try {
      await load();
      return true;
    } catch (error) {
      logger.error('Failed to load the WebUI Assistant chunk:', error);
      return false;
    }
  };

  const openConnectModal = async () => {
    const clickedPathname = window.location.pathname;
    if (!(await loadChunk(loadConnectModal))) return false;
    if (window.location.pathname !== clickedPathname) return false;
    startTransition(() => setIsConnectOpen(true));
    return true;
  };

  const setDrawerOpen = useSetAtom(webUIAssistantDrawerOpenState);
  // The notification drawer takes the same edge: while it is open the assistant drawer steps aside
  // (hidden, not closed) and comes back when it closes; opening the assistant drawer closes it.
  const [isNotificationOpen, setNotificationOpen] = useAtom(
    notificationDrawerOpenState,
  );
  const isDrawerCovered = isNotificationOpen;
  const isDrawerVisible = isPanelShown && !isDrawerCovered;
  useEffect(() => {
    setDrawerOpen(isDrawerVisible);
    return () => setDrawerOpen(false);
  }, [isDrawerVisible, setDrawerOpen]);

  // The header's assistant button: open (asking for a connection first), bring back, or close.
  const onToggleRequest = useEffectEvent(async () => {
    if (!isConnected) {
      if (await openConnectModal()) {
        startTransition(() => setIsOpen(true));
      }
      return;
    }
    // One drawer on the edge at a time: the assistant's replaces the notification drawer.
    if (isDrawerCovered) {
      setNotificationOpen(false);
      if (isOpen) return;
    }
    if (!isOpen && !(await loadChunk(loadChat))) return;
    startTransition(() => setIsOpen((open) => !open));
  });
  const toggleRequest = useAtomValue(webUIAssistantToggleRequestState);
  const handledToggleRequestRef = useRef(toggleRequest);
  useEffect(() => {
    if (toggleRequest === handledToggleRequestRef.current) return;
    handledToggleRequestRef.current = toggleRequest;
    void onToggleRequest();
  }, [toggleRequest]);

  const headerActions = (
    <BAIFlex align="center" gap="xxs">
      {/* The chat page's more menu and its Clear Chat, which clears without asking. */}
      <DropdownMenu
        alignment="end"
        menuWidth="max-content"
        button={{
          variant: 'ghost',
          size: 'sm',
          icon: <EllipsisVertical size="1em" />,
          label: t('button.MoreActions'),
          isIconOnly: true,
        }}
      >
        <DropdownMenuItem
          data-testid="webui-assistant-clear-chat"
          label={t('chatui.DeleteChatHistory')}
          icon={<EraserIcon size="1em" />}
          onClick={() => setConversationKey((key) => key + 1)}
        />
      </DropdownMenu>
    </BAIFlex>
  );
  // Inside the composer, below the input: one settings menu with the model, the parameters and the connection.
  const composerActions = (
    <DropdownMenu
      button={{
        label: t('button.Settings'),
        icon: (
          <Settings
            size="1em"
            style={{
              color: usingParameters ? 'var(--color-accent)' : undefined,
            }}
          />
        ),
        isIconOnly: true,
        variant: 'ghost',
        size: 'sm',
      }}
      hasChevron={false}
    >
      <DropdownMenuSubMenu
        label={t('webuiAssistant.Model')}
        description={activeModelId}
        icon={<Sparkles size="1em" />}
        isDisabled={modelIds.length === 0}
      >
        {modelIds.map((id) => (
          <DropdownMenuItem
            key={id}
            label={id}
            endContent={id === activeModelId ? <Check size="1em" /> : undefined}
            onClick={() => setPreferredModelId(id)}
          />
        ))}
      </DropdownMenuSubMenu>
      {/* The chat page's parameter form in the flyout's header; the flyout has no rows of its own. */}
      <DropdownMenuSubMenu
        label={t('chatui.chat.parameter.Title')}
        icon={<SlidersHorizontal size="1em" />}
        header={
          <BAIFlex
            direction="column"
            align="stretch"
            className="webui-assistant-parameters-flyout"
            style={{ padding: 'var(--spacing-3) var(--spacing-4)' }}
          >
            <Suspense fallback={<Spinner />}>
              <ChatParametersSliders
                parameters={parameters ?? DEFAULT_CHAT_PARAMETERS}
                usingParameters={!!usingParameters}
                onChangeParameter={(nextUsing, nextParameters) => {
                  setUsingParameters(nextUsing);
                  setParameters(nextParameters);
                }}
              />
            </Suspense>
          </BAIFlex>
        }
      >
        {null}
      </DropdownMenuSubMenu>
      <DropdownMenuDivider />
      <DropdownMenuItem
        label={t('webuiAssistant.ChangeConnection')}
        icon={<PlugZap size="1em" />}
        onClick={() => void openConnectModal()}
      />
    </DropdownMenu>
  );
  const chatProps = {
    isVisible: isPanelShown,
    onChangeConnection: openConnectModal,
    onWorkingChange: setIsWorking,
    preferredModelId,
    onModelsChange: setModelIds,
    parameters: usingParameters ? parameters : undefined,
    composerActions,
  };
  const chatContent = (
    <Suspense
      fallback={
        <BAIFlex justify="center" align="center" style={{ flex: '1 1 0%' }}>
          <Spinner />
        </BAIFlex>
      }
    >
      {hasBeenShown &&
        (!connection || !isConnected ? (
          <BAIFlex justify="center" align="center" style={{ flex: '1 1 0%' }}>
            <Spinner />
          </BAIFlex>
        ) : (
          <BAIErrorBoundary
            key={`${conversationKey}-${connection.deploymentId ?? connection.baseURL}-${apiKey ?? ''}`}
            style={{ flex: '1 1 0%' }}
          >
            {connection.deploymentId ? (
              <WebUIAssistantDeploymentChat
                deploymentId={connection.deploymentId}
                fetchKey={conversationKey}
                {...chatProps}
              />
            ) : (
              <WebUIAssistantChat
                baseURL={connection.baseURL}
                apiKey={apiKey}
                {...chatProps}
              />
            )}
          </BAIErrorBoundary>
        ))}
    </Suspense>
  );
  return (
    <>
      {/* The notification drawer's own component; it stays mounted so the conversation survives a close. */}
      <BAIDrawer
        open={isDrawerVisible}
        onClose={closePanel}
        side="end"
        size={ASSISTANT_DRAWER_WIDTH}
        hasScrim={false}
        title={
          <BAIFlex align="center" gap="xs">
            {title}
            {isWorking && <Spinner size="sm" />}
          </BAIFlex>
        }
        label={title}
        hasBodyPadding={false}
        bodyClassName="webui-assistant-drawer-body"
        headerClassName="webui-assistant-drawer-header"
        extra={headerActions}
      >
        <BAIFlex
          direction="column"
          align="stretch"
          style={{ flex: '1 1 0%', minHeight: 0 }}
        >
          {chatContent}
        </BAIFlex>
      </BAIDrawer>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <WebUIAssistantConnectModal
            open={isConnectOpen}
            onRequestClose={() => setIsConnectOpen(false)}
            // A new chat reads the deployment again and drops the last error.
            onConnected={() => setConversationKey((key) => key + 1)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default WebUIAssistant;
