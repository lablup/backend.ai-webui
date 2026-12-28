/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentMetricChartsPresetsQuery } from '../../../__generated__/DeploymentMetricChartsPresetsQuery.graphql';
import type {
  DeploymentMetricChartsResultQuery,
  DeploymentMetricChartsResultQuery$data,
} from '../../../__generated__/DeploymentMetricChartsResultQuery.graphql';
import {
  gpuUtilRange,
  seriesKey,
  toNodeGpuRows,
} from '../../../components/DashboardPanels/cards/nodeGpuUtilizationData';
import { permissionDeniedCode } from '../../../components/DashboardPanels/panelPermission';
import { rangeToDateTimeFilter } from '../../../components/DashboardPanels/timeRange';
import PrometheusQueryPresetEditorModal from '../../../components/PrometheusQueryPresetEditorModal';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { useCurrentUserRole } from '../../../hooks/backendai';
import {
  DEPLOYMENT_ID_LABEL,
  SERVING_METRICS,
  type ServingMetricKey,
  formatSeconds,
  pickServingMetricPreset,
  servingMetricTimeWindow,
  toServingMetricLines,
} from '../helper/servingMetrics';
import { ChartTooltipSurface } from '@lablup/ui-common';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Icon } from '@lablup/ui-common/Icon';
import { HStack, StackItem, VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import {
  Chart,
  ChartAxis,
  ChartLegend,
  ChartLine,
  ChartTooltip,
  useChartColors,
} from '@lablup/ui-common/lab';
import { typeScaleVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  useFetchKey,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import type { GraphQLFormattedError } from 'graphql';
import * as _ from 'lodash-es';
import {
  ChartLine as ChartLineIcon,
  Lock,
  Plus,
  TriangleAlert,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const CHART_HEIGHT = 200;
const DAY_MS = 24 * 60 * 60 * 1000;

const styles = stylex.create({
  tile: { flex: '1 1 420px', minWidth: 0 },
  // The theme's level 6 is 10px, smaller than the empty state under it.
  tileTitle: {
    fontSize: typeScaleVars['--text-label-size'],
    lineHeight: typeScaleVars['--text-label-leading'],
  },
});

interface MetricSource {
  key: ServingMetricKey;
  name: string;
  metricName: string;
  hasPreset: boolean;
  result: DeploymentMetricChartsResultQuery$data['kvCache'];
}

const errorMessageOf = (errors: ReadonlyArray<unknown>): string | undefined =>
  (errors as ReadonlyArray<GraphQLFormattedError>)
    .map((error) => error?.message)
    .find(Boolean);

/** One serving metric over the range: its lines, or why there are none. */
const DeploymentMetricChart: React.FC<{
  title: string;
  sources: ReadonlyArray<MetricSource>;
  xDomain: [number, number];
  /** The y-axis reaches at least this far. */
  yMax?: number;
  formatValue: (value: number) => string;
  /** Opens the create modal for a metric without a preset; absent when the viewer cannot create one. */
  onCreatePreset?: (key: ServingMetricKey) => void;
}> = ({ title, sources, xDomain, yMax, formatValue, onCreatePreset }) => {
  const { t } = useTranslation();
  const colors = useChartColors();
  const missing = sources.filter(({ hasPreset }) => !hasPreset);
  const failed = sources.flatMap(({ result }) => {
    if (!result) return [];
    if (!result.ok) return [errorMessageOf(result.errors) ?? ''];
    return result.value && result.value.status !== 'success' ? [''] : [];
  });
  const lines = sources.flatMap(({ name, result }) =>
    result?.ok && result.value
      ? toServingMetricLines(name, result.value.result)
      : [],
  );
  const palette = colors.categorical(Math.max(lines.length, 1));
  const colorOf = (index: number) => palette[index % palette.length];
  const missingText = t('deployment.metrics.NoPresetFor', {
    metric: missing.map(({ metricName }) => metricName).join(', '),
  });
  // One at a time: the list refetches after each, and the next missing metric takes the button.
  const createPresetButton = onCreatePreset && missing[0] && (
    <Button
      size="sm"
      icon={<Plus size="1em" />}
      label={t('prometheusQueryPreset.CreatePreset')}
      onClick={() => onCreatePreset(missing[0].key)}
    />
  );

  let body: React.ReactNode;
  if (missing.length === sources.length) {
    body = (
      <EmptyState
        isCompact
        headingLevel={6}
        icon={<Icon icon={ChartLineIcon} size="lg" color="secondary" />}
        title={t('deployment.metrics.NoPreset')}
        description={missingText}
        actions={createPresetButton}
      />
    );
  } else if (failed.length > 0) {
    body = (
      <EmptyState
        isCompact
        headingLevel={6}
        icon={<Icon icon={TriangleAlert} size="lg" color="secondary" />}
        title={t('deployment.metrics.LoadFailed')}
        description={failed.find(Boolean)}
      />
    );
  } else if (lines.length === 0) {
    body = (
      <EmptyState
        isCompact
        headingLevel={6}
        icon={<Icon icon={ChartLineIcon} size="lg" color="secondary" />}
        title={t('deployment.metrics.NoData')}
        description={t('deployment.metrics.NoDataDescription')}
      />
    );
  } else {
    const dataMax = _.max(
      lines.flatMap(({ points }) => points.map(({ value }) => value)),
    )!;
    const spansDays = xDomain[1] - xDomain[0] > DAY_MS;
    body = (
      <>
        <Chart
          data={toNodeGpuRows(lines)}
          xKey="x"
          yKeys={lines.map((_line, index) => seriesKey(index))}
          height={CHART_HEIGHT}
          xDomain={xDomain}
          yDomain={[0, Math.max(dataMax, yMax ?? 0) || 1]}
          label={title}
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
            tickFormat={(value) => formatValue(Number(value))}
          />
          {lines.map((_line, index) => (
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
                items={lines.flatMap(({ name }, index) => {
                  const value = datum[seriesKey(index)];
                  return typeof value === 'number'
                    ? [
                        {
                          name,
                          value: formatValue(value),
                          color: colorOf(index),
                        },
                      ]
                    : [];
                })}
              />
            )}
          />
        </Chart>
        {(sources.length > 1 || lines.length > 1) && (
          <ChartLegend
            items={lines.map(({ name }, index) => ({
              label: name,
              color: colorOf(index),
            }))}
          />
        )}
      </>
    );
  }

  return (
    <StackItem xstyle={styles.tile}>
      <VStack align="stretch" gap={2}>
        <Heading level={6} xstyle={styles.tileTitle}>
          {title}
        </Heading>
        {body}
        {/* One of two metrics has no preset: said under the chart, the failure or the empty state alike. */}
        {missing.length > 0 && missing.length < sources.length && (
          <HStack align="center" gap={2} wrap="wrap">
            <Text type="supporting" color="secondary">
              {missingText}
            </Text>
            {createPresetButton}
          </HStack>
        )}
      </VStack>
    </StackItem>
  );
};

type ServingMetricPresetPick = {
  readonly entityId: string;
  readonly timeWindow: string | null | undefined;
} | null;

/** The charts once the presets are picked; runs every picked preset in one request. */
const DeploymentMetricChartGrid: React.FC<{
  deploymentId: string;
  range: string;
  now: number;
  fetchKey: string;
  presets: Readonly<Record<ServingMetricKey, ServingMetricPresetPick>>;
  onCreatePreset?: (key: ServingMetricKey) => void;
}> = ({ deploymentId, range, now, fetchKey, presets, onCreatePreset }) => {
  const { t } = useTranslation();
  const { kvCache, running, waiting, successRate, latency } = presets;
  const { start, end, step } = gpuUtilRange(rangeToDateTimeFilter(range, now));
  const data = useLazyLoadQuery<DeploymentMetricChartsResultQuery>(
    graphql`
      query DeploymentMetricChartsResultQuery(
        $timeRange: QueryTimeRangeInput!
        $options: ExecuteQueryDefinitionOptionsInput!
        $kvCacheOn: Boolean!
        $kvCacheId: ID!
        $kvCacheWindow: String
        $runningOn: Boolean!
        $runningId: ID!
        $runningWindow: String
        $waitingOn: Boolean!
        $waitingId: ID!
        $waitingWindow: String
        $successRateOn: Boolean!
        $successRateId: ID!
        $successRateWindow: String
        $latencyOn: Boolean!
        $latencyId: ID!
        $latencyWindow: String
      ) {
        kvCache: prometheusQueryPresetResult(
          id: $kvCacheId
          timeRange: $timeRange
          options: $options
          timeWindow: $kvCacheWindow
        ) @include(if: $kvCacheOn) @catch(to: RESULT) {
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
        running: prometheusQueryPresetResult(
          id: $runningId
          timeRange: $timeRange
          options: $options
          timeWindow: $runningWindow
        ) @include(if: $runningOn) @catch(to: RESULT) {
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
        waiting: prometheusQueryPresetResult(
          id: $waitingId
          timeRange: $timeRange
          options: $options
          timeWindow: $waitingWindow
        ) @include(if: $waitingOn) @catch(to: RESULT) {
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
        successRate: prometheusQueryPresetResult(
          id: $successRateId
          timeRange: $timeRange
          options: $options
          timeWindow: $successRateWindow
        ) @include(if: $successRateOn) @catch(to: RESULT) {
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
        latency: prometheusQueryPresetResult(
          id: $latencyId
          timeRange: $timeRange
          options: $options
          timeWindow: $latencyWindow
        ) @include(if: $latencyOn) @catch(to: RESULT) {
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
      timeRange: { start, end, step },
      // One line per chart: every replica of this deployment, combined by the preset.
      options: {
        filterLabels: [{ key: DEPLOYMENT_ID_LABEL, value: deploymentId }],
        groupLabels: [],
      },
      // A skipped field still needs its `ID!` variable.
      kvCacheOn: !!kvCache,
      kvCacheId: kvCache?.entityId ?? '',
      kvCacheWindow: servingMetricTimeWindow(kvCache?.timeWindow, step),
      runningOn: !!running,
      runningId: running?.entityId ?? '',
      runningWindow: servingMetricTimeWindow(running?.timeWindow, step),
      waitingOn: !!waiting,
      waitingId: waiting?.entityId ?? '',
      waitingWindow: servingMetricTimeWindow(waiting?.timeWindow, step),
      successRateOn: !!successRate,
      successRateId: successRate?.entityId ?? '',
      successRateWindow: servingMetricTimeWindow(successRate?.timeWindow, step),
      latencyOn: !!latency,
      latencyId: latency?.entityId ?? '',
      latencyWindow: servingMetricTimeWindow(latency?.timeWindow, step),
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );

  // Running a preset is one global permission (superadmin or the monitor role), so a
  // denial of one field is a denial of all.
  const isDenied = [
    data.kvCache,
    data.running,
    data.waiting,
    data.successRate,
    data.latency,
  ].some(
    (result) => result?.ok === false && permissionDeniedCode(result.errors),
  );
  if (isDenied) {
    return (
      <EmptyState
        isCompact
        headingLevel={6}
        icon={<Icon icon={Lock} size="lg" color="secondary" />}
        title={t('deployment.metrics.NoPermission')}
        description={t('deployment.metrics.NoPermissionDescription')}
      />
    );
  }

  const xDomain: [number, number] = [
    new Date(start).getTime(),
    new Date(end).getTime(),
  ];
  const count = (value: number) => `${_.round(value, 2)}`;
  return (
    <HStack wrap="wrap" align="start" gap={5}>
      <DeploymentMetricChart
        title={t('deployment.metrics.KvCacheUsage')}
        sources={[
          {
            name: t('deployment.metrics.KvCacheUsage'),
            key: 'kvCache',
            metricName: SERVING_METRICS.kvCache.metricName,
            hasPreset: !!kvCache,
            result: data.kvCache,
          },
        ]}
        xDomain={xDomain}
        onCreatePreset={onCreatePreset}
        // A ratio of 0 to 1.
        yMax={1}
        formatValue={(value) => `${_.round(value * 100, 1)}%`}
      />
      <DeploymentMetricChart
        title={t('deployment.metrics.Requests')}
        sources={[
          {
            name: t('deployment.metrics.Running'),
            key: 'running',
            metricName: SERVING_METRICS.running.metricName,
            hasPreset: !!running,
            result: data.running,
          },
          {
            name: t('deployment.metrics.Waiting'),
            key: 'waiting',
            metricName: SERVING_METRICS.waiting.metricName,
            hasPreset: !!waiting,
            result: data.waiting,
          },
        ]}
        xDomain={xDomain}
        onCreatePreset={onCreatePreset}
        formatValue={count}
      />
      <DeploymentMetricChart
        title={t('deployment.metrics.SuccessfulRequestsPerSecond')}
        sources={[
          {
            name: t('deployment.metrics.SuccessfulRequestsPerSecond'),
            key: 'successRate',
            metricName: SERVING_METRICS.successRate.metricName,
            hasPreset: !!successRate,
            result: data.successRate,
          },
        ]}
        xDomain={xDomain}
        onCreatePreset={onCreatePreset}
        formatValue={count}
      />
      <DeploymentMetricChart
        title={t('deployment.metrics.RequestLatency')}
        sources={[
          {
            name: t('deployment.metrics.RequestLatency'),
            key: 'latency',
            metricName: SERVING_METRICS.latency.metricName,
            hasPreset: !!latency,
            result: data.latency,
          },
        ]}
        xDomain={xDomain}
        onCreatePreset={onCreatePreset}
        formatValue={formatSeconds}
      />
    </HStack>
  );
};

/**
 * The deployment's serving metrics over `range`, one chart per metric, each from the
 * Prometheus query preset that reads it narrowed to this deployment.
 */
const DeploymentMetricCharts: React.FC<{
  /** The deployment's UUID, which its replicas' metrics carry as `deployment_id`. */
  deploymentId: string;
  /** A preset (`now-1h`) or a fixed window (`<ISO>/<ISO>`). */
  range: string;
  /** The end of a relative range, in epoch ms; fixed between refreshes. */
  now: number;
  fetchKey: string;
}> = ({ deploymentId, range, now, fetchKey }) => {
  const [creatingPresetFor, setCreatingPresetFor] =
    useState<ServingMetricKey | null>(null);
  // A created preset is a new list member the store cannot know about, so the list refetches.
  const [presetsFetchKey, updatePresetsFetchKey] = useFetchKey();
  // Only a superadmin may create a preset.
  const canCreatePreset = useCurrentUserRole() === 'superadmin';
  const { prometheusQueryPresets } =
    useLazyLoadQuery<DeploymentMetricChartsPresetsQuery>(
      graphql`
        query DeploymentMetricChartsPresetsQuery($limit: Int!) {
          prometheusQueryPresets(limit: $limit) @catch(to: RESULT) {
            edges {
              node {
                entityId
                rank
                metricName
                queryTemplate
                timeWindow
                options {
                  filterLabels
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
  if (!prometheusQueryPresets.ok) {
    throw new Error(
      errorMessageOf(prometheusQueryPresets.errors) ??
        'Could not read the Prometheus query presets',
    );
  }
  const presets = filterOutNullAndUndefined(
    prometheusQueryPresets.value?.edges.map((edge) => edge?.node) ?? [],
  );
  const pick = (key: ServingMetricKey) =>
    pickServingMetricPreset(presets, SERVING_METRICS[key]);
  return (
    <>
      <DeploymentMetricChartGrid
        deploymentId={deploymentId}
        range={range}
        now={now}
        fetchKey={fetchKey}
        presets={{
          kvCache: pick('kvCache'),
          running: pick('running'),
          waiting: pick('waiting'),
          successRate: pick('successRate'),
          latency: pick('latency'),
        }}
        onCreatePreset={canCreatePreset ? setCreatingPresetFor : undefined}
      />
      <BAIUnmountAfterClose>
        <PrometheusQueryPresetEditorModal
          open={!!creatingPresetFor}
          initialValues={
            creatingPresetFor
              ? SERVING_METRICS[creatingPresetFor].presetPrefill
              : undefined
          }
          onRequestClose={(success) => {
            setCreatingPresetFor(null);
            if (success) updatePresetsFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DeploymentMetricCharts;
