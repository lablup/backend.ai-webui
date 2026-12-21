/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for the FR-3414 dev-mode straggler guardrail: `useCurrentProjectValue`
 * warns (dev builds only) when the ambient current project is read under a
 * project-agnostic surface.
 *
 * The wiring under test is that the hook consults
 * `PROJECT_AGNOSTIC_PATHNAME_REGEX` — the matcher DERIVED from
 * `PROJECT_AGNOSTIC_MENU_KEYS`, so it cannot drift from the hook that hides
 * the header selector. The exact path shapes that matcher accepts are pinned
 * in `helper/projectAgnosticRoutes.test.tsx`; here we only assert that the
 * hook honours it, imperatively (no router context is mounted).
 */
import { useCurrentProjectValue, useCurrentScope } from './useCurrentProject';
import { useSwitchProject } from './useRouteScope';
import { act, render, renderHook, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { Suspense } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { environmentRef } = vi.hoisted(() => ({
  environmentRef: {
    current: undefined as ReturnType<typeof createMockEnvironment> | undefined,
  },
}));

vi.mock('.', () => ({
  useSuspendedBackendaiClient: vi.fn(() => ({})),
  useWebUINavigate: () => vi.fn(),
}));
vi.mock('../RelayEnvironment', () => ({
  get RelayEnvironment() {
    return environmentRef.current;
  },
}));
vi.mock('./backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./backendai')>()),
  useRecentProjectGroup: () => ({ writeRecentProjectGroup: vi.fn() }),
  useCurrentUserInfo: () => [{ uuid: 'user-1', domainId: 'domain-1' }],
}));

const renderAt = (pathname: string) => {
  window.history.replaceState({}, '', pathname);
  return renderHook(() => useCurrentProjectValue());
};

describe('useCurrentProjectValue dev-mode straggler warning (FR-3414)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    '/admin/session',
    '/admin/users', // `credential` — menu key differs from the path segment
    '/admin/rbac',
    '/credential', // legacy flat shim
    '/scheduler',
    '/admin/environment', // FR-3415: now has in-page project selection
    '/admin/reservoir/artifact-1', // FR-3415: prefix covers the detail child
    '/admin/dashboard', // #10583: the superadmin dashboard
  ])('warns once when read under the project-agnostic route %s', (pathname) => {
    renderAt(pathname);
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(vi.mocked(console.warn).mock.calls[0]?.[0]).toContain('[ADR-0001]');
  });

  it.each([
    '/project/default/session',
    '/project/default/admin/dashboard', // the project admin dashboard
  ])('stays silent when read under the project-scoped route %s', (pathname) => {
    renderAt(pathname);
    expect(console.warn).not.toHaveBeenCalled();
  });
});

describe('useCurrentScope', () => {
  const operationNamed = (
    environment: ReturnType<typeof createMockEnvironment>,
    name: string,
    projectId?: string,
  ) =>
    environment.mock
      .getAllOperations()
      .find(
        (op) =>
          op.request.node.params.name === name &&
          (projectId === undefined ||
            op.request.variables.scope?.projectIds?.[0] === projectId),
      );

  const resolveViewer = async (
    environment: ReturnType<typeof createMockEnvironment>,
    role: string,
    domainPermissions: string[] = [],
  ) => {
    await waitFor(() =>
      expect(
        operationNamed(environment, 'backendaiCurrentUserInfoQuery'),
      ).toBeDefined(),
    );
    await act(async () => {
      environment.mock.resolve(
        operationNamed(environment, 'backendaiCurrentUserInfoQuery')!,
        {
          data: {
            myUser: {
              id: 'User:user-1',
              entityId: 'user-1',
              email: 'user@example.com',
              fullName: 'User',
              domainId: 'domain-1',
              role,
            },
          },
        },
      );
    });
    // A superadmin is decided by the role; any other user asks `scope_admin`
    // on the own domain.
    if (role === 'SUPERADMIN') return;
    await waitFor(() =>
      expect(
        operationNamed(environment, 'useIsDomainAdminQuery'),
      ).toBeDefined(),
    );
    await act(async () => {
      environment.mock.resolve(
        operationNamed(environment, 'useIsDomainAdminQuery')!,
        {
          data: {
            domainAdminPermissions: {
              items: [{ scopeId: 'domain-1', permissions: domainPermissions }],
            },
          },
        },
      );
    });
  };

  // The permission read goes to the network on every project change.
  const resolveDomainAdminRead = async (
    environment: ReturnType<typeof createMockEnvironment>,
  ) => {
    await waitFor(() =>
      expect(
        operationNamed(environment, 'useIsDomainAdminQuery'),
      ).toBeDefined(),
    );
    await act(async () => {
      environment.mock.resolve(
        operationNamed(environment, 'useIsDomainAdminQuery')!,
        {
          data: {
            domainAdminPermissions: { items: [{ permissions: [] }] },
          },
        },
      );
    });
  };

  const resolveResourceGroups = async (
    environment: ReturnType<typeof createMockEnvironment>,
    projectId: string,
    names: string[],
  ) => {
    await waitFor(() =>
      expect(
        operationNamed(
          environment,
          'useCurrentProjectResourceGroupsQuery',
          projectId,
        ),
      ).toBeDefined(),
    );
    const operation = operationNamed(
      environment,
      'useCurrentProjectResourceGroupsQuery',
      projectId,
    )!;
    await act(async () => {
      environment.mock.resolve(operation, {
        data: {
          scopedResourceGroups: {
            items: names.map((name) => ({
              id: `ResourceGroup:${name}`,
              entityId: `${name}-uuid`,
              name,
            })),
          },
        },
      });
    });
    return operation;
  };

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    environmentRef.current = createMockEnvironment();
    (globalThis as any).backendaiclient = {
      current_group: 'project-a',
      current_group_id: 'project-a-uuid',
    };
  });
  afterEach(() => {
    delete (globalThis as any).backendaiclient;
    vi.restoreAllMocks();
  });

  const mountScope = async () => {
    const store = createStore();
    const probe: {
      current?: {
        scope: ReturnType<typeof useCurrentScope>;
        switchProject: ReturnType<typeof useSwitchProject>;
      };
    } = {};
    const Probe = () => {
      probe.current = {
        scope: useCurrentScope(),
        switchProject: useSwitchProject(),
      };
      return null;
    };
    // The global admin scope has no project in the URL, so switching the
    // project writes the current project directly.
    const router = createMemoryRouter(
      [
        {
          path: '*',
          element: (
            <Suspense fallback={null}>
              <Probe />
            </Suspense>
          ),
        },
      ],
      { initialEntries: ['/admin/users'] },
    );
    await act(async () => {
      render(
        <Provider store={store}>
          <RouterProvider router={router} />
        </Provider>,
      );
    });
    return probe as Required<typeof probe>;
  };

  it('reads every active resource group for a superadmin', async () => {
    const environment = environmentRef.current!;
    await mountScope();
    await resolveViewer(environment, 'SUPERADMIN');
    const read = await resolveResourceGroups(environment, 'project-a-uuid', [
      'rg-1',
    ]);
    expect(read.request.variables.filter).toEqual({ isActive: true });
  });

  it('reads every active resource group for a user holding scope_admin on the domain', async () => {
    const environment = environmentRef.current!;
    await mountScope();
    await resolveViewer(environment, 'USER', ['UPDATE']);
    const read = await resolveResourceGroups(environment, 'project-a-uuid', [
      'rg-1',
    ]);
    expect(read.request.variables.filter).toEqual({ isActive: true });
  });

  it('reads only public resource groups for the ADMIN role without the domain scope_admin', async () => {
    const environment = environmentRef.current!;
    await mountScope();
    await resolveViewer(environment, 'ADMIN');
    const read = await resolveResourceGroups(environment, 'project-a-uuid', [
      'rg-1',
    ]);
    expect(read.request.variables.filter).toEqual({
      isActive: true,
      isPublic: true,
    });
  });

  it('reads the user again on the next project after the user read failed', async () => {
    const environment = environmentRef.current!;
    const result = await mountScope();
    await waitFor(() =>
      expect(
        operationNamed(environment, 'backendaiCurrentUserInfoQuery'),
      ).toBeDefined(),
    );
    await act(async () => {
      environment.mock.reject(
        operationNamed(environment, 'backendaiCurrentUserInfoQuery')!,
        new Error('unavailable'),
      );
    });
    await waitFor(() => expect(result.current?.scope.resourceGroup).toBeNull());

    await act(async () => {
      result.current.switchProject({
        projectName: 'project-b',
        projectId: 'project-b-uuid',
      });
    });
    await resolveViewer(environment, 'USER');
    await resolveResourceGroups(environment, 'project-b-uuid', ['rg-2']);
    await waitFor(() =>
      expect(result.current?.scope.resourceGroup).toEqual({
        resourceGroupIds: ['rg-2-uuid'],
      }),
    );
  });

  it('returns the scope of the current project after the project changes', async () => {
    const environment = environmentRef.current!;
    const result = await mountScope();
    await resolveViewer(environment, 'USER');
    const firstRead = await resolveResourceGroups(
      environment,
      'project-a-uuid',
      ['rg-1'],
    );
    expect(firstRead.request.variables).toEqual({
      scope: {
        domainIds: ['domain-1'],
        projectIds: ['project-a-uuid'],
        userIds: ['user-1'],
      },
      filter: { isActive: true, isPublic: true },
    });
    await waitFor(() =>
      expect(result.current?.scope).toEqual({
        domainId: 'domain-1',
        projectId: 'project-a-uuid',
        resourceGroupId: 'rg-1-uuid',
        userId: 'user-1',
        domain: { domainIds: ['domain-1'] },
        project: { projectIds: ['project-a-uuid'] },
        resourceGroup: { resourceGroupIds: ['rg-1-uuid'] },
        user: { userIds: ['user-1'] },
      }),
    );

    await act(async () => {
      result.current.switchProject({
        projectName: 'project-b',
        projectId: 'project-b-uuid',
      });
    });
    await resolveDomainAdminRead(environment);
    await resolveResourceGroups(environment, 'project-b-uuid', ['rg-2']);
    await waitFor(() =>
      expect(result.current?.scope.project).toEqual({
        projectIds: ['project-b-uuid'],
      }),
    );
    expect(result.current.scope.resourceGroup).toEqual({
      resourceGroupIds: ['rg-2-uuid'],
    });
  });
});
