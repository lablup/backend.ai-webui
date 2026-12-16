/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  Theme as AstryxTheme,
  ThemeContext,
  useTheme,
} from '@lablup/ui-common/theme';
import React, { use } from 'react';

export type WebUIThemeMode = 'light' | 'dark' | 'system' | 'invert';

export interface WebUIThemeProviderProps extends Omit<
  React.ComponentProps<typeof AstryxTheme>,
  'mode'
> {
  mode?: WebUIThemeMode;
}

const WebUIThemeProvider: React.FC<WebUIThemeProviderProps> = ({
  mode,
  ...themeProps
}) => {
  'use memo';
  const hasParentTheme = use(ThemeContext) != null;
  const { mode: parentMode } = useTheme();
  const resolvedMode =
    mode === 'invert'
      ? parentMode === 'dark'
        ? 'light'
        : 'dark'
      : (mode ?? (hasParentTheme ? parentMode : 'system'));
  return <AstryxTheme {...themeProps} mode={resolvedMode} />;
};

export default WebUIThemeProvider;
