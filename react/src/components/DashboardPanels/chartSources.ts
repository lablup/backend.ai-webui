/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { rbacTypeLabel } from '../../helper/rbacElementTypes';
import { getSessionTypeLabel } from '../../helper/sessionTypeLabel';
import { AUDIT_LOG_STATUSES } from './memberCards/memberCardData';
import { DEFAULT_RANGE, isStoredRange } from './panelSettings';
import { AUDIT_ENTITY_TYPES } from './superadminCards/superadminCardData';
import {
  MAX_BUCKETS,
  planBuckets,
  withinWindow,
  type DateTimeWindow,
} from './timeRange';
import {
  CHART_TYPES,
  chartUsesPeriod,
  isTimeChartType,
  type ChartType,
  type PanelChart,
  type PanelDescriptor,
  type ResourceKey,
} from './types';
import type { GraphQLFilter } from 'backend.ai-ui';
import type { TFunction } from 'i18next';
import * as _ from 'lodash-es';

/** One count of a chart: a slice, a bar, a radar axis or a point in time. */
export interface ChartCount {
  key: string;
  label: (t: TFunction) => string;
  /** Narrows the panel's own condition to this count. */
  filter: GraphQLFilter;
  /** The bucket a time chart point counts. */
  window?: DateTimeWindow;
}

export interface ChartGrouping {
  key: string;
  labelKey: string;
  groups: ReadonlyArray<ChartCount>;
}

const labelOf = (key: string) => (t: TFunction) => t(key);
const rawLabel = (value: string) => () => value;

// Every session state is in exactly one group.
const SESSION_STATE_GROUPS = [
  {
    key: 'pending',
    labelKey: 'dashboard.card.Pending',
    states: ['PENDING'],
  },
  {
    key: 'starting',
    labelKey: 'dashboard.card.Starting',
    states: ['RESERVED', 'PREPARING', 'CREATING'],
  },
  {
    key: 'running',
    labelKey: 'dashboard.card.Running',
    states: ['RUNNING'],
  },
  {
    key: 'terminating',
    labelKey: 'dashboard.card.Terminating',
    states: ['STOPPING', 'TERMINATING'],
  },
  // A stopped session can be started again.
  {
    key: 'stopped',
    labelKey: 'dashboard.card.Stopped',
    states: ['STOPPED'],
  },
  {
    key: 'terminated',
    labelKey: 'dashboard.card.Terminated',
    states: ['TERMINATED', 'CANCELLED'],
  },
];

const SESSION_TYPES = ['INTERACTIVE', 'BATCH', 'INFERENCE', 'SYSTEM'];

const DEPLOYMENT_STATES = [
  ['PENDING', labelOf('deployment.status.Pending')],
  ['DEPLOYING', labelOf('deployment.status.Deploying')],
  ['ROLLING_BACK', rawLabel('ROLLING_BACK')],
  ['READY', labelOf('deployment.status.Ready')],
  ['TERMINATING', labelOf('dashboard.card.Terminating')],
  ['TERMINATED', labelOf('deployment.status.Terminated')],
] as const;

const VFOLDER_STATES = ['CREATING', 'READY', 'FAILED', 'DELETED', 'PURGING'];

const VFOLDER_USAGE_MODES = [
  ['GENERAL', 'data.General'],
  ['DATA', 'webui.menu.Data'],
  ['MODEL', 'data.Models'],
] as const;

/** What a donut or bar can group each source by; at most `MAX_BUCKETS` groups each. */
export const CHART_GROUPINGS: Record<
  ResourceKey,
  ReadonlyArray<ChartGrouping>
> = {
  session: [
    {
      key: 'status',
      labelKey: 'general.Status',
      groups: SESSION_STATE_GROUPS.map(({ key, labelKey, states }) => ({
        key,
        label: labelOf(labelKey),
        filter: { state: { in: states } },
      })),
    },
    {
      key: 'type',
      labelKey: 'session.SessionType',
      groups: SESSION_TYPES.map((type) => ({
        key: type.toLowerCase(),
        label: (t: TFunction) => getSessionTypeLabel(t, type.toLowerCase()),
        filter: { sessionType: { equals: type } },
      })),
    },
  ],
  deployment: [
    {
      key: 'status',
      labelKey: 'general.Status',
      groups: DEPLOYMENT_STATES.map(([state, label]) => ({
        key: state,
        label,
        filter: { state: { equals: state } },
      })),
    },
    {
      key: 'openToPublic',
      labelKey: 'deployment.OpenToPublic',
      groups: [
        {
          key: 'public',
          label: labelOf('deployment.Public'),
          filter: { openToPublic: true },
        },
        {
          key: 'private',
          label: labelOf('deployment.Private'),
          filter: { openToPublic: false },
        },
      ],
    },
  ],
  vfolder: [
    {
      key: 'status',
      labelKey: 'general.Status',
      groups: VFOLDER_STATES.map((state) => ({
        key: state,
        label: rawLabel(state),
        filter: { state: { equals: state } },
      })),
    },
    {
      key: 'usageMode',
      labelKey: 'data.UsageMode',
      groups: VFOLDER_USAGE_MODES.map(([mode, labelKey]) => ({
        key: mode,
        label: labelOf(labelKey),
        filter: { usageMode: { equals: mode } },
      })),
    },
  ],
  auditLog: [
    {
      key: 'status',
      labelKey: 'auditLog.Result',
      groups: AUDIT_LOG_STATUSES.map(([status, labelKey]) => ({
        key: status,
        label: labelOf(labelKey),
        filter: { status: { equals: status } },
      })),
    },
    {
      key: 'entityType',
      labelKey: 'dashboard.card.EntityType',
      groups: [
        ...AUDIT_ENTITY_TYPES.map((type) => ({
          key: type,
          label: (t: TFunction) => rbacTypeLabel(t, type),
          filter: { entityType: { equals: type } },
        })),
        {
          key: 'other',
          label: labelOf('dashboard.card.OtherTypes'),
          filter: { entityType: { notIn: [...AUDIT_ENTITY_TYPES] } },
        },
      ],
    },
  ],
};

/**
 * `filter` narrowed by `extra`: an `AND` list, or `extra` alone when the panel
 * has no condition. A string condition saved before the session filter became
 * a `GraphQLFilter` is dropped.
 */
export const combineFilters = (
  filter: PanelDescriptor['filter'],
  extra: GraphQLFilter,
): GraphQLFilter =>
  filter && typeof filter === 'object' && !_.isEmpty(filter)
    ? { AND: [filter, extra] }
    : extra;

/** Rows created within `window`. */
const createdWithin = (window: DateTimeWindow): GraphQLFilter =>
  withinWindow('createdAt', window);

/** A radar needs three axes, so it is offered only for groupings of three or more groups. */
export const chartTypesFor = (
  source: ResourceKey,
  groupBy: string | undefined,
): Array<ChartType> => {
  const grouping =
    CHART_GROUPINGS[source].find(({ key }) => key === groupBy) ??
    CHART_GROUPINGS[source][0];
  return CHART_TYPES.filter(
    (type) => type !== 'radar' || grouping.groups.length >= 3,
  );
};

/** A stored chart made valid for `source`: an unknown grouping falls back to the first, a radar its grouping cannot draw to a bar, any other unknown type to a donut. */
export const resolveChart = (
  source: ResourceKey,
  chart: Partial<PanelChart> | null | undefined,
): PanelChart => {
  const groupings = CHART_GROUPINGS[source];
  const groupBy = groupings.some((grouping) => grouping.key === chart?.groupBy)
    ? chart!.groupBy!
    : groupings[0].key;
  const type: ChartType = _.includes(
    chartTypesFor(source, groupBy),
    chart?.type,
  )
    ? (chart!.type as ChartType)
    : chart?.type === 'radar'
      ? 'bar'
      : 'donut';
  return {
    type,
    groupBy,
    period: chart?.period === true,
    showTable: chart?.showTable === true,
  };
};

/** The window a chart counts within, as of `now`; null when it counts every row. */
export const chartWindow = (
  chart: PanelChart,
  range: string | null | undefined,
  now: number,
): DateTimeWindow | null =>
  chartUsesPeriod(chart)
    ? planBuckets(isStoredRange(range) ? range : DEFAULT_RANGE, now).window
    : null;

/** The panel's condition narrowed to the chart's window, so its table lists the rows the chart counts. */
export const chartTableFilter = (
  filter: PanelDescriptor['filter'],
  window: DateTimeWindow | null,
): PanelDescriptor['filter'] =>
  window ? combineFilters(filter, createdWithin(window)) : filter;

/**
 * The counts a chart draws: one per bucket of the card's range for a time chart,
 * else one per group, each within the range when the chart counts within one.
 */
export const chartCounts = (
  source: ResourceKey,
  chart: PanelChart,
  range: string | null | undefined,
  now: number,
  /** Groups decided from the data, replacing the grouping's fixed ones. */
  groupsOverride?: ReadonlyArray<ChartCount>,
): Array<ChartCount> => {
  const effectiveRange = isStoredRange(range) ? range : DEFAULT_RANGE;
  if (isTimeChartType(chart.type)) {
    return planBuckets(effectiveRange, now)
      .buckets.slice(0, MAX_BUCKETS)
      .map((window, index) => ({
        key: String(index),
        label: () => window.after,
        filter: createdWithin(window),
        window,
      }));
  }
  const grouping =
    CHART_GROUPINGS[source].find(({ key }) => key === chart.groupBy) ??
    CHART_GROUPINGS[source][0];
  const window = chartWindow(chart, effectiveRange, now);
  return (groupsOverride ?? grouping.groups)
    .slice(0, MAX_BUCKETS)
    .map((group) =>
      window
        ? {
            ...group,
            filter: combineFilters(group.filter, createdWithin(window)),
          }
        : group,
    );
};

/** Entity types by how often they appear, most frequent first. */
export const entityTypesByFrequency = (
  rows: ReadonlyArray<{ readonly entityType?: string | null }>,
): Array<string> => {
  const counts = _.countBy(_.compact(rows.map((row) => row.entityType)));
  return _.orderBy(
    Object.keys(counts),
    [(type) => counts[type], (type) => type],
    ['desc', 'asc'],
  );
};

/**
 * The audit log entity type groups for the types that actually appear: one
 * slice per frequent type, every other type in "Other types". Without any,
 * the fixed list stands.
 */
export const auditEntityTypeGroups = (
  frequentTypes: ReadonlyArray<string>,
): ReadonlyArray<ChartCount> | undefined => {
  const shown = frequentTypes.slice(0, MAX_BUCKETS - 1);
  // Two types plus "Other types" is the fewest a radar can draw.
  if (shown.length < 2) return undefined;
  return [
    ...shown.map((type) => ({
      key: type,
      label: (t: TFunction) => auditEntityTypeLabels(t, shown)[type],
      filter: { entityType: { equals: type } },
    })),
    {
      key: 'other',
      label: labelOf('dashboard.card.OtherTypes'),
      filter: { entityType: { notIn: [...shown] } },
    },
  ];
};

/** Each type's label, with the type name added where two types share one (`deployment`, `model_deployment`). */
export const auditEntityTypeLabels = (
  t: TFunction,
  types: ReadonlyArray<string>,
): Record<string, string> => {
  const labels = types.map((type) => rbacTypeLabel(t, type));
  const counts = _.countBy(labels);
  return Object.fromEntries(
    types.map((type, index) => [
      type,
      counts[labels[index]] > 1 ? `${labels[index]} (${type})` : labels[index],
    ]),
  );
};
