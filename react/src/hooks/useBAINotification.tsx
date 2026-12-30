/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '.';
import { BAINodeNotificationItemFragment$key } from '../__generated__/BAINodeNotificationItemFragment.graphql';
import BAINodeNotificationItem from '../components/BAINodeNotificationItem';
import { SSEEventHandlerTypes, listenToBackgroundTask } from '../helper';
import { useBAISettingUserState } from './useBAISetting';
import {
  toBAINotificationStackItems,
  BAINotificationStack,
} from 'backend.ai-ui';
import { atom, useAtomValue, useSetAtom } from 'jotai';
import * as _ from 'lodash-es';
import React, {
  Key,
  ReactNode,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { To, createPath } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

// Only multi-step background tasks use it, so it loads with the first one.
const BAIMultiStepNotificationItem = React.lazy(
  () => import('../components/BAIMultiStepNotificationItem'),
);

/**
 * Keys that have already been announced. Its only remaining job is the
 * desktop `Notification` mirror's "is this new?" test — the floating stack
 * itself is rendered declaratively from `notificationListState` (ticket 29),
 * so nothing imperative tracks visibility any more.
 */
const _activeNotificationKeys: Key[] = [];

/**
 * The base `NotificationState` used to extend antd's `ArgsProps` (ticket 29
 * removed that import — it was the last antd `notification` dependency in the
 * repo). Only the fields call sites actually set are kept; anything else
 * antd's toast accepted was never reaching a renderer.
 */
interface BAINotificationArgs {
  /** Headline. */
  title?: ReactNode;
  /** @deprecated antd's pre-v6 name for `title`; most call sites still use it. */
  message?: ReactNode;
  description?: ReactNode;
  /**
   * Seconds until the notice auto-closes. `0` (antd's own convention, and the
   * default this hook applies to a pending background task) or `null` keeps it
   * open until dismissed. The countdown pauses while the notice is hovered or
   * focused.
   */
  duration?: number | null;
  type?: 'success' | 'info' | 'warning' | 'error';
}

// Helper type to ensure promise and onChange.resolved have matching types
type BackgroundTaskConfig<T> = {
  taskId?: string;
  percent?: number | null;
  status: 'pending' | 'rejected' | 'resolved';
  onChange?: {
    pending?:
      | string
      | Partial<NotificationState<any>>
      | ((
          data: unknown,
          notification: NotificationStateForOnChange,
        ) => string | Partial<NotificationState<any>>);
    resolved?:
      | string
      | Partial<NotificationState<any>>
      | ((
          data: T,
          notification: NotificationStateForOnChange,
        ) => string | Partial<NotificationState<any>>);
    rejected?:
      | string
      | Partial<NotificationState<any>>
      | ((
          data: unknown,
          notification: NotificationStateForOnChange,
        ) => string | Partial<NotificationState<any>>);
  };
  renderDataMessage?: (message?: string) => React.ReactNode;
  promise?: Promise<T> | null;
};

export interface NotificationState<T = any> extends BAINotificationArgs {
  key: React.Key;
  created?: string;
  toTextKey?: string;
  toText?: string;
  to?: To;
  open?: boolean;
  icon?: 'folder';
  nodeFrgmt?: BAINodeNotificationItemFragment$key;
  backgroundTask?: BackgroundTaskConfig<T>;
  extraDescription?: ReactNode | null;
  onCancel?: (() => void) | null;
  onRetry?: (() => void) | null;
  skipDesktopNotification?: boolean;
  extraData: any;
  multiStep?: {
    currentStep: number;
    totalSteps: number;
    steps: Array<{
      label: string;
      status:
        'idle' | 'pending' | 'resolved' | 'rejected' | 'warned' | 'cancelled';
      progress?: number | null;
    }>;
    overallStatus:
      'idle' | 'running' | 'completed' | 'failed' | 'warned' | 'cancelled';
  };
}

interface NotificationOptions {
  skipOverrideByStatus?: boolean;
}

type NotificationStateForOnChange = Partial<
  Omit<NotificationState, 'key' | 'created'>
>;

const notificationListState = atom<NotificationState[]>([]);

export const CLOSING_DURATION = 4; //second

/** How many notices float at once (FR-3829). The rest wait in the drawer. */
const MAX_VISIBLE_NOTIFICATIONS = 3;

/**
 * Custom hook that returns the BAI notification state.
 * @returns A tuple containing the notifications and a function to set the BAI notification.
 */
export const useBAINotificationState = () => {
  const _notifications = useAtomValue(notificationListState);

  return [_notifications, useSetBAINotification()] as const;
};

type BackgroundTaskEvent = {
  task_id: string;
  message: string;
  current_progress: number;
  total_progress: number;
};

/**
 * Module-level helper: fires a desktop Notification for the given state.
 */
function _upsertDesktopNotification(
  params: Partial<Omit<NotificationState, 'created'>>,
  t: (key: string) => string,
) {
  // Access `message` via cast: it is deprecated in antd v6 ArgsProps but
  // existing callers still populate it. Prefer `title` when available.
  const legacyMessage = (params as { message?: ReactNode }).message;
  const title =
    extractTextFromReactNode(params.title ?? legacyMessage) ||
    `[Backend.AI] ${t('sidePanel.Notification')}`;
  const options: Partial<Notification> = {
    body: extractTextFromReactNode(params.description),
    tag: _.toString(params.key),
  };

  const notification = new Notification(title, options);
  notification.onclick = () => {
    if (params.to) {
      window.focus();
      const href =
        typeof params.to === 'string' ? params.to : createPath(params.to);
      window.location.href = href;
    }
  };
}

/**
 * The floating notification stack — the whole visible half of this module.
 *
 * Ticket 29 replaced the imperative `app.notification.open()/destroy()` effect
 * with this component: the jotai list IS the rendered state, so there is no
 * second source of truth to keep in sync (the class of bug that produced the
 * "zombie re-open" and the `setHoverKeys` render loop this file used to guard
 * against). `NotificationHost` mounts it once, app-wide.
 *
 * The presentation lives in `BAINotificationStack`; the mapping in
 * `BAINotificationStackAdapter`. Everything routed, translated or Relay-bound
 * is injected from here, which is why those two stay antd-free.
 */
export const BAINotificationStackHost: React.FC = () => {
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
    // `nodeFrgmt` and `multiStep` render a complete notice of their own (folder /
    // session link, status tag, step list), so they take the body outright.
    renderContent: (notification) =>
      notification.nodeFrgmt ? (
        <BAINodeNotificationItem
          notification={notification}
          nodeFrgmt={notification.nodeFrgmt}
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
      notification.nodeFrgmt || notification.multiStep
        ? null
        : notification.extraDescription,
  });

  return (
    <BAINotificationStack
      // Newest last = newest nearest the corner, as antd's `bottomRight`
      // stack ordered it (the jotai list is newest-first).
      notifications={items.reverse()}
      onClose={closeNotification}
      // FR-3829: keep the floating stack short. The rest stay in the
      // notification drawer and render as the visible ones close.
      maxVisible={MAX_VISIBLE_NOTIFICATIONS}
    />
  );
};

/**
 * Custom hook that listens to background tasks and updates notifications
 * accordingly, and mirrors newly opened notifications to the desktop
 * `Notification` API. Rendering is `BAINotificationStackHost`'s job.
 */
export const useBAINotificationEffect = () => {
  const _notifications = useAtomValue(notificationListState);

  const [desktopNotification] = useBAISettingUserState('desktop_notification');
  const { t } = useTranslation();

  const listeningTaskIdsRef = useRef<(string | undefined)[]>([]);
  const listeningPromiseKeysRef = useRef<NotificationState['key'][]>([]);
  const { upsertNotification } = useSetBAINotification();

  const notifyConnectionLost = useEffectEvent(
    (notification: NotificationState) => {
      // Runs the caller's `onChange.rejected`, which releases its pending UI.
      upsertNotification({
        key: notification.key,
        backgroundTask: { status: 'rejected' },
        duration: CLOSING_DURATION,
        open: true,
        skipDesktopNotification: notification.skipDesktopNotification,
      });
      // Its text says the task failed, which is not known here.
      upsertNotification(
        {
          key: notification.key,
          description: t('notification.TaskConnectionLost'),
        },
        { skipOverrideByStatus: true },
      );
    },
  );

  // Desktop mirror. A side effect, so it stays out of the render path: it
  // fires once per key, the first time that key asks to be shown.
  const mirrorToDesktop = useEffectEvent(
    (notifications: NotificationState[]) => {
      notifications.forEach((notification) => {
        if (!notification.key) return;
        const isActive = _activeNotificationKeys.includes(notification.key);
        if (notification.open === true && !isActive) {
          _activeNotificationKeys.push(notification.key);
          if (!notification.skipDesktopNotification && desktopNotification) {
            _upsertDesktopNotification(notification, t);
          }
        } else if (notification.open === false && isActive) {
          _.remove(_activeNotificationKeys, (k) => k === notification.key);
        }
      });
    },
  );

  useEffect(() => {
    mirrorToDesktop(_notifications);
  }, [_notifications]);

  // Background task listeners
  useEffect(() => {
    _.each(_notifications, (notification) => {
      if (
        notification.backgroundTask?.promise &&
        !_.includes(listeningPromiseKeysRef.current, notification.key) &&
        notification.backgroundTask.status === 'pending'
      ) {
        listeningPromiseKeysRef.current.push(notification.key);
        notification.backgroundTask?.promise
          .then((data) => {
            const updatedNotification = _.merge({}, notification, {
              backgroundTask: {
                status: 'resolved',
              },
              duration: CLOSING_DURATION,
              open: true,
            });
            const overrideData = generateOverrideByStatus(
              updatedNotification,
              data,
            );
            upsertNotification(_.merge({}, updatedNotification, overrideData), {
              skipOverrideByStatus: true,
            });
          })
          .catch((e) => {
            const updatedNotification = _.merge({}, notification, {
              backgroundTask: {
                status: 'rejected',
              },
              duration: CLOSING_DURATION,
              open: true,
            });
            const overrideData = generateOverrideByStatus(
              updatedNotification,
              e,
            );
            upsertNotification(_.merge({}, updatedNotification, overrideData), {
              skipOverrideByStatus: true,
            });
          })
          .finally(() => {
            listeningPromiseKeysRef.current = _.without(
              listeningPromiseKeysRef.current,
              notification.key,
            );
          });
      }
    });
    _.each(_notifications, (notification) => {
      if (
        notification.backgroundTask?.taskId &&
        !_.includes(
          listeningTaskIdsRef.current,
          notification.backgroundTask?.taskId,
        ) &&
        notification.backgroundTask.status === 'pending' &&
        // The host is always mounted (even before login / during logout).
        // listenToBackgroundTask needs an initialized client to build the SSE
        // request, so skip attaching until one exists; the effect re-runs on
        // the next notification change and attaches then.
        typeof globalThis.backendaiclient !== 'undefined' &&
        globalThis.backendaiclient !== null
      ) {
        listeningTaskIdsRef.current.push(notification.backgroundTask?.taskId);
        const SSEEventHandler: SSEEventHandlerTypes<BackgroundTaskEvent> = {
          onUpdated: _.throttle(
            (data) => {
              const ratio = data.current_progress / data.total_progress;
              upsertNotification({
                key: notification.key,
                backgroundTask: {
                  status: 'pending',
                  percent: ratio * 100,
                },
                skipDesktopNotification: true,
              });
            },
            100,
            {
              leading: true,
              trailing: false,
            },
          ),
          onDone: () => {
            listeningTaskIdsRef.current = _.without(
              listeningTaskIdsRef.current,
              notification.backgroundTask?.taskId,
            );
            if (_.startsWith(_.toString(notification.key), 'image-rescan:')) {
              const event = new CustomEvent('image-rescanned');
              document.dispatchEvent(event);
            }
            upsertNotification({
              key: notification.key,
              backgroundTask: {
                status: 'resolved',
                percent: 100,
              },
              duration: CLOSING_DURATION,
              open: true,
              skipDesktopNotification: notification.skipDesktopNotification,
            });
          },
          onTaskFailed: (data) => {
            listeningTaskIdsRef.current = _.without(
              listeningTaskIdsRef.current,
              notification.backgroundTask?.taskId,
            );
            const ratio = data.current_progress / data.total_progress;
            upsertNotification({
              key: notification.key,
              backgroundTask: {
                status: 'rejected',
                percent: ratio * 100,
              },
              extraDescription:
                notification?.backgroundTask
                  ?.renderDataMessage?.(data?.message)
                  ?.toString() || data?.message,
              duration: CLOSING_DURATION,
              open: true,
              skipDesktopNotification: notification.skipDesktopNotification,
            });
          },
          onFailed: (data) => {
            upsertNotification({
              key: notification.key,
              backgroundTask: {
                status: 'rejected',
              },
              extraDescription:
                notification?.backgroundTask
                  ?.renderDataMessage?.(data?.message)
                  ?.toString() || data?.message,
              duration: CLOSING_DURATION,
              open: true,
              skipDesktopNotification: notification.skipDesktopNotification,
            });
          },
          onTaskCancelled: (data) => {
            listeningTaskIdsRef.current = _.without(
              listeningTaskIdsRef.current,
              notification.backgroundTask?.taskId,
            );
            const ratio = data.current_progress / data.total_progress;
            upsertNotification({
              key: notification.key,
              backgroundTask: {
                status: 'rejected',
                percent: ratio * 100,
              },
              duration: CLOSING_DURATION,
              open: true,
              skipDesktopNotification: notification.skipDesktopNotification,
            });
          },
          onConnectionLost: () => {
            listeningTaskIdsRef.current = _.without(
              listeningTaskIdsRef.current,
              notification.backgroundTask?.taskId,
            );
            notifyConnectionLost(notification);
          },
        };

        listenToBackgroundTask(
          notification.backgroundTask?.taskId,
          SSEEventHandler,
        );
      }
    });
  }, [_notifications, upsertNotification]);
};

/**
 * Custom hook for managing BAI notifications.
 * @returns An object containing functions for manipulating notifications.
 */
export const useSetBAINotification = () => {
  const setNotifications = useSetAtom(notificationListState);

  const closeAllNotifications = () => {
    _activeNotificationKeys.splice(0, _activeNotificationKeys.length);
    // Mark all notifications as closed. `open` is what the stack renders from,
    // so this both hides them and keeps them in the drawer.
    setNotifications((prev) => prev.map((n) => ({ ...n, open: false })));
  };

  /**
   * Function to permanently clear all notifications.
   */
  const clearAllNotifications = () => {
    _activeNotificationKeys.splice(0, _activeNotificationKeys.length);
    setNotifications([]);
  };

  /**
   * Function to hide specific notification. It remains in the drawer.
   */
  const closeNotification = (key: React.Key) => {
    _.remove(_activeNotificationKeys, (k) => k === key);
    setNotifications((prevList) => {
      const idx = prevList.findIndex((n) => n.key === key);
      if (idx < 0 || prevList[idx].open === false) return prevList;
      const newList = [...prevList];
      newList[idx] = { ...newList[idx], open: false };
      return newList;
    });
  };

  /**
   * Function to remove specific notification from the list and hide it.
   */
  const clearNotification = (key: React.Key) => {
    _.remove(_activeNotificationKeys, (k) => k === key);
    setNotifications((prev) => prev.filter((n) => n.key !== key));
  };

  /**
   * Pure state updater — only writes to notificationListState, which
   * `BAINotificationStackHost` renders directly.
   */
  const upsertNotification = <T = any,>(
    params: Partial<Omit<NotificationState<T>, 'created'>>,
    options: NotificationOptions = {},
  ): React.Key | undefined => {
    const { skipOverrideByStatus } = options;
    let currentKey: React.Key | undefined;

    setNotifications((prevNotifications: NotificationState[]) => {
      let nextNotifications: NotificationState[];
      const existingIndex = params.key
        ? _.findIndex(prevNotifications, { key: params.key })
        : -1;
      const existingNotification =
        existingIndex > -1 ? prevNotifications[existingIndex] : undefined;
      let newNotification: NotificationState<T> = _.merge(
        {},
        existingNotification,
        params,
        {
          key: params.key || uuidv4(),
          created: existingNotification?.created ?? new Date().toISOString(),
        },
      ) as NotificationState<T>;

      if (!skipOverrideByStatus) {
        const overrideData = generateOverrideByStatus(newNotification);
        newNotification = _.merge({}, newNotification, overrideData);
      }

      // For pending background tasks, default to duration: 0 (stay open) unless explicitly set
      if (
        newNotification.backgroundTask?.status === 'pending' &&
        !('duration' in params)
      ) {
        newNotification = {
          ...newNotification,
          duration: 0,
        };
      }

      if (existingIndex >= 0) {
        nextNotifications = [
          ...prevNotifications.slice(0, existingIndex),
          newNotification,
          ...prevNotifications.slice(existingIndex + 1),
        ];
      } else {
        nextNotifications = [newNotification, ...prevNotifications];
        if (nextNotifications.length > 100) {
          nextNotifications = nextNotifications.slice(
            nextNotifications.length - 100,
          );
        }
      }

      currentKey = newNotification.key;
      return nextNotifications;
    });

    return currentKey;
  };

  return {
    upsertNotification,
    clearNotification,
    clearAllNotifications,
    closeNotification,
    closeAllNotifications,
  };
};

function generateOverrideByStatus<T = any>(
  notification?: NotificationState<T>,
  dataOrError?: any,
) {
  const currentHandler =
    notification?.backgroundTask?.onChange?.[
      notification.backgroundTask?.status
    ];

  if (currentHandler) {
    const overrideData = _.isFunction(currentHandler)
      ? currentHandler(dataOrError, notification)
      : currentHandler;
    if (typeof overrideData === 'string') {
      return {
        description: overrideData,
      };
    } else {
      return overrideData;
    }
  } else {
    if (
      notification?.backgroundTask?.status === 'rejected' &&
      dataOrError?.message
    ) {
      return {
        // TODO: need to sanitize the error message using Painkiller
        description: dataOrError.message,
      };
    }
  }
  return {};
}

/**
 *
 * @param message
 * @returns string | undefined
 * @description Extracts text from the message used in the antd's notification. If the message's type is ReactNode, it will return undefined.
 */
function extractTextFromReactNode(message: ReactNode): string | undefined {
  if (typeof message === 'string' || typeof message === 'number') {
    return _.toString(message);
  }

  return undefined;
}
