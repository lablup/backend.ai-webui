/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AuditLogFilter } from '../../../__generated__/FailuresByEntityTypePanelQuery.graphql';
import { AUDIT_FAILURE_STATUSES } from '../memberCards/memberCardData';
import { withinWindow, type DateTimeWindow } from '../timeRange';
import * as _ from 'lodash-es';

/** Scheduling results that mean an attempt did not place the session, in donut order. */
export const SCHEDULING_FAILURE_RESULTS = [
  'FAILURE',
  'GIVE_UP',
  'EXPIRED',
  'NEED_RETRY',
] as const;
export type SchedulingFailureResult =
  (typeof SCHEDULING_FAILURE_RESULTS)[number];

/** Sign-in attempts that were refused; logouts, revocations and expiries are not failures. */
export const LOGIN_FAILURE_RESULTS = [
  'FAILED_INVALID_CREDENTIALS',
  'FAILED_USER_INACTIVE',
  'FAILED_BLOCKED',
  'FAILED_PASSWORD_EXPIRED',
  'FAILED_REJECTED_BY_HOOK',
  'FAILED_SESSION_ALREADY_EXISTS',
] as const;

/** Agent statuses, in donut order. */
export const AGENT_STATUSES = [
  'ALIVE',
  'LOST',
  'RESTARTING',
  'TERMINATED',
] as const;
export type AgentStatus = (typeof AGENT_STATUSES)[number];

/**
 * Audit log entity types the failure card counts one by one (the ones the
 * manager wrote most on 26.10); every other type is one more alias, `other`.
 */
export const AUDIT_ENTITY_TYPES = [
  'session',
  'vfolder',
  'deployment',
  'user',
  'project',
  'resource_group',
  'artifact_registry',
] as const;

export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number];

/** The count alias of each entity type the failure card queries. */
export const ENTITY_TYPE_ALIASES = {
  session: 'session',
  vfolder: 'vfolder',
  deployment: 'deployment',
  user: 'user',
  project: 'project',
  resource_group: 'resourceGroup',
  artifact_registry: 'artifactRegistry',
} as const satisfies Record<AuditEntityType, string>;

/** The audit log entries of `window` that ended in an error or were denied. */
export const failuresWithin = (window: DateTimeWindow): AuditLogFilter => ({
  ...withinWindow('createdAt', window),
  status: { in: [...AUDIT_FAILURE_STATUSES] },
});

/** Failure counts per entity type, plus every other type as `other`. */
export const entityTypeFailureFilters = (
  window: DateTimeWindow,
): Record<
  (typeof ENTITY_TYPE_ALIASES)[AuditEntityType] | 'other',
  AuditLogFilter
> => {
  const failures = (entityType: AuditLogFilter['entityType']) => ({
    ...failuresWithin(window),
    entityType,
  });
  const byType = (type: AuditEntityType) => failures({ equals: type });
  return {
    session: byType('session'),
    vfolder: byType('vfolder'),
    deployment: byType('deployment'),
    user: byType('user'),
    project: byType('project'),
    resourceGroup: byType('resource_group'),
    artifactRegistry: byType('artifact_registry'),
    other: failures({ notIn: [...AUDIT_ENTITY_TYPES] }),
  };
};

/** Legacy session statuses by launch outcome; every status is in exactly one. */
export const LAUNCH_OUTCOME_STATUSES = {
  started: [
    'SCHEDULED',
    'PREPARING',
    'PULLING',
    'PREPARED',
    'CREATING',
    'RUNNING',
    'RESTARTING',
    'RUNNING_DEGRADED',
    'DEPRIORITIZING',
    'TERMINATING',
    'TERMINATED',
  ],
  cancelled: ['CANCELLED'],
  // The manager does not say whether an error came before or after start.
  error: ['ERROR'],
  pending: ['PENDING', 'PREEMPTED', 'RESCHEDULING', 'RESERVED'],
} as const;
export type LaunchOutcome = keyof typeof LAUNCH_OUTCOME_STATUSES;
export const LAUNCH_OUTCOMES: ReadonlyArray<LaunchOutcome> = [
  'started',
  'cancelled',
  'error',
  'pending',
];

/** Minilang for the sessions created within `window` whose status is one of `outcome`'s. */
export const launchOutcomeFilter = (
  window: DateTimeWindow,
  outcome: LaunchOutcome,
): string =>
  `created_at >= ${JSON.stringify(window.after)} & created_at < ${JSON.stringify(window.before)} & status in [${LAUNCH_OUTCOME_STATUSES[outcome].map((status) => JSON.stringify(status)).join(',')}]`;

/** Mean and median of the time from creation to scheduling, over the sessions that have both. */
export const queueWaitStats = (
  sessions: ReadonlyArray<{
    readonly created_at?: string | null;
    readonly scheduled_at?: string | null;
  }>,
): { sampled: number; meanMs: number; medianMs: number } | null => {
  const waits = sessions
    .flatMap(({ created_at, scheduled_at }) =>
      created_at && scheduled_at
        ? [new Date(scheduled_at).getTime() - new Date(created_at).getTime()]
        : [],
    )
    .filter((wait) => Number.isFinite(wait) && wait >= 0)
    .sort((a, b) => a - b);
  if (waits.length === 0) return null;
  const middle = Math.floor(waits.length / 2);
  return {
    sampled: waits.length,
    meanMs: waits.reduce((sum, wait) => sum + wait, 0) / waits.length,
    medianMs:
      waits.length % 2 === 1
        ? waits[middle]
        : (waits[middle - 1] + waits[middle]) / 2,
  };
};

/** The failed audit entries the cause card groups, newest first. */
export const FAILURE_CAUSE_SAMPLE_SIZE = 500;

const ISO_TIME_PATTERN =
  /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?/g;
const UUID_PATTERN =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
// Container, image and request ids: 8+ hex characters with a digit and a letter, so a plain number stays a number.
const HEX_ID_PATTERN = /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8,}\b/gi;
const NUMBER_PATTERN = /\b\d+\.\d+\b|\b\d{4,}\b/g;

/** A message with its times, ids and numbers masked, so one cause about many entities groups as one. */
export const normalizeFailureMessage = (message: string): string =>
  message
    .replace(ISO_TIME_PATTERN, '<time>')
    .replace(UUID_PATTERN, '<id>')
    .replace(HEX_ID_PATTERN, '<id>')
    .replace(NUMBER_PATTERN, '<n>')
    .replace(/\s+/g, ' ')
    .trim();

export interface FailureCause {
  key: string;
  actionName: string;
  message: string;
  count: number;
  percent: number;
}

/** Failed entries grouped by action and normalized message, most frequent first. */
export const groupFailureCauses = (
  entries: ReadonlyArray<{
    readonly actionName?: string | null;
    readonly description?: string | null;
  }>,
): Array<FailureCause> => {
  const groups = new Map<string, Omit<FailureCause, 'percent'>>();
  for (const entry of entries) {
    const actionName = entry.actionName ?? '';
    const message = normalizeFailureMessage(entry.description ?? '');
    const key = `${actionName}\u0000${message}`;
    const group = groups.get(key);
    if (group) group.count += 1;
    else groups.set(key, { key, actionName, message, count: 1 });
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    .map((group) => ({
      ...group,
      percent: Math.round((group.count / entries.length) * 100),
    }));
};

/** The dcgm-exporter metric the GPU utilization card charts. */
export const GPU_UTIL_METRIC = 'DCGM_FI_DEV_GPU_UTIL';

/** The label dcgm-exporter names a node by. */
const HOSTNAME_LABEL = 'Hostname';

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

/** Groups by node only when the preset allows it; the manager rejects any other label. */
export const gpuUtilGroupOptions = (
  allowedGroupLabels: ReadonlyArray<string>,
): { groupLabels: Array<string> } | null =>
  allowedGroupLabels.includes(HOSTNAME_LABEL)
    ? { groupLabels: [HOSTNAME_LABEL] }
    : null;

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
