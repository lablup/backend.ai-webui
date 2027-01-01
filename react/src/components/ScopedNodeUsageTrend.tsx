/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ScopedNodeUsageTrendPresetQuery } from '../__generated__/ScopedNodeUsageTrendPresetQuery.graphql';
import type {
  AgentMetricScope,
  ScopedNodeUsageTrendQuery,
} from '../__generated__/ScopedNodeUsageTrendQuery.graphql';
import { getErrorCode } from '../helper/forbiddenError';
import { averageSeries, isMetricStoreError } from '../helper/metricQuery';
import {
  getMetricRefusalReason,
  isExplainedMetricReadError,
} from '../helper/metricReadRefusal';
import { useTanQuery } from '../hooks/reactQueryAlias';
import MetricStoreErrorBanner from './MetricStoreErrorBanner';
import UsageTrendGraph from './UsageTrendGraph';
import { Banner } from '@lablup/ui-common/Banner';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAISkeleton,
  BAIText,
  formatNumber,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

interface ScopedNodeUsageTrendProps {
  scope: AgentMetricScope;
  fetchKey: string;
}

/**
 * The CPU and memory utilization of the nodes of one scope over the last hour,
 * averaged over its agents.
 */
const ScopedNodeUsageTrend: React.FC<ScopedNodeUsageTrendProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const environment = useRelayEnvironment();
  const presets = useLazyLoadQuery<ScopedNodeUsageTrendPresetQuery>(
    graphql`
      query ScopedNodeUsageTrendPresetQuery {
        cpu: publicMetricPresets(
          filter: {
            metricName: { equals: "node_cpu_seconds_total" }
            name: { equals: "Node CPU Utilization" }
          }
          orderBy: [{ rank: ASC }]
        ) {
          items {
            queryTemplate
            targetType
          }
        }
        memory: publicMetricPresets(
          filter: {
            metricName: { equals: "node_memory_MemAvailable_bytes" }
            name: { equals: "Node Memory Utilization" }
          }
          orderBy: [{ rank: ASC }]
        ) {
          items {
            queryTemplate
            targetType
          }
        }
      }
    `,
    {},
    { fetchKey, fetchPolicy: 'store-and-network' },
  );

  const toNodeQuery = ({
    items,
  }: ScopedNodeUsageTrendPresetQuery['response']['cpu']) => {
    const preset = items.find((item) => item.targetType === 'AGENT');
    return preset ? averageSeries(preset.queryTemplate) : null;
  };
  const cpuQuery = toNodeQuery(presets.cpu);
  const memoryQuery = toNodeQuery(presets.memory);
  const hasNoQuery = cpuQuery === null && memoryQuery === null;
  // Not `useLazyLoadQuery`, for the reasons in `ScopedUsageTrend`.
  const {
    data: metric,
    error,
    isFetching,
    refetch,
  } = useTanQuery({
    queryKey: ['ScopedNodeUsageTrend', scope, cpuQuery, memoryQuery],
    queryFn: async () => {
      const end = dayjs();
      const start = end.subtract(1, 'hour');
      const range = { start: start.unix(), end: end.unix() };
      if (hasNoQuery) return { range, cpu: [], memory: [] };
      const toInput = (query: string | null) => ({
        query: query ?? '',
        timeRange: {
          start: start.toISOString(),
          end: end.toISOString(),
          step: '1m',
        },
      });
      try {
        const data = await fetchQuery<ScopedNodeUsageTrendQuery>(
          environment,
          graphql`
            query ScopedNodeUsageTrendQuery(
              $scope: AgentMetricScope!
              $cpuInput: AgentMetricQueryInput!
              $memoryInput: AgentMetricQueryInput!
              $hasCpu: Boolean!
              $hasMemory: Boolean!
            ) {
              cpu: scopedAgentMetric(scope: $scope, input: $cpuInput)
                @include(if: $hasCpu) {
                result {
                  values {
                    timestamp
                    value
                  }
                }
              }
              memory: scopedAgentMetric(scope: $scope, input: $memoryInput)
                @include(if: $hasMemory) {
                result {
                  values {
                    timestamp
                    value
                  }
                }
              }
            }
          `,
          {
            scope,
            cpuInput: toInput(cpuQuery),
            memoryInput: toInput(memoryQuery),
            hasCpu: cpuQuery !== null,
            hasMemory: memoryQuery !== null,
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        // `avg(...)` answers with at most one series.
        return {
          range,
          cpu: data?.cpu?.result[0]?.values ?? [],
          memory: data?.memory?.result[0]?.values ?? [],
        };
      } catch (error) {
        const code = getErrorCode(error) ?? '';
        if (!isExplainedMetricReadError(code)) throw error;
        return { range, cpu: [], memory: [], code };
      }
    },
    retry: false,
  });
  // A new key reads again, unless the last read is still running: a user runs a
  // few metric queries at a time.
  useEffect(() => {
    void refetch({ cancelRefetch: false });
  }, [fetchKey, refetch]);

  // Not `throwOnError`: with it a remount does not send a failed first read again.
  if (error && !isFetching) throw error;
  if (!hasNoQuery && !metric) return <BAISkeleton />;

  const code = metric?.code ?? '';
  if (isMetricStoreError(code)) {
    return (
      <MetricStoreErrorBanner
        code={code}
        onRetry={async () => {
          await refetch();
        }}
      />
    );
  }
  const unreadableReason = hasNoQuery
    ? t('session.usageTrend.NoPreset')
    : getMetricRefusalReason(t, code);
  if (unreadableReason) {
    return <Banner status="info" title={unreadableReason} />;
  }

  const { cpu, memory, range } = metric!;
  const graphs = [
    {
      key: 'cpu',
      title: t('session.usageTrend.CpuUtilization'),
      values: cpu,
    },
    {
      key: 'mem',
      title: t('session.usageTrend.MemoryUtilization'),
      values: memory,
    },
  ]
    .map(({ values, ...graph }) => ({
      ...graph,
      // The store answers `NaN` or `+Inf` for some samples.
      points: values
        .map(({ timestamp, value }) => ({ timestamp, value: Number(value) }))
        .filter((point) => Number.isFinite(point.value)),
    }))
    .filter((graph) => graph.points.length > 0);

  if (graphs.length === 0) {
    return (
      <BAIText type="secondary">{t('session.usageTrend.NoMetricsYet')}</BAIText>
    );
  }

  return (
    <Grid columns={md ? 2 : 1} gap={4}>
      {graphs.map(({ key, ...graph }) => (
        <UsageTrendGraph
          key={key}
          range={range}
          yDomain={[0, 100]}
          formatValue={(value) => `${formatNumber(value)}%`}
          {...graph}
        />
      ))}
    </Grid>
  );
};

export default ScopedNodeUsageTrend;
