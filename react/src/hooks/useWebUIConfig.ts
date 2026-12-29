/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** Hooks over the config state of `helper/webuiConfig`. */
import {
  getDefaultLoginConfig,
  type LoginConfigState,
} from '../helper/loginConfig';
import {
  autoLogoutState,
  configLoadedState,
  configParseErrorState,
  initializeConfigOnce,
  loginConfigState,
  proxyUrlState,
  rawConfigState,
  type RawTomlConfig,
} from '../helper/webuiConfig';
import { useBAILogger } from 'backend.ai-ui';
import { useAtomValue, useStore } from 'jotai';
import { useEffect } from 'react';

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Hook that initializes the config system by fetching and parsing config.toml.
 * Should be called once at the app root level (e.g., in the Lit shell bridge
 * or in a top-level React component).
 *
 * This replaces the Lit shell's _parseConfig() + loadConfig() flow.
 */
export function useInitializeConfig(): {
  isLoaded: boolean;
  rawConfig: RawTomlConfig | null;
  loginConfig: LoginConfigState | null;
  loadConfig: () => Promise<void>;
} {
  'use memo';
  const store = useStore();
  const { logger } = useBAILogger();

  const isLoaded = useAtomValue(configLoadedState);
  const rawConfig = useAtomValue(rawConfigState);
  const currentLoginConfig = useAtomValue(loginConfigState);

  const loadConfig = () => initializeConfigOnce(store, logger);

  return {
    isLoaded,
    rawConfig,
    loginConfig: currentLoginConfig,
    loadConfig,
  };
}

/**
 * Hook to access the processed login config state.
 */
export function useLoginConfig(): LoginConfigState | null {
  return useAtomValue(loginConfigState);
}

const DEFAULT_LOGIN_CONFIG = getDefaultLoginConfig();

/**
 * The effective WebUI settings (code defaults < config.toml < app config
 * `settings`), the code defaults until they load. Re-renders on a System Settings change.
 */
export function useEffectiveLoginConfig(): LoginConfigState {
  return useAtomValue(loginConfigState) ?? DEFAULT_LOGIN_CONFIG;
}

/**
 * Hook to access the raw config.toml state.
 */
export function useRawConfig(): RawTomlConfig | null {
  return useAtomValue(rawConfigState);
}

/**
 * Hook to check if config has been loaded.
 */
export function useConfigLoaded(): boolean {
  return useAtomValue(configLoadedState);
}

/**
 * Hook to access the auto-logout setting.
 */
export function useAutoLogout(): boolean {
  return useAtomValue(autoLogoutState);
}

/**
 * Hook to access the proxy URL.
 */
export function useProxyUrl(): string {
  return useAtomValue(proxyUrlState);
}

/**
 * Hook to access the config.toml parse error, if any.
 */
export function useConfigParseError(): unknown | null {
  return useAtomValue(configParseErrorState);
}

/**
 * Effect hook that sets up the proxy URL on the backend client
 * when the user connects (replaces Lit shell's refreshPage).
 */
export function useConfigRefreshPageEffect(): void {
  const proxyUrl = useAtomValue(proxyUrlState);

  useEffect(() => {
    const handleConnected = () => {
      const client = (globalThis as Record<string, unknown>).backendaiclient as
        { proxyURL?: string } | undefined;
      if (client) {
        client.proxyURL = proxyUrl;
      }
    };

    document.addEventListener('backend-ai-connected', handleConnected);
    return () => {
      document.removeEventListener('backend-ai-connected', handleConnected);
    };
  }, [proxyUrl]);
}
