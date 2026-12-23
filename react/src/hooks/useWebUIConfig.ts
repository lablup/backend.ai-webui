/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * WebUI Config - React-based config.toml parsing and state management.
 *
 * This module replaces the Lit shell's _parseConfig() and loadConfig() methods.
 * It fetches config.toml, parses it with smol-toml, preprocesses values,
 * and provides the parsed config to React components via Jotai atoms.
 *
 * Config values are also set on globalThis for backward compatibility with
 * non-React code (e.g. globalThis.packageEdition, globalThis.packageValidUntil).
 */
import {
  getDefaultLoginConfig,
  refreshConfigFromToml,
  type LoginConfigState,
} from '../helper/loginConfig';
import {
  fetchPublicDomainConfigOnce,
  resolvePublicConfigTarget,
} from '../helper/publicAppConfig';
import {
  WEBUI_SETTINGS_CONFIG_KEY,
  withWebUISettings,
} from '../helper/webuiSettings';
import { setMaxDecimalPlaces, useBAILogger } from 'backend.ai-ui';
import { atom, useAtomValue, useStore } from 'jotai';
import type { createStore } from 'jotai';
import { useEffect } from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * The raw parsed TOML config object (before field-level interpretation).
 * This mirrors the shape returned by smol-toml for config.toml.
 */
export interface RawTomlConfig {
  general?: Record<string, unknown>;
  license?: {
    edition?: string;
    validUntil?: string;
    [key: string]: unknown;
  };
  wsproxy?: {
    proxyURL?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Atoms
// ---------------------------------------------------------------------------

/**
 * Holds the raw parsed config.toml object.
 * Set once during app initialization, may be updated for Electron webserver merge.
 */
export const rawConfigState = atom<RawTomlConfig | null>(null);

/** config.toml processed into LoginConfigState (or the defaults), before any `settings` document. */
export const baseLoginConfigState = atom<LoginConfigState | null>(null);

/** The public `settings` slice read for the login page's domain (#10436). */
export const publicWebUISettingsState = atom<unknown>(undefined);

/** The signed-in domain's `domainConfig.settings` document (#10436). */
export const domainWebUISettingsState = atom<unknown>(undefined);

/** The `publicConfig.settings` document, one for every domain (ADR 0062). */
export const globalWebUISettingsState = atom<unknown>(undefined);

/**
 * The effective config: base with every setting reset to its code default,
 * then the public settings, the domain's and the shared ones (`withWebUISettings`).
 */
export const loginConfigState = atom<LoginConfigState | null>((get) => {
  const base = get(baseLoginConfigState);
  if (!base) return null;
  return withWebUISettings(
    base,
    get(publicWebUISettingsState),
    get(domainWebUISettingsState),
    get(globalWebUISettingsState),
  );
});

/**
 * Indicates whether config.toml has been fetched and processed.
 */
export const configLoadedState = atom<boolean>(false);

/**
 * Holds the config.toml parse error, if any.
 * Set when fetch succeeds but TOML parsing fails (e.g. duplicate keys).
 */
export const configParseErrorState = atom<unknown | null>(null);

/**
 * Holds the autoLogout flag: the public app config `settings`, else the code default.
 */
export const autoLogoutState = atom<boolean>(false);

/**
 * Holds the proxy URL from config.wsproxy.proxyURL.
 */
export const proxyUrlState = atom<string>('');

/**
 * Holds the login plugin path: the public app config `pluginLogin`, else the code default.
 */
export const loginPluginState = atom<string>('');

/**
 * Module-level in-flight promise so config.toml is fetched and processed at
 * most once per page load, even when multiple entry points race to
 * initialize it (LoginView via `useInitializeConfig`, sToken entry paths via
 * `initializeConfigOnce` — see FR-3128). Concurrent callers share the same
 * promise instead of observing a half-initialized state.
 */
let configInitPromise: Promise<void> | null = null;

/**
 * Jotai store handle shape shared by the app-level `jotaiStore` and the
 * store returned by `useStore()`.
 */
type JotaiStore = ReturnType<typeof createStore>;

// ---------------------------------------------------------------------------
// TOML fetching and preprocessing
// ---------------------------------------------------------------------------

/**
 * Result of fetching and parsing config.toml.
 * - No response (network error, timeout): `{ config: null, unreachable: true }`.
 * - Non-200 or SPA fallback: `{ config: null }` — no error.
 * - Parse failure (invalid TOML after fetch succeeds): `{ config: null, error }`.
 */
export interface ConfigFetchResult {
  config: RawTomlConfig | null;
  error?: unknown;
  /** The request itself failed (no response), as opposed to a missing file. */
  unreachable?: boolean;
}

/**
 * Fetch and parse config.toml from the given path.
 * Returns the parsed config and any parse error for diagnostic logging.
 */
export async function fetchAndParseConfig(
  configPath: string,
  timeoutMs?: number,
): Promise<ConfigFetchResult> {
  // Fetched alongside config.toml, so the parser adds no round trip.
  const tomlModule = import('smol-toml');
  tomlModule.catch(() => {});
  let res: Response;
  try {
    res = timeoutMs
      ? await fetch(configPath, { signal: AbortSignal.timeout(timeoutMs) })
      : await fetch(configPath);
  } catch {
    // Network / fetch error — treat as missing config (no error field).
    return { config: null, unreachable: true };
  }

  if (res.status !== 200) {
    return { config: null };
  }
  // When config.toml is missing, the dev server's SPA fallback
  // (historyApiFallback) serves index.html with status 200.  Detect this
  // by checking the Content-Type header — a real TOML file is served as
  // text/plain or application/octet-stream, never text/html.
  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('text/html')) {
    return { config: null };
  }

  try {
    const text = await res.text();
    const { parse: toml } = await tomlModule;
    const parsed = toml(text) as RawTomlConfig;
    return { config: parsed };
  } catch (error) {
    // Parse error — config was fetched but TOML is invalid.
    return { config: null, error };
  }
}

/** The app's own config.toml: `es6://` resolves from app/ inside Electron. */
export const getAppConfigPath = (): string =>
  (globalThis as Record<string, unknown>).isElectron
    ? 'es6://config.toml'
    : '../../config.toml';

let appConfigPromise: Promise<ConfigFetchResult> | null = null;

/**
 * Fetch the app's config.toml once per page load and share the result with
 * every caller (config init, endpoint resolution, appearance bootstrap). A
 * missing or unparsable file is not cached, so a later caller can retry.
 */
export function fetchAppConfigOnce(): Promise<ConfigFetchResult> {
  if (!appConfigPromise) {
    appConfigPromise = fetchAndParseConfig(getAppConfigPath()).then(
      (result) => {
        if (!result.config) {
          appConfigPromise = null;
        }
        return result;
      },
      (error) => {
        appConfigPromise = null;
        throw error;
      },
    );
  }
  return appConfigPromise;
}

/**
 * Process the raw config to extract config values and set global state.
 * This replaces the Lit shell's loadConfig() method.
 */
function processConfig(config: RawTomlConfig): {
  proxyUrl: string;
  loginConfig: LoginConfigState;
} {
  // Package edition and license info
  let edition = 'Open Source';
  let validUntil = '';

  if (config.license !== undefined && 'edition' in config.license) {
    edition = config.license.edition ?? 'Open Source';
  }
  (globalThis as Record<string, unknown>).packageEdition = edition;

  if (config.license !== undefined && 'validUntil' in config.license) {
    validUntil = config.license.validUntil ?? '';
  }
  (globalThis as Record<string, unknown>).packageValidUntil = validUntil;

  // Proxy URL
  let proxyUrl = '';
  if (config.wsproxy !== undefined && 'proxyURL' in config.wsproxy) {
    proxyUrl = config.wsproxy.proxyURL ?? '';
  }

  // Derive the full LoginConfigState from the raw config
  const loginConfig = refreshConfigFromToml(config);

  return { proxyUrl, loginConfig };
}

/**
 * Fetch and process config.toml exactly once per page load, writing the
 * results into the given Jotai store (the app-level `jotaiStore` in
 * production — `index.tsx` passes it to the root `JotaiProvider`, so
 * `useStore()` resolves to the same instance).
 *
 * Historically only `LoginView` (via `useInitializeConfig`) triggered this
 * bootstrap. Entry points that authenticate *before* the regular layout
 * mounts — e.g. `STokenLoginBoundary` on sToken/SSO URLs — must await this
 * themselves, otherwise the login sequence runs against
 * `getDefaultLoginConfig()` alone and silently drops the bootstrap's
 * file-only keys and public settings slice (FR-3128).
 *
 * Missing or unparsable config.toml is not an error: defaults are applied
 * and the promise resolves, mirroring the previous `useInitializeConfig`
 * behavior.
 */
export function initializeConfigOnce(
  store: JotaiStore,
  logger: Pick<Console, 'error' | 'warn'> = console,
): Promise<void> {
  if (!configInitPromise) {
    configInitPromise = (async () => {
      const result = await fetchAppConfigOnce();

      if (!result.config) {
        // config.toml is missing or failed to parse — apply defaults so the
        // app remains functional (login page renders with empty API endpoint
        // field).
        const defaultConfig = getDefaultLoginConfig();
        store.set(baseLoginConfigState, defaultConfig);
        store.set(proxyUrlState, defaultConfig.proxy_url);
        store.set(autoLogoutState, false);
        store.set(configLoadedState, true);

        // Ensure config-derived globals are set even when config.toml is
        // missing, so edition-dependent logic behaves consistently with the
        // normal path.
        const globalScope = globalThis as Record<string, unknown>;
        if (globalScope.packageEdition === undefined) {
          globalScope.packageEdition = 'Open Source';
        }
        if (globalScope.packageValidUntil === undefined) {
          globalScope.packageValidUntil = '';
        }

        if (result.error) {
          store.set(configParseErrorState, result.error);
          logger.error(
            '[config.toml] Failed to parse — using default configuration:',
            result.error,
          );
        } else {
          logger.warn('[config.toml] Not found — using default configuration');
        }
        return;
      }

      store.set(rawConfigState, result.config);

      const { proxyUrl, loginConfig } = processConfig(result.config);

      // The domain's public `settings` slice overrides the code defaults for
      // the keys the login page needs before sign-in (#10436).
      const publicSlice = await fetchPublicDomainConfigOnce(
        resolvePublicConfigTarget(result.config),
      );
      store.set(baseLoginConfigState, loginConfig);
      store.set(
        publicWebUISettingsState,
        publicSlice?.[WEBUI_SETTINGS_CONFIG_KEY],
      );
      const effectiveLoginConfig = store.get(loginConfigState)!;
      store.set(autoLogoutState, effectiveLoginConfig.autoLogout);
      store.set(proxyUrlState, proxyUrl);
      store.set(loginPluginState, effectiveLoginConfig.loginPlugin);

      store.set(configLoadedState, true);
    })().catch((error) => {
      // The body above is designed never to reject (fetch/parse failures
      // resolve through the defaults path). If it somehow does, drop the
      // cached promise so a later caller can retry instead of permanently
      // caching the rejection.
      configInitPromise = null;
      throw error;
    });
  }
  return configInitPromise;
}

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
 * Sets the three `settings` layers, so `loginConfigState` and every
 * `useEffectiveLoginConfig` reader update.
 */
export function setEffectiveWebUISettings(
  store: JotaiStore,
  publicDoc: unknown,
  domainDoc: unknown,
  globalDoc: unknown,
): void {
  store.set(publicWebUISettingsState, publicDoc);
  store.set(domainWebUISettingsState, domainDoc);
  store.set(globalWebUISettingsState, globalDoc);
  setMaxDecimalPlaces(store.get(loginConfigState)?.maxDecimalPlaces);
  store.set(autoLogoutState, store.get(loginConfigState)?.autoLogout ?? false);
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
