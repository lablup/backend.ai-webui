/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getActAsTarget } from '../helper/actAs';
import {
  BAIAppearanceConfig,
  getCustomTheme,
  subscribeCustomTheme,
} from '../helper/customThemeConfig';
import { useBAISettingUserState } from './useBAISetting';
import { createGlobalStorageStateHook } from './useLocalStorageGlobalState';
import { useSessionStorageState } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useEffect, useSyncExternalStore } from 'react';

/**
 * The family shown before the user picks one. The v2 document must carry a
 * `default` entry in `theme.families`; a document without one renders Astryx's
 * neutral theme (no Backend.AI colors). The same literal is read by the FOUC
 * bootstrap in `index.html`; keep them in sync.
 */
export const DEFAULT_THEME_FAMILY = 'default';

/**
 * Storage key of the selected family (localStorage; sessionStorage in an act-as
 * tab), NOT under the `.user.` namespace because the FOUC bootstrap in
 * `index.html` reads it before paint. The authoritative store is the server-side
 * `userConfig.themeFamily`; this key is its FOUC mirror, synced after login.
 */
export const THEME_FAMILY_STORAGE_KEY = 'backendaiwebui.settings.themeFamily';

// An act-as tab mirrors the target's family in its own sessionStorage: localStorage is the
// super admin's. `index.html` reads the same key from the same place.
const useThemeFamilyGlobalState = createGlobalStorageStateHook(() => {
  'use memo';
  return getActAsTarget() ? sessionStorage : localStorage;
});

/**
 * The mirror as stored, before `useCustomThemeConfig` resolves it against the
 * catalog. For the sign-in sync in `AccountThemeFamilyGate` (ADR 0043).
 */
export const useThemeFamilyMirror = () => {
  'use memo';
  return useThemeFamilyGlobalState<string | undefined>(
    THEME_FAMILY_STORAGE_KEY,
    undefined,
  );
};

/**
 * Returns the raw, operator-provided appearance document: the current
 * domain's saved `appearance` slice wholesale, or the shipped
 * `resources/theme.json` when no domain document was ever saved — or the
 * per-user draft while in branding preview mode. No deep-merge: "absent"
 * means "follow the shipped defaults" (FR-1964).
 * Shared by `useCustomThemeConfig` and `usePreviewThemeConfig` (the Branding
 * page's edits). Safe outside RelayEnvironmentProvider.
 */
export const useRawCustomThemeConfig = (): BAIAppearanceConfig | undefined => {
  'use memo';
  // Read the store through useSyncExternalStore rather than a useState
  // snapshot: theme.json can settle between the first render and the passive
  // effect that would subscribe, and this provider never remounts.
  const customThemeConfig = useSyncExternalStore(
    subscribeCustomTheme,
    getCustomTheme,
  );
  const [userCustomThemeConfig] = useBAISettingUserState('custom_theme_config');
  const [isThemePreviewMode] = useSessionStorageState('isThemePreviewMode', {
    defaultValue: false,
  });

  useEffect(() => {
    if (!isThemePreviewMode) {
      return;
    }
    const themePreviewModeHandler = (e: StorageEvent) => {
      if (e.key === 'backendaiwebui.settings.user.custom_theme_config') {
        window.location.reload();
      }
    };
    window.addEventListener('storage', themePreviewModeHandler);
    return () => {
      window.removeEventListener('storage', themePreviewModeHandler);
    };
  }, [isThemePreviewMode]);

  // The Branding page clears the draft on Apply or leave; preview then shows
  // the applied document instead of the neutral theme.
  if (isThemePreviewMode && userCustomThemeConfig) {
    return userCustomThemeConfig;
  }
  return customThemeConfig;
};

export type ThemeFamilyCatalog = Record<string, { label?: string }>;

/**
 * The selectable family catalog: `theme.families` keys with their
 * `branding.familyLabels` labels (the selector falls back to the key).
 */
export const resolveThemeFamilyCatalog = (
  config: BAIAppearanceConfig | undefined,
): ThemeFamilyCatalog => {
  const families = config?.theme?.families;
  if (!_.isPlainObject(families)) {
    return {};
  }
  return _.mapValues(
    _.pickBy(families, (family) => _.isPlainObject(family)),
    (_family, key) => ({ label: config?.branding?.familyLabels?.[key] }),
  );
};

export type UseCustomThemeConfigResult = {
  /** The resolved active family key. */
  activeThemeFamily: string;
  /**
   * Persist a new family selection (by family key). Pass `undefined` to clear
   * the selection so resolution falls back to the `default` family.
   */
  setActiveThemeFamily: (family: string | undefined) => void;
  /** All selectable families with their display labels. */
  themeFamilies: ThemeFamilyCatalog;
  /**
   * The applied v2 appearance document (or the preview draft in branding
   * preview mode). `undefined` until the bootstrap has settled. Theme
   * providers pass `rawThemeConfig.theme` to `resolveRoleTheme`; branding
   * consumers read `rawThemeConfig.branding`.
   */
  rawThemeConfig: BAIAppearanceConfig | undefined;
};

/**
 * Single source of truth for the theme-family axis (orthogonal to the
 * light/dark axis owned by `useThemeMode`) and the applied appearance
 * document. Owns the family selection mirror, resolves the active family, and
 * is the only writer of the `data-theme-family` attribute on `<body>` (which
 * keys the signature effect CSS in `resources/theme-families.css`).
 */
export const useCustomThemeConfig = (): UseCustomThemeConfigResult => {
  'use memo';
  const rawThemeConfig = useRawCustomThemeConfig();
  const [storedFamily, setStoredFamily] = useThemeFamilyMirror();
  const [isThemePreviewMode] = useSessionStorageState('isThemePreviewMode', {
    defaultValue: false,
  });

  const families = resolveThemeFamilyCatalog(rawThemeConfig);

  // Resolution order: user choice -> `default`. Fall back to `default` if the
  // requested key is absent (e.g. operator removed a family the user had
  // selected). Branding preview mode shows the edited draft as-is, so the
  // user's family selection is ignored there (the User Settings items are
  // hidden in that mode as well).
  const requestedFamily = isThemePreviewMode
    ? DEFAULT_THEME_FAMILY
    : (storedFamily ?? DEFAULT_THEME_FAMILY);
  const activeFamily = families[requestedFamily]
    ? requestedFamily
    : DEFAULT_THEME_FAMILY;

  // Only writer of the body attribute that keys the signature-effect CSS.
  useEffect(() => {
    if (document.body.getAttribute('data-theme-family') !== activeFamily) {
      document.body.setAttribute('data-theme-family', activeFamily);
    }
  }, [activeFamily]);

  return {
    activeThemeFamily: activeFamily,
    setActiveThemeFamily: setStoredFamily,
    themeFamilies: families,
    rawThemeConfig,
  };
};
