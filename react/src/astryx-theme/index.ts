/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Backend.AI brand theme package for Astryx (to-astryx ticket 02).

 - `backendAiTheme` — pure builders, seeds, dark-tuple table, name rule.
 - `resolveRoleTheme` — prebuilt-vs-runtime resolution against theme.json.
 - `useWebUIThemes` / `WebUIThemeProvider` — the role themes and the
   provider that renders one (mode follows the nearest ancestor Theme).
 */
export * from './backendAiTheme';
export { resolveRoleTheme } from './resolveRoleTheme';
export { builtBackendAiBrandTheme } from './built';
export { useWebUIThemes, type WebUIThemes } from './useWebUIThemes';
export {
  default as WebUIThemeProvider,
  type WebUIThemeMode,
  type WebUIThemeProviderProps,
} from './WebUIThemeProvider';
