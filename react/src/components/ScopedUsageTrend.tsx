/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ScopedUsageTrendPresetQuery } from '../__generated__/ScopedUsageTrendPresetQuery.graphql';
import type {
  ScopedUsageTrendQuery,
  SessionMetricScope,
} from '../__generated__/ScopedUsageTrendQuery.graphql';
import { getErrorCode } from '../helper/forbiddenError';
import {
  addLabelMatchers,
  groupByLabels,
  isMetricStoreError,
} from '../helper/metricQuery';
import { useTanQuery } from '../hooks/reactQueryAlias';
import MetricStoreErrorBanner from './MetricStoreErrorBanner';
import UsageTrendGraph from './UsageTrendGraph';
import { Banner } from '@lablup/ui-common/Banner';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAISkeleton,
  BAIText,
  formatNumber,
  isPermissionDeniedCode,
  PermissionDeniedError,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

// The refusals the card explains; any other failure is its error boundary's.
const REFUSAL = /_(bad-request|too-many-requests)$/;

/**
 * The preset's query as the sums of the scope: at most the used and the limit
 * of CPU and memory. `null` when the preset cannot be grouped that way.
 */
const toScopedUsageQuery = (queryTemplate: string): string | null => {
  const filtered = addLabelMatchers(
    queryTemplate,
    'backendai_container_utilization',
    [
      { key: 'container_metric_name', value: 'cpu_util|mem', isRegex: true },
      { key: 'value_type', value: 'current|capacity', isRegex: true },
    ],
  );
  if (filtered === null) return null;
  // No fallback: ungrouped, the store answers with every session's values.
  return groupByLabels(filtered, ['container_metric_name', 'value_type']);
};

interface ScopedUsageTrendProps {
  scope: SessionMetricScope;
  fetchKey: string;
  /** Throws a refusal as `PermissionDeniedError` in place of the notice. */
  throwsOnDenial?: boolean;
}

/** The CPU and memory usage of the sessions of one scope over the last hour. */
const ScopedUsageTrend: React.FC<ScopedUsageTrendProps> = ({
  scope,
  fetchKey,
  throwsOnDenial = false,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const environment = useRelayEnvironment();
  const { publicMetricPresets } = useLazyLoadQuery<ScopedUsageTrendPresetQuery>(
    graphql`
      query ScopedUsageTrendPresetQuery {
        publicMetricPresets(
          filter: {
            metricName: { equals: "backendai_container_utilization" }
            name: { iContains: "Instant Value (sum)" }
          }
          orderBy: [{ rank: ASC }]
          limit: 1
        ) {
          items {
            queryTemplate
          }
        }
      }
    `,
    {},
    { fetchKey, fetchPolicy: 'store-and-network' },
  );

  const template = publicMetricPresets.items[0]?.queryTemplate;
  const query = template ? toScopedUsageQuery(template) : null;
  // Not `useLazyLoadQuery`: the field is non-null, so a refusal answers with no
  // data at all, which Relay throws and `@catch` cannot take. Not suspense
  // either: a refresh must not hold the page's transition on a slow store.
  const {
    data: metric,
    error,
    isFetching,
    refetch,
  } = useTanQuery({
    queryKey: ['ScopedUsageTrend', scope, query],
    queryFn: async () => {
      const end = dayjs();
      const start = end.subtract(1, 'hour');
      const range = { start: start.unix(), end: end.unix() };
      if (query === null) return { range, series: [] };
      try {
        const data = await fetchQuery<ScopedUsageTrendQuery>(
          environment,
          graphql`
            query ScopedUsageTrendQuery(
              $scope: SessionMetricScope!
              $input: SessionMetricQueryInput!
            ) {
              scopedSessionMetric(scope: $scope, input: $input) {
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
            scope,
            input: {
              query,
              timeRange: {
                start: start.toISOString(),
                end: end.toISOString(),
                step: '1m',
              },
            },
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return { range, series: data?.scopedSessionMetric.result ?? [] };
      } catch (error) {
        const code = getErrorCode(error) ?? '';
        if (
          !isMetricStoreError(code) &&
          !REFUSAL.test(code) &&
          !isPermissionDeniedCode(code)
        )
          throw error;
        return { range, series: [], code };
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
  if (query !== null && !metric) return <BAISkeleton />;

  const code = metric?.code ?? '';
  if (throwsOnDenial && isPermissionDeniedCode(code)) {
    // A remount reads the cached refusal again before it is decided.
    if (isFetching) return <BAISkeleton />;
    throw new PermissionDeniedError(code);
  }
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
  const unreadableReason =
    query === null
      ? t('session.usageTrend.NoPreset')
      : isPermissionDeniedCode(code)
        ? t('session.usageTrend.NoPermission')
        : code.endsWith('_too-many-requests')
          ? t('session.usageTrend.TooManyRequests')
          : code.endsWith('_bad-request')
            ? t('session.usageTrend.QueryRefused')
            : null;
  if (unreadableReason) {
    return <Banner status="info" title={unreadableReason} />;
  }

  const { series, range } = metric!;
  const valuesOf = (metricName: string, valueType: string) =>
    series.find((item) =>
      _.every(
        { container_metric_name: metricName, value_type: valueType },
        (value, key) =>
          item.metric.some(
            (label) => label.key === key && label.value === value,
          ),
      ),
    )?.values ?? [];
  const memoryLimit = _.keyBy(valuesOf('mem', 'capacity'), 'timestamp');
  // The store answers `NaN` or `+Inf` for some samples, and a limit may be 0.
  const toPoints = (
    metricName: string,
    toValue: (point: { timestamp: number; value: string }) => number,
  ) =>
    valuesOf(metricName, 'current')
      .map((point) => ({
        timestamp: point.timestamp,
        value: toValue(point),
      }))
      .filter((point) => Number.isFinite(point.value));

  const graphs = [
    {
      key: 'cpu',
      title: t('session.usageTrend.CpuCoresUsed'),
      // `current` of `cpu_util` is in millicores.
      points: toPoints('cpu_util', (point) => Number(point.value) / 1000),
      yDomain: [0, 'auto'] as [number, 'auto'],
      // A few millicores would read as `<0.01` with the default places.
      formatValue: (value: number) =>
        formatNumber(value, { maxDecimalPlaces: 4 }),
    },
    {
      key: 'mem',
      title: t('session.launcher.Memory'),
      points: toPoints('mem', (point) => {
        const limit = Number(memoryLimit[point.timestamp]?.value);
        return Number.isFinite(limit)
          ? (Number(point.value) / limit) * 100
          : NaN;
      }),
      yDomain: [0, 100] as [number, number],
      formatValue: (value: number) => `${formatNumber(value)}%`,
    },
  ].filter((graph) => graph.points.length > 0);

  if (graphs.length === 0) {
    return (
      <BAIText type="secondary">{t('session.usageTrend.NoMetricsYet')}</BAIText>
    );
  }

  return (
    <Grid columns={md ? 2 : 1} gap={4}>
      {graphs.map(({ key, ...graph }) => (
        <UsageTrendGraph key={key} range={range} {...graph} />
      ))}
    </Grid>
  );
};

export default ScopedUsageTrend;
