/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import {
  SERVING_METRICS,
  pickServingMetricPreset,
} from '../helper/servingMetrics';
import DeploymentMetricsCard from './DeploymentMetricsCard';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string, values?: { metric?: string }) =>
        values?.metric ? `${key}: ${values.metric}` : key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

let currentUserRole = 'superadmin';
vi.mock('../../../hooks/backendai', () => ({
  useCurrentUserRole: () => currentUserRole,
}));

vi.mock('../../../components/PrometheusQueryPresetEditorModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      props.open
        ? React.createElement(
            'button',
            {
              'data-testid': 'preset-editor',
              'data-metric': props.initialValues?.metricName,
              'data-template': props.initialValues?.queryTemplate,
              'data-filter-labels': props.initialValues?.filterLabels?.join(),
              onClick: () => props.onRequestClose(true),
            },
            'save preset',
          )
        : null,
  };
});

const DEPLOYMENT_ID = '01a29300-9be0-7160-874b-06b2465b2c0f';
// 10:00:10 UTC: the last hour, in 30 s steps, starts at 09:00:00.
const NOW = Date.parse('2026-12-21T10:00:10.000Z');
const KV_CACHE = 'vllm:gpu_cache_usage_perc';
const RUNNING = 'vllm:num_requests_running';
const WAITING = 'vllm:num_requests_waiting';
const SUCCESS = 'vllm:request_success_total';
const LATENCY = 'vllm:e2e_request_latency_seconds';

const preset = (
  entityId: string,
  metricName: string,
  queryTemplate: string,
  rank: number,
  timeWindow: string | null = null,
) => ({
  node: {
    id: btoa(`QueryDefinition:${entityId}`),
    entityId,
    rank,
    metricName,
    queryTemplate,
    timeWindow,
    options: { filterLabels: ['deployment_id'] },
  },
});
const gauge = (aggregation: string, metricName: string) =>
  `${aggregation} by (\${{group_by}})(${metricName}{\${{labels}}})`;
const rate = (aggregation: string, metricName: string) =>
  `${aggregation} by (\${{group_by}})(rate(${metricName}{\${{labels}}}[\${{window}}]))`;

const SEEDED_PRESETS = [
  preset('kv-avg', KV_CACHE, gauge('avg', KV_CACHE), 500),
  preset('kv-max', KV_CACHE, gauge('max', KV_CACHE), 510),
  preset('running-max', RUNNING, gauge('max', RUNNING), 320),
  preset('running-sum', RUNNING, gauge('sum', RUNNING), 300),
  preset('waiting-sum', WAITING, gauge('sum', WAITING), 400),
  preset('success-sum', SUCCESS, rate('sum', SUCCESS), 600, '5m'),
  preset(
    'latency-avg',
    LATENCY,
    `avg by (\${{group_by}})(rate(${LATENCY}_sum{\${{labels}}}[\${{window}}]) / rate(${LATENCY}_count{\${{labels}}}[\${{window}}]))`,
    700,
    '5m',
  ),
];

const series = (...values: Array<string>) => ({
  status: 'success',
  result: [
    {
      metric: [{ key: 'deployment_id', value: DEPLOYMENT_ID }],
      values: values.map((value, index) => ({
        timestamp: NOW / 1000 - 60 + index * 30,
        value,
      })),
    },
  ],
});
const NO_SERIES = { status: 'success', result: [] };
const ALIASES = [
  'kvCache',
  'running',
  'waiting',
  'successRate',
  'latency',
] as const;

// The chart draws its svg once its container has a width.
class SizedResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe() {
    queueMicrotask(() =>
      this.callback(
        [{ contentRect: { width: 640, height: 200 } } as ResizeObserverEntry],
        this as unknown as ResizeObserver,
      ),
    );
  }
  unobserve() {}
  disconnect() {}
}

let environment: RelayMockEnvironment;
let resultQueryVariables: Record<string, unknown> | undefined;

const renderCard = ({
  search = '',
  presets = SEEDED_PRESETS,
  results,
}: {
  search?: string;
  presets?: ReadonlyArray<ReturnType<typeof preset>>;
  /** The response to the result query, given the aliases it asked for. */
  results?: (included: ReadonlyArray<string>) => Record<string, unknown>;
} = {}) => {
  environment = createMockEnvironment();
  resultQueryVariables = undefined;
  environment.mock.queueOperationResolver(() => ({
    data: { prometheusQueryPresets: { edges: presets } },
  }));
  environment.mock.queueOperationResolver((operation) => {
    resultQueryVariables = operation.request.variables;
    const included = ALIASES.filter(
      (alias) => operation.request.variables[`${alias}On`],
    );
    return results
      ? (results(included) as any)
      : {
          data: Object.fromEntries(included.map((alias) => [alias, NO_SERIES])),
        };
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={search}>
        <Suspense fallback={null}>
          <DeploymentMetricsCard deploymentId={DEPLOYMENT_ID} />
        </Suspense>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
};

const resultVariables = async () => {
  await waitFor(() => expect(resultQueryVariables).toBeDefined());
  return resultQueryVariables;
};

describe('DeploymentMetricsCard (#12052)', () => {
  beforeEach(() => {
    currentUserRole = 'superadmin';
    vi.spyOn(Date, 'now').mockReturnValue(NOW);
    vi.stubGlobal('ResizeObserver', SizedResizeObserver);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('runs one preset per metric for this deployment only, over the last hour', async () => {
    renderCard();

    expect(await resultVariables()).toEqual({
      timeRange: {
        start: '2026-12-21T09:00:00.000Z',
        end: '2026-12-21T10:00:00.000Z',
        step: '30s',
      },
      options: {
        filterLabels: [{ key: 'deployment_id', value: DEPLOYMENT_ID }],
        groupLabels: [],
      },
      // The chart's aggregation wins over a lower rank (`kv-avg`, `running-max`).
      kvCacheOn: true,
      kvCacheId: 'kv-max',
      kvCacheWindow: null,
      runningOn: true,
      runningId: 'running-sum',
      runningWindow: null,
      waitingOn: true,
      waitingId: 'waiting-sum',
      waitingWindow: null,
      successRateOn: true,
      successRateId: 'success-sum',
      successRateWindow: null,
      latencyOn: true,
      latencyId: 'latency-avg',
      latencyWindow: null,
    });
  });

  it('reads the range from `mtRange` and widens a rate to its step', async () => {
    renderCard({ search: '?mtRange=now-7d' });

    // Seven days in 120 points: 5040 s steps, longer than the presets' 5m.
    expect(await resultVariables()).toMatchObject({
      timeRange: { step: '5040s' },
      kvCacheWindow: null,
      successRateWindow: '5040s',
      latencyWindow: '5040s',
    });
  });

  it('falls back to the last hour for a range it cannot read', async () => {
    renderCard({ search: '?mtRange=yesterday' });

    expect(await resultVariables()).toMatchObject({
      timeRange: { step: '30s' },
    });
  });

  it('says which metric has no preset, and charts the others', async () => {
    renderCard({
      presets: SEEDED_PRESETS.filter(
        ({ node }) => ![KV_CACHE, WAITING].includes(node.metricName),
      ),
      results: (included) => ({
        data: Object.fromEntries(
          included.map((alias) => [alias, series('1', '2', '3')]),
        ),
      }),
    });

    expect(
      await screen.findByText(`deployment.metrics.NoPresetFor: ${KV_CACHE}`),
    ).toBeInTheDocument();
    expect(screen.getByText('deployment.metrics.NoPreset')).toBeInTheDocument();
    // The requests chart still draws the running line.
    expect(
      screen.getByText(`deployment.metrics.NoPresetFor: ${WAITING}`),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'deployment.metrics.Requests' }),
    ).toBeInTheDocument();
    // A chart of two metrics names the line it drew.
    expect(screen.getByText('deployment.metrics.Running')).toBeInTheDocument();
    const variables = await resultVariables();
    expect(variables).toMatchObject({ kvCacheOn: false, waitingOn: false });
  });

  it('still offers the missing preset of a two-metric chart that has no data', async () => {
    renderCard({
      presets: SEEDED_PRESETS.filter(({ node }) => node.metricName !== WAITING),
    });

    expect(
      await screen.findByText(`deployment.metrics.NoPresetFor: ${WAITING}`),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'prometheusQueryPreset.CreatePreset',
      }),
    ).toBeInTheDocument();
  });

  it('says so when this deployment reports no series, instead of an empty axis', async () => {
    renderCard();

    expect(
      await screen.findAllByText('deployment.metrics.NoData'),
    ).toHaveLength(4);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('draws the lines a preset returns', async () => {
    renderCard({
      results: (included) => ({
        data: {
          ...Object.fromEntries(included.map((alias) => [alias, NO_SERIES])),
          kvCache: series('0.25', '0.5', 'NaN'),
        },
      }),
    });

    expect(
      await screen.findByRole('img', {
        name: 'deployment.metrics.KvCacheUsage',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('deployment.metrics.NoData')).toHaveLength(3);
  });

  it('shows a failed metric in its own chart', async () => {
    renderCard({
      results: (included) => ({
        data: {
          ...Object.fromEntries(included.map((alias) => [alias, NO_SERIES])),
          latency: null,
        },
        errors: [
          {
            message: 'Failed to get metric',
            path: ['latency'],
            extensions: { code: 'internal_error' },
          },
        ],
      }),
    });

    expect(
      await screen.findByText('deployment.metrics.LoadFailed'),
    ).toBeInTheDocument();
    expect(screen.getByText('Failed to get metric')).toBeInTheDocument();
    expect(screen.getAllByText('deployment.metrics.NoData')).toHaveLength(3);
  });

  it('explains once that running a preset needs the superadmin or monitor role', async () => {
    renderCard({
      results: (included) => ({
        data: Object.fromEntries(included.map((alias) => [alias, null])),
        errors: included.map((alias) => ({
          message: 'Insufficient privilege.',
          path: [alias],
          extensions: { code: 'user_auth_forbidden' },
        })),
      }),
    });

    expect(
      await screen.findByText('deployment.metrics.NoPermission'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('deployment.metrics.NoPermissionDescription'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.metrics.KvCacheUsage'),
    ).not.toBeInTheDocument();
  });

  it('lets a superadmin create the missing preset, prefilled, and charts it once saved', async () => {
    renderCard({
      presets: SEEDED_PRESETS.filter(
        ({ node }) => node.metricName !== KV_CACHE,
      ),
    });
    // The list refetch after the save, and the result query that follows it.
    environment.mock.queueOperationResolver(() => ({
      data: { prometheusQueryPresets: { edges: SEEDED_PRESETS } },
    }));
    environment.mock.queueOperationResolver((operation) => {
      resultQueryVariables = operation.request.variables;
      return {
        data: Object.fromEntries(ALIASES.map((alias) => [alias, NO_SERIES])),
      } as any;
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'prometheusQueryPreset.CreatePreset',
      }),
    );
    const editor = await screen.findByTestId('preset-editor');
    expect(editor).toHaveAttribute('data-metric', KV_CACHE);
    expect(editor).toHaveAttribute('data-filter-labels', 'deployment_id');

    fireEvent.click(editor);

    await waitFor(() =>
      expect(resultQueryVariables).toMatchObject({ kvCacheOn: true }),
    );
    expect(
      screen.queryByRole('button', {
        name: 'prometheusQueryPreset.CreatePreset',
      }),
    ).not.toBeInTheDocument();
  });

  it('offers no create button to a viewer who is not a superadmin', async () => {
    currentUserRole = 'admin';
    renderCard({
      presets: SEEDED_PRESETS.filter(
        ({ node }) => node.metricName !== KV_CACHE,
      ),
    });

    expect(
      await screen.findByText(`deployment.metrics.NoPresetFor: ${KV_CACHE}`),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'prometheusQueryPreset.CreatePreset',
      }),
    ).not.toBeInTheDocument();
  });

  it.each(Object.entries(SERVING_METRICS))(
    'prefills a %s preset that its own chart picks',
    (_key, metric) => {
      const { metricName, queryTemplate, filterLabels } = metric.presetPrefill;
      const created = {
        rank: 0,
        metricName,
        queryTemplate,
        options: { filterLabels: filterLabels ?? [] },
      };

      expect(pickServingMetricPreset([created], metric)).toBe(created);
    },
  );
});
