/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 A runtime theme's CSS has to stay in the document while any `Theme` still
 uses its name: the shell's `Theme` swaps role with the console, the app-level
 one keeps the brand theme (#11472).
*/
import type { BAIAppearanceConfig } from '../helper/customThemeConfig';
import {
  THEME_FAMILY_STORAGE_KEY,
  useCustomThemeConfig,
} from '../hooks/useCustomThemeConfig';
import { ThemeModeProvider } from '../hooks/useThemeMode';
import WebUIThemeProvider from './WebUIThemeProvider';
import { resolveRoleTheme } from './resolveRoleTheme';
import { useWebUIThemes } from './useWebUIThemes';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The real hook brings the settings store and `useAppConfig` with it.
vi.mock('../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

// Seeds that differ from the shipped ones, so every theme is injected at runtime.
const appearance: BAIAppearanceConfig = {
  schemaVersion: 2,
  theme: {
    families: {
      default: { seeds: { accent: ['#FF7A00', '#DC6B03'] } },
      stained: { seeds: { accent: ['#8b5cf6', '#7c3aed'] } },
      bliss: { seeds: { accent: ['#0054E3', '#0044CC'] } },
    },
  },
  branding: { logo: { src: '', srcCollapsed: '' } },
};
vi.mock('../helper/customThemeConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/customThemeConfig')>()),
  getCustomTheme: () => appearance,
}));

const themeName = (role: 'brand' | 'admin', family: string) =>
  resolveRoleTheme(appearance.theme, role, family).name;

// Names on `<html>` and on each `Theme` wrapper that no `<style>` covers.
const themeNamesWithoutCss = () => {
  const inUse = new Set(
    Array.from(
      document.querySelectorAll('[data-astryx-theme]:not(style)'),
      (element) => element.getAttribute('data-astryx-theme'),
    ),
  );
  return [...inUse].filter(
    (name) => !document.querySelector(`style[data-astryx-theme="${name}"]`),
  );
};

// Stands in for the shell's `WebUIThemeProvider` in `MainLayout`.
const ShellTheme = ({ role }: { role: 'brand' | 'admin' }) => {
  const themes = useWebUIThemes();
  return (
    <WebUIThemeProvider theme={themes[role]}>
      <span data-testid="shell" />
    </WebUIThemeProvider>
  );
};

const AppTheme = ({ children }: { children: React.ReactNode }) => {
  const { brand } = useWebUIThemes();
  return (
    <WebUIThemeProvider theme={brand} mode="light">
      {children}
    </WebUIThemeProvider>
  );
};

// Stands in for the User Settings theme selector.
const FamilyButton = ({ family }: { family: string }) => {
  const { setActiveThemeFamily } = useCustomThemeConfig();
  return (
    <button type="button" onClick={() => setActiveThemeFamily(family)}>
      {family}
    </button>
  );
};

const App = ({ shellRole }: { shellRole: 'brand' | 'admin' }) => (
  <ThemeModeProvider>
    <AppTheme>
      <FamilyButton family="bliss" />
      <ShellTheme role={shellRole} />
    </AppTheme>
  </ThemeModeProvider>
);

describe('runtime theme CSS while a Theme uses it', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('keeps the brand theme CSS when the shell switches to the admin theme after a family change', () => {
    localStorage.setItem(THEME_FAMILY_STORAGE_KEY, JSON.stringify('stained'));
    const view = render(<App shellRole="brand" />);
    expect(document.documentElement).toHaveAttribute(
      'data-astryx-theme',
      themeName('brand', 'stained'),
    );
    expect(themeNamesWithoutCss()).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: 'bliss' }));
    expect(document.documentElement).toHaveAttribute(
      'data-astryx-theme',
      themeName('brand', 'bliss'),
    );
    expect(themeNamesWithoutCss()).toEqual([]);
    // No Theme uses the old family any more, so its CSS has left the document.
    expect(
      document.querySelector(
        `style[data-astryx-theme="${themeName('brand', 'stained')}"]`,
      ),
    ).toBeNull();

    view.rerender(<App shellRole="admin" />);
    expect(
      screen.getByTestId('shell').closest('[data-astryx-theme]'),
    ).toHaveAttribute('data-astryx-theme', themeName('admin', 'bliss'));
    expect(themeNamesWithoutCss()).toEqual([]);

    view.rerender(<App shellRole="brand" />);
    expect(themeNamesWithoutCss()).toEqual([]);
  });
});
