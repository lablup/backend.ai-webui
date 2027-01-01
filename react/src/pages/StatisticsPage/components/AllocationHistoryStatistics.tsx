/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AllocationHistoryStatisticsQuery } from '../../../__generated__/AllocationHistoryStatisticsQuery.graphql';
import type { AllocationHistoryStatisticsSessionsQuery } from '../../../__generated__/AllocationHistoryStatisticsSessionsQuery.graphql';
import { withinWindow } from '../../../components/DashboardPanels/timeRange';
import {
  useCurrentScope,
  useResourceGroupsForCurrentProject,
} from '../../../hooks/useCurrentProject';
import { useThemeMode } from '../../../hooks/useThemeMode';
import './AllocationHistoryStatistics.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  formatNumber,
  SizeUnit,
  convertToBinaryUnit,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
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
  /** Sessions created that day. */
  sessions: number;
  cpu: number;
  mem: number;
  /** Accelerators counted in devices. */
  gpu: number;
  /** Accelerators counted in bytes. */
  gpuMem: number;
}

type DailyUsageKey = 'sessions' | 'cpu' | 'mem' | 'gpu' | 'gpuMem';

type Bucket = NonNullable<
  AllocationHistoryStatisticsQuery['response']['scopedUserUsageBuckets']
>['items'][number];

/** The server reports a day's usage as quantity times seconds. */
dayjs.extend(utc);

const SECONDS_PER_DAY = 24 * 60 * 60;

/** Sums the average allocation of every resource group per day (quantity x seconds / 86400); accelerator slots of type BYTES add to `gpuMem`, the others to `gpu`. */
export const toDailyUsage = (
  buckets: ReadonlyArray<
    Pick<Bucket, 'periodStart'> & {
      readonly averageDailyUsage: ReadonlyArray<{
        readonly slotName: string;
        readonly quantity: unknown;
      }>;
    }
  >,
  slotTypes: ReadonlyArray<{
    readonly slotName: string;
    readonly slotType: string;
  }>,
): Array<DailyUsage> => {
  const byteSlots = new Set(
    slotTypes.filter((t) => t.slotType === 'BYTES').map((t) => t.slotName),
  );
  const isAccelerator = (slot: string) => slot !== 'cpu' && slot !== 'mem';
  return _.sortBy(
    Object.entries(_.groupBy(buckets, (bucket) => bucket.periodStart)).map(
      ([day, dayBuckets]) => {
        const slots = dayBuckets.flatMap((bucket) => bucket.averageDailyUsage);
        const sumOf = (pick: (slot: string) => boolean) =>
          _.sumBy(slots, (slot) =>
            pick(slot.slotName)
              ? (Number(slot.quantity) || 0) / SECONDS_PER_DAY
              : 0,
          );
        return {
          date: dayjs.utc(day).valueOf(),
          sessions: 0,
          cpu: sumOf((slot) => slot === 'cpu'),
          mem: sumOf((slot) => slot === 'mem'),
          gpu: sumOf((slot) => isAccelerator(slot) && !byteSlots.has(slot)),
          gpuMem: sumOf((slot) => isAccelerator(slot) && byteSlots.has(slot)),
        };
      },
    ),
    'date',
  );
};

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
    axisLabel: dayjs.utc(d.date).format('MMM DD'),
    tooltipLabel: dayjs.utc(d.date).format('MMM DD'),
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
              formatValue={(value) => formatNumber(Number(value))}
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

/** Reads the buckets page by page until a page is not full, then renders with all of them. */
const BucketPages: React.FC<{
  resourceGroupIds: ReadonlyArray<string>;
  userId: string;
  fetchKey?: string;
  offset: number;
  previous: ReadonlyArray<Bucket>;
  children: (buckets: ReadonlyArray<Bucket>) => React.ReactNode;
}> = ({ resourceGroupIds, userId, fetchKey, offset, previous, children }) => {
  'use memo';
  const data = useLazyLoadQuery<AllocationHistoryStatisticsQuery>(
    graphql`
      query AllocationHistoryStatisticsQuery(
        $scope: UserUsageBucketScope!
        $filter: ScopedUserUsageBucketFilter!
        $limit: Int!
        $offset: Int!
        $hasScope: Boolean!
      ) {
        scopedUserUsageBuckets(
          scope: $scope
          filter: $filter
          orderBy: [{ periodStart: ASC }]
          limit: $limit
          offset: $offset
        ) @include(if: $hasScope) {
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
      scope: { resourceGroupIds: [...resourceGroupIds] },
      filter: {
        userId: { equals: userId },
        periodStart: {
          after: dayjs.utc().subtract(HISTORY_DAYS, 'day').format(DAY_FORMAT),
        },
      },
      limit: BUCKET_LIMIT,
      offset,
      hasScope: resourceGroupIds.length > 0,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const items = data.scopedUserUsageBuckets?.items ?? [];
  const buckets = [...previous, ...items];
  return items.length < BUCKET_LIMIT ? (
    <>{children(buckets)}</>
  ) : (
    <BucketPages
      resourceGroupIds={resourceGroupIds}
      userId={userId}
      fetchKey={fetchKey}
      offset={offset + BUCKET_LIMIT}
      previous={buckets}
    >
      {children}
    </BucketPages>
  );
};

/** The sessions created on each of the last days, one count each, and the slot types. */
const useSessionCountsAndSlotTypes = (
  userId: string,
  resourceGroupIds: ReadonlyArray<string>,
  fetchKey?: string,
) => {
  'use memo';
  const today = dayjs.utc().startOf('day');
  const windows = _.range(HISTORY_DAYS).map((index) => {
    const start = today.subtract(HISTORY_DAYS - 1 - index, 'day');
    return {
      ...withinWindow('createdAt', {
        after: start.toISOString(),
        before: start.add(1, 'day').toISOString(),
      }),
      // The resource groups the usage buckets are read from.
      resourceGroupId: { in: [...resourceGroupIds] },
    };
  });
  const data = useLazyLoadQuery<AllocationHistoryStatisticsSessionsQuery>(
    graphql`
      query AllocationHistoryStatisticsSessionsQuery(
        $scope: SessionScope!
        $hasScope: Boolean!
        $d0: ScopedSessionFilter
        $d1: ScopedSessionFilter
        $d2: ScopedSessionFilter
        $d3: ScopedSessionFilter
        $d4: ScopedSessionFilter
        $d5: ScopedSessionFilter
        $d6: ScopedSessionFilter
      ) {
        c0: scopedSessions(scope: $scope, filter: $d0, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c1: scopedSessions(scope: $scope, filter: $d1, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c2: scopedSessions(scope: $scope, filter: $d2, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c3: scopedSessions(scope: $scope, filter: $d3, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c4: scopedSessions(scope: $scope, filter: $d4, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c5: scopedSessions(scope: $scope, filter: $d5, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        c6: scopedSessions(scope: $scope, filter: $d6, limit: 1)
          @include(if: $hasScope) {
          totalCount
        }
        publicResourceSlotTypes(limit: 100) {
          items {
            id
            slotName
            slotType
          }
        }
      }
    `,
    {
      scope: { userIds: [userId] },
      hasScope: resourceGroupIds.length > 0,
      d0: windows[0],
      d1: windows[1],
      d2: windows[2],
      d3: windows[3],
      d4: windows[4],
      d5: windows[5],
      d6: windows[6],
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return {
    sessionCounts: [
      data.c0,
      data.c1,
      data.c2,
      data.c3,
      data.c4,
      data.c5,
      data.c6,
    ].map((page) => page?.totalCount ?? 0),
    slotTypes: data.publicResourceSlotTypes.items,
  };
};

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
  const { sessionCounts, slotTypes } = useSessionCountsAndSlotTypes(
    userId,
    resourceGroupIds,
    fetchKey,
  );

  return (
    <BucketPages
      resourceGroupIds={resourceGroupIds}
      userId={userId}
      fetchKey={fetchKey}
      offset={0}
      previous={[]}
    >
      {(buckets) => {
        const today = dayjs.utc().startOf('day');
        // Every day of the week gets a bar, also one without a bucket.
        const byDay = _.keyBy(toDailyUsage(buckets, slotTypes), (day) =>
          dayjs.utc(day.date).format(DAY_FORMAT),
        );
        const daily = sessionCounts.map((sessions, index) => {
          const date = today.subtract(HISTORY_DAYS - 1 - index, 'day');
          const usage = byDay[date.format(DAY_FORMAT)];
          return {
            date: date.valueOf(),
            sessions,
            cpu: usage?.cpu ?? 0,
            mem: usage?.mem ?? 0,
            gpu: usage?.gpu ?? 0,
            gpuMem: usage?.gpuMem ?? 0,
          };
        });
        return (
          <BAIFlex direction="column" align="start" gap="md">
            <GraphCard
              title="Sessions"
              tooltipText={t('statistics.SessionsDesc')}
            >
              <UsageBarChart
                data={daily}
                dataKey="sessions"
                displayUnit="count"
              />
            </GraphCard>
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
            <GraphCard
              title="GPU Memory"
              tooltipText={t('statistics.GPUMemoryDesc')}
            >
              <UsageBarChart
                data={daily}
                dataKey="gpuMem"
                targetUnit="g"
                displayUnit="GiB"
              />
            </GraphCard>
          </BAIFlex>
        );
      }}
    </BucketPages>
  );
};

export default AllocationHistoryStatistics;
