/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '../hooks';
import {
  MAX_VISIBLE_NOTIFICATIONS,
  notificationListState,
  useBAINotificationEffect,
  useSetBAINotification,
} from '../hooks/useBAINotification';
import BAINodeNotificationItem from './BAINodeNotificationItem';
import {
  toBAINotificationStackItems,
  BAINotificationStack,
} from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import React, { Suspense, useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

// Only multi-step background tasks use it, so it loads with the first one.
const BAIMultiStepNotificationItem = React.lazy(
  () => import('./BAIMultiStepNotificationItem'),
);

/**
 * The floating notification stack — the whole visible half of this module.
 *
 * Ticket 29 replaced the imperative `app.notification.open()/destroy()` effect
 * with this component: the jotai list IS the rendered state, so there is no
 * second source of truth to keep in sync (the class of bug that produced the
 * "zombie re-open" and the `setHoverKeys` render loop `useBAINotification.tsx`
 * used to guard against). `NotificationHost` mounts it once, app-wide.
 *
 * The presentation lives in `BAINotificationStack`; the mapping in
 * `BAINotificationStackAdapter`. Everything routed, translated or Relay-bound
 * is injected from here, which is why those two stay antd-free.
 */
export const BAINotificationStackHost: React.FC = () => {
  'use memo';
  const _notifications = useAtomValue(notificationListState);
  const { closeNotification } = useSetBAINotification();
  const webuiNavigate = useWebUINavigate();
  const { t } = useTranslation();

  const items = toBAINotificationStackItems(_notifications, {
    onNavigate: (notification) => {
      if (notification.to) {
        webuiNavigate(notification.to);
      }
      closeNotification(notification.key);
    },
    getActionText: (notification) =>
      notification.toText ??
      (notification.toTextKey
        ? t(notification.toTextKey)
        : t('notification.SeeDetail')),
    cancelText: t('button.Cancel'),
    retryText: t('button.Retry'),
    // `node` and `multiStep` render a complete notice of their own (folder /
    // session link, status tag, step list), so they take the body outright.
    renderContent: (notification) =>
      notification.node ? (
        <BAINodeNotificationItem
          notification={notification}
          nodeFrgmt={notification.node}
        />
      ) : notification.multiStep ? (
        <Suspense fallback={null}>
          <BAIMultiStepNotificationItem
            notification={notification}
            onRetry={notification.onRetry ?? undefined}
            onCancel={notification.onCancel ?? undefined}
          />
        </Suspense>
      ) : null,
    // Only the general notice needs the disclosure wired here — the two
    // renderers above draw their own `extraDescription`.
    renderExtra: (notification) =>
      notification.node || notification.multiStep
        ? null
        : notification.extraDescription,
  });

  return (
    <BAINotificationStack
      // Newest last = newest nearest the corner, as antd's `bottomRight`
      // stack ordered it (the jotai list is newest-first).
      // A notice that cannot be closed stays inside `maxVisible`.
      notifications={items
        .reverse()
        .sort(
          (a, b) =>
            Number(a.isClosable === false) - Number(b.isClosable === false),
        )}
      onClose={closeNotification}
      // FR-3829: keep the floating stack short. The rest stay in the
      // notification drawer and render as the visible ones close.
      maxVisible={MAX_VISIBLE_NOTIFICATIONS}
    />
  );
};

/**
 * Single, always-mounted notification host for the whole app.
 *
 * Mounted once inside antd's `<App>` in `DefaultProvidersForReactRoot`, so it
 * is alive on every route (login screen, interactive-login, edu-applauncher,
 * authenticated main layout, ...) regardless of authentication state. It is
 * the ONLY place that subscribes to the `add-bai-notification` DOM event, and
 * the single mount point of the floating notification stack.
 *
 * History: notifications used to be driven from two places — the
 * authenticated header's BAINotificationButton (suspended until login) and a
 * `NotificationForAnonymous` fallback that mirrored the same DOM event for
 * pre-login screens, a bridge left over from the Lit shell era. Both being
 * mounted in the authenticated state opened duplicate toasts for keyless
 * events such as the logout "Clean up now…" message (FR-3076). Consolidating
 * to this single host removes that bug class entirely.
 */
const NotificationHost: React.FC = () => {
  'use memo';

  const { upsertNotification, clearNotification } = useSetBAINotification();
  useBAINotificationEffect();

  const handleAddNotification = useEffectEvent((e: Event) => {
    upsertNotification((e as CustomEvent).detail);
  });
  // No in-repo code dispatches `clear-bai-notification` anymore, but the
  // event pair is part of the runtime plugin surface (compiled Lit-template
  // plugins were built against a shell that consumed both events), so keep
  // the listener for compatibility.
  const handleClearNotification = useEffectEvent((e: Event) => {
    clearNotification((e as CustomEvent).detail?.key);
  });

  // Register once on mount; the handlers are stable `useEffectEvent` refs that
  // always read the latest upsert/clear, so no deps are needed.
  useEffect(() => {
    document.addEventListener('add-bai-notification', handleAddNotification);
    document.addEventListener(
      'clear-bai-notification',
      handleClearNotification,
    );
    return () => {
      document.removeEventListener(
        'add-bai-notification',
        handleAddNotification,
      );
      document.removeEventListener(
        'clear-bai-notification',
        handleClearNotification,
      );
    };
  }, []);

  // Ticket 29: the floating stack is rendered, not opened imperatively.
  return <BAINotificationStackHost />;
};

export default NotificationHost;
