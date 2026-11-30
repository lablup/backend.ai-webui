/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * useLoginOrchestration - runs the initial login flow once config.toml is read.
 *
 * login-check (API mode checks nothing), then the public app config
 * (the silent login's bootstrap already runs beside it), then the decision. With
 * auto_logout on, a single fresh tab more than 3 s after the last window close
 * logs the stale session out and shows the login panel; otherwise the silent
 * login continues.
 */
import { backendaiOptions } from '../global-stores';
import TabCount from '../lib/TabCounter';
import { INTENTIONAL_LOGOUT_FLAG } from './useLogout';
import { autoLogoutState, tomlConfigLoadedState } from './useWebUIConfig';
import { useAtomValue, useStore } from 'jotai';
import { useEffect, useEffectEvent, useRef } from 'react';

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
   * Called to check if a session login exists on the server (`false` in API
   * mode). Resolves to `'unreachable'` when the webserver did not answer, and to
   * `'cancelled'` when the check was aborted.
   */
  onCheckLogin: () => Promise<boolean | 'unreachable' | 'cancelled'>;

  /** Called to load the public app config, before the login panel or the decision needs it. */
  onLoadPublicConfig: () => Promise<void>;

  /**
   * Called when `onCheckLogin` could not reach the webserver; `retry` runs the
   * check again.
   */
  onServerUnreachable: (retry: () => Promise<void>) => void;

  /**
   * Called to log out the current session on the server.
   * Equivalent to the old loginPanel._logoutSession().
   */
  onLogoutSession: () => Promise<void>;

  /**
   * The current API endpoint URL.
   */
  apiEndpoint: string;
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
  onLoadPublicConfig,
  onServerUnreachable,
  onLogoutSession,
  apiEndpoint,
}: UseLoginOrchestrationOptions): void {
  'use memo';
  const store = useStore();
  const isConfigLoaded = useAtomValue(tomlConfigLoadedState);

  // Guard against running the effect more than once
  const hasRunRef = useRef(false);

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
    if (isClientConnected()) {
      onLoadPublicConfig().catch(() => {});
      return;
    }

    try {
      if (wasIntentionalLogout) {
        await onLoadPublicConfig();
        onOpen();
        return;
      }

      const tabcount = new TabCount();
      const reloaded = isPageReloaded();
      tabcount.tabsCount(true);
      const isFreshSingleTab = tabcount.tabsCounter === 1 && !reloaded;
      const isStale = () => {
        const currentTime = Date.now() / 1000;
        const lastCloseTime = backendaiOptions.get(
          'last_window_close_time',
          currentTime,
        );
        return currentTime - lastCloseTime > 3.0;
      };

      const checkAndDecide = async (): Promise<void> => {
        const isLoggedIn = await onCheckLogin();
        if (isLoggedIn === 'unreachable') {
          onServerUnreachable(checkAndDecide);
          return;
        }
        await onLoadPublicConfig();
        if (isLoggedIn === 'cancelled') {
          onOpen();
          return;
        }
        if (!store.get(autoLogoutState) || !isFreshSingleTab) {
          onLogin(false);
          return;
        }
        if (!isLoggedIn) {
          onOpen();
          return;
        }
        if (isStale()) {
          await onLogoutSession();
          onOpen();
          return;
        }
        onLogin(false);
      };
      await checkAndDecide();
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
