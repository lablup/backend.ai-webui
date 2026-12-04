/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NodeGpuUtilizationPanelPresetsQuery } from '../../../__generated__/NodeGpuUtilizationPanelPresetsQuery.graphql';
import type { NodeGpuUtilizationPanelResultQuery } from '../../../__generated__/NodeGpuUtilizationPanelResultQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { ChartBox } from '../ResourceChartPanel';
import MemberCard from '../memberCards/MemberCard';
import { readPrimary } from '../panelPermission';
import type { DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import {
  GPU_UTIL_METRIC,
  gpuUtilGroupOptions,
  gpuUtilStep,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuRows,
  toNodeGpuSeries,
} from './superadminCardData';
import { Text } from '@lablup/ui-common/Text';
import {
  Chart,
  ChartAxis,
  ChartLine,
  ChartTooltip,
  useChartColors,
} from '@lablup/ui-common/lab';
import { BAIFlex, BAILink, filterOutNullAndUndefined } from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Circle } from 'lucide-react';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const DAY_MS = 24 * 60 * 60 * 1000;

const GpuUtilizationChart: React.FC<{
  presetId: string;
  metricName: string;
  allowedGroupLabels: ReadonlyArray<string>;
  timeRange: DateTimeWindow;
  label: string;
  fetchKey: string;
}> = ({
  presetId,
  metricName,
  allowedGroupLabels,
  timeRange,
  label,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const colors = useChartColors();
  const variables = useDeferredValue({
    id: presetId,
    timeRange: {
      start: timeRange.after,
      end: timeRange.before,
      step: gpuUtilStep(timeRange),
    },
    options: gpuUtilGroupOptions(allowedGroupLabels),
  });
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelResultQuery>(
    graphql`
      query NodeGpuUtilizationPanelResultQuery(
        $id: ID!
        $timeRange: QueryTimeRangeInput!
        $options: ExecuteQueryDefinitionOptionsInput
      ) {
        prometheusQueryPresetResult(
          id: $id
          timeRange: $timeRange
          options: $options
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
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const result = readPrimary(data.prometheusQueryPresetResult);
  const series =
    result?.status === 'success'
      ? toNodeGpuSeries(result.result, metricName)
      : [];
  if (series.length === 0) {
    return (
      <Text type="supporting">{t('dashboard.card.NoGpuUtilizationData')}</Text>
    );
  }

  const rows = toNodeGpuRows(series);
  const palette = colors.categorical(series.length);
  const colorOf = (index: number) => palette[index % palette.length];
  const start = new Date(timeRange.after).getTime();
  const end = new Date(timeRange.before).getTime();
  const spansDays = end - start > DAY_MS;
  // A preset that sums per-GPU values can pass 100.
  const yMax = Math.max(
    100,
    ...series.flatMap(({ points }) => points.map(({ value }) => value)),
  );

  return (
    <ChartBox>
      {(height) => (
        <Chart
          data={rows}
          xKey="x"
          yKeys={series.map((_series, index) => seriesKey(index))}
          height={height}
          xDomain={[start, end]}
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
          {series.map(({ name }, index) => (
            <ChartLine
              key={name}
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
                    <BAIFlex key={name} gap="xs" align="center">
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
}> = ({ timeRange, label, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const buildPath = useProjectPath();
  const data = useLazyLoadQuery<NodeGpuUtilizationPanelPresetsQuery>(
    graphql`
      query NodeGpuUtilizationPanelPresetsQuery($limit: Int!) {
        prometheusQueryPresets(limit: $limit) @catch(to: RESULT) {
          edges {
            node {
              entityId
              metricName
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
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const preset = pickGpuUtilPreset(
    filterOutNullAndUndefined(
      readPrimary(data.prometheusQueryPresets)?.edges.map((edge) => edge?.node),
    ),
  );
  if (!preset) {
    return (
      <BAIFlex direction="column" align="start" gap="xs">
        <Text type="supporting">
          {t('dashboard.card.NoGpuUtilizationPreset', {
            metric: GPU_UTIL_METRIC,
          })}
        </Text>
        <BAILink
          to={`${buildPath('deployments', { scope: 'admin' })}?tab=prometheus-preset`}
        >
          {t('webui.menu.PrometheusPreset')}
        </BAILink>
      </BAIFlex>
    );
  }
  return (
    <GpuUtilizationChart
      presetId={preset.entityId}
      metricName={preset.metricName}
      allowedGroupLabels={preset.options.groupLabels}
      timeRange={timeRange}
      label={label}
      fetchKey={fetchKey}
    />
  );
};

/** Each node's GPU utilization over the card's range, from the dcgm-exporter query preset. */
const NodeGpuUtilizationPanel: React.FC<PanelComponentProps> = ({
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const title = t('dashboard.card.NodeGpuUtilization');
  return (
    <MemberCard
      title={title}
      tooltip={t('dashboard.card.NodeGpuUtilizationTooltip', {
        metric: GPU_UTIL_METRIC,
      })}
      fetchKey={fetchKey}
    >
      {(key) => (
        <NodeGpuUtilization
          timeRange={vars.timeRange}
          label={title}
          fetchKey={key}
        />
      )}
    </MemberCard>
  );
};

export default NodeGpuUtilizationPanel;
