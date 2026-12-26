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
import { useSuspendedBackendaiClient } from '.';
import {
  useCurrentProjectValue,
  useResourceGroupStatusForCurrentProject,
  useSetCurrentProject,
} from './useCurrentProject';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The hook only needs the client for its suspense gate.
vi.mock('.', () => ({
  useSuspendedBackendaiClient: vi.fn(),
}));
vi.mock('./backendai', () => ({
  useRecentProjectGroup: () => ({ writeRecentProjectGroup: vi.fn() }),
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

describe('useResourceGroupStatusForCurrentProject', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderStatus = (
    listResourceGroups: (projectName: string) => Promise<unknown>,
  ) => {
    const client = {
      current_group: 'default',
      current_group_id: () => 'project-id',
      scalingGroup: { list: listResourceGroups },
      vfolder: {
        list_hosts: async () => ({
          volume_info: { 'local:volume1': { sftp_scaling_groups: ['upload'] } },
        }),
      },
    };
    vi.stubGlobal('backendaiclient', client);
    vi.mocked(useSuspendedBackendaiClient).mockReturnValue(
      client as unknown as ReturnType<typeof useSuspendedBackendaiClient>,
    );
    const store = createStore();
    return renderHook(
      () => ({
        status: useResourceGroupStatusForCurrentProject(),
        setProject: useSetCurrentProject(),
      }),
      {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(Provider, { store }, children),
      },
    );
  };

  it.each([
    ['no resource group', [], true, true],
    ['only an SFTP resource group', [{ name: 'upload' }], true, false],
    ['a usable resource group', [{ name: 'gpu' }], false, false],
  ])(
    'loads, then reports a project with %s',
    async (_case, scaling_groups, isMissing, isMissingIncludingSFTP) => {
      const { result } = renderStatus(async () => ({ scaling_groups }));
      expect(result.current.status).toEqual({
        isLoading: true,
        isMissing: false,
        isMissingIncludingSFTP: false,
      });

      await waitFor(() =>
        expect(result.current.status).toEqual({
          isLoading: false,
          isMissing,
          isMissingIncludingSFTP,
        }),
      );
    },
  );

  it.each([
    ['is rejected', () => Promise.reject(new Error('failed'))],
    [
      'throws',
      () => {
        throw new Error('failed');
      },
    ],
  ])('reports nothing missing when the request %s', async (_case, list) => {
    const { result } = renderStatus(list);

    await waitFor(() =>
      expect(result.current.status).toEqual({
        isLoading: false,
        isMissing: false,
        isMissingIncludingSFTP: false,
      }),
    );
  });

  it('goes back to loading while another project is loaded', async () => {
    const groupsOfOther = Promise.withResolvers<unknown>();
    const { result } = renderStatus((projectName) =>
      projectName === 'default'
        ? Promise.resolve({ scaling_groups: [] })
        : groupsOfOther.promise,
    );
    await waitFor(() => expect(result.current.status.isMissing).toBe(true));

    act(() => {
      result.current.setProject({
        projectName: 'other',
        projectId: 'other-id',
      });
    });
    expect(result.current.status).toEqual({
      isLoading: true,
      isMissing: false,
      isMissingIncludingSFTP: false,
    });

    await act(async () => {
      groupsOfOther.resolve({ scaling_groups: [{ name: 'gpu' }] });
    });
    await waitFor(() =>
      expect(result.current.status).toEqual({
        isLoading: false,
        isMissing: false,
        isMissingIncludingSFTP: false,
      }),
    );
  });
});
