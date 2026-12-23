/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for the FR-3414 header flip: the header's project selector block
 * (extracted into `WebUIHeaderProjectSelect`) must not be mounted on the
 * project-agnostic routes (`PROJECT_AGNOSTIC_MENU_KEYS` — decided by
 * `useIsProjectAgnosticPage` off the route `handle.menuKey`) and must be
 * mounted everywhere else, including the project admin dashboard, which
 * shares the `admin-dashboard` menu key with the project-agnostic one.
 *
 * External behavior only: routes in → selector block mounted / not mounted.
 * The selector itself is stubbed; its internals are not under test here.
 */
import WebUIHeader from './WebUIHeader';
import { AppShellMobileContext } from '@lablup/ui-common/AppShell';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

// Deterministic translations: assert on the raw key. Partial mock — BUI pulls
// `initReactI18next` from the same module at import time, so the rest must stay
// real. Without this the i18n bootstrap never runs in this file (its module
// graph is mocked out) and `useTranslation` suspends forever.
vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

// The header paints its band against the resolved app mode, which normally
// comes from `ThemeModeProvider` at the app root. Nothing under test depends
// on the value, so pin it instead of mounting the provider.
vi.mock('../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

const assistant = vi.hoisted(() => ({ enabled: false }));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [assistant.enabled, vi.fn()],
}));
vi.mock('../WebUIAssistant/WebUIAssistantHeaderButton', () => ({
  default: () => <div data-testid="stub-assistant" />,
}));

// The selector block under test — stubbed so this test only asserts WHETHER
// the header mounts it, not what it renders.
vi.mock('./WebUIHeaderProjectSelect', () => ({
  default: () => <div data-testid="header-project-select-stub" />,
}));

// Heavy, irrelevant header children.
vi.mock('../BAINotificationButton', () => ({
  default: () => <div data-testid="stub-notification" />,
}));
vi.mock('../GlobalSearchPalette/GlobalSearchPaletteButton', () => ({
  default: () => <div data-testid="stub-global-search" />,
}));
vi.mock('../UserDropdownMenu', () => ({
  default: () => <div data-testid="stub-user-dropdown" />,
}));
vi.mock('../WEBUIHelpButton', () => ({
  default: () => <div data-testid="stub-help" />,
}));
vi.mock('../WebUIThemeToggleButton', () => ({
  default: () => <div data-testid="stub-theme-toggle" />,
}));
vi.mock('../LoginSessionExtendButton', () => ({
  default: () => <div data-testid="stub-extend-login" />,
}));

const renderHeaderAt = (
  path: string,
  handle?: Record<string, unknown>,
): ReturnType<typeof render> => {
  const router = createMemoryRouter(
    [{ path, element: <WebUIHeader />, handle }],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} useTransitions={false} />);
};

/**
 * FR-3612: the hamburger is driven by AppShell's mobile context. Outside an
 * AppShell the context defaults to `isMobile: false`, so mobile behavior is
 * exercised by providing the context value directly.
 */
const appShellMobileValue = (
  overrides: Partial<React.ContextType<typeof AppShellMobileContext>>,
): React.ContextType<typeof AppShellMobileContext> => ({
  isMobile: false,
  isMobileNavOpen: false,
  toggleMobileNav: () => {},
  openMobileNav: () => {},
  closeMobileNav: () => {},
  isMobileNavEnabled: true,
  hasAutoToggle: false,
  ...overrides,
});

const renderHeaderWithMobileContext = (
  value: React.ContextType<typeof AppShellMobileContext>,
): ReturnType<typeof render> => {
  const router = createMemoryRouter(
    [
      {
        path: '/project/default/session',
        element: (
          <AppShellMobileContext value={value}>
            <WebUIHeader />
          </AppShellMobileContext>
        ),
        handle: { scope: 'project', menuKey: 'session' },
      },
    ],
    { initialEntries: ['/project/default/session'] },
  );
  return render(<RouterProvider router={router} useTransitions={false} />);
};

describe('WebUIHeader project selector gating (FR-3414)', () => {
  it.each([
    ['/admin/session', 'admin-session'],
    ['/admin/deployments', 'admin-deployments'],
    ['/admin/data', 'admin-data'],
    // Widened in FR-3414 — note `credential` lives at `/admin/users`.
    ['/admin/users', 'credential'],
    // Widened in FR-3415 — both now have in-page project selection.
    ['/admin/environment', 'environment'],
    ['/admin/reservoir', 'reservoir'],
    ['/admin/resource-policy', 'resource-policy'],
    ['/admin/agent', 'agent'],
    ['/admin/project', 'project'],
    ['/admin/settings', 'settings'],
    ['/admin/information', 'information'],
    ['/admin/dashboard', 'admin-dashboard'],
  ])(
    'does NOT mount the project selector block on the project-agnostic route %s',
    (path, menuKey) => {
      renderHeaderAt(path, { scope: 'admin', menuKey });
      expect(screen.getByTestId('webui-header')).toBeInTheDocument();
      expect(
        screen.queryByTestId('header-project-select-stub'),
      ).not.toBeInTheDocument();
    },
  );

  it.each([['/admin-session'], ['/credential'], ['/rbac']])(
    'does not mount the selector block on the legacy unprefixed admin path %s (pathname fallback)',
    (path) => {
      renderHeaderAt(path);
      expect(
        screen.queryByTestId('header-project-select-stub'),
      ).not.toBeInTheDocument();
    },
  );

  it.each([
    ['/project/default/data', { scope: 'project', menuKey: 'data' }],
    ['/project/default/session', { scope: 'project', menuKey: 'session' }],
    // Same menu key as `/admin/dashboard`, but project-scoped.
    [
      '/project/default/admin/dashboard',
      { scope: 'projectAdmin', menuKey: 'admin-dashboard' },
    ],
  ])('mounts the project selector block on %s', (path, handle) => {
    renderHeaderAt(path, handle);
    expect(
      screen.getByTestId('header-project-select-stub'),
    ).toBeInTheDocument();
  });
});

describe('WebUIHeader mobile hamburger (FR-3612)', () => {
  it('hides the hamburger above the mobile breakpoint', () => {
    renderHeaderWithMobileContext(appShellMobileValue({ isMobile: false }));
    expect(
      screen.queryByRole('button', { name: 'webui.menu.Menu' }),
    ).not.toBeInTheDocument();
  });

  it('shows the hamburger below the breakpoint and opens the drawer', () => {
    const openMobileNav = vi.fn();
    renderHeaderWithMobileContext(
      appShellMobileValue({ isMobile: true, openMobileNav }),
    );
    const hamburger = screen.getByRole('button', { name: 'webui.menu.Menu' });
    fireEvent.click(hamburger);
    expect(openMobileNav).toHaveBeenCalledTimes(1);
  });
});

describe('WebUIHeader WebUI Assistant', () => {
  it('keeps the theme button next to the assistant button', () => {
    assistant.enabled = true;
    renderHeaderAt('/project/default/session', {
      scope: 'project',
      menuKey: 'session',
    });
    expect(screen.getByTestId('stub-assistant')).toBeInTheDocument();
    expect(screen.getByTestId('stub-theme-toggle')).toBeInTheDocument();
    assistant.enabled = false;
  });
});
