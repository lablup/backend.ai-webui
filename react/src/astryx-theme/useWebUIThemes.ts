/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCustomThemeConfig } from '../hooks/useCustomThemeConfig';
import { resolveRoleTheme } from './resolveRoleTheme';
import type { DefinedTheme } from '@lablup/ui-common/theme';

export interface WebUIThemes {
  brand: DefinedTheme;
  admin: DefinedTheme;
  secondary: DefinedTheme;
}

export const useWebUIThemes = (): WebUIThemes => {
  'use memo';
  const { rawThemeConfig, activeThemeFamily } = useCustomThemeConfig();
  const config = rawThemeConfig?.theme;
  return {
    brand: resolveRoleTheme(config, 'brand', activeThemeFamily),
    admin: resolveRoleTheme(config, 'admin', activeThemeFamily),
    secondary: resolveRoleTheme(config, 'secondary', activeThemeFamily),
  };
};
