/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../app-shim';
import { useMyAppConfig } from '../../hooks/useAppConfig';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import {
  notificationDrawerOpenState,
  webUIAssistantDrawerOpenState,
} from '../../hooks/useShellPanels';
import BAIErrorBoundary from '../BAIErrorBoundary';
import { DEFAULT_CHAT_PARAMETERS } from '../Chat/ChatModel';
import { useCustomEndpointApiKey } from '../Chat/customEndpointKeyStore';
import { useCurrentLanguage } from '../DefaultProviders';
import './WebUIAssistant.css';
import WebUIAssistantKeyRestorer from './WebUIAssistantKeyRestorer';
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
import { Heading } from '@lablup/ui-common/Heading';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Spinner } from '@lablup/ui-common/Spinner';
import {
  BAIDrawer,
  BAIFlex,
  BAIUnmountAfterClose,
  useBAILogger,
} from 'backend.ai-ui';
import { useAtom, useSetAtom } from 'jotai';
import {
  Check,
  MessageCircle,
  PanelRightOpen,
  PictureInPicture2,
  PlugZap,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Plus,
  X,
} from 'lucide-react';
import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const loadChat = () => import('./WebUIAssistantChat');
const loadConnectModal = () => import('./WebUIAssistantConnectModal');
const WebUIAssistantChat = lazy(loadChat);
const WebUIAssistantConnectModal = lazy(loadConnectModal);
// The floating panel's width; `--webui-assistant-drawer-width` in WebUIAssistant.css mirrors it.
const ASSISTANT_DRAWER_WIDTH = 400;
// Lazy: the sliders module builds its labels with `t` when it loads, which must be after i18n.
const ChatParametersSliders = lazy(() =>
  import('../Chat/ChatParametersSliders').then((module) => ({
    default: module.ChatParametersSliders,
  })),
);

/** The floating WebUI Assistant; renders nothing until the user turns it on. */
const WebUIAssistant: React.FC = () => {
  'use memo';

  const [enabled] = useBAISettingUserState('experimental_webui_assistant');
  return enabled ? <WebUIAssistantFloating /> : null;
};

const WebUIAssistantFloating: React.FC = () => {
  'use memo';

  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { modal } = App.useApp();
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
  // Remounts the parameter form after a reset, since it reads its values only on mount.
  const [parametersFormKey, setParametersFormKey] = useState(0);
  const activeModelId = modelIds.includes(preferredModelId ?? '')
    ? preferredModelId
    : modelIds[0];
  const [isDrawerMode, setIsDrawerMode] = useBAISettingUserState(
    'webui_assistant_drawer_mode',
  );
  const [conversationKey, setConversationKey] = useState(0);
  const [isWorking, setIsWorking] = useState(false);
  // A link inside the modal (the token settings shortcut) leaves the page; the modal must not cover the new one.
  const { pathname } = useLocation();
  const [connectPathname, setConnectPathname] = useState(pathname);
  if (pathname !== connectPathname) {
    setConnectPathname(pathname);
    setIsConnectOpen(false);
  }

  const apiKey = useCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID);
  const customBaseURLThisLoad = useCustomConnectionThisLoad();
  // A deployment reconnects after a reload; a custom endpoint is connected again each time.
  const isConnected =
    !!connection?.baseURL &&
    (connection.deploymentId
      ? !connection.hasApiKey || !!apiKey
      : customBaseURLThisLoad === connection.baseURL);
  const isPanelShown = isOpen && isConnected;
  // The open panel covers the button's corner; its header's close button takes over.
  const isFabHidden = isPanelShown;
  const modeToggleLabel = isDrawerMode
    ? t('webuiAssistant.CollapseToFloating')
    : t('webuiAssistant.ExpandToDrawer');
  const title =
    WEBUI_ASSISTANT_PROFILE.translations[lang] || WEBUI_ASSISTANT_PROFILE.name;
  // The chat (manual download, /models probe) mounts on first open (ADR 0032) and then stays.
  const [hasBeenShown, setHasBeenShown] = useState(false);
  if (isPanelShown && !hasBeenShown) setHasBeenShown(true);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    origin: { x: number; y: number };
    moved: boolean;
  } | null>(null);
  const wasDraggedRef = useRef(false);
  // How far the user dragged the button from its corner.
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const fabRef = useRef<HTMLButtonElement>(null);
  const focusFabOnCloseRef = useRef(false);
  const closePanel = () => {
    // The button is hidden while the panel is open, so focus would fall to <body>.
    focusFabOnCloseRef.current = isPanelShown;
    setIsOpen(false);
  };
  const offsetStyle = {
    '--webui-assistant-dx': `${offset.x}px`,
    '--webui-assistant-dy': `${offset.y}px`,
  } as React.CSSProperties;

  const onFabPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    // Start from where the CSS clamp drew the button, which differs from `offset` after a resize.
    const [drawnX = 0, drawnY = 0] = getComputedStyle(button)
      .translate.split(' ')
      .map((part) => Number.parseFloat(part) || 0);
    const origin = { x: drawnX, y: drawnY };
    button.setPointerCapture(event.pointerId);
    wasDraggedRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      minX: origin.x - rect.left,
      maxX: origin.x + window.innerWidth - rect.right,
      minY: origin.y - rect.top,
      maxY: origin.y + window.innerHeight - rect.bottom,
      origin,
      moved: false,
    };
  };
  const onFabPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    // A few pixels of jitter is still a click.
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    const clamp = (value: number, min: number, max: number) =>
      Math.min(Math.max(value, min), max);
    setOffset({
      x: clamp(drag.origin.x + dx, drag.minX, drag.maxX),
      y: clamp(drag.origin.y + dy, drag.minY, drag.maxY),
    });
  };
  const onFabPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    wasDraggedRef.current = dragRef.current.moved;
    dragRef.current = null;
  };
  // No click follows a cancelled pointer, so nothing must be swallowed later.
  const onFabPointerCancel = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    wasDraggedRef.current = false;
    dragRef.current = null;
  };

  const onPanelHidden = useEffectEvent(() => {
    if (!focusFabOnCloseRef.current) return;
    focusFabOnCloseRef.current = false;
    fabRef.current?.focus();
  });
  useLayoutEffect(() => {
    if (!isPanelShown) onPanelHidden();
  }, [isPanelShown]);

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
  const isDrawerCovered = !!isDrawerMode && isNotificationOpen;
  const isDrawerShown = isPanelShown && !!isDrawerMode;
  const isFloatingShown = isPanelShown && !isDrawerMode;
  const [chatHost] = useState(() => {
    const host = document.createElement('div');
    host.className = 'webui-assistant-chat-host';
    return host;
  });
  // A drawer hidden behind notifications reserves no room, so the page takes only their width.
  const isDrawerDocked = isDrawerShown && !isDrawerCovered;
  useEffect(() => {
    setDrawerOpen(isDrawerDocked);
    return () => setDrawerOpen(false);
  }, [isDrawerDocked, setDrawerOpen]);

  const onEscape = useEffectEvent(() => closePanel());
  useEffect(() => {
    // The drawer is a dialog of its own; Escape there is the drawer's, as for notifications.
    if (!isOpen || isConnectOpen || isDrawerMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Skip an Escape a modal, popover or IME composition already consumed.
      // Native-dialog modals close on `cancel` without preventDefault on keydown.
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !event.isComposing &&
        !document.querySelector('dialog[open]')
      ) {
        onEscape();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isConnectOpen, isDrawerMode]);

  const headerActions = (
    <BAIFlex align="center" gap="xxs">
      <IconButton
        variant="ghost"
        size="sm"
        data-testid="webui-assistant-new-chat"
        icon={<Plus size="1em" />}
        label={t('webuiAssistant.NewChat')}
        tooltip={t('webuiAssistant.NewChat')}
        onClick={() =>
          modal.confirm({
            title: t('webuiAssistant.ClearConversationConfirm'),
            okText: t('webuiAssistant.NewChat'),
            okButtonProps: { danger: true },
            onOk: () => setConversationKey((key) => key + 1),
          })
        }
      />
      <IconButton
        variant="ghost"
        size="sm"
        data-testid="webui-assistant-mode-toggle"
        icon={
          isDrawerMode ? (
            <PictureInPicture2 size="1em" />
          ) : (
            <PanelRightOpen size="1em" />
          )
        }
        label={modeToggleLabel}
        tooltip={modeToggleLabel}
        onClick={() => {
          if (!isDrawerMode) setNotificationOpen(false);
          setIsDrawerMode(!isDrawerMode);
        }}
      />
    </BAIFlex>
  );
  // Inside the composer, below the input: one settings menu with the model, the parameters and the connection.
  const composerActions = (
    <DropdownMenu
      button={{
        label: t('button.Settings'),
        icon: (
          <Settings2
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
      {/* The chat page's parameter form in the flyout's header; the row below resets it. */}
      <DropdownMenuSubMenu
        label={t('chatui.chat.parameter.Title')}
        icon={<SlidersHorizontal size="1em" />}
        header={
          <BAIFlex
            direction="column"
            align="stretch"
            // The flyout caps itself at 300px (Astryx menu surface); the form scrolls inside it.
            style={{
              padding: 'var(--spacing-3) var(--spacing-4) 0',
              maxHeight: 240,
              overflowY: 'auto',
            }}
          >
            <Suspense fallback={<Spinner />}>
              <ChatParametersSliders
                key={parametersFormKey}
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
        <DropdownMenuItem
          label={t('button.Reset')}
          hasCloseOnSelect={false}
          onClick={() => {
            setParameters(DEFAULT_CHAT_PARAMETERS);
            setParametersFormKey((key) => key + 1);
          }}
        />
      </DropdownMenuSubMenu>
      <DropdownMenuDivider />
      <DropdownMenuItem
        label={t('webuiAssistant.ChangeConnection')}
        icon={<PlugZap size="1em" />}
        onClick={() => void openConnectModal()}
      />
    </DropdownMenu>
  );
  // Rendered once into a detached host that the floating panel or the drawer adopts,
  // so switching modes moves the conversation instead of remounting it.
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
            key={`${conversationKey}-${connection.baseURL}-${apiKey ?? ''}`}
            style={{ flex: '1 1 0%' }}
          >
            <WebUIAssistantChat
              baseURL={connection.baseURL}
              apiKey={apiKey}
              isVisible={isPanelShown}
              onChangeConnection={openConnectModal}
              onWorkingChange={setIsWorking}
              preferredModelId={preferredModelId}
              onModelsChange={setModelIds}
              parameters={usingParameters ? parameters : undefined}
              composerActions={composerActions}
            />
          </BAIErrorBoundary>
        ))}
    </Suspense>
  );
  const adoptChatHost = (slot: HTMLDivElement | null) => {
    if (slot && chatHost.parentElement !== slot) slot.appendChild(chatHost);
  };

  return (
    <>
      {createPortal(chatContent, chatHost)}
      <BAIFlex
        direction="column"
        align="stretch"
        className="webui-assistant-panel"
        data-mode="floating"
        data-open={isFloatingShown || undefined}
        // BAIFlex's inline `position`/`display` would beat the class and `hidden`.
        style={{
          position: 'fixed',
          display: isFloatingShown ? 'flex' : 'none',
        }}
        role="dialog"
        aria-label={title}
      >
        <BAIFlex
          justify="between"
          align="center"
          gap="xs"
          className="webui-assistant-panel__header"
          // BAIFlex's inline style beats classes; the header matches the app header's band.
          style={{
            flexShrink: 0,
            height: 'var(--webui-header-height, 60px)',
            boxSizing: 'border-box',
            padding: '0 var(--spacing-6)',
            borderBlockEnd: '1px solid var(--color-border)',
          }}
        >
          <BAIFlex
            align="center"
            style={{ minWidth: 0, columnGap: 'var(--spacing-2)' }}
          >
            <IconButton
              variant="ghost"
              size="sm"
              data-testid="webui-assistant-close"
              icon={<X size="1em" />}
              label={t('button.Close')}
              onClick={closePanel}
            />
            <Heading level={5}>{title}</Heading>
            {isWorking && <Spinner size="sm" />}
          </BAIFlex>
          {!isDrawerMode && headerActions}
        </BAIFlex>
        {!isDrawerMode && (
          <div ref={adoptChatHost} className="webui-assistant-chat-slot" />
        )}
      </BAIFlex>
      {/* The side panel is the notification drawer's own component. */}
      <BAIDrawer
        open={isDrawerShown && !isDrawerCovered}
        onClose={closePanel}
        side="end"
        size={ASSISTANT_DRAWER_WIDTH}
        hasScrim={false}
        title={title}
        label={title}
        hasBodyPadding={false}
        bodyClassName="webui-assistant-drawer-body"
        headerClassName="webui-assistant-drawer-header"
        extra={
          isDrawerMode && (
            <BAIFlex align="center" gap="xxs">
              {headerActions}
            </BAIFlex>
          )
        }
      >
        {isDrawerMode && (
          <div ref={adoptChatHost} className="webui-assistant-chat-slot" />
        )}
      </BAIDrawer>
      <IconButton
        ref={fabRef}
        className={`webui-assistant-fab${isWorking ? ' webui-assistant-fab--working' : ''}${isFabHidden ? ' webui-assistant-fab--hidden' : ''}`}
        data-testid="webui-assistant-fab"
        variant="primary"
        size="lg"
        elevation="med"
        icon={isPanelShown ? <X /> : <MessageCircle />}
        label={isPanelShown ? t('button.Close') : t('webuiAssistant.Open')}
        tooltip={isPanelShown ? undefined : title}
        aria-expanded={isPanelShown}
        style={offsetStyle}
        onPointerDown={onFabPointerDown}
        onPointerMove={onFabPointerMove}
        onPointerUp={onFabPointerUp}
        onPointerCancel={onFabPointerCancel}
        clickAction={async (event) => {
          // The click that ends a drag does not toggle the panel; a keyboard click (detail 0) always does.
          const wasDragged = wasDraggedRef.current && event.detail !== 0;
          wasDraggedRef.current = false;
          if (wasDragged) return;
          // Without a connection the button asks for one; the chat opens once it is saved.
          if (!isConnected) {
            if (await openConnectModal()) {
              startTransition(() => setIsOpen(true));
            }
            return;
          }
          if (!isOpen && !(await loadChunk(loadChat))) return;
          if (!isOpen && isDrawerMode) setNotificationOpen(false);
          startTransition(() => setIsOpen((open) => !open));
        }}
      />
      {connection?.deploymentId && connection.hasApiKey && !apiKey && (
        <WebUIAssistantKeyRestorer connection={connection} />
      )}
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <WebUIAssistantConnectModal
            open={isConnectOpen}
            onRequestClose={() => setIsConnectOpen(false)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default WebUIAssistant;
