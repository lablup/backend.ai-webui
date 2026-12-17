/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UsageBucketChartContentDomainBucketsQuery } from '../../../../__generated__/UsageBucketChartContentDomainBucketsQuery.graphql';
import { UsageBucketChartContentProjectBucketsQuery } from '../../../../__generated__/UsageBucketChartContentProjectBucketsQuery.graphql';
import { UsageBucketChartContentUserBucketsQuery } from '../../../../__generated__/UsageBucketChartContentUserBucketsQuery.graphql';
import { UsageBucketChartContent_DomainFragment$key } from '../../../../__generated__/UsageBucketChartContent_DomainFragment.graphql';
import { UsageBucketChartContent_ProjectFragment$key } from '../../../../__generated__/UsageBucketChartContent_ProjectFragment.graphql';
import { UsageBucketChartContent_UserFragment$key } from '../../../../__generated__/UsageBucketChartContent_UserFragment.graphql';
import { useResourceSlotsDetails } from '../../../../hooks/backendai';
import './UsageBucketChartContent.css';
import { ChartTooltipSurface } from '@lablup/ui-common';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Tab, TabList } from '@lablup/ui-common/TabList';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAIText,
  INITIAL_FETCH_KEY,
  convertToBinaryUnit,
  useLazyOffsetPageQuery,
  toFixedFloorWithoutTrailingZeros,
} from 'backend.ai-ui';
import dayjs, { Dayjs } from 'dayjs';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

// The largest `limit` the search of the server accepts.
const USAGE_BUCKET_PAGE_SIZE = 100;

type DomainBucketNode = NonNullable<
  NonNullable<
    UsageBucketChartContentDomainBucketsQuery['response']['domainBuckets']
  >['items']
>[number];
type ProjectBucketNode = NonNullable<
  NonNullable<
    UsageBucketChartContentProjectBucketsQuery['response']['projectBuckets']
  >['items']
>[number];
type UserBucketNode = NonNullable<
  NonNullable<
    UsageBucketChartContentUserBucketsQuery['response']['userBuckets']
  >['items']
>[number];

interface UsageBucketChartContentProps {
  domainFairShareFrgmt?: UsageBucketChartContent_DomainFragment$key | null;
  projectFairShareFrgmt?: UsageBucketChartContent_ProjectFragment$key | null;
  userFairShareFrgmt?: UsageBucketChartContent_UserFragment$key | null;
  dateRange: [Dayjs, Dayjs];
  fetchKey: string;
}

const UsageBucketChartContent: React.FC<UsageBucketChartContentProps> = ({
  domainFairShareFrgmt,
  projectFairShareFrgmt,
  userFairShareFrgmt,
  dateRange,
  fetchKey,
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  // antd `Tabs items` rendered the active panel itself; Astryx `TabList` is
  // navigation only (MAPPING §4), so the selected key becomes local state and
  // the panel is rendered below the rail. Declared with the other hooks so the
  // "no data" early return below cannot change the hook order.
  const [activeResourceType, setActiveResourceType] = useState<string>();

  const domainFairShares = useFragment(
    graphql`
      fragment UsageBucketChartContent_DomainFragment on DomainFairShare
      @relay(plural: true) {
        id
        resourceGroupId
        domainId
      }
    `,
    domainFairShareFrgmt,
  );

  const projectFairShares = useFragment(
    graphql`
      fragment UsageBucketChartContent_ProjectFragment on ProjectFairShare
      @relay(plural: true) {
        id
        resourceGroupId
        projectId
        project {
          domainId
        }
      }
    `,
    projectFairShareFrgmt,
  );

  const userFairShares = useFragment(
    graphql`
      fragment UsageBucketChartContent_UserFragment on UserFairShare
      @relay(plural: true) {
        id
        resourceGroupId
        userId
        projectId
      }
    `,
    userFairShareFrgmt,
  );

  const entityType: EntityType = !_.isEmpty(domainFairShares)
    ? 'domain'
    : !_.isEmpty(projectFairShares)
      ? 'project'
      : 'user';

  const selectedResourceGroupId =
    domainFairShares?.[0]?.resourceGroupId ||
    projectFairShares?.[0]?.resourceGroupId ||
    userFairShares?.[0]?.resourceGroupId ||
    '';
  // The buckets of the parent scope give the capacity of each period.
  const selectedDomainIds: string[] =
    entityType === 'domain'
      ? _.compact(_.map(domainFairShares, 'domainId'))
      : _.uniq(_.compact(_.map(projectFairShares, (p) => p.project?.domainId)));
  const selectedProjectIds: string[] = _.uniq(
    _.compact(
      entityType === 'project'
        ? _.map(projectFairShares, 'projectId')
        : _.map(userFairShares, 'projectId'),
    ),
  );
  const selectedUserIds: string[] = _.compact(_.map(userFairShares, 'userId'));

  const periodVariables = {
    periodStart: { after: dateRange[0].format('YYYY-MM-DD') },
    periodEnd: { before: dateRange[1].format('YYYY-MM-DD') },
  };
  const queryOptions = {
    fetchKey,
    fetchPolicy:
      fetchKey === INITIAL_FETCH_KEY
        ? ('store-and-network' as const)
        : ('network-only' as const),
  };

  // A page holds at most `USAGE_BUCKET_PAGE_SIZE` buckets, so each query reads
  // its pages one after another until every bucket is loaded.
  const domainPages = useLazyOffsetPageQuery<
    UsageBucketChartContentDomainBucketsQuery,
    DomainBucketNode
  >(
    graphql`
      query UsageBucketChartContentDomainBucketsQuery(
        $resourceGroupId: UUID!
        $domainIds: [UUID!]!
        $periodStart: DateFilter
        $periodEnd: DateFilter
        $skipResourceGroup: Boolean!
        $skipBuckets: Boolean!
        $limit: Int!
        $offset: Int!
      ) {
        resourceGroup(id: $resourceGroupId) @skip(if: $skipResourceGroup) {
          name
          resourceInfo {
            capacity {
              slotName
              quantity
            }
          }
        }
        domainBuckets: scopedDomainUsageBuckets(
          scope: { resourceGroupIds: [$resourceGroupId] }
          filter: {
            domainId: { in: $domainIds }
            periodStart: $periodStart
            periodEnd: $periodEnd
          }
          orderBy: [{ periodStart: ASC }]
          limit: $limit
          offset: $offset
        ) @skip(if: $skipBuckets) {
          totalCount
          items {
            id
            domainId
            periodStart
            averageDailyUsage {
              slotName
              quantity
            }
            domain {
              name
            }
          }
        }
      }
    `,
    { limit: USAGE_BUCKET_PAGE_SIZE },
    {
      resourceGroupId: selectedResourceGroupId,
      domainIds: selectedDomainIds,
      ...periodVariables,
      skipResourceGroup: entityType !== 'domain',
      skipBuckets: entityType === 'user',
    },
    queryOptions,
    {
      getPage: (result) =>
        result.domainBuckets
          ? {
              items: result.domainBuckets.items,
              totalCount: result.domainBuckets.totalCount,
            }
          : undefined,
    },
  );
  const projectPages = useLazyOffsetPageQuery<
    UsageBucketChartContentProjectBucketsQuery,
    ProjectBucketNode
  >(
    graphql`
      query UsageBucketChartContentProjectBucketsQuery(
        $resourceGroupId: UUID!
        $projectIds: [UUID!]!
        $periodStart: DateFilter
        $periodEnd: DateFilter
        $skipBuckets: Boolean!
        $limit: Int!
        $offset: Int!
      ) {
        projectBuckets: scopedProjectUsageBuckets(
          scope: { resourceGroupIds: [$resourceGroupId] }
          filter: {
            projectId: { in: $projectIds }
            periodStart: $periodStart
            periodEnd: $periodEnd
          }
          orderBy: [{ periodStart: ASC }]
          limit: $limit
          offset: $offset
        ) @skip(if: $skipBuckets) {
          totalCount
          items {
            id
            projectId
            periodStart
            averageDailyUsage {
              slotName
              quantity
            }
            project {
              name
            }
          }
        }
      }
    `,
    { limit: USAGE_BUCKET_PAGE_SIZE },
    {
      resourceGroupId: selectedResourceGroupId,
      projectIds: selectedProjectIds,
      ...periodVariables,
      skipBuckets: entityType === 'domain',
    },
    queryOptions,
    {
      getPage: (result) =>
        result.projectBuckets
          ? {
              items: result.projectBuckets.items,
              totalCount: result.projectBuckets.totalCount,
            }
          : undefined,
    },
  );
  const userPages = useLazyOffsetPageQuery<
    UsageBucketChartContentUserBucketsQuery,
    UserBucketNode
  >(
    graphql`
      query UsageBucketChartContentUserBucketsQuery(
        $resourceGroupId: UUID!
        $userIds: [UUID!]!
        $projectIds: [UUID!]!
        $periodStart: DateFilter
        $periodEnd: DateFilter
        $skipBuckets: Boolean!
        $limit: Int!
        $offset: Int!
      ) {
        userBuckets: scopedUserUsageBuckets(
          scope: { resourceGroupIds: [$resourceGroupId] }
          filter: {
            userId: { in: $userIds }
            projectId: { in: $projectIds }
            periodStart: $periodStart
            periodEnd: $periodEnd
          }
          orderBy: [{ periodStart: ASC }]
          limit: $limit
          offset: $offset
        ) @skip(if: $skipBuckets) {
          totalCount
          items {
            id
            userId
            periodStart
            averageDailyUsage {
              slotName
              quantity
            }
            user {
              email
            }
          }
        }
      }
    `,
    { limit: USAGE_BUCKET_PAGE_SIZE },
    {
      resourceGroupId: selectedResourceGroupId,
      userIds: selectedUserIds,
      projectIds: selectedProjectIds,
      ...periodVariables,
      skipBuckets: entityType !== 'user',
    },
    queryOptions,
    {
      getPage: (result) =>
        result.userBuckets
          ? {
              items: result.userBuckets.items,
              totalCount: result.userBuckets.totalCount,
            }
          : undefined,
    },
  );

  const hasNextPage =
    domainPages.hasNext || projectPages.hasNext || userPages.hasNext;
  const isLoadingNextPage =
    domainPages.isLoadingNext ||
    projectPages.isLoadingNext ||
    userPages.isLoadingNext;
  const loadNextPages = useEffectEvent(() => {
    domainPages.hasNext && domainPages.loadNext();
    projectPages.hasNext && projectPages.loadNext();
    userPages.hasNext && userPages.loadNext();
  });
  useEffect(() => {
    if (hasNextPage && !isLoadingNextPage) {
      loadNextPages();
    }
  }, [hasNextPage, isLoadingNextPage]);

  const resourceGroup = domainPages.result.resourceGroup;

  // The buckets of the selected entities and of their parent scope.
  const domainItems: ReadonlyArray<BucketItem> = _.map(
    domainPages.paginationData,
    (item) => ({
      entityId: item.domainId,
      entityName: item.domain?.name ?? item.domainId,
      periodStart: item.periodStart,
      usage: item.averageDailyUsage,
    }),
  );
  const projectItems: ReadonlyArray<BucketItem> = _.map(
    projectPages.paginationData,
    (item) => ({
      entityId: item.projectId,
      entityName: item.project?.name ?? item.projectId,
      periodStart: item.periodStart,
      usage: item.averageDailyUsage,
    }),
  );
  const userItems: ReadonlyArray<BucketItem> = _.map(
    userPages.paginationData,
    (item) => ({
      entityId: item.userId,
      entityName: item.user?.email ?? item.userId,
      periodStart: item.periodStart,
      usage: item.averageDailyUsage,
    }),
  );

  const buckets =
    entityType === 'domain'
      ? domainItems
      : entityType === 'project'
        ? projectItems
        : userItems;
  const parentBuckets = entityType === 'project' ? domainItems : projectItems;

  // Parent scope capacity per period per slot
  const parentCapacityMap = buildParentCapacityMap(
    entityType,
    resourceGroup?.resourceInfo?.capacity,
    parentBuckets,
  );

  const chartDataMap = transformToChartData(buckets, parentCapacityMap);

  if (buckets.length === 0) {
    // antd `Empty description` → `EmptyState title` (a required string, MAPPING
    // §4). The default antd illustration has no destination and is dropped.
    return (
      <EmptyState
        title={t('fairShare.usageBucket.NoDataAvailable')}
        style={{ padding: token('--spacing-6') }}
      />
    );
  }

  const resourceTypes: string[] = Object.keys(chartDataMap);
  const activeKey =
    activeResourceType && resourceTypes.includes(activeResourceType)
      ? activeResourceType
      : resourceTypes[0];

  const getResourceDisplayName = (resourceType: string): string => {
    const slotInfo = mergedResourceSlots[resourceType];
    return slotInfo?.human_readable_name || resourceType;
  };

  const capacityName =
    entityType === 'domain'
      ? (resourceGroup?.name ?? '')
      : _.uniq(_.map(parentBuckets, 'entityName')).join(', ');

  const parentScopeLabel =
    entityType === 'domain'
      ? t('fairShare.ResourceGroup')
      : entityType === 'project'
        ? t('fairShare.Domain')
        : t('fairShare.Project');

  const entityTypeLabel =
    entityType === 'domain'
      ? t('fairShare.Domain')
      : entityType === 'project'
        ? t('fairShare.Project')
        : t('fairShare.User');

  const renderChart = (resourceType: string) => {
    const chartData = chartDataMap[resourceType];
    return (
      <div className="usage-bucket-chart">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData.data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={token('--color-border')}
            />
            <XAxis dataKey="periodStart" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => {
                const slotInfo = mergedResourceSlots[resourceType];
                if (slotInfo?.number_format?.binary) {
                  return (
                    convertToBinaryUnit(value, 'auto', 1)?.displayValue || ''
                  );
                }
                return toFixedFloorWithoutTrailingZeros(value, 1);
              }}
            />
            <ChartTooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const capacityEntries = payload.filter(
                  (p) => p.dataKey === CAPACITY_KEY,
                );
                const entityEntries = payload.filter(
                  (p) => p.dataKey !== CAPACITY_KEY,
                );
                return (
                  <ChartTooltipSurface style={{ maxWidth: 'none' }}>
                    <BAIText
                      style={{
                        color: 'inherit',
                        display: 'block',
                        fontWeight: 600,
                        marginBottom: 'var(--spacing-2)',
                      }}
                    >
                      {`${label} - ${t('fairShare.usageBucket.AverageDailyUsage')}`}
                    </BAIText>
                    {capacityEntries.length > 0 && (
                      <BAIFlex
                        direction="column"
                        align="stretch"
                        style={{
                          marginBottom: token('--spacing-2'),
                        }}
                      >
                        <BAIText style={{ color: 'inherit' }}>
                          {parentScopeLabel}
                        </BAIText>
                        <BAIText
                          style={{
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {capacityName} :
                          {resourceType === 'mem'
                            ? convertToBinaryUnit(
                                Number(capacityEntries[0].value),
                                'g',
                                2,
                              )?.numberFixed
                            : toFixedFloorWithoutTrailingZeros(
                                Number(capacityEntries[0].value),
                                2,
                              )}
                          <BAIText
                            style={{
                              fontSize: token('--font-size-sm'),
                              color: 'inherit',
                            }}
                          >
                            {` ${mergedResourceSlots[resourceType]?.display_unit}/${t('fairShare.Days')}`}
                          </BAIText>
                        </BAIText>
                      </BAIFlex>
                    )}
                    {entityEntries.length > 0 && (
                      <BAIFlex direction="column" align="stretch">
                        <BAIText style={{ color: 'inherit' }}>
                          {entityTypeLabel}
                        </BAIText>
                        {entityEntries.map((entry) => (
                          <BAIText
                            key={entry.dataKey}
                            style={{ color: entry.color || 'inherit' }}
                          >
                            {entry.name} :
                            {resourceType === 'mem'
                              ? convertToBinaryUnit(Number(entry.value), 'g', 2)
                                  ?.numberFixed
                              : toFixedFloorWithoutTrailingZeros(
                                  Number(entry.value),
                                  2,
                                )}
                            <BAIText
                              style={{
                                fontSize: token('--font-size-sm'),
                                color: 'inherit',
                              }}
                            >
                              {` ${mergedResourceSlots[resourceType]?.display_unit}/${t('fairShare.Days')}`}
                            </BAIText>
                          </BAIText>
                        ))}
                      </BAIFlex>
                    )}
                  </ChartTooltipSurface>
                );
              }}
            />
            <Legend />
            {chartData.hasCapacity && (
              <Area
                type="monotone"
                dataKey={CAPACITY_KEY}
                name={`${parentScopeLabel} (${capacityName})`}
                stroke={token('--color-fill')}
                fill={token('--color-fill')}
                fillOpacity={0.75}
                legendType="square"
              />
            )}
            {chartData.entities.map((entity, idx) => (
              <Area
                key={entity}
                type="monotone"
                dataKey={entity}
                name={entity}
                stackId="1"
                stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                fill={CHART_COLORS[idx % CHART_COLORS.length]}
                fillOpacity={0.3}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <TabList value={activeKey} onChange={setActiveResourceType}>
        {resourceTypes.map((resourceType) => (
          <Tab
            key={resourceType}
            value={resourceType}
            label={getResourceDisplayName(resourceType)}
          />
        ))}
      </TabList>
      {activeKey ? renderChart(activeKey) : null}
    </BAIFlex>
  );
};

export default UsageBucketChartContent;

type EntityType = 'domain' | 'project' | 'user';

// antd preset palettes, step 3 (red, volcano, orange, gold, yellow, lime,
// green, cyan, blue, geekblue, purple, magenta, grey) — the series colors
// this chart has always used.
const CHART_COLORS = [
  '#ffa39e',
  '#ffbb96',
  '#ffd591',
  '#ffe58f',
  '#fffb8f',
  '#eaff8f',
  '#b7eb8f',
  '#87e8de',
  '#91caff',
  '#adc6ff',
  '#d3adf7',
  '#ffadd2',
  '#8c8c8c',
];

interface ChartDataPoint {
  periodStart: string;
  periodEnd: string;
  [entityKey: string]: number | string;
}

interface ResourceChartData {
  resourceType: string;
  displayName: string;
  data: ChartDataPoint[];
  entities: string[];
  hasCapacity: boolean;
}

const CAPACITY_KEY = '_capacity';

interface BucketItem {
  entityId: string;
  entityName: string;
  periodStart: string;
  usage: ReadonlyArray<{ slotName: string; quantity: string }>;
}

// parentCapacityMap: { [slotName]: { [periodStart]: capacity } }
// For 'domain' entity type, capacity is static from resourceGroup (period key = '*')
// For 'project'/'user', capacity comes from parent scope's averageDailyUsage per period
type ParentCapacityMap = Record<string, Record<string, number>>;

const buildParentCapacityMap = (
  entityType: EntityType,
  capacity:
    ReadonlyArray<{ slotName: string; quantity: string }> | null | undefined,
  parentBuckets: ReadonlyArray<BucketItem>,
): ParentCapacityMap => {
  if (entityType === 'domain') {
    return _.fromPairs(
      _.map(capacity ?? [], (entry) => [
        entry.slotName,
        { '*': parseFloat(entry.quantity) },
      ]),
    );
  }

  // Project → parent is domain; User → parent is project
  return _.reduce(
    parentBuckets,
    (acc, bucket) => {
      bucket.usage.forEach((entry) => {
        if (!acc[entry.slotName]) acc[entry.slotName] = {};
        acc[entry.slotName][bucket.periodStart] =
          (acc[entry.slotName][bucket.periodStart] ?? 0) +
          parseFloat(entry.quantity);
      });
      return acc;
    },
    {} as ParentCapacityMap,
  );
};

const transformToChartData = (
  buckets: ReadonlyArray<BucketItem>,
  parentCapacityMap: ParentCapacityMap,
): Record<string, ResourceChartData> => {
  if (buckets.length === 0) return {};

  // Single pass: collect metadata and build nested lookup
  // { [resourceType]: { [period]: { [entity]: value } } }
  const allPeriods = new Set<string>();
  const allResourceTypes = new Set<string>();
  const allEntities = new Set<string>();
  const resourcePeriodMap: Record<
    string,
    Record<string, Record<string, number>>
  > = {};

  for (const bucket of buckets) {
    const periodKey = bucket.periodStart;
    allPeriods.add(periodKey);
    allEntities.add(bucket.entityName);

    for (const entry of bucket.usage) {
      const rt = entry.slotName;
      allResourceTypes.add(rt);

      if (!resourcePeriodMap[rt]) resourcePeriodMap[rt] = {};
      if (!resourcePeriodMap[rt][periodKey])
        resourcePeriodMap[rt][periodKey] = {};
      resourcePeriodMap[rt][periodKey][bucket.entityName] = parseFloat(
        entry.quantity,
      );
    }
  }

  const entities = Array.from(allEntities);
  const sortedPeriods = Array.from(allPeriods).sort();

  return _.fromPairs(
    Array.from(allResourceTypes).map((resourceType) => {
      const periodsForResource = resourcePeriodMap[resourceType] ?? {};
      const capacityForResource = parentCapacityMap[resourceType];
      const hasCapacity = !_.isEmpty(capacityForResource);

      const data: ChartDataPoint[] = sortedPeriods.map((period) => {
        const entityValues = periodsForResource[period] ?? {};
        const dataPoint: ChartDataPoint = {
          periodStart: dayjs(period).format('MM/DD'),
          periodEnd: '',
          ..._.fromPairs(entities.map((e) => [e, entityValues[e] ?? 0])),
        };

        if (hasCapacity) {
          dataPoint[CAPACITY_KEY] =
            capacityForResource[period] ?? capacityForResource['*'] ?? 0;
        }

        return dataPoint;
      });

      return [
        resourceType,
        {
          resourceType,
          displayName: resourceType,
          data,
          entities,
          hasCapacity,
        } satisfies ResourceChartData,
      ];
    }),
  );
};
