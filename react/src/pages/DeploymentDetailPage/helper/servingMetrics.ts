/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PrometheusQueryPresetFormValues } from '../../../components/PrometheusQueryPresetEditorModal';
import * as _ from 'lodash-es';

/** The label a replica's runtime metrics carry: the deployment's UUID (route service discovery). */
export const DEPLOYMENT_ID_LABEL = 'deployment_id';

export type ServingMetricKey =
  'kvCache' | 'running' | 'waiting' | 'successRate' | 'latency';

interface ServingMetric {
  readonly metricName: string;
  /** Names other runtime versions export the same metric under. */
  readonly otherMetricNames?: ReadonlyArray<string>;
  /** How the chart combines the replicas; a preset that aggregates otherwise is a fallback. */
  readonly aggregation: 'sum' | 'max' | 'avg';
  /** Whether a preset's template computes what the chart shows. */
  readonly selects?: (queryTemplate: string) => boolean;
  /** A working preset for the create modal to prefill; `\${{labels}}` takes the deployment filter. */
  readonly presetPrefill: PrometheusQueryPresetFormValues;
}

const gaugePreset = (
  name: string,
  metricName: string,
  aggregation: string,
): PrometheusQueryPresetFormValues => ({
  name,
  metricName,
  queryTemplate: `${aggregation}(${metricName}{\${{labels}}})`,
  filterLabels: [DEPLOYMENT_ID_LABEL],
  groupLabels: [],
});

export const SERVING_METRICS: Readonly<
  Record<ServingMetricKey, ServingMetric>
> = {
  kvCache: {
    metricName: 'vllm:gpu_cache_usage_perc',
    // vLLM renamed it; newer versions export only this name.
    otherMetricNames: ['vllm:kv_cache_usage_perc'],
    aggregation: 'max',
    presetPrefill: gaugePreset(
      'vllm-kv-cache-usage-by-deployment',
      'vllm:gpu_cache_usage_perc',
      'max',
    ),
  },
  running: {
    metricName: 'vllm:num_requests_running',
    aggregation: 'sum',
    presetPrefill: gaugePreset(
      'vllm-running-requests-by-deployment',
      'vllm:num_requests_running',
      'sum',
    ),
  },
  waiting: {
    metricName: 'vllm:num_requests_waiting',
    aggregation: 'sum',
    presetPrefill: gaugePreset(
      'vllm-waiting-requests-by-deployment',
      'vllm:num_requests_waiting',
      'sum',
    ),
  },
  successRate: {
    metricName: 'vllm:request_success_total',
    aggregation: 'sum',
    // A counter; only its rate is per second.
    selects: (queryTemplate) => /\bi?rate\s*\(/.test(queryTemplate),
    presetPrefill: {
      name: 'vllm-successful-requests-per-second-by-deployment',
      metricName: 'vllm:request_success_total',
      queryTemplate:
        'sum(rate(vllm:request_success_total{${{labels}}}[${{window}}]))',
      timeWindow: '5m',
      filterLabels: [DEPLOYMENT_ID_LABEL],
      groupLabels: [],
    },
  },
  latency: {
    metricName: 'vllm:e2e_request_latency_seconds',
    aggregation: 'avg',
    // A histogram; only its sum over its count is a latency.
    selects: (queryTemplate) =>
      /_sum\b/.test(queryTemplate) && /_count\b/.test(queryTemplate),
    presetPrefill: {
      name: 'vllm-request-latency-by-deployment',
      metricName: 'vllm:e2e_request_latency_seconds',
      // A histogram: the mean is its sum over its count.
      queryTemplate:
        'sum(rate(vllm:e2e_request_latency_seconds_sum{${{labels}}}[${{window}}])) / sum(rate(vllm:e2e_request_latency_seconds_count{${{labels}}}[${{window}}]))',
      timeWindow: '5m',
      filterLabels: [DEPLOYMENT_ID_LABEL],
      groupLabels: [],
    },
  },
};

const LABELS_PLACEHOLDER = /\$\{\{\s*labels\s*\}\}/;

interface ServingMetricPreset {
  readonly rank: number;
  readonly metricName: string;
  readonly queryTemplate: string;
  readonly options: { readonly filterLabels: ReadonlyArray<string> };
}

/**
 * The preset a chart runs: one over the metric that can be narrowed to one deployment (it
 * allows the label and its template takes `${{labels}}`), the chart's aggregation first,
 * then the lowest rank. Names are not read: admins rename presets.
 */
export const pickServingMetricPreset = <P extends ServingMetricPreset>(
  presets: ReadonlyArray<P>,
  { metricName, otherMetricNames = [], aggregation, selects }: ServingMetric,
): P | null => {
  const leadsWithAggregation = new RegExp(`^\\s*${aggregation}\\b`);
  const candidates = presets.filter(
    (preset) =>
      [metricName, ...otherMetricNames].includes(preset.metricName) &&
      preset.options.filterLabels.includes(DEPLOYMENT_ID_LABEL) &&
      LABELS_PLACEHOLDER.test(preset.queryTemplate) &&
      (selects?.(preset.queryTemplate) ?? true),
  );
  return (
    _.sortBy(candidates, [
      (preset) => (leadsWithAggregation.test(preset.queryTemplate) ? 0 : 1),
      (preset) => preset.rank,
    ])[0] ?? null
  );
};

const DURATION_UNIT_SECONDS: Record<string, number> = {
  ms: 0.001,
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 24 * 60 * 60,
  w: 7 * 24 * 60 * 60,
  y: 365 * 24 * 60 * 60,
};

/** A Prometheus duration (`5m`, `1h30m`) in seconds; null when it is not one. */
export const durationSeconds = (duration: string): number | null => {
  const parts = [...duration.matchAll(/(\d+)(ms|[smhdwy])/g)];
  if (parts.length === 0 || parts.map(([part]) => part).join('') !== duration)
    return null;
  return _.sumBy(
    parts,
    ([, amount, unit]) => Number(amount) * DURATION_UNIT_SECONDS[unit],
  );
};

/**
 * The `timeWindow` to send: the step when it is longer than the preset's own window, so a
 * rate covers its whole step instead of sampling it; otherwise none, and the preset's applies.
 */
export const servingMetricTimeWindow = (
  presetWindow: string | null | undefined,
  step: string,
): string | null => {
  const presetSeconds = presetWindow ? durationSeconds(presetWindow) : null;
  const stepSeconds = durationSeconds(step);
  return presetSeconds !== null &&
    stepSeconds !== null &&
    stepSeconds > presetSeconds
    ? step
    : null;
};

interface MetricResult {
  readonly metric: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly values: ReadonlyArray<{
    readonly timestamp: number;
    readonly value: string;
  }>;
}

/** One line of a serving metric chart; timestamps in epoch ms. */
interface ServingMetricLine {
  name: string;
  points: Array<{ timestamp: number; value: number }>;
}

/**
 * A preset result as lines named `name`, with their labels added when there are several;
 * non-numeric samples (`NaN` from a 0/0 latency) and lines left without any are dropped.
 */
export const toServingMetricLines = (
  name: string,
  result: ReadonlyArray<MetricResult>,
): Array<ServingMetricLine> => {
  const lines = result
    .map(({ metric, values }) => ({
      metric,
      points: values
        .map(({ timestamp, value }) => ({
          timestamp: timestamp * 1000,
          value: Number.parseFloat(value),
        }))
        .filter(({ value }) => Number.isFinite(value)),
    }))
    .filter(({ points }) => points.length > 0);
  return lines.map(({ metric, points }) => {
    const labels = metric
      .filter(({ key }) => key !== '__name__')
      .map(({ key, value }) => `${key}=${value}`)
      .join(', ');
    return {
      name: lines.length > 1 && labels ? `${name} (${labels})` : name,
      points,
    };
  });
};

/** Seconds as `640 ms` below one second, else `1.25 s`. */
export const formatSeconds = (seconds: number): string =>
  seconds < 1 ? `${_.round(seconds * 1000)} ms` : `${_.round(seconds, 2)} s`;
