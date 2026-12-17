/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import VFolderNodeListPage from './VFolderNodeListPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, waitFor } from '@testing-library/react';
import { BAIApp } from 'backend.ai-ui';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

/**
 * The personal project lists folders through `myVFolders`, which also returns
 * the folders shared to the caller; `scopedVFolders` reads `project_id` only.
 */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const { currentProject } = vi.hoisted(() => ({
  currentProject: { current: { id: 'personal-id', name: 'me' } as object },
}));

vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => currentProject.current,
}));
vi.mock('../../types/projectContext', () => ({
  toProjectContext: (project: { id: string; name: string }) => project,
}));
vi.mock('../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({
    personalProject: { id: 'personal-id', name: 'me' },
    accessibleProjects: [],
    groups: [],
  }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'user-uuid', email: 'me@example.com' }],
}));
vi.mock('../../hooks/useVFolderInvitations', () => ({
  useVFolderInvitations: () => [[], {}],
}));
vi.mock('../../hooks/useVFolderStatePolling', () => ({
  useVFolderStatePolling: () => {},
}));
vi.mock('../../hooks/useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => ({}),
}));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('../../hooks/useCreateActionArrival', () => ({
  useCreateActionArrival: () => {},
}));
vi.mock('../../components/VFolderNodesV2', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../components/VFolderNodesV2')>()),
  default: (props: { vfoldersFrgmt: ReadonlyArray<unknown> }) => (
    <div data-testid="rows">{props.vfoldersFrgmt.length}</div>
  ),
}));
vi.mock('../../components/FolderCreateModal', () => ({ default: () => null }));
vi.mock('../../components/DeleteVFolderModalV2', () => ({
  default: () => null,
}));
vi.mock('../../components/DeleteForeverVFolderModalV2', () => ({
  default: () => null,
}));
vi.mock('../../components/RestoreVFolderModalV2', () => ({
  default: () => null,
}));
vi.mock('./components/WebMCPVFolderListTools', () => ({ default: () => null }));

const renderPage = () => {
  const environment = createMockEnvironment();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <NuqsTestingAdapter searchParams="">
          <BAIApp>
            <Suspense fallback={null}>
              <VFolderNodeListPage />
            </Suspense>
          </BAIApp>
        </NuqsTestingAdapter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return environment;
};

const listOperation = (environment: ReturnType<typeof createMockEnvironment>) =>
  environment.mock
    .getAllOperations()
    .find(
      (operation) =>
        operation.request.node.params.name === 'VFolderNodeListPageQuery',
    );

describe('VFolderNodeListPage', () => {
  it("lists the personal project's folders through myVFolders", async () => {
    currentProject.current = { id: 'personal-id', name: 'me' };
    const environment = renderPage();
    await waitFor(() => expect(listOperation(environment)).toBeDefined());
    const operation = listOperation(environment)!;
    expect(operation.request.variables.isMine).toBe(true);
    expect(operation.request.node.params.text).toContain('myVFolders');
  });

  it("lists another project's folders through scopedVFolders", async () => {
    currentProject.current = { id: 'team-id', name: 'team' };
    const environment = renderPage();
    await waitFor(() => expect(listOperation(environment)).toBeDefined());
    const operation = listOperation(environment)!;
    expect(operation.request.variables).toMatchObject({
      isMine: false,
      scope: { projectIds: ['team-id'] },
    });
  });
});
