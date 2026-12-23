/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { groupByLabels, replaceTimeWindow } from '../../../helper/metricQuery';
import type { DateTimeWindow } from '../timeRange';
import * as _ from 'lodash-es';

/** A metric the card can chart, and how a preset over it is recognised. */
export interface GpuUtilSource {
  /** What the card's texts call the metric. */
  readonly label: string;
  readonly metricName: string;
  /** The label that names a node. */
  readonly nodeLabel: string;
  /** Whether a preset's template selects GPU utilization out of {@link metricName}. */
  readonly selectsGpuUtil: (queryTemplate: string) => boolean;
}

/** The metrics the card charts, in order of preference. */
export const GPU_UTIL_SOURCES: ReadonlyArray<GpuUtilSource> = [
  {
    // Every agent exports it; `cuda_util` is percent 0-100.
    label: 'backendai_device_utilization (cuda_util)',
    metricName: 'backendai_device_utilization',
    nodeLabel: 'agent_id',
    selectsGpuUtil: (queryTemplate) =>
      /device_metric_name\s*=\s*["']cuda_util["']/.test(queryTemplate),
  },
  {
    label: 'DCGM_FI_DEV_GPU_UTIL',
    metricName: 'DCGM_FI_DEV_GPU_UTIL',
    nodeLabel: 'Hostname',
    selectsGpuUtil: () => true,
  },
];

/** Prometheus scrapes these metrics every 20 to 30 seconds, so a finer step repeats samples. */
const MIN_GPU_UTIL_STEP_SECONDS = 30;
const GPU_UTIL_POINTS = 120;

/** Whether a preset with these allowed group labels may group by the source's node label; an empty list allows every label. */
const allowsNodeGrouping = (
  allowedGroupLabels: ReadonlyArray<string>,
  source: GpuUtilSource,
): boolean =>
  allowedGroupLabels.length === 0 ||
  allowedGroupLabels.includes(source.nodeLabel);

/**
 * The preset the card runs and the metric it charts: a preset that can draw one line per
 * node first, then the lowest rank, then the earlier source. A preset with no target type
 * has no scoped query and is skipped.
 */
export const pickGpuUtilPreset = <
  P extends {
    readonly metricName: string;
    readonly queryTemplate: string;
    readonly rank: number;
    readonly targetType: string | null | undefined;
    readonly groupLabels: ReadonlyArray<string>;
  },
>(
  presets: ReadonlyArray<P>,
): { preset: P; source: GpuUtilSource } | null => {
  const candidates = presets.flatMap((preset) => {
    const sourceIndex = GPU_UTIL_SOURCES.findIndex(
      (source) =>
        source.metricName === preset.metricName &&
        source.selectsGpuUtil(preset.queryTemplate),
    );
    if (sourceIndex < 0 || !preset.targetType) return [];
    const source = GPU_UTIL_SOURCES[sourceIndex];
    const perNode =
      groupByLabels(preset.queryTemplate, [source.nodeLabel]) !== null &&
      allowsNodeGrouping(preset.groupLabels, source);
    return [{ preset, sourceIndex, perNode }];
  });
  const best = _.sortBy(candidates, [
    ({ perNode }) => (perNode ? 0 : 1),
    ({ preset }) => preset.rank,
    'sourceIndex',
  ])[0];
  return best
    ? { preset: best.preset, source: GPU_UTIL_SOURCES[best.sourceIndex] }
    : null;
};

/**
 * The preset's query over the card's step, grouped by the source's node label when the
 * preset allows it and the query can be grouped.
 */
export const toNodeGpuQuery = (
  preset: {
    readonly queryTemplate: string;
    readonly timeWindow: string | null | undefined;
    readonly groupLabels: ReadonlyArray<string>;
  },
  source: GpuUtilSource,
  timeWindow: string,
): string => {
  const query = replaceTimeWindow(
    preset.queryTemplate,
    preset.timeWindow,
    timeWindow,
  );
  return allowsNodeGrouping(preset.groupLabels, source)
    ? (groupByLabels(query, [source.nodeLabel]) ?? query)
    : query;
};

/**
 * The range the card queries: a step that draws about {@link GPU_UTIL_POINTS} points over
 * the window, start and end floored to a multiple of it so refreshes evaluate at the same
 * instants, and a `timeWindow` of one step so each point averages the samples since the last.
 */
export const gpuUtilRange = (
  window: DateTimeWindow,
): { start: string; end: string; step: string; timeWindow: string } => {
  const after = new Date(window.after).getTime();
  const before = new Date(window.before).getTime();
  const stepSeconds = Math.max(
    MIN_GPU_UTIL_STEP_SECONDS,
    Math.ceil((before - after) / 1000 / GPU_UTIL_POINTS),
  );
  const stepMs = stepSeconds * 1000;
  const floorToStep = (ms: number) =>
    new Date(Math.floor(ms / stepMs) * stepMs).toISOString();
  return {
    start: floorToStep(after),
    end: floorToStep(before),
    step: `${stepSeconds}s`,
    timeWindow: `${stepSeconds}s`,
  };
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

const labelValue = (
  labels: MetricResult['metric'],
  key: string,
): string | undefined =>
  labels.find((label) => label.key === key)?.value || undefined;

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
 * A preset result as lines, named by the source's node label when no other line shares it
 * and by the other labels otherwise; non-numeric samples and lines left without any are dropped.
 */
export const toNodeGpuSeries = (
  result: ReadonlyArray<MetricResult>,
  { metricName, nodeLabel }: GpuUtilSource,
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
  const nodeCounts = _.countBy(lines, ({ metric }) =>
    labelValue(metric, nodeLabel),
  );
  return _.sortBy(
    lines.map(({ metric, points }) => {
      const node = labelValue(metric, nodeLabel);
      return {
        name:
          node && nodeCounts[node] === 1 ? node : labelName(metric, metricName),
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
