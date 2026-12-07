/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PrometheusQueryPresetFormValues } from '../../PrometheusQueryPresetEditorModal';
import type { DateTimeWindow } from '../timeRange';
import * as _ from 'lodash-es';

/** The dcgm-exporter metric the GPU utilization card charts. */
export const GPU_UTIL_METRIC = 'DCGM_FI_DEV_GPU_UTIL';

/** The label dcgm-exporter names a node by. */
const HOSTNAME_LABEL = 'Hostname';

/** A working preset over {@link GPU_UTIL_METRIC}, per node, for the create modal to prefill; `${{ }}` needs the latest manager. */
export const GPU_UTIL_PRESET_PREFILL = {
  name: 'dcgm-gpu-utilization-by-node',
  metricName: GPU_UTIL_METRIC,
  queryTemplate: `avg by (\${{group_by}})(${GPU_UTIL_METRIC}{\${{labels}}})`,
  filterLabels: [HOSTNAME_LABEL],
  groupLabels: [HOSTNAME_LABEL],
} satisfies PrometheusQueryPresetFormValues;

/** dcgm-exporter scrapes every 30 seconds, so a finer step repeats samples. */
const MIN_GPU_UTIL_STEP_SECONDS = 30;
const GPU_UTIL_POINTS = 120;

/** The preset the card runs: the lowest-ranked one over {@link GPU_UTIL_METRIC}. */
export const pickGpuUtilPreset = <
  P extends { readonly metricName: string; readonly rank: number },
>(
  presets: ReadonlyArray<P>,
): P | null =>
  _.minBy(
    presets.filter((preset) => preset.metricName === GPU_UTIL_METRIC),
    'rank',
  ) ?? null;

/**
 * Groups by node only when the preset allows it; the manager rejects any other label,
 * and rejects options without both lists (`filter_labels` must be a list).
 */
// TODO(needs-backend): BAI-2098 - drop the empty `filterLabels` once the manager
// accepts an omitted `filterLabels` (the SDL marks it optional).
export const gpuUtilGroupOptions = (
  allowedGroupLabels: ReadonlyArray<string>,
): { filterLabels: []; groupLabels: Array<string> } => ({
  filterLabels: [],
  groupLabels: allowedGroupLabels.includes(HOSTNAME_LABEL)
    ? [HOSTNAME_LABEL]
    : [],
});

/** A Prometheus step that draws about {@link GPU_UTIL_POINTS} points over the window. */
export const gpuUtilStep = (window: DateTimeWindow): string => {
  const seconds =
    (new Date(window.before).getTime() - new Date(window.after).getTime()) /
    1000;
  return `${Math.max(MIN_GPU_UTIL_STEP_SECONDS, Math.ceil(seconds / GPU_UTIL_POINTS))}s`;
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

/** One line of the GPU utilization card; timestamps in epoch ms. */
export interface NodeGpuSeries {
  name: string;
  points: Array<{ timestamp: number; value: number }>;
}

const hostnameOf = (labels: MetricResult['metric']): string | undefined =>
  labels.find(({ key }) => key === HOSTNAME_LABEL)?.value || undefined;

/** The other labels as `key=value`, else the metric name. */
const labelName = (
  labels: MetricResult['metric'],
  metricName: string,
): string => {
  const rest = labels.filter(({ key }) => key !== '__name__');
  return rest.length > 0
    ? rest.map(({ key, value }) => `${key}=${value}`).join(', ')
    : metricName;
};

/**
 * A preset result as lines, named by Hostname when no other line shares it and by
 * the other labels otherwise; non-numeric samples and lines left without any are dropped.
 */
export const toNodeGpuSeries = (
  result: ReadonlyArray<MetricResult>,
  metricName: string,
): Array<NodeGpuSeries> => {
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
  const hostnameCounts = _.countBy(lines, ({ metric }) => hostnameOf(metric));
  return _.sortBy(
    lines.map(({ metric, points }) => {
      const hostname = hostnameOf(metric);
      return {
        name:
          hostname && hostnameCounts[hostname] === 1
            ? hostname
            : labelName(metric, metricName),
        points,
      };
    }),
    'name',
  );
};

/** The chart key of the series at `index`; a label value could collide with `x`. */
export const seriesKey = (index: number) => `s${index}`;

/** One chart row per timestamp, `x` in epoch ms and each series' value under {@link seriesKey}. */
export const toNodeGpuRows = (
  series: ReadonlyArray<NodeGpuSeries>,
): Array<Record<string, number>> => {
  const rows = new Map<number, Record<string, number>>();
  series.forEach(({ points }, index) =>
    points.forEach(({ timestamp, value }) => {
      const row = rows.get(timestamp) ?? { x: timestamp };
      row[seriesKey(index)] = value;
      rows.set(timestamp, row);
    }),
  );
  return _.sortBy([...rows.values()], 'x');
};
