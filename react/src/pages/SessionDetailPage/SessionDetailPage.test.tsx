/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { useWebUINavigate } from '../../hooks';
import SessionDetailPage from './SessionDetailPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
const { viewer } = vi.hoisted(() => ({ viewer: { isSuperAdmin: true } }));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    _config: {},
    is_superadmin: viewer.isSuperAdmin,
  }),
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'default' }),
}));
vi.mock('../../hooks/useIsProjectAgnosticPage', () => ({
  useIsProjectAgnosticPage: () => false,
}));

vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'viewer-uuid' }, vi.fn()],
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: { 'cuda.device': { human_readable_name: 'GPU' } },
  }),
}));
vi.mock('../../hooks/useIsDomainAdmin', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useIsDomainAdmin')>()),
  useEffectiveUserRole: () => 'superadmin',
}));
// jsdom has no layout: the chart prints the points it was given.
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => children,
  LineChart: ({ data }: any) => (
    <output data-testid="points">{JSON.stringify(data)}</output>
  ),
  CartesianGrid: () => null,
  Line: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

// Children with their own queries, settings or client calls.
const { stub } = vi.hoisted(() => ({
  stub: (testId: string) => async () => {
    const React = await import('react');
    return {
      default: () => React.createElement('div', { 'data-testid': testId }),
    };
  },
}));
vi.mock('../../components/AutoUpdateFetchKeyButton', () => {
  let count = 0;
  return {
    default: ({
      loading,
      onChange,
    }: {
      loading: boolean;
      onChange: (fetchKey: string) => void;
    }) => (
      <button
        type="button"
        data-loading={loading}
        onClick={() => onChange(`refresh-${++count}`)}
      >
        refresh
      </button>
    ),
  };
});
vi.mock(
  '../../components/ComputeSessionNodeItems/SessionActionButtons',
  stub('actions'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/SessionStatusBadge',
  stub('status'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/EditableSessionName',
  stub('name'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/ConnectedKernelList',
  stub('kernels'),
);
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIImageNodeSimpleTagV2: () => null,
}));

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

const BASE_PATHS = [
  '/project/default/session',
  '/project/default/admin/session',
  '/admin/session',
];

const RouterProbe = () => {
  const navigate = useWebUINavigate();
  return (
    <>
      <output data-testid="search">{useLocation().search}</output>
      <button type="button" onClick={() => navigate(-1)}>
        back
      </button>
    </>
  );
};

const renderPage = (
  sessionId = SESSION_ID,
  search = '',
  basePath = BASE_PATHS[0],
) => {
  const environment = createMockEnvironment();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter initialEntries={[`${basePath}/${sessionId}${search}`]}>
          <NuqsAdapter>
            <RouterProbe />
            <Routes>
              <Route
                path={`${basePath}/:sessionId`}
                element={
                  <Suspense fallback="loading">
                    <SessionDetailPage />
                  </Suspense>
                }
              />
            </Routes>
          </NuqsAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment };
};

const sessionPayload =
  (ownerId: string | null, overrides: Record<string, unknown> = {}) =>
  (operation: any) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({
        id: 'session-node',
        entityId: SESSION_ID,
        name: 'train-batch-01',
        state: 'RUNNING',
        sessionType: 'BATCH',
        priority: 7,
        startedAt: '2026-12-23T00:00:00Z',
        project: { entityId: 'project-id' },
        user: ownerId && { entityId: ownerId, email: 'owner@example.com' },
        resourceGroup: { name: 'gpu-group' },
        mainKernelGroup: {
          imageName: 'python:3.12',
          startupCommand: 'python train.py',
          image: null,
        },
        terminatedAt: null,
        tag: null,
        resourceAllocation: {
          requested: [
            { slotName: 'cpu', quantity: '2' },
            { slotName: 'cuda.device', quantity: '1' },
          ],
          used: [],
        },
        ...overrides,
      }),
    });

const resolveSession = (
  environment: ReturnType<typeof createMockEnvironment>,
  ownerId: string | null,
  overrides: Record<string, unknown> = {},
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation(
      sessionPayload(ownerId, overrides),
    );
  });

const TEMPLATE =
  'sum by (value_type) (backendai_container_utilization{value_type!=""})';

// react-query notifies its observers in a timer, which a busy machine can run
// after this one: wait for what an answered metrics read shows.
const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

const resolvePreset = (
  environment: ReturnType<typeof createMockEnvironment>,
  queryTemplate: string | null = TEMPLATE,
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        publicMetricPresets: {
          items: queryTemplate ? [{ queryTemplate }] : [],
        },
      },
    });
    await tick();
  });

const series = (metric: string, kernel: string, value: string) => ({
  metric: [
    { key: 'container_metric_name', value: metric },
    { key: 'backendai_kernel_id', value: kernel },
  ],
  values: [{ timestamp: 1000, value }],
});

const resolveMetrics = (
  environment: ReturnType<typeof createMockEnvironment>,
  result: ReadonlyArray<ReturnType<typeof series>>,
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: { scopedSessionMetric: { result } },
    });
    await tick();
  });

const failMetrics = (
  environment: ReturnType<typeof createMockEnvironment>,
  code: string,
) =>
  act(async () => {
    environment.mock.resolve(environment.mock.getMostRecentOperation(), {
      data: null,
      errors: [
        {
          message: code,
          path: ['scopedSessionMetric'],
          extensions: { code },
        },
      ],
    } as any);
    await tick();
  });

type Environment = ReturnType<typeof createMockEnvironment>;

const pending = (environment: Environment, name: string) =>
  environment.mock
    .getAllOperations()
    .filter((operation) => operation.request.node.params.name === name);

// The page's button comes first; a tab's table may have its own.
const refreshButton = () =>
  screen.getAllByRole('button', { name: 'refresh' })[0];
const refresh = () => userEvent.click(refreshButton());

const answerMetrics = (environment: Environment, value: string) =>
  act(async () => {
    environment.mock.resolve(
      pending(environment, 'SessionUsageTrendQuery')[0],
      {
        data: {
          scopedSessionMetric: { result: [series('mem', 'a', value)] },
        },
      },
    );
    await tick();
  });

const answerRefresh = async (
  environment: Environment,
  overrides: Record<string, unknown> = {},
) => {
  await refresh();
  await act(async () => {
    const operation = pending(environment, 'SessionDetailQuery')[0];
    environment.mock.resolve(
      operation,
      sessionPayload('viewer-uuid', overrides)(operation),
    );
    await tick();
  });
};

const failSession = (
  environment: ReturnType<typeof createMockEnvironment>,
  code: string,
) =>
  act(async () => {
    const operation = environment.mock.getMostRecentOperation();
    environment.mock.resolve(operation, {
      data: { session: null },
      errors: [
        { message: code, path: ['session'], extensions: { code } } as any,
      ],
    });
  });

describe('SessionDetailPage', () => {
  it('shows the execution info of the session', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');

    expect(screen.getByText(SESSION_ID)).toBeInTheDocument();
    expect(screen.getByText('python train.py')).toBeInTheDocument();
    expect(screen.getByText('python:3.12')).toBeInTheDocument();
    expect(screen.getByText('gpu-group')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.queryByText('session.Owner')).not.toBeInTheDocument();
    expect(screen.queryByText('session.NotInProject')).not.toBeInTheDocument();
  });

  it('shows the owner of another user’s session', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'someone-else');

    expect(screen.getByText('session.Owner')).toBeInTheDocument();
    expect(screen.getByText('owner@example.com')).toBeInTheDocument();
  });

  it('shows a dash for an owner the server does not return', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, null);

    expect(screen.getByText('session.Owner').parentElement).toHaveTextContent(
      'session.Owner-',
    );
  });

  it('keeps the selected tab in the URL, and back returns to the last one', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');

    await userEvent.click(
      screen.getByRole('button', { name: 'kernel.Kernels' }),
    );
    expect(await screen.findByTestId('kernels')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=kernels');

    await userEvent.click(screen.getByRole('button', { name: 'back' }));
    expect(await screen.findByText('python train.py')).toBeInTheDocument();
    expect(screen.queryByTestId('kernels')).not.toBeInTheDocument();
    expect(screen.getByTestId('search')).toBeEmptyDOMElement();
  });

  it('opens the tab the URL names', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=kernels');
    await resolveSession(environment, 'viewer-uuid');

    expect(screen.getByTestId('kernels')).toBeInTheDocument();
  });

  it.each(['session_read_forbidden', 'session_read_not-found'])(
    'shows a notice for %s',
    async (code) => {
      const { environment } = renderPage();
      await failSession(environment, code);

      expect(screen.getByText('session.SessionNotFound')).toBeInTheDocument();
    },
  );

  it('shows the notice for an address that is not a UUID', async () => {
    const { environment } = renderPage('not-a-uuid');
    await act(async () => {
      environment.mock.resolveMostRecentOperation({ data: {} });
    });

    expect(screen.getByText('session.SessionNotFound')).toBeInTheDocument();
  });

  it('draws the last hour of each resource, merging the kernels', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);

    const { variables } = environment.mock.getMostRecentOperation().request;
    expect(variables.scope).toEqual({ sessionId: SESSION_ID });
    expect(variables.input.query).toContain('cpu_util|mem|cuda_util|cuda_mem');
    const { start, end } = variables.input.timeRange;
    expect(Date.parse(end) - Date.parse(start)).toBe(3_600_000);

    await resolveMetrics(environment, [
      series('cpu_util', 'a', '100'),
      series('cpu_util', 'b', '40'),
      series('mem', 'a', '20'),
      series('mem', 'b', '40'),
      series('cuda_mem', 'a', '88'),
    ]);

    expect(await screen.findByText('session.launcher.CPU')).toBeInTheDocument();
    expect(screen.getByText('session.launcher.Memory')).toBeInTheDocument();
    expect(
      screen.getByText('session.usageTrend.AcceleratorMemory'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('session.usageTrend.AcceleratorUtilization'),
    ).not.toBeInTheDocument();
    // 140 % of one core over 2 slots, then the mean of the kernels.
    expect(
      screen.getAllByTestId('points').map((node) => node.textContent),
    ).toEqual(
      [70, 30, 88].map((value) => JSON.stringify([{ timestamp: 1000, value }])),
    );
  });

  it.each([
    ['metric-store_read_unavailable', 'StoreNotConfigured'],
    ['metric-store_read_bad-gateway', 'QueryFailed'],
    ['session-metric_read_bad-request', 'QueryRefused'],
    ['session_read_forbidden', 'Forbidden'],
    ['session_read_too-many-requests', 'TooManyRequests'],
  ])('shows the allocation with the reason for %s', async (code, key) => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await failMetrics(environment, code);

    expect(
      await screen.findByText(`session.usageTrend.${key}`),
    ).toBeInTheDocument();
    expect(
      screen.getByText('session.launcher.ResourceAllocation'),
    ).toBeInTheDocument();
    expect(screen.getByText('python train.py')).toBeInTheDocument();
  });

  it('shows the allocation when no preset can be used', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment, null);

    expect(screen.getByText('session.usageTrend.NoPreset')).toBeInTheDocument();
  });

  it('says a session that has not started has no metrics yet', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid', {
      state: 'PENDING',
      startedAt: null,
    });
    await resolvePreset(environment);

    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('session.launcher.ResourceAllocation'),
    ).not.toBeInTheDocument();
  });

  it('reads the hour before an ended session was terminated', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid', {
      state: 'TERMINATED',
      terminatedAt: '2026-12-23T05:00:00.000Z',
    });
    await resolvePreset(environment);

    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .timeRange,
    ).toMatchObject({
      start: '2026-12-23T04:00:00.000Z',
      end: '2026-12-23T05:00:00.000Z',
    });
    await resolveMetrics(environment, []);
    expect(
      await screen.findByText('session.usageTrend.NoMetricsInRange'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('session.usageTrend.HourBeforeEnd'),
    ).toBeInTheDocument();
  });

  it('recovers on the next refresh from a failed read', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await act(async () => {
      environment.mock.reject(
        pending(environment, 'SessionUsageTrendQuery')[0],
        new Error('network'),
      );
      await tick();
    });
    expect(
      await screen.findByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();

    await answerRefresh(environment);
    await answerMetrics(environment, '20');

    expect(
      screen.queryByRole('heading', { name: 'errorBoundary.Title' }),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":20'),
    );
  });

  it('shows the refreshed session while the metrics do not answer', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await answerMetrics(environment, '20');

    await answerRefresh(environment, { priority: 42 });

    expect(screen.getByText('42')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":20'),
    );
    // The read in flight is not repeated by the next refresh.
    expect(pending(environment, 'SessionUsageTrendQuery')).toHaveLength(1);
    await answerRefresh(environment, { priority: 43 });
    expect(screen.getByText('43')).toBeInTheDocument();
    expect(pending(environment, 'SessionUsageTrendQuery')).toHaveLength(1);
  });

  it('reads the metrics once a waiting session starts', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid', {
      state: 'PENDING',
      startedAt: null,
    });
    await resolvePreset(environment);
    expect(pending(environment, 'SessionUsageTrendQuery')).toHaveLength(0);

    await answerRefresh(environment);
    // Nothing read before the start stands in for the running session.
    expect(
      screen.queryByText('session.usageTrend.NoMetricsYet'),
    ).not.toBeInTheDocument();
    await answerMetrics(environment, '20');

    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":20'),
    );
  });

  it('reads an ended session once, unless the read was refused', async () => {
    const { environment } = renderPage();
    const ended = {
      state: 'TERMINATED',
      terminatedAt: '2026-12-23T05:00:00.000Z',
    };
    await resolveSession(environment, 'viewer-uuid', ended);
    await resolvePreset(environment);
    await failMetrics(environment, 'metric-store_read_unavailable');

    await answerRefresh(environment, ended);
    await answerMetrics(environment, '20');
    await screen.findByTestId('points');
    await answerRefresh(environment, ended);

    expect(pending(environment, 'SessionUsageTrendQuery')).toHaveLength(0);
    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":20'),
    );
  });

  it('leaves the values that are not finite out of the graph', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await resolveMetrics(environment, [
      series('mem', 'a', '20'),
      series('mem', 'b', 'NaN'),
      series('mem', 'c', '+Inf'),
      {
        ...series('mem', 'a', 'NaN'),
        values: [{ timestamp: 1060, value: 'NaN' }],
      },
    ]);

    await waitFor(() =>
      expect(screen.getByTestId('points').textContent).toBe(
        JSON.stringify([{ timestamp: 1000, value: 20 }]),
      ),
    );
  });

  it('reads again when the card comes back after a failed first read', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await act(async () => {
      environment.mock.reject(
        pending(environment, 'SessionUsageTrendQuery')[0],
        new Error('network'),
      );
      await tick();
    });
    await screen.findByRole('heading', { name: 'errorBoundary.Title' });

    await userEvent.click(
      screen.getByRole('button', { name: 'kernel.Kernels' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'session.Overview' }),
    );
    await answerMetrics(environment, '20');

    expect(
      screen.queryByRole('heading', { name: 'errorBoundary.Title' }),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":20'),
    );
  });

  it('recovers on the next refresh from a refresh that failed', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await resolvePreset(environment);
    await answerMetrics(environment, '20');

    await answerRefresh(environment);
    await act(async () => {
      environment.mock.reject(
        pending(environment, 'SessionUsageTrendQuery')[0],
        new Error('network'),
      );
      await tick();
    });
    expect(
      await screen.findByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();

    await answerRefresh(environment);
    await answerMetrics(environment, '30');

    expect(
      screen.queryByRole('heading', { name: 'errorBoundary.Title' }),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('points')).toHaveTextContent('"value":30'),
    );
  });

  const attempt = (attempts: number) => ({
    id: `history-${attempts}`,
    category: 'STATE',
    phase: 'PENDING',
    result: 'FAILURE',
    message: `no agent ${attempts}`,
    attempts,
    errorCode: null,
    actor: null,
    fromState: null,
    toState: 'PENDING',
    createdAt: '2026-12-23T00:40:02Z',
    updatedAt: '2026-12-23T00:40:02Z',
  });

  const answer = (
    environment: Environment,
    name: string,
    mocks: Record<string, () => unknown>,
  ) =>
    act(async () => {
      const operation = pending(environment, name)[0];
      environment.mock.resolve(
        operation,
        MockPayloadGenerator.generate(operation, mocks),
      );
      await tick();
    });

  const answerHistory = (environment: Environment, attempts: number[]) =>
    answer(environment, 'SessionSchedulingHistoryTableQuery', {
      TransitionHistoryPage: () => ({
        totalCount: attempts.length,
        items: attempts.map(attempt),
      }),
    });

  const failRead = (environment: Environment, name: string) =>
    act(async () => {
      environment.mock.reject(pending(environment, name)[0], new Error(name));
      await tick();
    });

  const openTab = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));

  const errorTitle = () =>
    screen.queryByRole('heading', { name: 'errorBoundary.Title' });

  it.each([
    ['scheduling-history', 'SessionSchedulingHistoryTableQuery'],
    ['linked-items', 'SessionLinkedItemsQuery'],
    ['audit-log', 'ScopedAuditLogQuery'],
  ])('opens ?tab=%s and reads its data', async (tab, queryName) => {
    const { environment } = renderPage(SESSION_ID, `?tab=${tab}`);
    await resolveSession(environment, 'viewer-uuid');

    expect(pending(environment, queryName)).toHaveLength(1);
    expect(pending(environment, 'SessionUsageTrendQuery')).toHaveLength(0);
  });

  it('shows the time, attempt and message of each scheduling attempt', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');
    await openTab('session.SchedulingHistory');
    await answerHistory(environment, [1, 2]);

    expect(screen.getByTestId('search')).toHaveTextContent(
      '?tab=scheduling-history',
    );
    expect(screen.getByText('no agent 1')).toBeInTheDocument();
    expect(screen.getByText('no agent 2')).toBeInTheDocument();
    expect(screen.getAllByText(/Dec 23, 2026/).length).toBeGreaterThan(0);
    expect(
      screen
        .getAllByRole('columnheader')
        .map((header) => header.textContent?.trim()),
    ).toEqual(
      [
        'UpdatedAt',
        'Phase',
        'Result',
        'Attempts',
        'Message',
        'CreatedAt',
        'Category',
        'From',
        'To',
        'ErrorCode',
        'Actor',
      ].map((key) => `comp:BAISchedulingHistoryNodes.${key}`),
    );
  });

  it('keeps the history and refreshes the header while the reread is slow', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=scheduling-history');
    await resolveSession(environment, 'someone-else');
    await answerHistory(environment, [1]);

    await answerRefresh(environment, {
      user: { entityId: 'someone-else', email: 'renamed@example.com' },
    });

    expect(screen.getByText('renamed@example.com')).toBeInTheDocument();
    expect(refreshButton()).toHaveAttribute('data-loading', 'false');
    expect(screen.getByText('no agent 1')).toBeInTheDocument();
    await answerHistory(environment, [1, 2]);
    expect(screen.getByText('no agent 2')).toBeInTheDocument();
  });

  it.each([
    [
      'session.SchedulingHistory',
      'SessionSchedulingHistoryTableQuery',
      { TransitionHistoryPage: () => ({ totalCount: 0, items: [] }) },
    ],
    [
      'session.LinkedItems',
      'SessionLinkedItemsQuery',
      { Session: () => ({ id: 'session-node' }) },
    ],
  ])(
    'recovers the %s tab from a failed read by refresh and by reopening',
    async (tabName, queryName, mocks) => {
      const { environment } = renderPage();
      await resolveSession(environment, 'viewer-uuid');

      await openTab(tabName);
      await failRead(environment, queryName);
      expect(errorTitle()).toBeInTheDocument();

      await openTab('kernel.Kernels');
      await openTab(tabName);
      expect(errorTitle()).not.toBeInTheDocument();
      await failRead(environment, queryName);
      expect(errorTitle()).toBeInTheDocument();

      await answerRefresh(environment);
      await answer(environment, queryName, mocks);
      expect(errorTitle()).not.toBeInTheDocument();
    },
  );

  const answerLinked = (
    environment: Environment,
    session: Record<string, unknown>,
  ) =>
    act(async () => {
      environment.mock.resolve(
        pending(environment, 'SessionLinkedItemsQuery')[0],
        { data: { session: { id: 'session-node', ...session } } },
      );
      await tick();
    });

  const mount = (fieldId: string, vfolder: unknown, destination: string) => ({
    id: fieldId,
    fieldId,
    vfolder,
    mountDestination: destination,
    mountPermission: 'READ_ONLY',
  });

  it.each(BASE_PATHS)(
    'links the folder, deployment and dependency under %s',
    async (basePath) => {
      const { environment } = renderPage(
        SESSION_ID,
        '?tab=linked-items',
        basePath,
      );
      await resolveSession(environment, 'viewer-uuid');
      await answerLinked(environment, {
        mainKernelGroup: {
          id: 'group-1',
          vfolderMounts: {
            totalCount: 101,
            items: [
              mount(
                'm1',
                { id: 'vf-1', entityId: 'folder-1', name: 'dataset' },
                '/home/work/dataset',
              ),
              mount('m2', null, '/home/work/private'),
            ],
          },
        },
        replica: {
          id: 'replica-1',
          deploymentId: 'deployment-1',
          revision: {
            id: 'revision-1',
            deployment: { id: 'd-1', name: 'llm-serving' },
          },
        },
        dependencies: [
          { id: 's-dep-1', entityId: 'dep-1', name: 'prepare-data' },
        ],
        dependencyIds: ['dep-1', 'dep-hidden'],
      });

      expect(screen.getByText('/home/work/private')).toBeInTheDocument();
      expect(screen.getByText('dep-hidden')).toBeInTheDocument();
      expect(
        screen.getByText('session.LinkedFoldersTruncated'),
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'llm-serving' })).toHaveAttribute(
        'href',
        `${basePath.replace(/session$/, 'deployments')}/deployment-1`,
      );
      expect(
        screen.getByRole('link', { name: 'prepare-data' }),
      ).toHaveAttribute('href', `${basePath}/dep-1`);

      await userEvent.click(screen.getByRole('link', { name: 'dataset' }));
      expect(screen.getByTestId('search')).toHaveTextContent(
        '?tab=linked-items&folder=folder-1',
      );
    },
  );

  it.each([
    ['/admin/session', false, null],
    [
      '/project/default/admin/session',
      false,
      '/project/default/admin/deployments/deployment-1',
    ],
    ['/admin/session', true, '/admin/deployments/deployment-1'],
  ])(
    'names the deployment under %s for superadmin=%s',
    async (basePath, isSuperAdmin, href) => {
      viewer.isSuperAdmin = isSuperAdmin;
      const { environment } = renderPage(
        SESSION_ID,
        '?tab=linked-items',
        basePath,
      );
      await resolveSession(environment, 'viewer-uuid');
      await answerLinked(environment, {
        mainKernelGroup: null,
        replica: {
          id: 'replica-1',
          deploymentId: 'deployment-1',
          revision: {
            id: 'revision-1',
            deployment: { id: 'd-1', name: 'llm-serving' },
          },
        },
        dependencies: [],
        dependencyIds: [],
      });

      expect(screen.getByText('llm-serving')).toBeInTheDocument();
      expect(
        screen
          .queryByRole('link', { name: 'llm-serving' })
          ?.getAttribute('href') ?? null,
      ).toBe(href);
      viewer.isSuperAdmin = true;
    },
  );

  it('says when nothing is linked to the session', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=linked-items');
    await resolveSession(environment, 'viewer-uuid');
    await answerLinked(environment, {
      mainKernelGroup: {
        id: 'group-1',
        vfolderMounts: { totalCount: 0, items: [] },
      },
      replica: null,
      dependencies: [],
      dependencyIds: [],
    });

    expect(screen.getByText('session.NoLinkedItems')).toBeInTheDocument();
  });

  it('reads the audit log of the session again on a page refresh', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=audit-log');
    await resolveSession(environment, 'viewer-uuid');
    expect(
      pending(environment, 'ScopedAuditLogQuery')[0].request.variables.target,
    ).toEqual({ entity: { type: 'session', id: SESSION_ID } });
    // `loadQuery` sends its variables without the defaults the operation
    // descriptor has, so the request is matched by the query alone.
    const read = () => pending(environment, 'ScopedAuditLogQuery')[0];
    await act(async () => {
      environment.mock.reject(read().request.node, new Error('network'));
      await tick();
    });
    expect(errorTitle()).toBeInTheDocument();

    await answerRefresh(environment);
    await act(async () => {
      const operation = pending(environment, 'ScopedAuditLogQuery').at(-1)!;
      environment.mock.resolve(
        operation.request.node,
        MockPayloadGenerator.generate(operation, {
          AuditLogPage: () => ({ totalCount: 0, items: [] }),
        }),
      );
      await tick();
    });
    expect(errorTitle()).not.toBeInTheDocument();
  });

  const auditReads = (environment: Environment) =>
    pending(environment, 'ScopedAuditLogQuery');
  const answerAudit = (environment: Environment) =>
    act(async () => {
      const operation = auditReads(environment).at(-1)!;
      environment.mock.resolve(
        operation.request.node,
        MockPayloadGenerator.generate(operation, {
          AuditLogPage: () => ({
            totalCount: 25,
            // No requester, so no user search follows.
            items: [{ id: 'log-1', triggeredBy: null }],
          }),
        }),
      );
      await tick();
    });
  const busyTable = () => document.querySelector('[aria-busy="true"]');

  it('rereads the audit log on refresh without dimming the current page', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=audit-log');
    await resolveSession(environment, 'someone-else');
    await answerAudit(environment);

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
    expect(busyTable()).toBeInTheDocument();
    await answerAudit(environment);
    expect(busyTable()).not.toBeInTheDocument();

    await answerRefresh(environment);
    expect(auditReads(environment).at(-1)!.request.variables.offset).toBe(10);
    expect(busyTable()).not.toBeInTheDocument();

    // The header of the next refresh does not wait for that read.
    await answerRefresh(environment, {
      user: { entityId: 'someone-else', email: 'renamed@example.com' },
    });
    expect(screen.getByText('renamed@example.com')).toBeInTheDocument();
    expect(refreshButton()).toHaveAttribute('data-loading', 'false');
  });
});
