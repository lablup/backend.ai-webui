/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionUsageTrendFragment$key } from '../../../__generated__/SessionUsageTrendFragment.graphql';
import type { SessionUsageTrendPresetQuery } from '../../../__generated__/SessionUsageTrendPresetQuery.graphql';
import type { SessionUsageTrendQuery } from '../../../__generated__/SessionUsageTrendQuery.graphql';
import { ResourceNumbersOfSession } from '../../../components/ResourceNumbersOfSession';
import { getErrorCode } from '../../../helper/forbiddenError';
import { isMetricStoreError } from '../../../helper/metricQuery';
import { selectAllocatedResource } from '../../../helper/sessionAllocatedResource';
import { toCpuUtilizationPercent } from '../../../helper/sessionUtilization';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import { useTanQuery } from '../../../hooks/reactQueryAlias';
import {
  getUtilizationMetricName,
  toSessionUtilizationQuery,
} from '../../../hooks/useSessionUtilization';
import './SessionUsageTrend.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { Banner } from '@lablup/ui-common/Banner';
import { Grid } from '@lablup/ui-common/Grid';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAISkeleton,
  BAIText,
  formatNumber,
  useBAIBreakpoint,
  isPermissionDeniedCode,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

// The refusals the card explains; any other failure is its error boundary's.
const REFUSAL = /_(bad-request|too-many-requests)$/;

interface SessionUsageTrendProps {
  sessionFrgmt: SessionUsageTrendFragment$key;
  fetchKey: string;
}

/** The utilization of one session over an hour, one graph per resource. */
const SessionUsageTrend: React.FC<SessionUsageTrendProps> = ({
  sessionFrgmt,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const environment = useRelayEnvironment();
  const { token } = useTheme();
  const session = useFragment(
    graphql`
      fragment SessionUsageTrendFragment on Session {
        entityId
        state
        tag
        startedAt
        terminatedAt
        resourceAllocation {
          requested {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
      }
    `,
    sessionFrgmt,
  );
  const { publicMetricPresets } =
    useLazyLoadQuery<SessionUsageTrendPresetQuery>(
      // The preset of the current utilization (`useSessionUtilization`).
      graphql`
        query SessionUsageTrendPresetQuery {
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
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const allocated = selectAllocatedResource(
    session.resourceAllocation.requested,
    session.resourceAllocation.used,
    session.tag,
  );
  const {
    cpu,
    mem: _mem,
    shmem: _shmem,
    acceleratorType,
    ...devices
  } = allocated.resource as unknown as Record<string, string>;
  const acceleratorSlots = _.compact([
    ..._.keys(_.pickBy(devices, (quantity) => Number(quantity) > 0)),
    acceleratorType,
  ]);
  const graphs = [
    {
      metricName: getUtilizationMetricName('cpu'),
      title: t('session.launcher.CPU'),
    },
    {
      metricName: getUtilizationMetricName('mem'),
      title: t('session.launcher.Memory'),
    },
    ...acceleratorSlots.flatMap((slot) => {
      const name = mergedResourceSlots[slot]?.human_readable_name ?? slot;
      return [
        {
          metricName: getUtilizationMetricName(slot),
          title: t('session.usageTrend.AcceleratorUtilization', { name }),
        },
        {
          metricName: `${slot.split('.')[0]}_mem`,
          title: t('session.usageTrend.AcceleratorMemory', { name }),
        },
      ];
    }),
  ];

  const template = publicMetricPresets.items[0]?.queryTemplate;
  const query = template
    ? toSessionUtilizationQuery(
        template,
        _.uniq(graphs.map((graph) => graph.metricName)),
      )
    : null;
  const isEnded = ['TERMINATED', 'CANCELLED'].includes(session.state);
  // Not `useLazyLoadQuery`: the field is non-null, so a refusal answers with no
  // data at all, which Relay throws and `@catch` cannot take. Not suspense
  // either: a refresh must not hold the page's transition on a slow store.
  const {
    data: metric,
    isError,
    refetch,
  } = useTanQuery({
    queryKey: [
      'SessionUsageTrend',
      session.entityId,
      query,
      session.startedAt,
      session.terminatedAt,
      isEnded,
    ],
    queryFn: async () => {
      const end = dayjs((isEnded && session.terminatedAt) || undefined);
      const range = {
        start: end.subtract(1, 'hour').unix(),
        end: end.unix(),
      };
      if (query === null || !session.startedAt) return { range, series: [] };
      try {
        const data = await fetchQuery<SessionUsageTrendQuery>(
          environment,
          graphql`
            query SessionUsageTrendQuery(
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
            scope: { sessionId: session.entityId },
            input: {
              query,
              timeRange: {
                start: end.subtract(1, 'hour').toISOString(),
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
    staleTime: ({ state: { data } }) =>
      isEnded && session.terminatedAt && data && !data.code ? Infinity : 0,
    throwOnError: true,
  });
  // The range of an ended session no longer moves: one successful read is enough.
  const isFinal =
    isEnded && !!session.terminatedAt && !!metric && !metric.code && !isError;
  // A refresh of the page reads again, unless the last read is still running:
  // a user runs a few metric queries at a time.
  useEffect(() => {
    if (!isFinal) void refetch({ cancelRefetch: false });
  }, [fetchKey, isFinal, refetch]);

  if (!session.startedAt) {
    return (
      <BAIText type="secondary">
        {isEnded
          ? t('session.usageTrend.NeverStarted')
          : t('session.usageTrend.NoMetricsYet')}
      </BAIText>
    );
  }

  if (query !== null && !metric) return <BAISkeleton />;

  const code = metric?.code ?? '';
  const unreadableReason =
    query === null
      ? t('session.usageTrend.NoPreset')
      : isMetricStoreError(code)
        ? t('session.usageTrend.StoreUnavailable')
        : isPermissionDeniedCode(code)
          ? t('session.usageTrend.Forbidden')
          : code.endsWith('_too-many-requests')
            ? t('session.usageTrend.TooManyRequests')
            : code.endsWith('_bad-request')
              ? t('session.usageTrend.QueryRefused')
              : null;

  if (unreadableReason) {
    return (
      <BAIFlex direction="column" align="stretch" gap="sm">
        <Banner status="info" title={unreadableReason} />
        <BAIFlex gap="sm" wrap="wrap" align="center">
          <BAIText type="secondary">
            {t('session.launcher.ResourceAllocation')}
          </BAIText>
          <ResourceNumbersOfSession {...allocated} showDividers />
        </BAIFlex>
      </BAIFlex>
    );
  }
  const { series, range } = metric!;
  const drawn = graphs
    .map((graph) => {
      // One series per kernel: the mean, except CPU, a share of all its slots.
      const values = series
        .filter((item) =>
          item.metric.some(
            (label) =>
              label.key === 'container_metric_name' &&
              label.value === graph.metricName,
          ),
        )
        .flatMap((item) => [...item.values])
        // The store answers `NaN` or `+Inf` for some samples.
        .filter((point) => Number.isFinite(Number(point.value)));
      const points = _.sortBy(
        _.map(_.groupBy(values, 'timestamp'), (group) => {
          const numbers = group.map((point) => Number(point.value));
          return {
            timestamp: group[0].timestamp,
            value:
              graph.metricName === 'cpu_util'
                ? toCpuUtilizationPercent(_.sum(numbers), Number(cpu))
                : _.mean(numbers),
          };
        }),
        'timestamp',
      );
      return { ...graph, points };
    })
    .filter((graph) => graph.points.length > 0);

  if (drawn.length === 0) {
    return (
      <BAIText type="secondary">
        {isEnded
          ? t('session.usageTrend.NoMetricsInRange')
          : t('session.usageTrend.NoMetricsYet')}
      </BAIText>
    );
  }

  return (
    <Grid columns={md ? 2 : 1} gap={4}>
      {drawn.map((graph) => (
        <BAIFlex
          key={graph.metricName}
          direction="column"
          align="stretch"
          gap="xs"
        >
          <BAIText strong>{graph.title}</BAIText>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart
              data={graph.points}
              className="session-usage-trend-chart"
              margin={{ top: 5, right: 16, bottom: 5, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                type="number"
                dataKey="timestamp"
                domain={[range.start, range.end]}
                tickFormatter={(value) => dayjs.unix(value).format('HH:mm')}
              />
              <YAxis
                width={48}
                domain={[0, 100]}
                tickFormatter={(value) => `${formatNumber(value)}%`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatLabel={(value) =>
                      dayjs.unix(Number(value)).format('lll')
                    }
                    formatValue={(value) => `${formatNumber(Number(value))}%`}
                  />
                }
              />
              <Line
                type="monotone"
                name={graph.title}
                dataKey="value"
                stroke={token('--color-accent')}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </BAIFlex>
      ))}
    </Grid>
  );
};

export default SessionUsageTrend;
