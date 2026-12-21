/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PrometheusQueryPresetFormValues } from '../../PrometheusQueryPresetEditorModal';
import type { DateTimeWindow } from '../timeRange';
import { countBy, sortBy } from 'lodash-es';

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

const [AGENT_SOURCE] = GPU_UTIL_SOURCES;

/** A working preset over the agent metric, per node, for the create modal to prefill; `${{ }}` needs the latest manager. */
export const GPU_UTIL_PRESET_PREFILL = {
  name: 'backendai-gpu-utilization-by-node',
  metricName: AGENT_SOURCE.metricName,
  // `${{labels}}` renders empty or as matchers; PromQL accepts the comma left before `}`.
  // `${{window}}` is the request's `timeWindow`, one step, so each point averages its step.
  queryTemplate: `avg by (\${{group_by}})(avg_over_time(${AGENT_SOURCE.metricName}{device_metric_name="cuda_util",value_type="current",\${{labels}}}[\${{window}}]))`,
  filterLabels: [AGENT_SOURCE.nodeLabel],
  groupLabels: [AGENT_SOURCE.nodeLabel],
} satisfies PrometheusQueryPresetFormValues;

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

const GROUP_BY_PLACEHOLDER = /\$\{\{\s*group_by\s*\}\}/;

/**
 * The preset the card runs and the metric it charts: a preset that can draw one line per
 * node first, then the lowest rank, then the earlier source.
 */
export const pickGpuUtilPreset = <
  P extends {
    readonly metricName: string;
    readonly queryTemplate: string;
    readonly rank: number;
    readonly options: { readonly groupLabels: ReadonlyArray<string> };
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
    if (sourceIndex < 0) return [];
    const perNode =
      GROUP_BY_PLACEHOLDER.test(preset.queryTemplate) &&
      allowsNodeGrouping(
        preset.options.groupLabels,
        GPU_UTIL_SOURCES[sourceIndex],
      );
    return [{ preset, sourceIndex, perNode }];
  });
  const best = sortBy(candidates, [
    ({ perNode }) => (perNode ? 0 : 1),
    ({ preset }) => preset.rank,
    'sourceIndex',
  ])[0];
  return best
    ? { preset: best.preset, source: GPU_UTIL_SOURCES[best.sourceIndex] }
    : null;
};

/**
 * Groups by the source's node label when the preset allows it: its allowed group labels
 * include the label or are empty, which the manager treats as allowing every label. Both
 * lists are always sent: managers up to 26.10.0a15 reject an omitted `filterLabels`
 * (BAI-2098, fixed by lablup/backend.ai#17614), and an empty list works on every version.
 */
export const gpuUtilGroupOptions = (
  allowedGroupLabels: ReadonlyArray<string>,
  source: GpuUtilSource,
): { filterLabels: []; groupLabels: Array<string> } => ({
  filterLabels: [],
  groupLabels: allowsNodeGrouping(allowedGroupLabels, source)
    ? [source.nodeLabel]
    : [],
});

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
  const nodeCounts = countBy(lines, ({ metric }) =>
    labelValue(metric, nodeLabel),
  );
  return sortBy(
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
  return sortBy([...rows.values()], 'x');
};
