/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AllocationHistoryStatisticsQuery } from '../../../__generated__/AllocationHistoryStatisticsQuery.graphql';
import { SizeUnit, convertToBinaryUnit } from '../../../helper';
import {
  useCurrentScope,
  useResourceGroupsForCurrentProject,
} from '../../../hooks/useCurrentProject';
import { useThemeMode } from '../../../hooks/useThemeMode';
import './AllocationHistoryStatistics.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import { BAICard, BAIFlex, BAIQuestionIconWithTooltip } from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

type ByteUnit = 'B' | 'KiB' | 'MiB' | 'GiB' | 'TiB' | 'PiB' | 'EiB';

/** The days the graphs show: one week of daily buckets. */
const HISTORY_DAYS = 7;
/** A bucket per day and resource group; a week of up to 14 groups fits. */
const BUCKET_LIMIT = 100;
const DAY_FORMAT = 'YYYY-MM-DD';

export interface DailyUsage {
  /** Day start, epoch ms. */
  date: number;
  cpu: number;
  mem: number;
  gpu: number;
}

type DailyUsageKey = 'cpu' | 'mem' | 'gpu';

type Bucket = NonNullable<
  AllocationHistoryStatisticsQuery['response']['scopedUserUsageBuckets']
>['items'][number];

/** Sums the average daily usage of every resource group per day; memory is in bytes, the accelerators together. */
export const toDailyUsage = (
  buckets: ReadonlyArray<
    Pick<Bucket, 'periodStart'> & {
      readonly averageDailyUsage: ReadonlyArray<{
        readonly slotName: string;
        readonly quantity: unknown;
      }>;
    }
  >,
): Array<DailyUsage> =>
  _.sortBy(
    Object.entries(_.groupBy(buckets, (bucket) => bucket.periodStart)).map(
      ([day, dayBuckets]) => {
        const slots = dayBuckets.flatMap((bucket) => bucket.averageDailyUsage);
        const sumOf = (pick: (slot: string) => boolean) =>
          _.sumBy(slots, (slot) =>
            pick(slot.slotName) ? Number(slot.quantity) || 0 : 0,
          );
        return {
          date: dayjs(day).valueOf(),
          cpu: sumOf((slot) => slot === 'cpu'),
          mem: sumOf((slot) => slot === 'mem'),
          gpu: sumOf((slot) => slot !== 'cpu' && slot !== 'mem'),
        };
      },
    ),
    'date',
  );

interface GraphCardProps {
  title: string;
  tooltipText?: string;
  children: React.ReactNode;
}
// Inner card: `padding={4}` and a level-5 heading (16px) so it sits below the outer card titles.
export const GraphCard = ({ title, tooltipText, children }: GraphCardProps) => (
  <BAICard
    padding={4}
    width="100%"
    title={
      <BAIFlex gap={'xxs'} align="center">
        <Heading level={5}>{title}</Heading>
        {tooltipText ? (
          <BAIQuestionIconWithTooltip title={tooltipText} />
        ) : null}
      </BAIFlex>
    }
  >
    {children}
  </BAICard>
);

interface UsageBarChartProps {
  data: DailyUsage[];
  dataKey: DailyUsageKey;
  targetUnit?: SizeUnit;
  displayUnit: ByteUnit | 'count';
  height?: number;
}

const UsageBarChart: React.FC<UsageBarChartProps> = ({
  data,
  dataKey,
  targetUnit,
  displayUnit,
  height = 200,
}) => {
  'use memo';
  const { token } = useTheme();
  const { isDarkMode } = useThemeMode();

  const formatValue = (value: number) =>
    targetUnit ? (convertToBinaryUnit(value, targetUnit)?.number ?? 0) : value;

  const chartData = data.map((d, i) => ({
    index: i,
    axisLabel: dayjs(d.date).format('MMM DD'),
    tooltipLabel: dayjs(d.date).format('MMM DD'),
    value: formatValue(d[dataKey]),
  }));

  return (
    <ResponsiveContainer
      width="100%"
      height={height}
      className="allocation-history-graph-card"
    >
      <BarChart
        data={chartData}
        margin={{ top: 24, right: 16, bottom: 8, left: 8 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={token('--color-border')} />
        <XAxis
          dataKey="index"
          type="number"
          domain={['dataMin - 0.5', 'dataMax + 0.5']}
          ticks={chartData.map((d) => d.index)}
          interval={0}
          tickFormatter={(i: number) => chartData[i]?.axisLabel ?? ''}
        />
        <YAxis
          label={{
            value: displayUnit,
            position: 'top',
            offset: 12,
            fill: token('--color-text-description'),
          }}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatLabel={(i) => chartData[Number(i)]?.tooltipLabel ?? ''}
            />
          }
          cursor={{
            fill: isDarkMode
              ? token('--color-fill-secondary')
              : token('--color-fill-tertiary'),
          }}
        />
        <Bar
          dataKey="value"
          name={displayUnit}
          fill={token('--color-accent')}
          isAnimationActive
          animationDuration={400}
          animationEasing="ease-out"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

interface AllocationHistoryStatisticsProps {
  fetchKey?: string;
}

// TODO(needs-backend): the session count per day has no v2 value, so its graph is gone.
const AllocationHistoryStatistics: React.FC<
  AllocationHistoryStatisticsProps
> = ({ fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const { userId } = useCurrentScope();
  const { nonSftpResourceGroups } = useResourceGroupsForCurrentProject();
  const resourceGroupIds = (nonSftpResourceGroups ?? []).map(
    (group) => group.id,
  );
  const data = useLazyLoadQuery<AllocationHistoryStatisticsQuery>(
    graphql`
      query AllocationHistoryStatisticsQuery(
        $scope: UserUsageBucketScope!
        $filter: ScopedUserUsageBucketFilter!
        $limit: Int!
        $hasScope: Boolean!
      ) {
        scopedUserUsageBuckets(scope: $scope, filter: $filter, limit: $limit)
          @include(if: $hasScope) {
          items {
            periodStart
            averageDailyUsage {
              slotName
              quantity
            }
          }
        }
      }
    `,
    {
      scope: { resourceGroupIds },
      filter: {
        userId: { equals: userId },
        periodStart: {
          after: dayjs().subtract(HISTORY_DAYS, 'day').format(DAY_FORMAT),
        },
      },
      limit: BUCKET_LIMIT,
      hasScope: resourceGroupIds.length > 0,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const daily = toDailyUsage(data.scopedUserUsageBuckets?.items ?? []);

  return (
    <BAIFlex direction="column" align="start" gap="md">
      <GraphCard title="CPU" tooltipText={t('statistics.CPUDesc')}>
        <UsageBarChart data={daily} dataKey="cpu" displayUnit="count" />
      </GraphCard>
      <GraphCard title="Memory" tooltipText={t('statistics.MemoryDesc')}>
        <UsageBarChart
          data={daily}
          dataKey="mem"
          targetUnit="g"
          displayUnit="GiB"
        />
      </GraphCard>
      <GraphCard title="GPU" tooltipText={t('statistics.GPUDesc')}>
        <UsageBarChart data={daily} dataKey="gpu" displayUnit="count" />
      </GraphCard>
    </BAIFlex>
  );
};

export default AllocationHistoryStatistics;
