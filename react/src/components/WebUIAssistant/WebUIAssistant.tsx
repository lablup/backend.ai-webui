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
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { Heading } from '@lablup/ui-common/Heading';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Spinner } from '@lablup/ui-common/Spinner';
import { BAIFlex, BAIUnmountAfterClose, useBAILogger } from 'backend.ai-ui';
import { useAtom, useSetAtom } from 'jotai';
import {
  EllipsisVertical,
  EraserIcon,
  MessageCircle,
  PanelRightOpen,
  PictureInPicture2,
  PlugZap,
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
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const loadChat = () => import('./WebUIAssistantChat');
const loadConnectModal = () => import('./WebUIAssistantConnectModal');
const WebUIAssistantChat = lazy(loadChat);
const WebUIAssistantConnectModal = lazy(loadConnectModal);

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
  // The drawer covers the button's corner, so its header carries the close button instead.
  const isFabHidden = isPanelShown && !!isDrawerMode;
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
  // How far the user dragged the button from its corner; the panel follows it.
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  // The panel opens below the button when there is no room for it above.
  const [isPanelBelow, setIsPanelBelow] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const updatePanelSide = () => {
    const rect = fabRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rootStyle = getComputedStyle(document.body);
    const top =
      (Number.parseFloat(rootStyle.getPropertyValue('--webui-header-height')) ||
        60) +
      (Number.parseFloat(
        rootStyle.getPropertyValue('--webui-titlebar-height'),
      ) || 0);
    const gap = 12;
    // A hidden panel has no height; the fallback mirrors the CSS formula.
    const panelHeight =
      panelRef.current?.offsetHeight ||
      Math.min(600, Math.max(320, window.innerHeight - top - 120));
    const roomAbove = rect.top - top - gap;
    const roomBelow = window.innerHeight - rect.bottom - gap;
    setIsPanelBelow(roomAbove < panelHeight && roomBelow > roomAbove);
  };
  // The drawer starts under the header, which banners above it push down.
  const measureDrawerTop = () => {
    const header = document.querySelector('[data-testid="webui-header"]');
    const panelStyle = panelRef.current?.style;
    if (!panelStyle) return;
    // Docked beside the content it runs from the header's top; over it, from its bottom.
    const rect = header?.getBoundingClientRect();
    if (rect) {
      panelStyle.setProperty(
        '--webui-assistant-drawer-top',
        `${rect.bottom}px`,
      );
      panelStyle.setProperty('--webui-assistant-docked-top', `${rect.top}px`);
    } else {
      panelStyle.removeProperty('--webui-assistant-drawer-top');
      panelStyle.removeProperty('--webui-assistant-docked-top');
    }
  };
  const focusFabOnCloseRef = useRef(false);
  const closePanel = () => {
    // In drawer mode the button is hidden while open, so focus would fall to <body>.
    focusFabOnCloseRef.current = isPanelShown && !!isDrawerMode;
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
    updatePanelSide();
  };
  // No click follows a cancelled pointer, so nothing must be swallowed later.
  const onFabPointerCancel = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    wasDraggedRef.current = false;
    dragRef.current = null;
  };

  // Measured after the mode renders: the button and the floating height exist only then.
  const onLayoutChange = useEffectEvent(() => {
    if (isDrawerMode) measureDrawerTop();
    else updatePanelSide();
  });
  const onPanelHidden = useEffectEvent(() => {
    if (!focusFabOnCloseRef.current) return;
    focusFabOnCloseRef.current = false;
    fabRef.current?.focus();
  });
  useLayoutEffect(() => {
    if (!isPanelShown) {
      onPanelHidden();
      return;
    }
    // The drawer top is a DOM write and goes before paint; the floating side is state.
    if (isDrawerMode) measureDrawerTop();
    const frame = requestAnimationFrame(() => onLayoutChange());
    window.addEventListener('resize', onLayoutChange);
    // A banner shown or dismissed above the header resizes one of its ancestors.
    const header = document.querySelector('[data-testid="webui-header"]');
    const observer = isDrawerMode ? new ResizeObserver(onLayoutChange) : null;
    for (
      let node = header?.parentElement;
      observer && node && node !== document.body;
      node = node.parentElement
    ) {
      observer.observe(node);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', onLayoutChange);
    };
  }, [isPanelShown, isDrawerMode]);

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
  useEffect(() => {
    setDrawerOpen(isDrawerShown);
    return () => setDrawerOpen(false);
  }, [isDrawerShown, setDrawerOpen]);

  const onEscape = useEffectEvent(() => closePanel());
  useEffect(() => {
    if (!isOpen || isConnectOpen) return;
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
  }, [isOpen, isConnectOpen]);

  return (
    <>
      {/* Kept mounted while hidden so the conversation survives closing the panel. */}
      <BAIFlex
        direction="column"
        align="stretch"
        ref={panelRef}
        className="webui-assistant-panel"
        data-below={isPanelBelow || undefined}
        data-mode={isDrawerMode ? 'drawer' : 'floating'}
        data-open={isPanelShown || undefined}
        // BAIFlex's inline `position`/`display` would beat the class and `hidden`.
        style={{
          position: 'fixed',
          display: isPanelShown && !isDrawerCovered ? 'flex' : 'none',
          ...offsetStyle,
          // BAIFlex zeroes the border inline; the drawer keeps the notification drawer's edge.
          ...(isDrawerMode && {
            borderInlineStart: '1px solid var(--color-border-emphasized)',
          }),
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
            {/* The floating panel closes from its button; only the drawer needs its own. */}
            {isDrawerMode && (
              <IconButton
                variant="ghost"
                size="sm"
                data-testid="webui-assistant-close"
                icon={<X size="1em" />}
                label={t('button.Close')}
                onClick={closePanel}
              />
            )}
            <Heading level={5}>{title}</Heading>
            {isDrawerMode && isWorking && <Spinner size="sm" />}
          </BAIFlex>
          <DropdownMenu
            button={{
              label: t('button.More'),
              icon: <EllipsisVertical size="1em" />,
              isIconOnly: true,
              variant: 'ghost',
            }}
            hasChevron={false}
            items={[
              {
                label: modeToggleLabel,
                icon: isDrawerMode ? (
                  <PictureInPicture2 size="1em" />
                ) : (
                  <PanelRightOpen size="1em" />
                ),
                onClick: () => {
                  if (!isDrawerMode) setNotificationOpen(false);
                  setIsDrawerMode(!isDrawerMode);
                },
              },
              {
                label: t('webuiAssistant.ChangeConnection'),
                icon: <PlugZap size="1em" />,
                onClick: () => void openConnectModal(),
              },
              {
                label: t('webuiAssistant.ClearConversation'),
                icon: <EraserIcon size="1em" />,
                onClick: () =>
                  modal.confirm({
                    title: t('webuiAssistant.ClearConversationConfirm'),
                    okText: t('webuiAssistant.ClearConversation'),
                    okButtonProps: { danger: true },
                    onOk: () => setConversationKey((key) => key + 1),
                  }),
              },
            ]}
          />
        </BAIFlex>
        <Suspense
          fallback={
            <BAIFlex justify="center" align="center" style={{ flex: '1 1 0%' }}>
              <Spinner />
            </BAIFlex>
          }
        >
          {hasBeenShown &&
            (!connection || !isConnected ? (
              <BAIFlex
                justify="center"
                align="center"
                style={{ flex: '1 1 0%' }}
              >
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
                />
              </BAIErrorBoundary>
            ))}
        </Suspense>
      </BAIFlex>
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
          updatePanelSide();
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
