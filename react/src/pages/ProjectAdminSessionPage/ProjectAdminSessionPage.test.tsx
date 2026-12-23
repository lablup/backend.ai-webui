/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ProjectAdminSessionPage from './ProjectAdminSessionPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { BAIColumnType } from 'backend.ai-ui';
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from 'nuqs/adapters/testing';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));

vi.mock('../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

vi.mock('../../hooks/useSessionStatusPolling', () => ({
  useSessionStatusPolling: () => {},
}));

vi.mock('../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

vi.mock(
  '../../components/ComputeSessionNodeItems/TerminateSessionModal',
  () => ({
    default: () => null,
  }),
);

vi.mock('../../components/SessionDetailAndContainerLogOpenerLegacy', () => ({
  default: () => null,
}));

// The table stub shows the column order the page asks the shared table for.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
  BAIEntityLabelSettingModal: () => null,
  BAISessionNodesV2: ({
    customizeColumns,
  }: {
    customizeColumns: (
      columns: BAIColumnType<object>[],
    ) => BAIColumnType<object>[];
  }) => (
    <div data-testid="columns">
      {customizeColumns(
        ['name', 'sessionId', 'state', 'cpu', 'owner'].map((key) => ({ key })),
      )
        .map((column) => column.key)
        .join(',')}
    </div>
  ),
}));

const renderPage = (search = '') => {
  const environment = createMockEnvironment();
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '*',
            element: (
              <NuqsTestingAdapter
                searchParams={search}
                onUrlUpdate={onUrlUpdate}
                hasMemory
              >
                <ProjectAdminSessionPage />
              </NuqsTestingAdapter>
            ),
          },
        ])}
      />
    </RelayEnvironmentProvider>,
  );
  return { environment, onUrlUpdate };
};

const latestVariables = (
  environment: ReturnType<typeof createMockEnvironment>,
) => environment.mock.getMostRecentOperation().request.variables;

const resolveList = (environment: ReturnType<typeof createMockEnvironment>) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        scopedSessions: { totalCount: 0, items: [] },
        counts: [
          {
            total: { count: 3 },
            groups: [{ key: { sessionType: 'BATCH' }, count: 2 }],
          },
        ],
      },
    });
  });

describe('ProjectAdminSessionPage type tabs', () => {
  it('shows the sessions of every type with the project counts', async () => {
    const { environment } = renderPage();

    expect(latestVariables(environment).filter).not.toHaveProperty(
      'sessionType',
    );
    await resolveList(environment);

    expect(
      screen.getByRole('button', { name: /general\.All/ }),
    ).toHaveTextContent('3');
    expect(
      screen.getByRole('button', { name: /session\.Batch/ }),
    ).toHaveTextContent('2');
  });

  it('requests only batch sessions from the first page and keeps the tab in the URL', async () => {
    const filter = encodeURIComponent(
      JSON.stringify({ name: { contains: 'train' } }),
    );
    const { environment, onUrlUpdate } = renderPage(
      `?current=3&filter=${filter}`,
    );
    await resolveList(environment);

    await userEvent.click(
      screen.getByRole('button', { name: /session\.Batch/ }),
    );

    await waitFor(() =>
      expect(latestVariables(environment)).toMatchObject({
        offset: 0,
        filter: {
          name: { contains: 'train' },
          sessionType: { equals: 'BATCH' },
        },
      }),
    );
    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('type')).toBe(
      'batch',
    );
  });

  it('reads an unknown type in the URL as all', () => {
    const { environment } = renderPage('?type=unknown');

    expect(latestVariables(environment).filter).not.toHaveProperty(
      'sessionType',
    );
  });

  it('places the owner column right after the name', async () => {
    const { environment } = renderPage();
    await resolveList(environment);

    expect(screen.getByTestId('columns')).toHaveTextContent(
      'name,owner,sessionId,state,cpu',
    );
  });
});
