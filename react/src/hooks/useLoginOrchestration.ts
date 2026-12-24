/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * useLoginOrchestration - React hook that orchestrates the initial login flow.
 *
 * This replaces the login orchestration logic that was previously in the Lit
 * shell's firstUpdated() method (backend-ai-webui.ts). It handles:
 *
 * 1. Waiting for config.toml to be loaded
 * 2. Checking if backendaiclient is already connected
 * 3. Skipping orchestration for edu-applauncher/applauncher pages (React Router)
 * 4. Tab counting and auto-logout logic
 * 5. Triggering the appropriate login method
 *
 * The auto-logout logic checks whether:
 * - auto_logout is enabled in config
 * - This is the only open tab (via TabCount)
 * - The page was NOT reloaded (fresh navigation)
 * - More than 3 seconds have passed since the last window close
 * If all conditions are met, it logs out the stale session and shows the
 * login panel. Otherwise, it attempts a silent re-login, unless the last logout
 * was not confirmed by the server: then it shows the login panel.
 */
import { backendaiOptions } from '../global-stores';
import { loadConfigFromWebServer } from '../helper/loginSessionAuth';
import { isLogoutUnconfirmed } from '../helper/unconfirmedLogout';
import TabCount from '../lib/TabCounter';
import { INTENTIONAL_LOGOUT_FLAG } from './useLogout';
import {
  autoLogoutState,
  configLoadedState,
  fetchAppConfigOnce,
  type RawTomlConfig,
} from './useWebUIConfig';
import { useAtomValue } from 'jotai';
import { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Detect whether the current page load is a browser reload.
 */
function isPageReloaded(): boolean {
  const navEntries = window.performance.getEntriesByType('navigation');
  if (navEntries.length > 0) {
    return (navEntries as PerformanceNavigationTiming[]).some(
      (nav) => nav.type === 'reload',
    );
  }
  // Fallback for older browsers
  if (window.performance.navigation) {
    return window.performance.navigation.type === 1;
  }
  return false;
}

/**
 * Check whether the current URL path corresponds to an edu-applauncher or
 * applauncher route. These routes are handled entirely by React Router and
 * should not trigger the normal login orchestration.
 */
function isAppLauncherPage(): boolean {
  const currentPage = window.location.pathname.replace(/^\//, '').split('/')[0];
  return currentPage === 'edu-applauncher' || currentPage === 'applauncher';
}

/**
 * Check whether backendaiclient is connected and ready.
 */
function isClientConnected(): boolean {
  return (
    typeof globalThis.backendaiclient !== 'undefined' &&
    globalThis.backendaiclient !== null &&
    globalThis.backendaiclient.ready !== false
  );
}

interface UseLoginOrchestrationOptions {
  /**
   * Called to attempt a silent login (re-use existing session).
   * Equivalent to the old loginPanel.login(false).
   */
  onLogin: (showError?: boolean) => void;

  /**
   * Called to open the login panel for user interaction.
   * Equivalent to the old loginPanel.open().
   */
  onOpen: () => void;

  /**
   * Called to show a blocking error message.
   * Equivalent to the old loginPanel.block(message, type).
   */
  onBlock: (message: string, type: string) => void;

  /**
   * Called to check if a session login exists on the server.
   * Equivalent to the old loginPanel.check_login(). Resolves to
   * `'unreachable'` when the manager could not be reached to tell, and to
   * `'unsupported'` when the caller already showed the notice of ADR 0052.
   */
  onCheckLogin: () => Promise<boolean | 'unreachable' | 'unsupported'>;

  /**
   * Called when `onCheckLogin` could not reach the manager; `retry` runs the
   * check again.
   */
  onServerUnreachable: (retry: () => Promise<void>) => void;

  /**
   * Called to log out the current session on the server.
   * Equivalent to the old loginPanel._logoutSession().
   */
  onLogoutSession: () => Promise<void>;

  /**
   * Called once config.toml is parsed, before the public config arrives, when
   * the orchestration will go on to check the login.
   */
  onConfigFileLoaded?: (config: RawTomlConfig) => void;

  /**
   * The current API endpoint URL.
   */
  apiEndpoint: string;

  /**
   * The current connection mode.
   */
  connectionMode: 'SESSION' | 'API';
}

/**
 * Hook that orchestrates the initial login flow.
 *
 * Should be called once in LoginView, after config initialization hooks.
 * The hook runs its effect when config becomes loaded.
 */
export function useLoginOrchestration({
  onLogin,
  onOpen,
  onBlock,
  onCheckLogin,
  onServerUnreachable,
  onLogoutSession,
  onConfigFileLoaded,
  apiEndpoint,
  connectionMode,
}: UseLoginOrchestrationOptions): void {
  'use memo';
  const { t } = useTranslation();
  const isConfigLoaded = useAtomValue(configLoadedState);
  const autoLogout = useAtomValue(autoLogoutState);

  // Guard against running the effect more than once
  const hasRunRef = useRef(false);
  const hasStartedEarlyRef = useRef(false);

  const startEarly = useEffectEvent((config: RawTomlConfig | null) => {
    if (!config || hasStartedEarlyRef.current || hasRunRef.current) return;
    hasStartedEarlyRef.current = true;
    if (
      sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG) === '1' ||
      isLogoutUnconfirmed() ||
      isAppLauncherPage() ||
      isClientConnected()
    ) {
      return;
    }
    onConfigFileLoaded?.(config);
  });

  useEffect(() => {
    let isActive = true;
    fetchAppConfigOnce().then(
      ({ config }) => {
        if (isActive) startEarly(config);
      },
      () => {},
    );
    return () => {
      isActive = false;
    };
  }, []);

  // useEffectEvent captures the latest callback values without making
  // them dependencies of the useEffect below.
  const doOrchestrate = useEffectEvent(async () => {
    // Set by useLogout (or the dev splash Backspace) before a reload: skip the
    // silent re-login and show the login panel directly. Consumed before any
    // early return so it cannot leak into a later load of this tab.
    const wasIntentionalLogout =
      sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG) === '1';
    sessionStorage.removeItem(INTENTIONAL_LOGOUT_FLAG);

    // Edu-applauncher and applauncher pages are handled by React Router
    // routes that perform their own login flow.
    if (isAppLauncherPage()) return;

    // If the client is already connected, nothing to do.
    if (isClientConnected()) return;

    const warnLogoutUnconfirmed = () =>
      document.dispatchEvent(
        new CustomEvent('add-bai-notification', {
          detail: {
            open: true,
            type: 'warning',
            message: t('webui.ServerLogoutFailed'),
          },
        }),
      );

    // Stays set until a sign-in or a confirmed logout, unlike the flag above.
    if (isLogoutUnconfirmed()) {
      onOpen();
      warnLogoutUnconfirmed();
      return;
    }

    if (wasIntentionalLogout) {
      onOpen();
      return;
    }

    try {
      // Load config from web server for Electron
      if (
        connectionMode === 'SESSION' &&
        (globalThis as Record<string, unknown>).isElectron
      ) {
        const ep =
          apiEndpoint ||
          localStorage
            .getItem('backendaiwebui.api_endpoint')
            ?.replace(/^"+|"+$/g, '') ||
          '';
        if (ep) {
          await loadConfigFromWebServer(ep);
        }
      }

      const tabcount = new TabCount();
      const reloaded = isPageReloaded();
      tabcount.tabsCount(true);

      if (autoLogout === true && tabcount.tabsCounter === 1 && !reloaded) {
        // Auto-logout scenario: single tab, fresh navigation, auto_logout enabled
        const checkAndDecide = async (): Promise<void> => {
          const isLoggedIn = await onCheckLogin();
          if (isLoggedIn === 'unreachable') {
            onServerUnreachable(checkAndDecide);
            return;
          }
          if (isLoggedIn === 'unsupported') return;
          const currentTime = Date.now() / 1000;
          const lastCloseTime = backendaiOptions.get(
            'last_window_close_time',
            currentTime,
          );

          if (isLoggedIn && currentTime - lastCloseTime > 3.0) {
            // Stale session: logged in but window was closed more than 3s ago
            try {
              await onLogoutSession();
            } catch {
              warnLogoutUnconfirmed();
            }
            onOpen();
          } else if (isLoggedIn) {
            // Recently closed window - try to re-login silently
            onLogin(false);
          } else {
            // Not logged in, show login panel
            onOpen();
          }
        };
        await checkAndDecide();
      } else {
        // Normal flow: attempt silent login
        onLogin(false);
      }
    } catch {
      // If orchestration fails, show a blocking error
      onBlock('Configuration is not loaded.', 'Error');
    }
  });

  useEffect(() => {
    // Wait until config is loaded before running the orchestration.
    //
    // When apiEndpoint is temporarily empty due to effect ordering
    // (setApiEndpoint() in LoginView runs in a separate useEffect on the
    // same render cycle), we want to avoid a premature silent session-login
    // attempt because connectUsingSession would receive an empty endpoint
    // and bail out before reaching the sToken check.
    //
    // However, an empty api_endpoint can also be intentional: the user may
    // need to enter it manually in the login UI. In that case the
    // orchestrator must still run so it can open the login panel.
    //
    // Therefore, only defer orchestration for a missing endpoint when a
    // stored sToken exists (or one arrives via URL) and a silent login or
    // SSO flow may be attempted. On Electron we still allow an empty
    // apiEndpoint because the orchestrator falls back to the
    // localStorage-persisted endpoint.
    const isElectron = !!(globalThis as Record<string, unknown>).isElectron;
    const hasStoredSessionToken =
      typeof window !== 'undefined' &&
      (window.localStorage.getItem('sToken') !== null ||
        window.sessionStorage.getItem('sToken') !== null ||
        new URLSearchParams(window.location.search).has('sToken'));

    if (!isConfigLoaded || hasRunRef.current) return;
    if (!apiEndpoint && !isElectron && hasStoredSessionToken) return;
    hasRunRef.current = true;

    doOrchestrate();
  }, [isConfigLoaded, apiEndpoint]);
}
