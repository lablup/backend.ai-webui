/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  SERVING_METRICS,
  durationSeconds,
  formatSeconds,
  pickServingMetricPreset,
  servingMetricTimeWindow,
  toServingMetricLines,
} from './servingMetrics';

const BY_DEPLOYMENT = {
  filterLabels: ['deployment_id'],
  groupLabels: ['deployment_id'],
};

const preset = (
  id: string,
  metricName: string,
  queryTemplate: string,
  rank: number,
  options: { filterLabels: Array<string> } = BY_DEPLOYMENT,
) => ({ id, metricName, queryTemplate, rank, options });

const gauge = (aggregation: string, metricName: string) =>
  `${aggregation} by (\${{group_by}})(${metricName}{\${{labels}}})`;

describe('pickServingMetricPreset', () => {
  it("prefers the chart's aggregation over a lower rank", () => {
    const picked = pickServingMetricPreset(
      [
        preset('avg', 'vllm:gpu_cache_usage_perc', gauge('avg', 'x'), 500),
        preset('max', 'vllm:gpu_cache_usage_perc', gauge('max', 'x'), 510),
        preset('min', 'vllm:gpu_cache_usage_perc', gauge('min', 'x'), 520),
      ],
      SERVING_METRICS.kvCache,
    );
    expect(picked?.id).toBe('max');
  });

  it('takes the lowest rank among presets with the same aggregation', () => {
    const picked = pickServingMetricPreset(
      [
        preset('later', 'vllm:num_requests_running', gauge('sum', 'x'), 350),
        preset('first', 'vllm:num_requests_running', gauge('sum', 'x'), 300),
      ],
      SERVING_METRICS.running,
    );
    expect(picked?.id).toBe('first');
  });

  it('falls back to another aggregation of the same metric', () => {
    const picked = pickServingMetricPreset(
      [
        preset('max', 'vllm:num_requests_waiting', gauge('max', 'x'), 420),
        preset('avg', 'vllm:num_requests_waiting', gauge('avg', 'x'), 410),
      ],
      SERVING_METRICS.waiting,
    );
    expect(picked?.id).toBe('avg');
  });

  it('reads the template, not the name: `sum_over_time` is not `sum`', () => {
    const picked = pickServingMetricPreset(
      [
        preset(
          'max',
          'vllm:num_requests_running',
          'max by (${{group_by}})(x{${{labels}}})',
          710,
        ),
        preset(
          'over-time',
          'vllm:num_requests_running',
          'sum_over_time(x{${{labels}}}[${{window}}])',
          100,
        ),
      ],
      SERVING_METRICS.running,
    );
    expect(picked?.id).toBe('over-time');
  });

  it('skips a preset that cannot be narrowed to one deployment', () => {
    const presets = [
      preset('other-label', 'vllm:num_requests_running', gauge('sum', 'x'), 1, {
        filterLabels: ['project'],
      }),
      preset(
        'no-labels',
        'vllm:num_requests_running',
        'sum(vllm:num_requests_running)',
        2,
      ),
      preset('other-metric', 'vllm:num_requests_waiting', gauge('sum', 'x'), 3),
    ];
    expect(pickServingMetricPreset(presets, SERVING_METRICS.running)).toBe(
      null,
    );
  });

  it('charts the success counter only as a rate', () => {
    const presets = [
      preset(
        'raw',
        'vllm:request_success_total',
        gauge('sum', 'vllm:request_success_total'),
        1,
      ),
      preset(
        'rate',
        'vllm:request_success_total',
        'sum by (${{group_by}})(rate(vllm:request_success_total{${{labels}}}[${{window}}]))',
        600,
      ),
    ];
    expect(
      pickServingMetricPreset(presets, SERVING_METRICS.successRate)?.id,
    ).toBe('rate');
    expect(
      pickServingMetricPreset(presets.slice(0, 1), SERVING_METRICS.successRate),
    ).toBe(null);
  });
});

describe('pickServingMetricPreset for the charts with a special reading', () => {
  it('charts the latency only from a mean of its sum over its count', () => {
    const presets = [
      preset(
        'cumulative',
        'vllm:e2e_request_latency_seconds',
        'avg(vllm:e2e_request_latency_seconds_sum{${{labels}}})',
        900,
      ),
      preset(
        'mean',
        'vllm:e2e_request_latency_seconds',
        SERVING_METRICS.latency.presetPrefill.queryTemplate,
        1000,
      ),
    ];
    expect(pickServingMetricPreset(presets, SERVING_METRICS.latency)?.id).toBe(
      'mean',
    );
    expect(
      pickServingMetricPreset(presets.slice(0, 1), SERVING_METRICS.latency),
    ).toBe(null);
  });

  it("reads the KV cache usage under the metric's newer name too", () => {
    const presets = [
      preset(
        'renamed',
        'vllm:kv_cache_usage_perc',
        gauge('max', 'vllm:kv_cache_usage_perc'),
        1,
      ),
    ];
    expect(pickServingMetricPreset(presets, SERVING_METRICS.kvCache)?.id).toBe(
      'renamed',
    );
  });
});

describe('durationSeconds', () => {
  it.each([
    ['5m', 300],
    ['30s', 30],
    ['1h30m', 5400],
    ['500ms', 0.5],
    ['7d', 604800],
  ])('reads %s', (duration, seconds) => {
    expect(durationSeconds(duration)).toBe(seconds);
  });

  it.each(['', '5', 'm5', '5 m', '1.5h'])('rejects %j', (duration) => {
    expect(durationSeconds(duration)).toBe(null);
  });
});

describe('servingMetricTimeWindow', () => {
  it("keeps the preset's window while the step is shorter", () => {
    expect(servingMetricTimeWindow('5m', '30s')).toBe(null);
    expect(servingMetricTimeWindow('5m', '300s')).toBe(null);
  });

  it('widens the window to a longer step', () => {
    expect(servingMetricTimeWindow('5m', '5040s')).toBe('5040s');
  });

  it('leaves a preset without a window to the manager', () => {
    expect(servingMetricTimeWindow(null, '5040s')).toBe(null);
  });
});

describe('toServingMetricLines', () => {
  const values = (...pairs: Array<[number, string]>) =>
    pairs.map(([timestamp, value]) => ({ timestamp, value }));

  it('names a single line after the chart series and converts to epoch ms', () => {
    expect(
      toServingMetricLines('Running', [
        {
          metric: [{ key: 'deployment_id', value: 'd' }],
          values: values([1000, '2'], [1030, '3']),
        },
      ]),
    ).toEqual([
      {
        name: 'Running',
        points: [
          { timestamp: 1_000_000, value: 2 },
          { timestamp: 1_030_000, value: 3 },
        ],
      },
    ]);
  });

  it('drops NaN samples and lines left empty', () => {
    expect(
      toServingMetricLines('Latency', [
        { metric: [], values: values([1000, 'NaN'], [1030, '0.5']) },
        {
          metric: [{ key: 'route', value: 'r' }],
          values: values([1000, 'NaN']),
        },
      ]),
    ).toEqual([
      { name: 'Latency', points: [{ timestamp: 1_030_000, value: 0.5 }] },
    ]);
  });

  it('adds the labels when a preset returns several lines', () => {
    const lines = toServingMetricLines('Running', [
      {
        metric: [
          { key: '__name__', value: 'vllm:num_requests_running' },
          { key: 'route', value: 'a' },
        ],
        values: values([1000, '1']),
      },
      { metric: [{ key: 'route', value: 'b' }], values: values([1000, '2']) },
    ]);
    expect(lines.map(({ name }) => name)).toEqual([
      'Running (route=a)',
      'Running (route=b)',
    ]);
  });

  it('returns no line for an empty result', () => {
    expect(toServingMetricLines('Running', [])).toEqual([]);
  });
});

describe('formatSeconds', () => {
  it('shows milliseconds below a second and seconds above', () => {
    expect(formatSeconds(0.6404)).toBe('640 ms');
    expect(formatSeconds(1.254)).toBe('1.25 s');
  });
});
