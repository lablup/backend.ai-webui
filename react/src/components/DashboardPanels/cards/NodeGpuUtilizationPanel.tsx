/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NodeGpuUtilizationPanelPresetsQuery } from '../../../__generated__/NodeGpuUtilizationPanelPresetsQuery.graphql';
import type { NodeGpuUtilizationPanelResultQuery } from '../../../__generated__/NodeGpuUtilizationPanelResultQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { getErrorCode } from '../../../helper/forbiddenError';
import { isMetricStoreError } from '../../../helper/metricQuery';
import { useSuspenseTanQuery } from '../../../hooks/reactQueryAlias';
import { useDashboardResourceGroups } from '../DashboardResourceGroups';
import { ChartBox } from '../ResourceChartPanel';
import MemberCard from '../memberCards/MemberCard';
import { readPrimary } from '../panelPermission';
import type { DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import {
  GPU_UTIL_SOURCES,
  type GpuUtilSource,
  gpuUtilRange,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuQuery,
  toNodeGpuRows,
  toNodeGpuSeries,
} from './nodeGpuUtilizationData';
import { ChartTooltipSurface } from '@lablup/ui-common';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Icon } from '@lablup/ui-common/Icon';
import {
  Chart,
  ChartAxis,
  ChartLine,
  ChartTooltip,
  useChartColors,
} from '@lablup/ui-common/lab';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Inbox } from 'lucide-react';
import React, {
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import type { Result } from 'relay-runtime';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The source the Create Preset prefill charts, which the texts name while no preset is found. */
const GPU_UTIL_PRESET_SOURCE = GPU_UTIL_SOURCES[0];

/** The compact empty state a BAITable draws, so the card's empty states match the other cards. */
const GpuUtilizationEmpty: React.FC<{ title: string }> = ({ title }) => {
  'use memo';
  return (
    <EmptyState
      isCompact
      icon={<Icon icon={Inbox} size="lg" color="secondary" />}
      title={title}
    />
  );
};

/** A field's value; a failure other than a denial throws, so the card shows its error state. */
const readOrThrow = <T,>(
  result: Result<T, unknown> | null | undefined,
  what: string,
): T | null => {
  const value = readPrimary(result);
  if (result?.ok === false) throw new Error(`Could not read ${what}`);
  return value;
};

type GpuUtilPreset = {
  readonly queryTemplate: string;
  readonly timeWindow: string | null | undefined;
  readonly groupLabels: ReadonlyArray<string>;
  readonly targetType: string | null | undefined;
};

const GpuUtilizationChart: React.FC<{
  preset: GpuUtilPreset;
  resourceGroupId: string;
  source: GpuUtilSource;
  timeRange: DateTimeWindow;
  label: string;
  fetchKey: string;
}> = ({ preset, resourceGroupId, source, timeRange, label, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const colors = useChartColors();
  const environment = useRelayEnvironment();
  // The axis, the parsing and the refresh key follow the same deferred inputs the query runs on.
  const { start, end, step, timeWindow } = gpuUtilRange(timeRange);
  const deferred = useDeferredValue({
    source,
    fetchKey,
    variables: {
      scope: { resourceGroupId },
      input: {
        query: toNodeGpuQuery(preset, source, timeWindow),
        timeRange: { start, end, step },
      },
      isAgent: preset.targetType === 'AGENT',
    },
  });
  // Not `useLazyLoadQuery`: the fields are non-null, so a metric store error
  // answers with no data at all, which Relay throws and `@catch` cannot take.
  const { data: response } = useSuspenseTanQuery({
    queryKey: [
      'NodeGpuUtilizationPanel',
      deferred.variables,
      deferred.fetchKey,
    ],
    queryFn: async () => {
      try {
        const data = await fetchQuery<NodeGpuUtilizationPanelResultQuery>(
          environment,
          graphql`
            query NodeGpuUtilizationPanelResultQuery(
              $scope: SessionMetricScope!
              $agentScope: AgentMetricScope!
              $input: SessionMetricQueryInput!
              $agentInput: AgentMetricQueryInput!
              $isAgent: Boolean!
            ) {
              scopedSessionMetric(scope: $scope, input: $input)
                @skip(if: $isAgent)
                @catch(to: RESULT) {
                status
                result {
                  metric {
                    key
                    value
                  }
                  values {
                    timestamp
                    value
                  }
                }
              }
              scopedAgentMetric(scope: $agentScope, input: $agentInput)
                @include(if: $isAgent)
                @catch(to: RESULT) {
                status
                result {
                  metric {
                    key
                    value
                  }
                  values {
                    timestamp
                    value
                  }
                }
              }
            }
          `,
          {
            ...deferred.variables,
            agentScope: deferred.variables.scope,
            agentInput: deferred.variables.input,
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return { data, isStoreError: false };
      } catch (error) {
        if (!isMetricStoreError(getErrorCode(error))) throw error;
        return { data: undefined, isStoreError: true };
      }
    },
  });
  const result = readOrThrow(
    deferred.variables.isAgent
      ? response.data?.scopedAgentMetric
      : response.data?.scopedSessionMetric,
    'the GPU utilization preset result',
  );
  if (result && result.status !== 'success') {
    throw new Error(`Prometheus reported status ${result.status}`);
  }
  const series = result ? toNodeGpuSeries(result.result, deferred.source) : [];
  if (response.isStoreError) {
    return <GpuUtilizationEmpty title={t('general.MetricStoreUnavailable')} />;
  }
  if (series.length === 0) {
    return (
      <GpuUtilizationEmpty title={t('dashboard.card.NoGpuUtilizationData')} />
    );
  }

  const rows = toNodeGpuRows(series);
  const palette = colors.categorical(series.length);
  const colorOf = (index: number) => palette[index % palette.length];
  const xStart = new Date(deferred.variables.input.timeRange.start).getTime();
  const xEnd = new Date(deferred.variables.input.timeRange.end).getTime();
  const spansDays = xEnd - xStart > DAY_MS;
  // A preset that sums per-GPU values can pass 100.
  const yMax = series.reduce(
    (max, { points }) =>
      points.reduce((pointMax, { value }) => Math.max(pointMax, value), max),
    100,
  );

  return (
    <ChartBox>
      {(height) => (
        <Chart
          data={rows}
          xKey="x"
          yKeys={series.map((_series, index) => seriesKey(index))}
          height={height}
          xDomain={[xStart, xEnd]}
          yDomain={[0, yMax]}
          label={label}
        >
          <ChartAxis
            position="bottom"
            maxTicks={4}
            tickFormat={(value) =>
              dayjs(Number(value)).format(spansDays ? 'MM/DD' : 'LT')
            }
          />
          <ChartAxis
            position="left"
            tickCount={4}
            tickFormat={(value) => `${value}%`}
          />
          {series.map((_series, index) => (
            <ChartLine
              key={seriesKey(index)}
              dataKey={seriesKey(index)}
              color={colorOf(index)}
              strokeWidth={1.5}
            />
          ))}
          <ChartTooltip
            render={(datum) => (
              <ChartTooltipSurface
                title={dayjs(Number(datum.x)).format('lll')}
                items={series.flatMap(({ name }, index) => {
                  const value = datum[seriesKey(index)];
                  return typeof value === 'number'
                    ? [
                        {
                          name,
                          value: `${_.round(value, 1)}%`,
                          color: colorOf(index),
                        },
                      ]
                    : [];
                })}
              />
            )}
          />
        </Chart>
      )}
    </ChartBox>
  );
};

const NodeGpuUtilization: React.FC<{
  timeRange: DateTimeWindow;
  label: string;
  fetchKey: string;
  /** Called with the source of the preset charted, or null when there is none. */
  onSourceChange: (source: GpuUtilSource | null) => void;
}> = ({ timeRange, label, fetchKey, onSourceChange }) => {
  'use memo';
  const { t } = useTranslation();
  const resourceGroupId = useDashboardResourceGroups()?.defaultResourceGroup;
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelPresetsQuery>(
    graphql`
      query NodeGpuUtilizationPanelPresetsQuery($limit: Int!) {
        publicMetricPresets(orderBy: [{ rank: ASC }], limit: $limit)
          @catch(to: RESULT) {
          items {
            metricName
            queryTemplate
            timeWindow
            targetType
            rank
            groupLabels
          }
        }
      }
    `,
    { limit: CATALOG_FETCH_LIMIT },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const picked = pickGpuUtilPreset(
    readOrThrow(data.publicMetricPresets, 'the metric presets')?.items ?? [],
  );
  const source = picked?.source ?? null;
  const reportSource = useEffectEvent(() => onSourceChange(source));
  useEffect(() => reportSource(), [source]);
  if (!picked) {
    return (
      <GpuUtilizationEmpty
        title={t('dashboard.card.NoGpuUtilizationPreset', {
          metric: GPU_UTIL_PRESET_SOURCE.label,
        })}
      />
    );
  }
  if (!resourceGroupId) {
    return <GpuUtilizationEmpty title={t('dashboard.card.NoResourceGroup')} />;
  }
  return (
    <GpuUtilizationChart
      preset={picked.preset}
      resourceGroupId={resourceGroupId}
      source={picked.source}
      timeRange={timeRange}
      label={label}
      fetchKey={fetchKey}
    />
  );
};

/** Each node's GPU utilization over the card's range, from a query preset over a {@link GPU_UTIL_SOURCES} metric. */
const NodeGpuUtilizationPanel: React.FC<PanelComponentProps> = ({
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const title = t('dashboard.card.NodeGpuUtilization');
  const [chartedSource, setChartedSource] = useState<GpuUtilSource | null>(
    null,
  );
  return (
    <MemberCard
      title={title}
      tooltip={t('dashboard.card.NodeGpuUtilizationTooltip', {
        metric: (chartedSource ?? GPU_UTIL_PRESET_SOURCE).label,
      })}
      fetchKey={fetchKey}
    >
      {(key) => (
        <NodeGpuUtilization
          timeRange={vars.timeRange}
          label={title}
          fetchKey={key}
          onSourceChange={setChartedSource}
        />
      )}
    </MemberCard>
  );
};

export default NodeGpuUtilizationPanel;
