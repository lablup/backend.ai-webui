/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { routeErrorScreenAtom } from '../helper/routeErrorScreen';
import RouteErrorContent from './RouteErrorContent';
import WebMCPGlobalTools, {
  createNavigateTool,
  displayedEmail,
  displayedFullName,
} from './WebMCPGlobalTools';
import { render, waitFor } from '@testing-library/react';
import { BAIWebMCPProvider, type WebMCPToolDescriptor } from 'backend.ai-ui';
import { getDefaultStore } from 'jotai';
import { Suspense } from 'react';
import { Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  useSuspendedBackendaiClient: vi.fn(() => ({
    email: 'user@example.com',
    user_uuid: 'u-1',
    full_name: 'Test User',
    _config: {
      endpoint: 'https://api.example.com',
      domainName: 'default',
      domainId: 'd-1',
    },
  })),
  maskUserInfo: false,
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('./WebMCPImageListTool', () => ({ default: () => null }));
vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: mocks.useSuspendedBackendaiClient,
  useCurrentDomain: () => ({ name: 'default', id: 'd-1' }),
  useWebUINavigate: () => mocks.navigate,
}));
vi.mock('../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
  useCurrentUserInfo: () => [
    { uuid: 'u-1', email: 'user@example.com', full_name: 'Test User' },
  ],
}));
vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({ maskUserInfo: mocks.maskUserInfo }),
}));
vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'p-1', name: 'default' }),
}));
vi.mock('../hooks/useWebUIMenuItems', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIMenuItems')>()),
  useWebUIMenuItems: () => ({
    generalMenu: [
      { key: 'session', labelText: 'Sessions', to: '/project/default/session' },
      { key: 'data', labelText: 'Data', to: '/project/default/data' },
      { key: 'statistics', labelText: 'Statistics', to: '/x', disabled: true },
      { key: 'pipeline', labelText: 'FastTrack' },
      { key: 'my-plugin', labelText: 'Plugin', to: '/my-plugin' },
    ],
    adminMenu: [],
    groupedProjectAdminMenu: [
      {
        type: 'group',
        name: 'admin-operations',
        labelText: 'Operations',
        children: [
          {
            key: 'project-admin-users',
            labelText: 'Project Users',
            to: '/project/default/admin/users',
          },
        ],
      },
      { key: 'data', labelText: 'Data', to: '/project/default/data' },
    ],
  }),
}));

vi.mock('../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

const registerTool =
  vi.fn<
    (tool: WebMCPToolDescriptor, options: { signal: AbortSignal }) => void
  >();
const modelContextGetter = vi.fn(() => ({ registerTool }));

let lastRouter: ReturnType<typeof createMemoryRouter> | undefined;

const renderShell = (enabled: boolean) => {
  const router = createMemoryRouter(
    [
      {
        element: (
          <BAIWebMCPProvider enabled={enabled}>
            <Suspense fallback={null}>
              <WebMCPGlobalTools />
            </Suspense>
            <Outlet />
          </BAIWebMCPProvider>
        ),
        children: [
          {
            path: '/project/:projectName/session',
            handle: {
              scope: 'project',
              menuKey: 'session',
              labelKey: 'webui.menu.Sessions',
            },
            element: null,
          },
          {
            path: '/project/:projectName/data',
            handle: { scope: 'project', menuKey: 'data' },
            element: (
              <RouteErrorContent kind="forbidden" label="Unauthorized Access" />
            ),
          },
        ],
      },
    ],
    { initialEntries: ['/project/default/session?type=all'] },
  );
  lastRouter = router;
  return render(<RouterProvider router={router} useTransitions={false} />);
};

const toolNamed = (name: string) =>
  registerTool.mock.calls.map(([tool]) => tool).find((t) => t.name === name)!;

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(document, 'modelContext', {
    configurable: true,
    get: modelContextGetter,
  });
});

afterEach(() => {
  delete (document as { modelContext?: unknown }).modelContext;
});

describe('WebMCPGlobalTools', () => {
  it('does nothing — not even waiting for the client — when WebMCP is off', () => {
    renderShell(false);

    expect(modelContextGetter).not.toHaveBeenCalled();
    expect(mocks.useSuspendedBackendaiClient).not.toHaveBeenCalled();
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('registers the three app-shell tools once signed in', async () => {
    renderShell(true);

    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));
    expect(registerTool.mock.calls.map(([tool]) => tool.name).sort()).toEqual([
      'bai_get_current_page',
      'bai_navigate',
      'bai_whoami',
    ]);
    expect(toolNamed('bai_whoami').annotations).toEqual({
      readOnlyHint: true,
      untrustedContentHint: true,
    });
    expect(toolNamed('bai_navigate').annotations?.readOnlyHint).toBeUndefined();
  });

  it('answers bai_whoami with the signed-in identity', async () => {
    renderShell(true);
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(toolNamed('bai_whoami').execute({})).resolves.toEqual({
      userId: 'u-1',
      email: 'user@example.com',
      fullName: 'Test User',
      role: 'user',
      domain: { id: 'd-1', name: 'default' },
      project: { id: 'p-1', name: 'default' },
      apiEndpoint: 'https://api.example.com',
      webuiVersion: null,
    });
  });

  it('masks email and fullName but not userId when user info is masked', async () => {
    mocks.maskUserInfo = true;
    try {
      renderShell(true);
      await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

      await expect(toolNamed('bai_whoami').execute({})).resolves.toMatchObject({
        userId: 'u-1',
        email: 'us**@example.com',
        fullName: 'Te*******',
      });
    } finally {
      mocks.maskUserInfo = false;
    }
  });

  it('answers bai_get_current_page from the matched route', async () => {
    renderShell(true);
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_page').execute(undefined),
    ).resolves.toMatchObject({
      path: '/project/default/session?type=all',
      menuKey: 'session',
      title: 'webui.menu.Sessions',
      scope: 'project',
      project: 'default',
      searchParams: { type: 'all' },
      errorScreen: null,
    });
  });

  it('reports the screen it lands on and clears it on the next page', async () => {
    renderShell(true);
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));
    const viaRouter = (to: string) => void lastRouter?.navigate(to);
    mocks.navigate
      .mockImplementationOnce(viaRouter)
      .mockImplementationOnce(viaRouter);

    await expect(
      toolNamed('bai_navigate').execute({ page: 'data' }),
    ).resolves.toMatchObject({ error: { code: 'page_forbidden' } });
    await expect(
      toolNamed('bai_get_current_page').execute(undefined),
    ).resolves.toMatchObject({
      errorScreen: { code: 'page_forbidden', title: 'Unauthorized Access' },
    });

    await expect(
      toolNamed('bai_navigate').execute({ path: '/session' }),
    ).resolves.not.toHaveProperty('error');
    expect(getDefaultStore().get(routeErrorScreenAtom)).toBeNull();
  });

  it('offers only accessible route pages in bai_navigate and validates input', async () => {
    renderShell(true);
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));
    const navigateTool = toolNamed('bai_navigate');

    expect(navigateTool.inputSchema.properties.page).toMatchObject({
      enum: ['session', 'data', 'project-admin-users'],
    });
    await expect(navigateTool.execute({ page: 123 })).resolves.toMatchObject({
      error: { code: 'invalid_input' },
    });
    await expect(
      navigateTool.execute({ page: 'statistics' }),
    ).resolves.toMatchObject({ error: { code: 'invalid_input' } });
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});

describe('createNavigateTool', () => {
  const navigate = vi.fn();
  const tool = createNavigateTool({
    pages: [{ key: 'data', label: 'Data', to: '/project/default/data' }],
    activeProjectName: 'default',
    navigate,
    settleMs: 0,
  });

  beforeEach(() => navigate.mockClear());

  it('navigates to a menu page and reports where the tab is', async () => {
    const result = await tool.execute({ page: 'data' });
    expect(navigate).toHaveBeenCalledWith('/project/default/data');
    expect(result).toEqual({
      path: `${window.location.pathname}${window.location.search}${window.location.hash}`,
      title: document.title,
    });
  });

  it('navigates to a rebased app path', async () => {
    await tool.execute({ path: '/session?type=batch' });
    expect(navigate).toHaveBeenCalledWith(
      '/project/default/session?type=batch',
    );
  });

  it.each([{}, { page: 'data', path: '/admin/users' }])(
    'requires exactly one of page or path (%j)',
    async (input) => {
      await expect(tool.execute(input)).resolves.toMatchObject({
        error: { code: 'invalid_input' },
      });
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it('refuses paths outside the app subtrees', async () => {
    await expect(
      tool.execute({ path: '/applauncher?app=jupyter' }),
    ).resolves.toMatchObject({ error: { code: 'path_not_allowed' } });
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each([
    ['forbidden', 'page_forbidden'],
    ['not_found', 'page_not_found'],
    ['error', 'page_error'],
  ] as const)(
    'reports a %s screen as %s instead of success',
    async (kind, code) => {
      const guarded = createNavigateTool({
        pages: [],
        activeProjectName: 'default',
        navigate,
        readRouteErrorScreen: () => ({ kind, label: 'Unauthorized Access' }),
        settleMs: 0,
      });
      const result = await guarded.execute({ path: '/admin/users' });
      expect(navigate).toHaveBeenCalledWith('/admin/users');
      expect(result).toMatchObject({ error: { code } });
      expect(JSON.stringify(result)).toContain('Unauthorized Access');
    },
  );
});

describe('createNavigateTool on the same path', () => {
  it('reloads the document when only the search changes', async () => {
    const navigate = vi.fn();
    const reloadDocument = vi.fn();
    window.history.replaceState({}, '', '/admin/users');
    const tool = createNavigateTool({
      pages: [],
      activeProjectName: 'default',
      navigate,
      reloadDocument,
      settleMs: 0,
    });

    await expect(
      tool.execute({ path: '/admin/users?tab=credentials' }),
    ).resolves.toMatchObject({
      path: '/admin/users?tab=credentials',
      reloaded: true,
    });
    await waitFor(() =>
      expect(reloadDocument).toHaveBeenCalledWith(
        '/admin/users?tab=credentials',
      ),
    );
    expect(navigate).not.toHaveBeenCalled();
  });

  it('reports the guard screen instead of reloading onto it again', async () => {
    const reloadDocument = vi.fn();
    window.history.replaceState({}, '', '/admin/users');
    const tool = createNavigateTool({
      pages: [],
      activeProjectName: 'default',
      navigate: vi.fn(),
      readRouteErrorScreen: () => ({
        kind: 'forbidden',
        label: 'Unauthorized Access',
      }),
      reloadDocument,
      settleMs: 0,
    });

    await expect(
      tool.execute({ path: '/admin/users?tab=credentials' }),
    ).resolves.toMatchObject({ error: { code: 'page_forbidden' } });
    expect(reloadDocument).not.toHaveBeenCalled();
  });

  it('still reloads away from a page that failed', async () => {
    const reloadDocument = vi.fn();
    window.history.replaceState({}, '', '/admin/users');
    const tool = createNavigateTool({
      pages: [],
      activeProjectName: 'default',
      navigate: vi.fn(),
      readRouteErrorScreen: () => ({ kind: 'error', label: 'Error Occurred' }),
      reloadDocument,
      settleMs: 0,
    });

    await expect(
      tool.execute({ path: '/admin/users?tab=credentials' }),
    ).resolves.toMatchObject({ reloaded: true });
    await waitFor(() => expect(reloadDocument).toHaveBeenCalled());
  });

  it('reloads despite a trailing slash on the target', async () => {
    const reloadDocument = vi.fn();
    window.history.replaceState({}, '', '/admin/users');
    const tool = createNavigateTool({
      pages: [],
      activeProjectName: 'default',
      navigate: vi.fn(),
      reloadDocument,
      settleMs: 0,
    });

    await expect(
      tool.execute({ path: '/admin/users/?tab=credentials' }),
    ).resolves.toMatchObject({ reloaded: true });
    await waitFor(() => expect(reloadDocument).toHaveBeenCalled());
  });

  it('uses the router on a page that reacts to the search itself', async () => {
    const navigate = vi.fn();
    const reloadDocument = vi.fn();
    window.history.replaceState({}, '', '/project/default/data');
    const tool = createNavigateTool({
      pages: [],
      activeProjectName: 'default',
      navigate,
      reloadDocument,
      settleMs: 0,
    });

    await expect(
      tool.execute({ path: '/project/default/data?filter=x' }),
    ).resolves.not.toHaveProperty('reloaded');
    expect(navigate).toHaveBeenCalledWith('/project/default/data?filter=x');
    expect(reloadDocument).not.toHaveBeenCalled();
  });
});

describe('displayedEmail', () => {
  it('returns the email unchanged when masking is off', () => {
    expect(displayedEmail('admin@lablup.com', false)).toBe('admin@lablup.com');
  });

  it('masks the local part like the header does when masking is on', () => {
    expect(displayedEmail('admin@lablup.com', true)).toBe('ad***@lablup.com');
  });

  it('returns null without an email', () => {
    expect(displayedEmail(undefined, true)).toBeNull();
  });
});

describe('displayedFullName', () => {
  it('returns the name unchanged when masking is off', () => {
    expect(displayedFullName('Test User', false)).toBe('Test User');
  });

  it('masks the name like the header does when masking is on', () => {
    expect(displayedFullName('Test User', true)).toBe('Te*******');
  });

  it('returns null for an empty name', () => {
    expect(displayedFullName('  ', false)).toBeNull();
    expect(displayedFullName(undefined, true)).toBeNull();
  });
});
