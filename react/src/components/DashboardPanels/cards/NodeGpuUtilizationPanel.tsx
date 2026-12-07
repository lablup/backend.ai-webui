/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NodeGpuUtilizationPanelPresetsQuery } from '../../../__generated__/NodeGpuUtilizationPanelPresetsQuery.graphql';
import type { NodeGpuUtilizationPanelResultQuery } from '../../../__generated__/NodeGpuUtilizationPanelResultQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { useCurrentUserRole } from '../../../hooks/backendai';
import PrometheusQueryPresetEditorModal from '../../PrometheusQueryPresetEditorModal';
import { ChartBox } from '../ResourceChartPanel';
import MemberCard from '../memberCards/MemberCard';
import { readPrimary } from '../panelPermission';
import type { DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import {
  GPU_UTIL_PRESET_PREFILL,
  GPU_UTIL_SOURCES,
  type GpuUtilSource,
  gpuUtilGroupOptions,
  gpuUtilRange,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuRows,
  toNodeGpuSeries,
} from './nodeGpuUtilizationData';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Icon } from '@lablup/ui-common/Icon';
import { Text } from '@lablup/ui-common/Text';
import {
  Chart,
  ChartAxis,
  ChartLine,
  ChartTooltip,
  useChartColors,
} from '@lablup/ui-common/lab';
import {
  BAIFlex,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  useFetchKey,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Circle, Inbox, Plus } from 'lucide-react';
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
const GpuUtilizationEmpty: React.FC<{
  title: string;
  actions?: React.ReactNode;
}> = ({ title, actions }) => {
  'use memo';
  return (
    <EmptyState
      isCompact
      icon={<Icon icon={Inbox} size="lg" color="secondary" />}
      title={title}
      actions={actions}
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
  source: GpuUtilSource;
  allowedGroupLabels: ReadonlyArray<string>;
  timeRange: DateTimeWindow;
  label: string;
  fetchKey: string;
}> = ({ presetId, source, allowedGroupLabels, timeRange, label, fetchKey }) => {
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
      timeRange: { start, end, step },
      timeWindow,
      options: gpuUtilGroupOptions(allowedGroupLabels, source),
    },
  });
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelResultQuery>(
    graphql`
      query NodeGpuUtilizationPanelResultQuery(
        $id: ID!
        $timeRange: QueryTimeRangeInput!
        $options: ExecuteQueryDefinitionOptionsInput
        $timeWindow: String
      ) {
        prometheusQueryPresetResult(
          id: $id
          timeRange: $timeRange
          options: $options
          timeWindow: $timeWindow
        ) @catch(to: RESULT) {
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
    data.prometheusQueryPresetResult,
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
  const xStart = new Date(deferred.variables.timeRange.start).getTime();
  const xEnd = new Date(deferred.variables.timeRange.end).getTime();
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
              <BAIFlex direction="column" align="start">
                <Text type="supporting">
                  {dayjs(Number(datum.x)).format('lll')}
                </Text>
                {series.map(({ name }, index) => {
                  const value = datum[seriesKey(index)];
                  return typeof value === 'number' ? (
                    <BAIFlex key={seriesKey(index)} gap="xs" align="center">
                      {/* The swatch takes the line's data colour, which no token carries. */}
                      <Circle
                        size={10}
                        fill={colorOf(index)}
                        color={colorOf(index)}
                        aria-hidden
                      />
                      <Text>{`${name}: ${_.round(value, 1)}%`}</Text>
                    </BAIFlex>
                  ) : null;
                })}
              </BAIFlex>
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
  const isSuperAdmin = useCurrentUserRole() === 'superadmin';
  const [isCreatingPreset, setIsCreatingPreset] = useState(false);
  // A created preset is a new list member the store cannot know about, so the list refetches.
  const [presetsFetchKey, updatePresetsFetchKey] = useFetchKey();
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelPresetsQuery>(
    graphql`
      query NodeGpuUtilizationPanelPresetsQuery($limit: Int!) {
        prometheusQueryPresets(limit: $limit) @catch(to: RESULT) {
          edges {
            node {
              entityId
              metricName
              queryTemplate
              rank
              options {
                groupLabels
              }
            }
          }
        }
      }
    `,
    { limit: CATALOG_FETCH_LIMIT },
    {
      fetchPolicy: 'store-and-network',
      fetchKey: `${fetchKey}-${presetsFetchKey}`,
    },
  );
  const picked = pickGpuUtilPreset(
    filterOutNullAndUndefined(
      readOrThrow(
        data.prometheusQueryPresets,
        'the Prometheus query presets',
      )?.edges.map((edge) => edge?.node),
    ),
  );
  const source = picked?.source ?? null;
  const reportSource = useEffectEvent(() => onSourceChange(source));
  useEffect(() => reportSource(), [source]);
  if (!picked) {
    // Only a superadmin can create a preset.
    return isSuperAdmin ? (
      <>
        <GpuUtilizationEmpty
          title={t('dashboard.card.NoGpuUtilizationPreset', {
            metric: GPU_UTIL_PRESET_SOURCE.label,
          })}
          actions={
            <Button
              size="sm"
              icon={<Plus size="1em" />}
              label={t('prometheusQueryPreset.CreatePreset')}
              onClick={() => setIsCreatingPreset(true)}
            />
          }
        />
        <BAIUnmountAfterClose>
          <PrometheusQueryPresetEditorModal
            open={isCreatingPreset}
            initialValues={{
              ...GPU_UTIL_PRESET_PREFILL,
              description: t('dashboard.card.GpuUtilizationPresetDescription', {
                metric: GPU_UTIL_PRESET_SOURCE.label,
              }),
            }}
            onRequestClose={(success) => {
              setIsCreatingPreset(false);
              if (success) updatePresetsFetchKey();
            }}
          />
        </BAIUnmountAfterClose>
      </>
    ) : (
      <GpuUtilizationEmpty
        title={t('dashboard.card.NoGpuUtilizationPresetAskAdmin', {
          metric: GPU_UTIL_PRESET_SOURCE.label,
        })}
      />
    );
  }
  return (
    <GpuUtilizationChart
      presetId={picked.preset.entityId}
      source={picked.source}
      allowedGroupLabels={picked.preset.options.groupLabels}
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
