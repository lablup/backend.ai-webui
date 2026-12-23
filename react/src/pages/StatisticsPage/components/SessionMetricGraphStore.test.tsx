/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import SessionMetricGraph from './SessionMetricGraph';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { ErrorBoundary } from 'react-error-boundary';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
}));
// jsdom has no layout: the chart prints the points it was given.
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => children,
  LineChart: ({ data }: any) => (
    <output data-testid="points">{JSON.stringify(data)}</output>
  ),
  CartesianGrid: () => null,
  Legend: () => null,
  Line: () => null,
  ReferenceLine: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const START = 1_700_000_000;
const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

const setup = () => {
  const environment = createMockEnvironment();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const tree = (fetchKey: string) => (
    <QueryClientProvider client={client}>
      <RelayEnvironmentProvider environment={environment}>
        <ErrorBoundary fallback={<div>error screen</div>}>
          {['cpu_util', 'mem'].map((metricName) => (
            <SessionMetricGraph
              key={metricName}
              fetchKey={fetchKey}
              queryProps={{
                startDate: String(START),
                endDate: String(START + 600),
                queryTemplate: 'sum(backendai_container_utilization)',
                metricName,
                userId: 'user-id',
                dayDiff: 0,
              }}
            />
          ))}
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  return { environment, tree };
};

const fail = (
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

const answer = (environment: ReturnType<typeof createMockEnvironment>) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        scopedSessionMetric: {
          result: ['cpu_util', 'mem'].map((value) => ({
            metric: [{ key: 'container_metric_name', value }],
            values: [{ timestamp: START, value: '500' }],
          })),
        },
      },
    });
    await tick();
  });

describe('SessionMetricGraph', () => {
  it('sends one query for all graphs and draws the values', async () => {
    const { environment, tree } = setup();
    await act(async () => {
      render(tree('first'));
      await tick();
    });
    expect(environment.mock.getAllOperations()).toHaveLength(1);
    await answer(environment);

    expect(screen.getAllByTestId('points')).toHaveLength(2);
  });

  it.each(['metric-store_read_unavailable', 'metric-store_read_bad-gateway'])(
    'keeps the titles and shows a notice for %s, until a refresh answers',
    async (code) => {
      const { environment, tree } = setup();
      let rerender!: ReturnType<typeof render>['rerender'];
      await act(async () => {
        ({ rerender } = render(tree('first')));
        await tick();
      });
      await fail(environment, code);

      expect(
        screen.getAllByText('general.MetricStoreUnavailable'),
      ).toHaveLength(2);
      expect(screen.getByText('Cpu Util')).toBeInTheDocument();
      expect(screen.queryByText('error screen')).not.toBeInTheDocument();

      await act(async () => {
        rerender(tree('second'));
        await tick();
      });
      await answer(environment);

      expect(screen.getAllByTestId('points')).toHaveLength(2);
    },
  );

  it('leaves any other error to the error boundary', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment, tree } = setup();
    await act(async () => {
      render(tree('first'));
      await tick();
    });
    await fail(environment, 'session-metric_read_bad-request');

    expect(screen.getByText('error screen')).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
