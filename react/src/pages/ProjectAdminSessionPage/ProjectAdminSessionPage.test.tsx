/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ProjectAdminSessionPage from './ProjectAdminSessionPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {
  BAIColumnType,
  BAISessionNodesV2,
  SessionV2InList,
} from 'backend.ai-ui';
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from 'nuqs/adapters/testing';
import { type ComponentProps, useSyncExternalStore } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// Only the termination cases need the stub's rows and their actions.
const stubRows = vi.hoisted(() => ({ shown: false }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));

const currentProjectStore = vi.hoisted(() => {
  let id = 'project-1';
  const listeners = new Set<() => void>();
  return {
    get: () => id,
    set: (next: string) => {
      id = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
});

vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => {
    const id = useSyncExternalStore(
      currentProjectStore.subscribe,
      currentProjectStore.get,
    );
    return { id, name: id };
  },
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

// The table stub shows the column order the page asks the shared table for, and
// stands in for its row selection, label click and page change.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
  BAIEntityLabelSettingModal: () => null,
  BAIEntityLabelBulkEditButton: () => null,
  BAIGraphQLPropertyFilter: ({
    onChange,
  }: {
    onChange: (value: object) => void;
  }) => (
    <button onClick={() => onChange({ name: { contains: 'train' } })}>
      add condition
    </button>
  ),
  BAISessionNodesV2: ({
    customizeColumns,
    rowSelection,
    onLabelClick,
    pagination,
    sessionsFrgmt,
  }: {
    customizeColumns: (
      columns: BAIColumnType<object>[],
    ) => BAIColumnType<object>[];
    rowSelection: ComponentProps<typeof BAISessionNodesV2>['rowSelection'];
    onLabelClick: ComponentProps<typeof BAISessionNodesV2>['onLabelClick'];
    pagination: { onChange: (current: number, pageSize: number) => void };
    sessionsFrgmt?: ReadonlyArray<SessionV2InList>;
  }) => (
    <>
      {(stubRows.shown ? sessionsFrgmt : undefined)?.map((session) => (
        <div key={session.id} data-testid={session.id}>
          <input
            type="checkbox"
            disabled={rowSelection?.getCheckboxProps?.(session).disabled}
            readOnly
          />
          {customizeColumns([{ key: 'name' }])[0].render?.(
            undefined,
            session,
            0,
          )}
        </div>
      ))}
      <div data-testid="columns">
        {customizeColumns(
          ['name', 'sessionId', 'state', 'cpu', 'owner'].map((key) => ({
            key,
          })),
        )
          .map((column) => column.key)
          .join(',')}
      </div>
      <button
        onClick={() => rowSelection?.onChange?.(['session-1', 'session-2'], [])}
      >
        select two
      </button>
      <button onClick={() => onLabelClick?.({ key: 'team', value: 'a' })}>
        click label
      </button>
      <button onClick={() => pagination.onChange(2, 10)}>next page</button>
    </>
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

const resolveSessions = (
  environment: ReturnType<typeof createMockEnvironment>,
  ids: string[],
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        scopedSessions: {
          totalCount: 20,
          items: ids.map((id) => ({
            id,
            entityId: id,
            name: id,
            state: 'RUNNING',
            desiredState: 'RUNNING',
          })),
        },
        counts: [],
      },
    });
  });

const terminateButton = () =>
  screen.queryByRole('button', { name: 'session.TerminateSession' });

const selectTwoSessions = async () => {
  const page = renderPage();
  await resolveSessions(page.environment, ['session-1', 'session-2']);
  await userEvent.click(screen.getByRole('button', { name: 'select two' }));
  expect(terminateButton()).toBeInTheDocument();
  return page;
};

describe('ProjectAdminSessionPage selection', () => {
  afterEach(() => currentProjectStore.set('project-1'));

  it.each([
    ['a search condition is added', 'add condition'],
    ['the status switches to finished', 'session.Finished'],
    ['a label of a row is clicked', 'click label'],
  ])('is cleared when %s', async (_case, name) => {
    await selectTwoSessions();

    await userEvent.click(screen.getByText(name));

    await waitFor(() => expect(terminateButton()).not.toBeInTheDocument());
  });

  it('is cleared when the project changes', async () => {
    const { environment } = await selectTwoSessions();

    act(() => currentProjectStore.set('project-2'));
    await resolveSessions(environment, ['session-3']);

    expect(
      screen.getByRole('button', { name: 'select two' }),
    ).toBeInTheDocument();
    expect(terminateButton()).not.toBeInTheDocument();
  });

  it('is kept on the next page', async () => {
    const { environment } = await selectTwoSessions();

    await userEvent.click(screen.getByRole('button', { name: 'next page' }));
    await waitFor(() =>
      expect(latestVariables(environment)).toMatchObject({ offset: 10 }),
    );
    await resolveSessions(environment, ['session-3']);

    expect(terminateButton()).toBeInTheDocument();
  });
});

describe('ProjectAdminSessionPage termination', () => {
  beforeEach(() => {
    stubRows.shown = true;
  });
  afterEach(() => {
    stubRows.shown = false;
  });

  it.each([
    // state, desiredState, can be terminated
    ['RUNNING', 'TERMINATED', true],
    ['TERMINATING', 'TERMINATED', true],
    ['TERMINATED', 'TERMINATED', false],
    ['CANCELLED', 'TERMINATED', false],
  ])(
    'reads a %s session with desired %s as terminable: %s',
    async (state, desiredState, terminable) => {
      const { environment } = renderPage();
      await act(async () => {
        environment.mock.resolveMostRecentOperation((operation) =>
          MockPayloadGenerator.generate(operation, {
            SessionPage: () => ({
              totalCount: 1,
              items: [
                {
                  id: 'session-1',
                  entityId: 'session-1',
                  name: 'session-1',
                  state,
                  desiredState,
                },
              ],
            }),
          }),
        );
      });
      const row = within(screen.getByTestId('session-1'));

      expect(row.getByRole<HTMLInputElement>('checkbox').disabled).toBe(
        !terminable,
      );
      const action = row.getByRole('button', {
        name: 'session.TerminateSession',
      });
      expect(action.matches(':disabled, [aria-disabled="true"]')).toBe(
        !terminable,
      );
    },
  );
});
