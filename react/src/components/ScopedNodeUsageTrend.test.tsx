/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import BAIErrorBoundary from './BAIErrorBoundary';
import ScopedNodeUsageTrend from './ScopedNodeUsageTrend';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
// jsdom has no layout: the chart prints the points it was given.
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => children,
  LineChart: ({ data, children }: any) => (
    <>
      <output data-testid="points">{JSON.stringify(data)}</output>
      {children}
    </>
  ),
  CartesianGrid: () => null,
  Line: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const AGENT_SCOPE = { agentId: '33333333-3333-4333-8333-333333333333' };
const GROUP_SCOPE = { resourceGroupId: '44444444-4444-4444-8444-444444444444' };

// react-query notifies its observers in a timer.
const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

type Environment = ReturnType<typeof createMockEnvironment>;

const renderTrend = (scope: object = AGENT_SCOPE) => {
  const environment = createMockEnvironment();
  const queryClient = new QueryClient();
  const tree = (fetchKey: string) => (
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <BAIErrorBoundary resetKeys={[fetchKey]}>
          <Suspense fallback="loading">
            <ScopedNodeUsageTrend scope={scope as any} fetchKey={fetchKey} />
          </Suspense>
        </BAIErrorBoundary>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  const { rerender } = render(tree('first'));
  return {
    environment,
    refresh: (fetchKey: string) =>
      act(async () => {
        rerender(tree(fetchKey));
        await tick();
      }),
  };
};

const preset = (queryTemplate: string, targetType = 'AGENT') => ({
  queryTemplate,
  targetType,
});

const resolvePresets = (
  environment: Environment,
  cpu = [preset('cpu_template')],
  memory = [preset('mem_template')],
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        cpu: { items: cpu },
        memory: { items: memory },
      },
    });
    await tick();
  });

const series = (values: Array<[number, string]>) => ({
  result: [
    { values: values.map(([timestamp, value]) => ({ timestamp, value })) },
  ],
});

const resolveMetrics = (
  environment: Environment,
  data: Record<string, object>,
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({ data });
    await tick();
  });

const failMetrics = (environment: Environment, code: string) =>
  act(async () => {
    environment.mock.resolve(environment.mock.getMostRecentOperation(), {
      data: null,
      errors: [{ message: code, path: ['cpu'], extensions: { code } }],
    } as any);
    await tick();
  });

const variablesOf = (environment: Environment) =>
  environment.mock.getMostRecentOperation().request.variables;

const drawnPoints = () =>
  screen.getAllByTestId('points').map((node) => JSON.parse(node.textContent!));

describe('ScopedNodeUsageTrend', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['agent', AGENT_SCOPE],
    ['resource group', GROUP_SCOPE],
  ])(
    'reads the averages of the %s over the last hour in one request',
    async (_name, scope) => {
      const { environment } = renderTrend(scope);
      await resolvePresets(environment);

      expect(environment.mock.getAllOperations()).toHaveLength(1);
      const variables = variablesOf(environment);
      expect(variables.scope).toEqual(scope);
      expect(variables.cpuInput.query).toBe('avg(cpu_template)');
      expect(variables.memoryInput.query).toBe('avg(mem_template)');
      expect(variables).toMatchObject({ hasCpu: true, hasMemory: true });
      const { start, end, step } = variables.cpuInput.timeRange;
      expect(Date.parse(end) - Date.parse(start)).toBe(3_600_000);
      expect(step).toBe('1m');
    },
  );

  it('draws the CPU and memory utilization, dropping unreadable samples', async () => {
    const { environment } = renderTrend();
    await resolvePresets(environment);
    await resolveMetrics(environment, {
      cpu: series([
        [1000, '12.5'],
        [1060, 'NaN'],
      ]),
      memory: series([[1000, '40']]),
    });

    expect(
      screen.getByText('session.usageTrend.CpuUtilization'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('session.usageTrend.MemoryUtilization'),
    ).toBeInTheDocument();
    expect(drawnPoints()).toEqual([
      [{ timestamp: 1000, value: 12.5 }],
      [{ timestamp: 1000, value: 40 }],
    ]);
  });

  it('says there are no metrics when the store has none', async () => {
    const { environment } = renderTrend();
    await resolvePresets(environment);
    await resolveMetrics(environment, {
      cpu: { result: [] },
      memory: { result: [] },
    });

    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();
  });

  it('draws only what has an agent preset', async () => {
    const { environment } = renderTrend();
    await resolvePresets(
      environment,
      [preset('session_template', 'SESSION'), preset('cpu_template')],
      [preset('session_template', 'SESSION')],
    );

    const variables = variablesOf(environment);
    expect(variables.cpuInput.query).toBe('avg(cpu_template)');
    expect(variables).toMatchObject({ hasCpu: true, hasMemory: false });
    await resolveMetrics(environment, { cpu: series([[1000, '5']]) });

    expect(drawnPoints()).toEqual([[{ timestamp: 1000, value: 5 }]]);
    expect(
      screen.queryByText('session.usageTrend.MemoryUtilization'),
    ).not.toBeInTheDocument();
  });

  it('sends no query when there is no preset', async () => {
    const { environment } = renderTrend();
    await resolvePresets(environment, [], []);

    expect(screen.getByText('session.usageTrend.NoPreset')).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });

  it.each([
    ['metric-store_read_unavailable', 'StoreNotConfigured'],
    ['metric-store_read_bad-gateway', 'QueryFailed'],
    ['resource-group_read_forbidden', 'NoPermission'],
    ['agent-metric_read_too-many-requests', 'TooManyRequests'],
    ['agent-metric_read_bad-request', 'QueryRefused'],
  ])('explains %s', async (code, key) => {
    const { environment } = renderTrend();
    await resolvePresets(environment);
    await failMetrics(environment, code);

    expect(screen.getByText(`session.usageTrend.${key}`)).toBeInTheDocument();
  });

  it('recovers from an unexpected failure on the next fetch key', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment, refresh } = renderTrend();
    await resolvePresets(environment);
    await failMetrics(environment, 'api_generic_internal-error');
    expect(
      screen.getByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();

    await refresh('second');
    // The presets come from the store, so the metrics are read again at once.
    await resolveMetrics(environment, {
      cpu: series([[1000, '5']]),
      memory: { result: [] },
    });

    expect(drawnPoints()).toEqual([[{ timestamp: 1000, value: 5 }]]);
  });

  it('does not stack a read on one still running', async () => {
    const { environment, refresh } = renderTrend();
    await resolvePresets(environment);
    await refresh('second');

    const metricReads = environment.mock
      .getAllOperations()
      .filter(
        (operation) =>
          operation.request.node.params.name === 'ScopedNodeUsageTrendQuery',
      );
    expect(metricReads).toHaveLength(1);
  });
});
