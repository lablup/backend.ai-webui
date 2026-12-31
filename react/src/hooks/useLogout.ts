/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '.';
import {
  getChatHistoryOwner,
  removeChatTokens,
} from '../components/Chat/chatHistoryStorage';
import { backendaiOptions, backendaiUtils } from '../global-stores';
import {
  clearUnconfirmedLogout,
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from '../helper/unconfirmedLogout';
import { useBAILogger } from 'backend.ai-ui';
import React, { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Clears all Backend.AI login-related localStorage keys, sessionStorage and
 * the sToken cookie. Settings keys (`backendaiwebui.settings`, theme, lang, …) survive.
 */
function clearLoginStorage() {
  const loginRelated = /^backendaiwebui\.(login\.|appproxy-permit-key)/i;
  Object.keys(localStorage)
    .filter((key) => loginRelated.test(key))
    .forEach((key) => {
      localStorage.removeItem(key);
    });
  sessionStorage.clear();
  // Same name and path as STokenLoginBoundary sets it with.
  document.cookie = 'sToken=; path=/; max-age=0';
}

/**
 * Logs out the backendaiclient in SESSION mode and nullifies the global
 * reference either way. Resolves false when the server-side logout failed; the
 * next page load then shows the login panel (`isLogoutUnconfirmed`).
 */
async function logoutBackendAIClient(): Promise<boolean> {
  const client = globalThis.backendaiclient;
  if (typeof client === 'undefined' || client === null) return true;
  try {
    const { connectionMode, endpoint } = client._config;
    if (connectionMode === 'SESSION') {
      // Before the request: Electron may quit while it is still running.
      markLogoutUnconfirmed(endpoint);
      await client.logout();
      clearUnconfirmedLogout(endpoint);
    }
    return true;
  } catch {
    return false;
  } finally {
    globalThis.backendaiclient = null;
  }
}

/**
 * Session storage key used to signal that the current page load follows
 * an intentional logout. The login orchestration hook reads and clears
 * this flag to skip silent re-login and show the login panel directly.
 *
 * The flag is written AFTER clearLoginStorage() (which resets sessionStorage)
 * so that it survives into the next page load triggered by location.reload().
 */
export const INTENTIONAL_LOGOUT_FLAG = 'backendai_intentional_logout';

/**
 * Perform the full logout flow (framework-agnostic core):
 * 1. Delete recent project group info
 * 2. Show "cleaning up" notification
 * 3. Logout backendaiclient (SESSION mode)
 * 4. Clear localStorage/sessionStorage
 * 5. Set intentional-logout flag so the next page load skips auto-login
 *
 * A failed server-side logout still completes steps 4-5 locally.
 *
 * Returns true if cleanup was performed, false if there was no client to
 * clean up.
 */
async function performLogoutCleanup(notificationMessage: string) {
  // Delete recent project group info.
  // Tolerate failure: backendaiutils or backendaiclient may not be
  // initialized yet, in which case there is nothing to delete.
  try {
    backendaiUtils._deleteRecentProjectGroupInfo();
  } catch {
    // Intentionally ignored -- project group info cleanup is best-effort.
  }

  if (
    typeof globalThis.backendaiclient !== 'undefined' &&
    globalThis.backendaiclient !== null
  ) {
    // Show cleanup notification
    document.dispatchEvent(
      new CustomEvent('add-bai-notification', {
        detail: {
          open: true,
          message: notificationMessage,
        },
      }),
    );

    // Before the request: they go even when the server does not answer.
    const { _config, user_uuid } = globalThis.backendaiclient;
    removeChatTokens(getChatHistoryOwner(_config.endpoint, user_uuid));
    const endpoint = globalThis.backendaiclient._config?.endpoint ?? '';
    await logoutBackendAIClient();
    // Read after the request: another tab may have signed in meanwhile.
    const isUnconfirmed = isLogoutUnconfirmed(endpoint);
    clearLoginStorage();
    // Again: the clear removes a record kept in sessionStorage, and may have
    // made room for it in localStorage.
    if (isUnconfirmed) markLogoutUnconfirmed(endpoint);

    // Set the flag AFTER clearLoginStorage() so its sessionStorage.clear()
    // does not erase it; useLoginOrchestration consumes it after the reload.
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');

    return true;
  }
  return false;
}

/**
 * Electron-only: clean up login data when the app window is closing,
 * unless the user has chosen to preserve their login.
 *
 * Storage is cleared before any network call: Electron quits shortly after
 * the window closes, and the client keeps its session in memory.
 */
async function performAppCloseCleanup(
  notificationMessage: string,
  serverLogoutFailedMessage: string,
) {
  if (backendaiOptions.get('preserve_login') === false) {
    document.dispatchEvent(
      new CustomEvent('add-bai-notification', {
        detail: {
          open: true,
          message: notificationMessage,
        },
      }),
    );

    clearLoginStorage();
    const serverLoggedOut = await logoutBackendAIClient();
    if (!serverLoggedOut) {
      document.dispatchEvent(
        new CustomEvent('add-bai-notification', {
          detail: {
            open: true,
            type: 'warning',
            message: serverLogoutFailedMessage,
          },
        }),
      );
    }
  }
}

/**
 * Hook that provides logout and app-close functionality for Backend.AI WebUI.
 *
 * This hook:
 * - Provides a `logout` function that cleans up session data and redirects
 * - Provides a `closeAppWindow` function for Electron app-close cleanup
 *
 * Must be used within a React Router context (needs `useWebUINavigate`).
 */
export function useLogout() {
  'use memo';

  const navigate = useWebUINavigate();
  const { t } = useTranslation();

  /**
   * Perform the full logout flow including redirect:
   * 1. Clean up session data
   * 2. Redirect (Electron -> electronInitialHref, Web -> navigate + reload)
   *
   * `notificationMessage` overrides the default "cleaning up" notification
   * text (the backend-ai-logout event carries its own message).
   */
  const logout = async (
    performClose = false,
    callbackURL = '/',
    notificationMessage?: string,
  ) => {
    const didCleanup = await performLogoutCleanup(
      notificationMessage ?? t('webui.CleanUpNow'),
    );

    if (didCleanup) {
      if (performClose) {
        // Do nothing. The window will be closed (Electron).
      } else if (globalThis.isElectron) {
        globalThis.location.href = globalThis.electronInitialHref;
      } else {
        // Use React Router navigate directly instead of dispatching
        // react-navigate CustomEvent through the Lit shell
        navigate(callbackURL, { replace: true });
        globalThis.location.reload();
      }
    }
  };

  /**
   * Electron-only: clean up login data when the app window is closing,
   * unless the user has chosen to preserve their login.
   */
  const closeAppWindow = async () => {
    await performAppCloseCleanup(
      t('webui.CleanUpLoginSession'),
      t('webui.ServerLogoutFailed'),
    );
  };

  return { logout, closeAppWindow };
}

/**
 * Effect hook that registers global event listeners for logout-related events.
 * Should be called once at the app level (e.g., in MainLayout).
 *
 * Registers:
 * - `backend-ai-logout` -> calls logout()
 * - `backend-ai-app-close` -> calls closeAppWindow() (Electron only)
 * - `beforeunload` -> saves last_window_close_time
 */
export function useLogoutEventListeners() {
  'use memo';

  const { logout, closeAppWindow } = useLogout();
  const { logger } = useBAILogger();

  // useEffectEvent captures the latest logout/closeAppWindow without
  // making them dependencies of the useEffect below.
  const onLogout = useEffectEvent((e: Event) => {
    const detail = (
      e as CustomEvent<{ callbackURL?: string; message?: string }>
    ).detail;
    logout(false, detail?.callbackURL, detail?.message).catch((error) => {
      logger.error('Logout failed', error);
    });
  });

  const onAppClose = useEffectEvent(() => {
    closeAppWindow().catch((error) => {
      logger.error('App-close cleanup failed', error);
    });
  });

  useEffect(() => {
    const handleBeforeUnload = () => {
      backendaiOptions.set(
        'last_window_close_time',
        new Date().getTime() / 1000,
      );
    };

    document.addEventListener('backend-ai-logout', onLogout);
    globalThis.addEventListener('beforeunload', handleBeforeUnload);

    if (globalThis.isElectron) {
      document.addEventListener('backend-ai-app-close', onAppClose);
    }

    return () => {
      document.removeEventListener('backend-ai-logout', onLogout);
      globalThis.removeEventListener('beforeunload', handleBeforeUnload);
      if (globalThis.isElectron) {
        document.removeEventListener('backend-ai-app-close', onAppClose);
      }
    };
  }, []);
}

/**
 * Standalone logout handler component that can be placed in any route.
 * Uses React Router's navigate for post-logout redirection.
 * Renders nothing -- only registers event listeners.
 */
export const LogoutEventHandler: React.FC = () => {
  useLogoutEventListeners();
  return null;
};
