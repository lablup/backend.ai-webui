/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { checkSettingUrls } from '../diagnostics/rules/settingsRules';
import { getDefaultLoginConfig } from '../helper/loginConfig';
import {
  buildHostedManualBaseURL,
  HOSTED_MANUAL_ROOT,
  resolveHelpURL,
  resolveManualRoot,
  useHelpURL,
  useManualBaseURL,
  useOpenHelp,
} from './useHelpURL';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const effective = vi.hoisted(() => ({
  manualUrl: null as string | null,
  isManualUrlFixed: false,
}));
const route = vi.hoisted(() => ({
  menuKey: '',
  helpKey: undefined as string | undefined,
  scope: 'project' as 'project' | 'projectAdmin' | 'admin',
}));

vi.mock('../components/DefaultProviders', () => ({
  useCurrentLanguage: () => ['ko'],
}));
vi.mock('./index', () => ({
  useWebUILocation: () => ({ search: '' }),
}));
vi.mock('./useRouteScope', () => ({
  useCurrentHelpKey: () => route.helpKey,
  useCurrentMenuKey: () => route.menuKey,
  useRouteScope: () => route.scope,
}));
vi.mock('./useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => effective,
}));

describe('buildHostedManualBaseURL', () => {
  it('uses the release major.minor and a published language', () => {
    expect(buildHostedManualBaseURL('26.10.1', 'ko')).toBe(
      `${HOSTED_MANUAL_ROOT}/26.10/ko/`,
    );
  });

  it('uses the next channel for a prerelease and English for other languages', () => {
    expect(buildHostedManualBaseURL('26.11.0-alpha.1', 'de')).toBe(
      `${HOSTED_MANUAL_ROOT}/next/en/`,
    );
  });
});

describe('resolveManualRoot', () => {
  it('uses the hosted site when unset or empty', () => {
    for (const value of [undefined, null, '', '   ']) {
      expect(resolveManualRoot(value, false)).toBe(HOSTED_MANUAL_ROOT);
      expect(resolveManualRoot(value, true)).toBe(HOSTED_MANUAL_ROOT);
    }
  });

  it('uses the URL as the root with or without a trailing slash', () => {
    expect(resolveManualRoot('https://intra.example.com/manual', false)).toBe(
      'https://intra.example.com/manual',
    );
    expect(resolveManualRoot(' http://10.0.0.5:8080/manual/// ', false)).toBe(
      'http://10.0.0.5:8080/manual',
    );
    expect(resolveManualRoot('https://intra.example.com/', false)).toBe(
      'https://intra.example.com',
    );
  });

  it('drops the query and fragment of the root', () => {
    expect(
      resolveManualRoot('https://intra.example.com/manual/?a=1#b', false),
    ).toBe('https://intra.example.com/manual');
  });

  it('has no root when the URL is a fixed page', () => {
    expect(
      resolveManualRoot('https://intra.example.com/manual.pdf', true),
    ).toBe(null);
  });

  it('keeps the hosted site for exactly the values System Settings diagnostics flag', () => {
    for (const value of [
      'intra.example.com/manual',
      'ftp://intra.example.com',
      'javascript:alert(1)',
      'https://user:secret@intra.example.com',
      'https://user@intra.example.com/manual',
      'https://intra.example.com/manual',
    ]) {
      const flagged =
        checkSettingUrls({ ...getDefaultLoginConfig(), manualUrl: value })
          .length > 0;
      for (const isFixed of [false, true]) {
        const usesValue =
          resolveManualRoot(value, isFixed) !== HOSTED_MANUAL_ROOT;
        expect(usesValue, value).toBe(!flagged);
      }
    }
  });
});

describe('resolveHelpURL', () => {
  const page = `${HOSTED_MANUAL_ROOT}/26.10/en/session_page.html`;

  it('opens the manual page when no manual URL is set, fixed or not', () => {
    expect(resolveHelpURL(null, false, page)).toBe(page);
    expect(resolveHelpURL(null, true, page)).toBe(page);
  });

  it('hides help when the manual URL is empty, fixed or not', () => {
    for (const isFixed of [false, true]) {
      expect(resolveHelpURL('', isFixed, page)).toBeNull();
      expect(resolveHelpURL('   ', isFixed, page)).toBeNull();
    }
  });

  it('opens the manual page under a root URL', () => {
    expect(resolveHelpURL('https://docs.example.com/manual', false, page)).toBe(
      page,
    );
  });

  it('opens a fixed URL as is', () => {
    expect(
      resolveHelpURL(
        ' https://docs.example.com/manual?lang=ko#top ',
        true,
        page,
      ),
    ).toBe('https://docs.example.com/manual?lang=ko#top');
  });

  it('keeps the manual page for a fixed value that is not an http(s) URL', () => {
    expect(resolveHelpURL('docs.example.com', true, page)).toBe(page);
    expect(resolveHelpURL('javascript:alert(1)', true, page)).toBe(page);
  });

  it('keeps the manual page for a fixed URL that carries a user name or password', () => {
    for (const value of [
      'https://user:secret@docs.example.com',
      'https://user@docs.example.com/manual',
    ]) {
      expect(resolveHelpURL(value, true, page), value).toBe(page);
    }
  });

  it('accepts exactly the fixed values System Settings diagnostics accept', () => {
    for (const value of [
      'https:docs.example.com',
      'http://a b',
      'https://[bad',
      'ftp://docs.example.com',
      'https://user:secret@docs.example.com',
      'https://docs.example.com/manual',
    ]) {
      const usesValue = resolveHelpURL(value, true, page) !== page;
      const flagged =
        checkSettingUrls({ ...getDefaultLoginConfig(), manualUrl: value })
          .length > 0;
      expect(usesValue, value).toBe(!flagged);
    }
  });
});

describe('useHelpURL', () => {
  const originalVersion = globalThis.packageVersion;
  afterEach(() => {
    globalThis.packageVersion = originalVersion;
    effective.manualUrl = null;
    effective.isManualUrlFixed = false;
    route.menuKey = '';
    route.helpKey = undefined;
    route.scope = 'project';
  });

  it('opens the hosted manual for the current version and language by default', () => {
    globalThis.packageVersion = '26.10.1';
    const { result } = renderHook(() => useHelpURL());
    expect(result.current?.startsWith(`${HOSTED_MANUAL_ROOT}/26.10/ko/`)).toBe(
      true,
    );
  });

  it.each([
    ['projectAdmin', 'project_admin.html#project-admin-dashboard'],
    ['admin', 'admin_menu.html#admin-dashboard'],
  ] as const)('opens the %s dashboard section of the manual', (scope, path) => {
    globalThis.packageVersion = '26.10.1';
    route.menuKey = 'admin-dashboard';
    route.scope = scope;
    const { result } = renderHook(() => useHelpURL());
    expect(result.current).toBe(`${HOSTED_MANUAL_ROOT}/26.10/ko/${path}`);
  });

  it.each([
    ['session', 'session-launcher', 'sessions_all.html'],
    ['deployments', 'deployment-detail', 'deployment_manage.html'],
  ])('opens the page of the %s child route %s', (menuKey, helpKey, path) => {
    globalThis.packageVersion = '26.10.1';
    route.menuKey = menuKey;
    route.helpKey = helpKey;
    const { result } = renderHook(() => useHelpURL());
    expect(result.current).toBe(`${HOSTED_MANUAL_ROOT}/26.10/ko/${path}`);
  });

  it('opens the route page under the manual URL, with version and language', () => {
    globalThis.packageVersion = '26.10.1';
    effective.manualUrl = 'https://intra.example.com/manual/';
    route.menuKey = 'admin-dashboard';
    route.scope = 'admin';
    const { result } = renderHook(() => useHelpURL());
    expect(result.current).toBe(
      'https://intra.example.com/manual/26.10/ko/admin_menu.html#admin-dashboard',
    );
  });

  it('opens a fixed manual URL on every route', () => {
    effective.manualUrl = 'https://docs.example.com/fixed';
    effective.isManualUrlFixed = true;
    expect(renderHook(() => useHelpURL()).result.current).toBe(
      'https://docs.example.com/fixed',
    );
    route.menuKey = 'admin-dashboard';
    route.scope = 'admin';
    expect(renderHook(() => useHelpURL()).result.current).toBe(
      'https://docs.example.com/fixed',
    );
  });

  it('keeps the hosted manual for a manual URL that is not an http(s) URL', () => {
    globalThis.packageVersion = '26.10.1';
    effective.manualUrl = 'intra.example.com/manual';
    const { result } = renderHook(() => useHelpURL());
    expect(result.current?.startsWith(`${HOSTED_MANUAL_ROOT}/26.10/ko/`)).toBe(
      true,
    );
  });

  it('gives no opener when the manual URL is empty', () => {
    effective.manualUrl = '';
    const { result } = renderHook(() => useOpenHelp());
    expect(result.current).toBeNull();
  });
});

describe('useManualBaseURL', () => {
  const originalVersion = globalThis.packageVersion;
  afterEach(() => {
    globalThis.packageVersion = originalVersion;
    effective.manualUrl = null;
    effective.isManualUrlFixed = false;
  });

  it('points the WebUI Assistant at the hosted manual by default', () => {
    globalThis.packageVersion = '26.10.1';
    const { result } = renderHook(() => useManualBaseURL());
    expect(result.current).toEqual({
      baseURL: `${HOSTED_MANUAL_ROOT}/26.10/ko/`,
      docsLang: 'ko',
    });
  });

  it('follows the manual URL as the root', () => {
    globalThis.packageVersion = '26.11.0-rc.1';
    effective.manualUrl = 'https://intra.example.com/manual';
    const { result } = renderHook(() => useManualBaseURL());
    expect(result.current.baseURL).toBe(
      'https://intra.example.com/manual/next/ko/',
    );
  });

  it('has no manual to read when the manual URL is fixed', () => {
    effective.manualUrl = 'https://intra.example.com/manual.pdf';
    effective.isManualUrlFixed = true;
    const { result } = renderHook(() => useManualBaseURL());
    expect(result.current.baseURL).toBeNull();
  });
});
