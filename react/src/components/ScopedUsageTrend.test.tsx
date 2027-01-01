/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import ScopedUsageTrend from './ScopedUsageTrend';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  YAxis: ({ tickFormatter }: any) => (
    <span data-testid="tick">{tickFormatter(0.003)}</span>
  ),
}));

const SCOPE = { deploymentId: '22222222-2222-4222-8222-222222222222' };

// react-query notifies its observers in a timer.
const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

type Environment = ReturnType<typeof createMockEnvironment>;

const renderTrend = () => {
  const environment = createMockEnvironment();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback="loading">
          <ScopedUsageTrend scope={SCOPE} fetchKey="first" />
        </Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return environment;
};

const resolvePreset = (
  environment: Environment,
  queryTemplate = 'sum(backendai_container_utilization)',
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: { publicMetricPresets: { items: [{ queryTemplate }] } },
    });
    await tick();
  });

const series = (
  metric: string,
  valueType: string,
  values: Array<[number, string]>,
) => ({
  metric: [
    { key: 'container_metric_name', value: metric },
    { key: 'value_type', value: valueType },
  ],
  values: values.map(([timestamp, value]) => ({ timestamp, value })),
});

const resolveMetrics = (
  environment: Environment,
  result: ReadonlyArray<ReturnType<typeof series>>,
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: { scopedSessionMetric: { result } },
    });
    await tick();
  });

const failMetrics = (environment: Environment, code: string) =>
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

const drawnPoints = () =>
  screen.getAllByTestId('points').map((node) => JSON.parse(node.textContent!));

describe('ScopedUsageTrend', () => {
  it('reads the sums of the scope over the last hour in one query', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);

    expect(environment.mock.getAllOperations()).toHaveLength(1);
    const { variables } = environment.mock.getMostRecentOperation().request;
    expect(variables.scope).toEqual(SCOPE);
    expect(variables.input.query).toBe(
      'sum by (container_metric_name,value_type) (backendai_container_utilization{container_metric_name=~"cpu_util|mem",value_type=~"current|capacity"})',
    );
    const { start, end, step } = variables.input.timeRange;
    expect(Date.parse(end) - Date.parse(start)).toBe(3_600_000);
    expect(step).toBe('1m');
  });

  it('draws the cores in use and the share of the memory limit', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);
    await resolveMetrics(environment, [
      series('cpu_util', 'current', [
        [1000, '2500'],
        [1060, 'NaN'],
      ]),
      series('cpu_util', 'capacity', [[1000, '4000']]),
      series('mem', 'current', [
        [1000, '25'],
        [1060, '25'],
        [1120, '25'],
        [1180, '25'],
        [1240, '25'],
        [1300, '+Inf'],
      ]),
      // No limit at 1060, then limits that cannot be divided by.
      series('mem', 'capacity', [
        [1000, '100'],
        [1120, '0'],
        [1180, 'NaN'],
        [1240, '+Inf'],
        [1300, '100'],
      ]),
    ]);

    expect(
      screen.getByText('session.usageTrend.CpuCoresUsed'),
    ).toBeInTheDocument();
    expect(screen.getByText('session.launcher.Memory')).toBeInTheDocument();
    expect(drawnPoints()).toEqual([
      [{ timestamp: 1000, value: 2.5 }],
      [{ timestamp: 1000, value: 25 }],
    ]);
    // 3 millicores on the CPU axis; the memory axis keeps the default places.
    expect(
      screen.getAllByTestId('tick').map((node) => node.textContent),
    ).toEqual(['0.003', '<0.01%']);
  });

  it('says there are no metrics when the store has none', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);
    await resolveMetrics(environment, []);

    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();
  });

  it('says no metric store is set up, with no retry', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);
    await failMetrics(environment, 'metric-store_read_unavailable');

    expect(
      screen.getByText('session.usageTrend.StoreNotConfigured'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reads again when asked to retry a store that did not answer', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);
    await failMetrics(environment, 'metric-store_read_bad-gateway');
    expect(
      screen.getByText('session.usageTrend.QueryFailed'),
    ).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);

    await userEvent.click(screen.getByRole('button', { name: 'button.Retry' }));
    expect(environment.mock.getAllOperations()).toHaveLength(1);
    await resolveMetrics(environment, [
      series('cpu_util', 'current', [[1000, '1000']]),
    ]);

    expect(drawnPoints()).toEqual([[{ timestamp: 1000, value: 1 }]]);
  });

  it('explains a refused permission without naming a session', async () => {
    const environment = renderTrend();
    await resolvePreset(environment);
    await failMetrics(environment, 'session_read_forbidden');

    expect(
      screen.getByText('session.usageTrend.NoPermission'),
    ).toBeInTheDocument();
  });

  it('sends no query for a preset that cannot be grouped', async () => {
    const environment = renderTrend();
    await resolvePreset(
      environment,
      'sum by (value_type) (backendai_container_utilization)',
    );

    expect(screen.getByText('session.usageTrend.NoPreset')).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
