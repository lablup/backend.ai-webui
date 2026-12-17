/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NodeGpuUtilizationPanelPresetsQuery } from '../../../__generated__/NodeGpuUtilizationPanelPresetsQuery.graphql';
import type { NodeGpuUtilizationPanelResultQuery } from '../../../__generated__/NodeGpuUtilizationPanelResultQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { useDashboardResourceGroups } from '../DashboardResourceGroups';
import { ChartBox } from '../ResourceChartPanel';
import MemberCard from '../memberCards/MemberCard';
import { readPrimary } from '../panelPermission';
import type { DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import {
  GPU_UTIL_SOURCES,
  type GpuUtilSource,
  gpuUtilGroupOptions,
  gpuUtilRange,
  pickGpuUtilPreset,
  seriesKey,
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
import { graphql, useLazyLoadQuery } from 'react-relay';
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

const GpuUtilizationChart: React.FC<{
  presetId: string;
  resourceGroupId: string;
  source: GpuUtilSource;
  allowedGroupLabels: ReadonlyArray<string>;
  timeRange: DateTimeWindow;
  label: string;
  fetchKey: string;
}> = ({
  presetId,
  resourceGroupId,
  source,
  allowedGroupLabels,
  timeRange,
  label,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const colors = useChartColors();
  // The axis, the parsing and the refresh key follow the same deferred inputs the query runs on.
  const { start, end, step, timeWindow } = gpuUtilRange(timeRange);
  const deferred = useDeferredValue({
    source,
    fetchKey,
    variables: {
      id: presetId,
      scope: { resourceGroupId },
      input: {
        timeRange: { start, end, step },
        timeWindow,
        ...gpuUtilGroupOptions(allowedGroupLabels, source),
      },
    },
  });
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelResultQuery>(
    graphql`
      query NodeGpuUtilizationPanelResultQuery(
        $id: UUID!
        $scope: MetricPresetScope!
        $input: ExecuteMetricPresetInput
      ) {
        scopedMetricPresetResult(id: $id, scope: $scope, input: $input)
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
    deferred.variables,
    { fetchPolicy: 'store-and-network', fetchKey: deferred.fetchKey },
  );
  const result = readOrThrow(
    data.scopedMetricPresetResult,
    'the GPU utilization preset result',
  );
  if (result && result.status !== 'success') {
    throw new Error(`Prometheus reported status ${result.status}`);
  }
  const series = result ? toNodeGpuSeries(result.result, deferred.source) : [];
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
            entityId
            metricName
            queryTemplate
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
    (
      readOrThrow(data.publicMetricPresets, 'the metric presets')?.items ?? []
    ).map((preset) => ({
      ...preset,
      options: { groupLabels: preset.groupLabels },
    })),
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
      presetId={picked.preset.entityId}
      resourceGroupId={resourceGroupId}
      source={picked.source}
      allowedGroupLabels={picked.preset.groupLabels}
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
