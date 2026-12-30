/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Role matrix of the Dashboard entry (#10583) under the split menus: first
 * item of a superadmin's system admin menu (`/admin/dashboard`) and of the
 * current project admin's Project Settings menu
 * (`/project/:name/admin/dashboard`), absent for everyone else.
 */
import type { EffectiveAdminRole } from './useCurrentUserProjectRoles';
import { useWebUIMenuItems } from './useWebUIMenuItems';
import { renderHook } from '@testing-library/react';
import type React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

let mockUserRole: string = 'user';
let mockEffectiveAdminRole: EffectiveAdminRole = 'none';
let mockIsCurrentProjectAdmin = false;
let mockIsDomainAdmin = false;
let mockCurrentMenuKey = 'session';
let mockBlockList: string[] = [];

vi.mock('./useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({ blockList: mockBlockList }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('./backendai', () => ({
  useCurrentUserRole: () => mockUserRole,
}));

vi.mock('./useIsDomainAdmin', () => ({
  useIsDomainAdmin: () => mockIsDomainAdmin,
}));

vi.mock('./useCurrentUserProjectRoles', () => ({
  useEffectiveAdminRole: () => mockEffectiveAdminRole,
  useIsCurrentProjectAdmin: () => mockIsCurrentProjectAdmin,
}));

vi.mock('./diagnosticsBadgeSeverity', () => ({
  useDiagnosticsBadgeSeverity: () => null,
}));

vi.mock('./useBAISetting', () => ({
  useBAISettingUserState: () => [false, vi.fn()],
}));

vi.mock('./useCustomThemeConfig', () => ({
  useCustomThemeConfig: () => ({ rawThemeConfig: null }),
}));

vi.mock('./useRouteScope', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('./useRouteScope')>();
  return {
    ...originalModule,
    useActiveProjectName: () => 'alpha',
    useCurrentMenuKey: () => mockCurrentMenuKey,
  };
});

vi.mock('./useWebUIPluginState', () => ({
  useWebUIPluginValue: () => ({}),
  useWebUIPluginLoadedValue: () => true,
}));

vi.mock('@lablup/ui-common/theme', () => ({
  useTheme: () => ({ token: () => '' }),
}));

const renderMenu = (
  userRole: string,
  adminRole: EffectiveAdminRole,
  {
    isCurrentProjectAdmin = adminRole === 'currentProjectAdmin',
    isDomainAdmin = false,
    path = '/project/alpha/session',
    menuKey = 'session',
  }: {
    isCurrentProjectAdmin?: boolean;
    isDomainAdmin?: boolean;
    path?: string;
    menuKey?: string;
  } = {},
) => {
  mockIsDomainAdmin = isDomainAdmin;
  mockUserRole = userRole;
  mockEffectiveAdminRole = adminRole;
  mockIsCurrentProjectAdmin = isCurrentProjectAdmin;
  mockCurrentMenuKey = menuKey;
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  );
  return renderHook(() => useWebUIMenuItems(), { wrapper }).result.current;
};

describe('useWebUIMenuItems dashboard entry', () => {
  it('starts the superadmin system admin menu, at /admin/dashboard', () => {
    const {
      adminMenu,
      firstAvailableAdminMenuItem,
      firstAvailableProjectAdminMenuItem,
    } = renderMenu('superadmin', 'superadmin');
    expect(adminMenu[0]).toMatchObject({
      key: 'admin-dashboard',
      to: '/admin/dashboard',
    });
    expect(firstAvailableAdminMenuItem?.to).toBe('/admin/dashboard');
    expect(adminMenu.map((item) => item.key)).not.toContain(
      'project-admin-users',
    );
    expect(firstAvailableProjectAdminMenuItem).toBeUndefined();
  });

  it('selects the system admin menu, not Project Settings, on /admin/dashboard', () => {
    const { isSelectedAdminCategoryMenu, isSelectedProjectAdminMenu } =
      renderMenu('superadmin', 'superadmin', {
        isCurrentProjectAdmin: true,
        path: '/admin/dashboard',
        menuKey: 'admin-dashboard',
      });
    expect(isSelectedAdminCategoryMenu).toBe(true);
    expect(isSelectedProjectAdminMenu).toBe(false);
  });

  it('starts Project Settings at the project dashboard for a superadmin who administers the project', () => {
    const { firstAvailableProjectAdminMenuItem, isSelectedProjectAdminMenu } =
      renderMenu('superadmin', 'superadmin', {
        isCurrentProjectAdmin: true,
        path: '/project/alpha/admin/dashboard',
        menuKey: 'admin-dashboard',
      });
    expect(firstAvailableProjectAdminMenuItem).toMatchObject({
      key: 'admin-dashboard',
      to: '/project/alpha/admin/dashboard',
    });
    expect(isSelectedProjectAdminMenu).toBe(true);
  });

  it('starts the project admin Project Settings menu, at the URL project', () => {
    const {
      firstAvailableProjectAdminMenuItem,
      firstAvailableProjectAdminMenuKey,
    } = renderMenu('user', 'currentProjectAdmin');
    expect(firstAvailableProjectAdminMenuItem).toMatchObject({
      key: 'admin-dashboard',
      to: '/project/alpha/admin/dashboard',
    });
    expect(firstAvailableProjectAdminMenuKey).toBe('admin-dashboard');
  });

  it('is absent for a regular user, who has no admin menu', () => {
    const {
      adminMenu,
      firstAvailableAdminMenuItem,
      firstAvailableProjectAdminMenuItem,
    } = renderMenu('user', 'none');
    expect(adminMenu).toEqual([]);
    expect(firstAvailableAdminMenuItem).toBeNull();
    expect(firstAvailableProjectAdminMenuItem).toBeUndefined();
  });

  it('lists the non-superadmin admin pages, and no project admin pages, for a domain admin', () => {
    const { adminMenu, firstAvailableProjectAdminMenuItem } = renderMenu(
      'user',
      'none',
      { isDomainAdmin: true },
    );
    expect(adminMenu.map((item) => item.key)).toEqual([
      'credential',
      'admin-session',
    ]);
    expect(firstAvailableProjectAdminMenuItem).toBeUndefined();
  });

  it('adds the project admin pages to the domain admin pages for a user holding both', () => {
    const { adminMenu } = renderMenu('user', 'currentProjectAdmin', {
      isDomainAdmin: true,
    });
    const keys = adminMenu.map((item) => item.key);
    expect(keys).toContain('credential');
    expect(keys).toContain('project-admin-users');
  });
});

describe('useWebUIMenuItems console of a turned-off page', () => {
  // The test config leaves `enableReservoir` off, so the menu has no item.
  it('keeps the system admin menu on /admin/reservoir', () => {
    const { adminMenu, isSelectedAdminCategoryMenu } = renderMenu(
      'superadmin',
      'superadmin',
      { path: '/admin/reservoir', menuKey: 'reservoir' },
    );
    expect(adminMenu.map((item) => item.key)).not.toContain('reservoir');
    expect(isSelectedAdminCategoryMenu).toBe(true);
  });

  it.each([
    ['a project the user cannot access', '/project/beta/admin/session'],
    ['an unknown address', '/project/alpha/admin/nope'],
  ])(
    'keeps the user menu for a member without admin rights on %s',
    (_name, path) => {
      const { isSelectedProjectAdminMenu } = renderMenu('user', 'none', {
        path,
        menuKey: path.endsWith('session') ? 'project-admin-session' : '',
      });
      expect(isSelectedProjectAdminMenu).toBe(false);
    },
  );
});

describe('useWebUIMenuItems ingress gateway group entry', () => {
  it('lists it after Resources for a superadmin', () => {
    const { adminMenu } = renderMenu('superadmin', 'superadmin');
    const keys = adminMenu.map((item) => item.key);
    expect(keys[keys.indexOf('agent') + 1]).toBe('ingress-gateway-group');
    expect(
      adminMenu.find((item) => item.key === 'ingress-gateway-group')?.to,
    ).toBe('/admin/ingress-gateway-groups');
  });

  it.each([
    ['user', 'none', false],
    ['user', 'currentProjectAdmin', false],
    ['user', 'none', true],
  ] as const)(
    'is absent for a %s (%s, domain admin %s)',
    (role, adminRole, isDomainAdmin) => {
      const { adminMenu, generalMenu } = renderMenu(role, adminRole, {
        isDomainAdmin,
      });
      expect(
        [...adminMenu, ...generalMenu].map((item) => item.key),
      ).not.toContain('ingress-gateway-group');
    },
  );
});

describe('useWebUIMenuItems app address entry', () => {
  afterEach(() => {
    mockBlockList = [];
  });

  it('lists it after Deployments, in the project', () => {
    const { generalMenu } = renderMenu('user', 'none');
    const keys = generalMenu.map((item) => item.key);
    expect(keys[keys.indexOf('deployments') + 1]).toBe('app-addresses');
    expect(generalMenu.find((item) => item.key === 'app-addresses')?.to).toBe(
      '/project/alpha/app-addresses',
    );
  });

  it('is hidden by the menu blocklist', () => {
    mockBlockList = ['app-addresses'];
    const { generalMenu } = renderMenu('user', 'none');
    const keys = generalMenu.map((item) => item.key);
    expect(keys).toContain('deployments');
    expect(keys).not.toContain('app-addresses');
  });
});
