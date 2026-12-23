/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import NodeGpuUtilizationPanel from './NodeGpuUtilizationPanel';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, within } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
vi.mock('../DashboardResourceGroups', () => ({
  useDashboardResourceGroups: () => ({ defaultResourceGroup: 'rg' }),
}));
// The header link needs the app router.
vi.mock('../PanelDetailLinkButton', () => ({ default: () => null }));
vi.mock('../ResourceChartPanel', () => ({ ChartBox: () => <div>chart</div> }));

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

const PRESET = {
  id: 'preset-id',
  metricName: 'backendai_device_utilization',
  queryTemplate:
    'avg(backendai_device_utilization{device_metric_name="cuda_util",{labels}}[{window}])',
  timeWindow: '5m',
  targetType: 'SESSION',
  rank: 0,
  groupLabels: [],
};

const renderPanel = async (presets: Array<typeof PRESET> = [PRESET]) => {
  const environment = createMockEnvironment();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(
      <QueryClientProvider client={client}>
        <RelayEnvironmentProvider environment={environment}>
          <NodeGpuUtilizationPanel
            panel={{
              id: 'panel-id',
              key: 'nodeGpuUtilization',
              columnSpan: 2,
              rowSpan: 3,
            }}
            scope={{
              kind: 'projects',
              projectIds: 'all',
              domain: { id: 'domain-id', name: 'default' },
            }}
            vars={{
              range: 'now-1h',
              timeRange: {
                after: '2026-01-01T00:00:00.000Z',
                before: '2026-01-01T01:00:00.000Z',
              },
              refreshedAt: Date.parse('2026-01-01T01:00:00.000Z'),
              currentProjectId: null,
              resourceGroup: 'rg',
            }}
            fetchKey="first"
            manualFetchKey="first"
            isRefetching={false}
            queryRefs={{}}
            onRefresh={() => {}}
          />
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    await tick();
  });
  await act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: { publicMetricPresets: { items: presets } },
    });
    await tick();
  });
  return { environment, view };
};

const resolve = (
  environment: ReturnType<typeof createMockEnvironment>,
  response: object,
) =>
  act(async () => {
    environment.mock.resolve(
      environment.mock.getMostRecentOperation(),
      response as any,
    );
    await tick();
  });

const failure = (code: string) => ({
  data: null,
  errors: [
    { message: code, path: ['scopedSessionMetric'], extensions: { code } },
  ],
});

const metric = (values: Array<{ timestamp: number; value: string }>) => ({
  data: {
    scopedSessionMetric: {
      status: 'success',
      result: values.length
        ? [{ metric: [{ key: 'instance', value: 'agent-1' }], values }]
        : [],
    },
  },
});

describe('NodeGpuUtilizationPanel', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(['metric-store_read_unavailable', 'metric-store_read_bad-gateway'])(
    'shows a notice without the error state for %s',
    async (code) => {
      const { environment } = await renderPanel();
      await resolve(environment, failure(code));

      expect(
        screen.getByText('general.MetricStoreUnavailable'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('dashboard.card.NodeGpuUtilization'),
      ).toBeInTheDocument();
    },
  );

  it('draws the chart for a normal answer', async () => {
    const { environment } = await renderPanel();
    await resolve(
      environment,
      metric([{ timestamp: 1767225600, value: '40' }]),
    );

    expect(screen.getByText('chart')).toBeInTheDocument();
  });

  it('keeps the empty state for an answer with no series', async () => {
    const { environment } = await renderPanel();
    await resolve(environment, metric([]));

    expect(
      screen.getByText('dashboard.card.NoGpuUtilizationData'),
    ).toBeInTheDocument();
  });

  it('shows the permission notice for a refusal', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment } = await renderPanel();
    await resolve(environment, failure('session_read_forbidden'));

    expect(
      screen.getByTestId('dashboard-card-permission-notice'),
    ).toBeInTheDocument();
  });

  it('keeps the error state for any other error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment, view } = await renderPanel();
    await resolve(environment, failure('session-metric_read_bad-request'));
    // Earlier empty states stay in the screen reader's live region.

    expect(
      within(view.container).queryByText('general.MetricStoreUnavailable'),
    ).not.toBeInTheDocument();
    expect(within(view.container).queryByText('chart')).not.toBeInTheDocument();
    expect(
      within(view.container).queryByText('dashboard.card.NoGpuUtilizationData'),
    ).not.toBeInTheDocument();
  });

  it('keeps the preset notice without a preset', async () => {
    await renderPanel([]);

    expect(
      screen.getByText('dashboard.card.NoGpuUtilizationPreset'),
    ).toBeInTheDocument();
  });
});
