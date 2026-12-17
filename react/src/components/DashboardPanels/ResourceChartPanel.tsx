/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceChartPanelAuditLogTypeCountsQuery } from '../../__generated__/ResourceChartPanelAuditLogTypeCountsQuery.graphql';
import type { ResourceChartPanelAuditLogTypesClusterQuery } from '../../__generated__/ResourceChartPanelAuditLogTypesClusterQuery.graphql';
import type { ResourceChartPanelAuditLogTypesQuery } from '../../__generated__/ResourceChartPanelAuditLogTypesQuery.graphql';
import PanelFrame from './PanelFrame';
import {
  ResourceTableBody,
  type ResourceTablePanelProps,
} from './ResourceTablePanel';
import { isClusterAuditScope } from './cards/AuditLogPanel';
import {
  CHART_GROUPINGS,
  auditEntityTypeGroups,
  chartCounts,
  chartTableFilter,
  chartWindow,
  combineFilters,
  resolveChart,
  type ChartCount,
} from './chartSources';
import DonutChart from './charts/DonutChart';
import { formatBucketSpan } from './charts/bucketSpan';
import {
  countAliasVariables,
  countText,
  readCount,
  readCounts,
  type CountAlias,
} from './countAliases';
import { toDonutRows } from './memberCards/memberCardData';
import { readPrimary } from './panelPermission';
import { resolvePanelTitle, resourceRegistry } from './resourceRegistry';
import { AUDIT_ENTITY_TYPES } from './superadminCards/superadminCardData';
import { withTopLevelCreatedAt } from './timeRange';
import {
  isTimeChartType,
  type PanelChart,
  type AuditLogScope,
  type PanelDescriptor,
  type ResourceKey,
} from './types';
import { useAuditLogQueryScope } from './useAuditLogQueryScope';
import { useDashboardQueryScope } from './useDashboardFilters';
import { ChartTooltipSurface } from '@lablup/ui-common';
import { VStack } from '@lablup/ui-common/VStack';
import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartBar,
  ChartLine,
  ChartTooltip,
  RadialArea,
  RadialAxis,
  RadialChart,
  RadialGrid,
  useChartColors,
} from '@lablup/ui-common/lab';
import useResizeObserver from '@react-hook/resize-observer';
import * as stylex from '@stylexjs/stylex';
import { BAIModal, BAISkeleton, BAIUnmountAfterClose } from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { Suspense, useDeferredValue, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import type { GraphQLTaggedNode } from 'relay-runtime';

// One statically compiled query per source, each with a count alias per group or bucket.
// One statically compiled query per source, each with a count alias per group or bucket.
const CHART_QUERIES: Record<ResourceKey, GraphQLTaggedNode> = {
  session: graphql`
    query ResourceChartPanelSessionQuery(
      $scope: SessionScope!
      $c0: ScopedSessionFilter
      $c0On: Boolean!
      $c1: ScopedSessionFilter
      $c1On: Boolean!
      $c2: ScopedSessionFilter
      $c2On: Boolean!
      $c3: ScopedSessionFilter
      $c3On: Boolean!
      $c4: ScopedSessionFilter
      $c4On: Boolean!
      $c5: ScopedSessionFilter
      $c5On: Boolean!
      $c6: ScopedSessionFilter
      $c6On: Boolean!
      $c7: ScopedSessionFilter
      $c7On: Boolean!
    ) {
      c0: scopedSessions(scope: $scope, filter: $c0, limit: 1)
        @include(if: $c0On)
        @catch(to: RESULT) {
        totalCount
      }
      c1: scopedSessions(scope: $scope, filter: $c1, limit: 1)
        @include(if: $c1On)
        @catch(to: RESULT) {
        totalCount
      }
      c2: scopedSessions(scope: $scope, filter: $c2, limit: 1)
        @include(if: $c2On)
        @catch(to: RESULT) {
        totalCount
      }
      c3: scopedSessions(scope: $scope, filter: $c3, limit: 1)
        @include(if: $c3On)
        @catch(to: RESULT) {
        totalCount
      }
      c4: scopedSessions(scope: $scope, filter: $c4, limit: 1)
        @include(if: $c4On)
        @catch(to: RESULT) {
        totalCount
      }
      c5: scopedSessions(scope: $scope, filter: $c5, limit: 1)
        @include(if: $c5On)
        @catch(to: RESULT) {
        totalCount
      }
      c6: scopedSessions(scope: $scope, filter: $c6, limit: 1)
        @include(if: $c6On)
        @catch(to: RESULT) {
        totalCount
      }
      c7: scopedSessions(scope: $scope, filter: $c7, limit: 1)
        @include(if: $c7On)
        @catch(to: RESULT) {
        totalCount
      }
    }
  `,
  deployment: graphql`
    query ResourceChartPanelDeploymentQuery(
      $scope: DeploymentScope!
      $c0: ScopedDeploymentFilter
      $c0On: Boolean!
      $c1: ScopedDeploymentFilter
      $c1On: Boolean!
      $c2: ScopedDeploymentFilter
      $c2On: Boolean!
      $c3: ScopedDeploymentFilter
      $c3On: Boolean!
      $c4: ScopedDeploymentFilter
      $c4On: Boolean!
      $c5: ScopedDeploymentFilter
      $c5On: Boolean!
      $c6: ScopedDeploymentFilter
      $c6On: Boolean!
      $c7: ScopedDeploymentFilter
      $c7On: Boolean!
    ) {
      c0: scopedDeployments(scope: $scope, filter: $c0, limit: 1)
        @include(if: $c0On)
        @catch(to: RESULT) {
        totalCount
      }
      c1: scopedDeployments(scope: $scope, filter: $c1, limit: 1)
        @include(if: $c1On)
        @catch(to: RESULT) {
        totalCount
      }
      c2: scopedDeployments(scope: $scope, filter: $c2, limit: 1)
        @include(if: $c2On)
        @catch(to: RESULT) {
        totalCount
      }
      c3: scopedDeployments(scope: $scope, filter: $c3, limit: 1)
        @include(if: $c3On)
        @catch(to: RESULT) {
        totalCount
      }
      c4: scopedDeployments(scope: $scope, filter: $c4, limit: 1)
        @include(if: $c4On)
        @catch(to: RESULT) {
        totalCount
      }
      c5: scopedDeployments(scope: $scope, filter: $c5, limit: 1)
        @include(if: $c5On)
        @catch(to: RESULT) {
        totalCount
      }
      c6: scopedDeployments(scope: $scope, filter: $c6, limit: 1)
        @include(if: $c6On)
        @catch(to: RESULT) {
        totalCount
      }
      c7: scopedDeployments(scope: $scope, filter: $c7, limit: 1)
        @include(if: $c7On)
        @catch(to: RESULT) {
        totalCount
      }
    }
  `,
  vfolder: graphql`
    query ResourceChartPanelVfolderQuery(
      $scope: VFolderScope!
      $c0: ScopedVFolderFilter
      $c0On: Boolean!
      $c1: ScopedVFolderFilter
      $c1On: Boolean!
      $c2: ScopedVFolderFilter
      $c2On: Boolean!
      $c3: ScopedVFolderFilter
      $c3On: Boolean!
      $c4: ScopedVFolderFilter
      $c4On: Boolean!
      $c5: ScopedVFolderFilter
      $c5On: Boolean!
      $c6: ScopedVFolderFilter
      $c6On: Boolean!
      $c7: ScopedVFolderFilter
      $c7On: Boolean!
    ) {
      c0: scopedVFolders(scope: $scope, filter: $c0, limit: 1)
        @include(if: $c0On)
        @catch(to: RESULT) {
        totalCount
      }
      c1: scopedVFolders(scope: $scope, filter: $c1, limit: 1)
        @include(if: $c1On)
        @catch(to: RESULT) {
        totalCount
      }
      c2: scopedVFolders(scope: $scope, filter: $c2, limit: 1)
        @include(if: $c2On)
        @catch(to: RESULT) {
        totalCount
      }
      c3: scopedVFolders(scope: $scope, filter: $c3, limit: 1)
        @include(if: $c3On)
        @catch(to: RESULT) {
        totalCount
      }
      c4: scopedVFolders(scope: $scope, filter: $c4, limit: 1)
        @include(if: $c4On)
        @catch(to: RESULT) {
        totalCount
      }
      c5: scopedVFolders(scope: $scope, filter: $c5, limit: 1)
        @include(if: $c5On)
        @catch(to: RESULT) {
        totalCount
      }
      c6: scopedVFolders(scope: $scope, filter: $c6, limit: 1)
        @include(if: $c6On)
        @catch(to: RESULT) {
        totalCount
      }
      c7: scopedVFolders(scope: $scope, filter: $c7, limit: 1)
        @include(if: $c7On)
        @catch(to: RESULT) {
        totalCount
      }
    }
  `,
  auditLog: graphql`
    query ResourceChartPanelAuditLogQuery(
      $target: AuditLogTargetInput!
      $c0: ScopedAuditLogFilter
      $c0On: Boolean!
      $c1: ScopedAuditLogFilter
      $c1On: Boolean!
      $c2: ScopedAuditLogFilter
      $c2On: Boolean!
      $c3: ScopedAuditLogFilter
      $c3On: Boolean!
      $c4: ScopedAuditLogFilter
      $c4On: Boolean!
      $c5: ScopedAuditLogFilter
      $c5On: Boolean!
      $c6: ScopedAuditLogFilter
      $c6On: Boolean!
      $c7: ScopedAuditLogFilter
      $c7On: Boolean!
    ) {
      c0: scopedAuditLogs(target: $target, filter: $c0, limit: 1)
        @include(if: $c0On)
        @catch(to: RESULT) {
        totalCount
      }
      c1: scopedAuditLogs(target: $target, filter: $c1, limit: 1)
        @include(if: $c1On)
        @catch(to: RESULT) {
        totalCount
      }
      c2: scopedAuditLogs(target: $target, filter: $c2, limit: 1)
        @include(if: $c2On)
        @catch(to: RESULT) {
        totalCount
      }
      c3: scopedAuditLogs(target: $target, filter: $c3, limit: 1)
        @include(if: $c3On)
        @catch(to: RESULT) {
        totalCount
      }
      c4: scopedAuditLogs(target: $target, filter: $c4, limit: 1)
        @include(if: $c4On)
        @catch(to: RESULT) {
        totalCount
      }
      c5: scopedAuditLogs(target: $target, filter: $c5, limit: 1)
        @include(if: $c5On)
        @catch(to: RESULT) {
        totalCount
      }
      c6: scopedAuditLogs(target: $target, filter: $c6, limit: 1)
        @include(if: $c6On)
        @catch(to: RESULT) {
        totalCount
      }
      c7: scopedAuditLogs(target: $target, filter: $c7, limit: 1)
        @include(if: $c7On)
        @catch(to: RESULT) {
        totalCount
      }
    }
  `,
};

const ALIAS_KEYS = _.range(8).map((index) => `c${index}`);
const DAY_MS = 24 * 60 * 60 * 1000;

// The bar and line charts keep their axes readable down to this height.
const CHART_MIN_HEIGHT = 120;
// The chart's share of the panel when the table is listed under it.
const CHART_HEIGHT_WITH_TABLE = 200;

const styles = stylex.create({
  // Takes the panel's remaining height; the chart inside reads it back.
  fill: { flexGrow: 1, flexShrink: 1, flexBasis: '0%' },
  fixed: { flexShrink: 0 },
  content: { flexGrow: 1, flexShrink: 1, flexBasis: '0%', minHeight: 0 },
});

/**
 * The box a chart draws in: `fixedHeight` above a table, else the panel's
 * remaining height (at least `CHART_MIN_HEIGHT`), measured and handed to the
 * chart, whose height is a number.
 */
export const ChartBox: React.FC<{
  fixedHeight?: number;
  children: React.ReactNode | ((height: number) => React.ReactNode);
}> = ({ fixedHeight, children }) => {
  'use memo';
  const rootRef = useRef<HTMLElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState(0);
  useResizeObserver(
    rootRef as React.RefObject<HTMLElement>,
    ({ contentRect }) => setMeasuredHeight(contentRect.height),
  );
  const height = Math.max(
    CHART_MIN_HEIGHT,
    fixedHeight ?? Math.floor(measuredHeight),
  );
  return (
    <VStack
      ref={rootRef}
      align="stretch"
      height={fixedHeight}
      minHeight={fixedHeight ? undefined : CHART_MIN_HEIGHT}
      xstyle={fixedHeight ? styles.fixed : styles.fill}
    >
      {typeof children === 'function' ? children(height) : children}
    </VStack>
  );
};

/**
 * A custom panel drawn as a chart: a donut or bar of counts per group, or a
 * line of rows created per bucket of its range, optionally above its table.
 */
const ResourceChartPanel: React.FC<ResourceTablePanelProps> = ({
  descriptor,
  fetchKey,
  refreshedAt,
  onEdit,
  onRemove,
  panelId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const chart = resolveChart(descriptor.resourceType, descriptor.chart);
  const [mountedAt] = useState(() => Date.now());
  const now = refreshedAt ?? mountedAt;
  // The table lists the rows the chart counts; its window rides beside the
  // filter so a refresh does not send it back to page 1.
  const tableDescriptor: PanelDescriptor = {
    ...descriptor,
    tableWindow: chartWindow(chart, descriptor.range, now),
  };
  // The legend row whose rows are listed in the modal; its filter has no window, which follows the refresh as the table's does.
  const [selected, setSelected] = useState<{
    label: string;
    filter: ChartCount['filter'];
  } | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);

  return (
    <PanelFrame
      title={resolvePanelTitle(descriptor, t)}
      onEdit={onEdit}
      onRemove={onRemove}
    >
      <Suspense fallback={<BAISkeleton />}>
        <ResourceChartContent
          key={`${descriptor.resourceType}:${JSON.stringify(descriptor.filter ?? null)}`}
          descriptor={descriptor}
          fetchKey={fetchKey}
          now={now}
          onSelectGroup={(filter, label) => {
            setSelected({ label, filter });
            setIsListOpen(true);
          }}
        />
      </Suspense>
      {chart.showTable ? (
        <ResourceTableBody
          descriptor={tableDescriptor}
          fetchKey={fetchKey}
          panelId={panelId}
        />
      ) : null}
      <BAIUnmountAfterClose>
        <BAIModal
          open={isListOpen}
          title={t('dashboard.card.RowsOfGroup', {
            title: resolvePanelTitle(descriptor, t),
            group: selected?.label ?? '',
          })}
          width={1400}
          footer={null}
          onCancel={() => setIsListOpen(false)}
        >
          {selected ? (
            <ResourceTableBody
              descriptor={{
                ...tableDescriptor,
                filter: combineFilters(descriptor.filter, selected.filter),
              }}
              fetchKey={fetchKey}
              panelId={panelId}
            />
          ) : null}
        </BAIModal>
      </BAIUnmountAfterClose>
    </PanelFrame>
  );
};

/** The audit log chart's counts on the superadmin page, which reads every record. */
const AUDIT_LOG_CLUSTER_CHART_QUERY = graphql`
  query ResourceChartPanelAuditLogClusterQuery(
    $c0: AdminAuditLogFilter
    $c0On: Boolean!
    $c1: AdminAuditLogFilter
    $c1On: Boolean!
    $c2: AdminAuditLogFilter
    $c2On: Boolean!
    $c3: AdminAuditLogFilter
    $c3On: Boolean!
    $c4: AdminAuditLogFilter
    $c4On: Boolean!
    $c5: AdminAuditLogFilter
    $c5On: Boolean!
    $c6: AdminAuditLogFilter
    $c6On: Boolean!
    $c7: AdminAuditLogFilter
    $c7On: Boolean!
  ) {
    c0: adminAuditLogs(filter: $c0, limit: 1)
      @include(if: $c0On)
      @catch(to: RESULT) {
      totalCount
    }
    c1: adminAuditLogs(filter: $c1, limit: 1)
      @include(if: $c1On)
      @catch(to: RESULT) {
      totalCount
    }
    c2: adminAuditLogs(filter: $c2, limit: 1)
      @include(if: $c2On)
      @catch(to: RESULT) {
      totalCount
    }
    c3: adminAuditLogs(filter: $c3, limit: 1)
      @include(if: $c3On)
      @catch(to: RESULT) {
      totalCount
    }
    c4: adminAuditLogs(filter: $c4, limit: 1)
      @include(if: $c4On)
      @catch(to: RESULT) {
      totalCount
    }
    c5: adminAuditLogs(filter: $c5, limit: 1)
      @include(if: $c5On)
      @catch(to: RESULT) {
      totalCount
    }
    c6: adminAuditLogs(filter: $c6, limit: 1)
      @include(if: $c6On)
      @catch(to: RESULT) {
      totalCount
    }
    c7: adminAuditLogs(filter: $c7, limit: 1)
      @include(if: $c7On)
      @catch(to: RESULT) {
      totalCount
    }
  }
`;

/** Entity types a chart counts to rank them; one count alias each. */
const MAX_ENTITY_TYPE_CANDIDATES = 16;
const CANDIDATE_KEYS = _.range(MAX_ENTITY_TYPE_CANDIDATES).map((i) => `k${i}`);

/** The cluster's types ranked by one aggregate request. */
const useClusterRankedTypes = (
  isEnabled: boolean,
  filter: PanelDescriptor['filter'],
  fetchKey?: string,
): Array<string> => {
  'use memo';
  const auditFilter = withTopLevelCreatedAt(
    filter && typeof filter === 'object' ? filter : {},
  );
  // The aggregate needs a `createdAt` condition; a chart with no period has
  // none, so it keeps the grouping's fixed groups.
  const hasWindow = 'createdAt' in auditFilter;
  const variables = useDeferredValue({
    filter:
      auditFilter as ResourceChartPanelAuditLogTypesClusterQuery['variables']['filter'],
    limit: MAX_ENTITY_TYPE_CANDIDATES,
    on: isEnabled && hasWindow,
  });
  const data = useLazyLoadQuery<ResourceChartPanelAuditLogTypesClusterQuery>(
    graphql`
      query ResourceChartPanelAuditLogTypesClusterQuery(
        $filter: AdminAuditLogFilter!
        $limit: Int!
        $on: Boolean!
      ) {
        adminAuditLogAggregate(
          filter: $filter
          groupBy: { entityType: { includeNull: false } }
          orderBy: [{ count: DESC }]
          limit: $limit
        ) @include(if: $on) @catch(to: RESULT) {
          groups {
            key {
              entityType
            }
            count
          }
        }
      }
    `,
    variables,
    {
      fetchPolicy: isEnabled && hasWindow ? 'store-and-network' : 'store-only',
      fetchKey,
    },
  );
  return _.compact(
    (readPrimary(data.adminAuditLogAggregate)?.groups ?? []).map(
      (group) => group.key.entityType,
    ),
  );
};

/** The scoped types: the manager's list is the candidates, each counted by one alias. */
const useScopedRankedTypes = (
  isEnabled: boolean,
  target: unknown,
  filter: PanelDescriptor['filter'],
  fetchKey?: string,
): Array<string> => {
  'use memo';
  const auditFilter = (
    filter && typeof filter === 'object' ? filter : null
  ) as ResourceChartPanelAuditLogTypeCountsQuery['variables']['k0'];
  const fetchPolicy = isEnabled ? 'store-and-network' : 'store-only';
  const typesData = useLazyLoadQuery<ResourceChartPanelAuditLogTypesQuery>(
    graphql`
      query ResourceChartPanelAuditLogTypesQuery($on: Boolean!) {
        entityTypes @include(if: $on) @catch(to: NULL) {
          items
        }
      }
    `,
    { on: isEnabled },
    { fetchPolicy: isEnabled ? 'store-or-network' : 'store-only' },
  );
  // A type the manager does not list fails a count filtered by it, so only listed ones are counted.
  const listed = typesData.entityTypes?.items ?? [];
  const candidates = isEnabled
    ? _.uniq([...AUDIT_ENTITY_TYPES, ...listed])
        .filter((type) => listed.length === 0 || listed.includes(type))
        .slice(0, MAX_ENTITY_TYPE_CANDIDATES)
    : [];
  const countData = useLazyLoadQuery<ResourceChartPanelAuditLogTypeCountsQuery>(
    graphql`
      query ResourceChartPanelAuditLogTypeCountsQuery(
        $target: AuditLogTargetInput!
        $k0: ScopedAuditLogFilter
        $k0On: Boolean!
        $k1: ScopedAuditLogFilter
        $k1On: Boolean!
        $k2: ScopedAuditLogFilter
        $k2On: Boolean!
        $k3: ScopedAuditLogFilter
        $k3On: Boolean!
        $k4: ScopedAuditLogFilter
        $k4On: Boolean!
        $k5: ScopedAuditLogFilter
        $k5On: Boolean!
        $k6: ScopedAuditLogFilter
        $k6On: Boolean!
        $k7: ScopedAuditLogFilter
        $k7On: Boolean!
        $k8: ScopedAuditLogFilter
        $k8On: Boolean!
        $k9: ScopedAuditLogFilter
        $k9On: Boolean!
        $k10: ScopedAuditLogFilter
        $k10On: Boolean!
        $k11: ScopedAuditLogFilter
        $k11On: Boolean!
        $k12: ScopedAuditLogFilter
        $k12On: Boolean!
        $k13: ScopedAuditLogFilter
        $k13On: Boolean!
        $k14: ScopedAuditLogFilter
        $k14On: Boolean!
        $k15: ScopedAuditLogFilter
        $k15On: Boolean!
      ) {
        k0: scopedAuditLogs(target: $target, filter: $k0, limit: 1)
          @include(if: $k0On)
          @catch(to: RESULT) {
          totalCount
        }
        k1: scopedAuditLogs(target: $target, filter: $k1, limit: 1)
          @include(if: $k1On)
          @catch(to: RESULT) {
          totalCount
        }
        k2: scopedAuditLogs(target: $target, filter: $k2, limit: 1)
          @include(if: $k2On)
          @catch(to: RESULT) {
          totalCount
        }
        k3: scopedAuditLogs(target: $target, filter: $k3, limit: 1)
          @include(if: $k3On)
          @catch(to: RESULT) {
          totalCount
        }
        k4: scopedAuditLogs(target: $target, filter: $k4, limit: 1)
          @include(if: $k4On)
          @catch(to: RESULT) {
          totalCount
        }
        k5: scopedAuditLogs(target: $target, filter: $k5, limit: 1)
          @include(if: $k5On)
          @catch(to: RESULT) {
          totalCount
        }
        k6: scopedAuditLogs(target: $target, filter: $k6, limit: 1)
          @include(if: $k6On)
          @catch(to: RESULT) {
          totalCount
        }
        k7: scopedAuditLogs(target: $target, filter: $k7, limit: 1)
          @include(if: $k7On)
          @catch(to: RESULT) {
          totalCount
        }
        k8: scopedAuditLogs(target: $target, filter: $k8, limit: 1)
          @include(if: $k8On)
          @catch(to: RESULT) {
          totalCount
        }
        k9: scopedAuditLogs(target: $target, filter: $k9, limit: 1)
          @include(if: $k9On)
          @catch(to: RESULT) {
          totalCount
        }
        k10: scopedAuditLogs(target: $target, filter: $k10, limit: 1)
          @include(if: $k10On)
          @catch(to: RESULT) {
          totalCount
        }
        k11: scopedAuditLogs(target: $target, filter: $k11, limit: 1)
          @include(if: $k11On)
          @catch(to: RESULT) {
          totalCount
        }
        k12: scopedAuditLogs(target: $target, filter: $k12, limit: 1)
          @include(if: $k12On)
          @catch(to: RESULT) {
          totalCount
        }
        k13: scopedAuditLogs(target: $target, filter: $k13, limit: 1)
          @include(if: $k13On)
          @catch(to: RESULT) {
          totalCount
        }
        k14: scopedAuditLogs(target: $target, filter: $k14, limit: 1)
          @include(if: $k14On)
          @catch(to: RESULT) {
          totalCount
        }
        k15: scopedAuditLogs(target: $target, filter: $k15, limit: 1)
          @include(if: $k15On)
          @catch(to: RESULT) {
          totalCount
        }
      }
    `,
    {
      target:
        target as ResourceChartPanelAuditLogTypeCountsQuery['variables']['target'],
      ...Object.fromEntries(
        CANDIDATE_KEYS.flatMap((key, index) => {
          const type = candidates[index];
          const typeFilter = { entityType: { equals: type } };
          return [
            [
              key,
              type
                ? auditFilter
                  ? { AND: [auditFilter, typeFilter] }
                  : typeFilter
                : null,
            ],
            [`${key}On`, !!type],
          ];
        }),
      ),
    } as ResourceChartPanelAuditLogTypeCountsQuery['variables'],
    { fetchPolicy, fetchKey },
  ) as unknown as Record<string, CountAlias>;
  return _.orderBy(
    candidates
      .map((type, index) => ({
        type,
        count: readCount(countData[CANDIDATE_KEYS[index]]).count,
      }))
      .filter(({ count }) => count > 0),
    ['count', 'type'],
    ['desc', 'asc'],
  ).map(({ type }) => type);
};

/**
 * Entity types of an audit log chart grouped by entity type, ranked by the
 * manager's count; empty for any other chart.
 */
const useRankedAuditEntityTypes = (
  isEnabled: boolean,
  scope: AuditLogScope | null,
  filter: PanelDescriptor['filter'],
  fetchKey?: string,
): Array<string> => {
  'use memo';
  return scope?.kind === 'cluster'
    ? // eslint-disable-next-line react-hooks/rules-of-hooks -- the scope of a panel never changes while it is mounted
      useClusterRankedTypes(isEnabled, filter, fetchKey)
    : // eslint-disable-next-line react-hooks/rules-of-hooks -- the scope of a panel never changes while it is mounted
      useScopedRankedTypes(isEnabled, scope?.target ?? {}, filter, fetchKey);
};

/** Suspending inner half: counts every group or bucket in one request and draws them; also the modal's preview. */
export const ResourceChartContent: React.FC<{
  descriptor: PanelDescriptor;
  fetchKey?: string;
  /** The time a line's buckets end at. */
  now: number;
  /** Makes a donut's legend rows buttons that report their group's filter (without the chart's window); left out in the panel modal's preview. */
  onSelectGroup?: (filter: ChartCount['filter'], label: string) => void;
}> = ({ descriptor, fetchKey, now, onSelectGroup }) => {
  'use memo';
  const { t } = useTranslation();
  const queryScope = useDashboardQueryScope();
  const source = descriptor.resourceType;
  const auditScope = useAuditLogQueryScope(source);
  const config = resourceRegistry[source];
  const nextChart = resolveChart(source, descriptor.chart);
  const groupsByData =
    source === 'auditLog' &&
    nextChart.groupBy === 'entityType' &&
    !isTimeChartType(nextChart.type);
  const frequentTypes = useRankedAuditEntityTypes(
    groupsByData,
    auditScope,
    chartTableFilter(
      descriptor.filter,
      chartWindow(nextChart, descriptor.range, now),
    ),
    fetchKey,
  );
  const nextCounts = chartCounts(
    source,
    nextChart,
    descriptor.range,
    now,
    groupsByData ? auditEntityTypeGroups(frequentTypes) : undefined,
  );

  const variablesOf = (filter: PanelDescriptor['filter']) =>
    config.buildVariables({
      filter: filter ?? undefined,
      order: config.defaultOrder,
      limit: 1,
      offset: 0,
      ...queryScope,
      auditScope,
      resourceGroups: descriptor.resourceGroups,
    });
  const nextVariables = {
    ..._.pick(variablesOf(descriptor.filter), ['scope', 'target']),
    ...countAliasVariables(
      'c',
      nextCounts.map(
        (count) =>
          variablesOf(combineFilters(descriptor.filter, count.filter)).filter ??
          null,
      ),
    ),
  };
  // Deferred as one, so the old chart stays whole until the new counts arrive
  // instead of drawing old counts under new groups or buckets.
  // The chart's shape, not its time window: a refresh moves the window and must keep the drawn chart.
  const requestKey = JSON.stringify([
    nextChart,
    nextCounts.map(({ key }) => key),
    descriptor.range ?? null,
  ]);
  const { chart, counts, variables, shownKey } = useDeferredValue({
    chart: nextChart,
    counts: nextCounts,
    variables: nextVariables,
    shownKey: requestKey,
  });
  const deferredFetchKey = useDeferredValue(fetchKey);
  // A refresh updates in the background; a new chart shape shows a skeleton until its counts arrive.
  const isSwitching = shownKey !== requestKey;
  const data = useLazyLoadQuery(
    source === 'auditLog' && isClusterAuditScope(auditScope)
      ? AUDIT_LOG_CLUSTER_CHART_QUERY
      : CHART_QUERIES[source],
    variables,
    {
      fetchPolicy: 'store-and-network',
      fetchKey: deferredFetchKey,
    },
  ) as Record<string, CountAlias>;
  const values = readCounts(data, ALIAS_KEYS.slice(0, counts.length));
  const points = counts.map((count, index) => ({
    count,
    value: values[ALIAS_KEYS[index]],
  }));
  const title = resolvePanelTitle(descriptor, t);
  const fixedHeight = chart.showTable ? CHART_HEIGHT_WITH_TABLE : undefined;

  const grouping = CHART_GROUPINGS[source].find(
    ({ key }) => key === chart.groupBy,
  );
  const chartBody =
    chart.type === 'donut' || chart.type === 'pie' ? (
      <ChartBox fixedHeight={fixedHeight}>
        <DonutChart
          label={title}
          emptyText={t('dashboard.panelModal.NoMatchingRows')}
          columnLabels={{
            name: grouping ? t(grouping.labelKey) : title,
            value: t('dashboard.card.Count'),
            percent: t('dashboard.card.Share'),
          }}
          rows={toDonutRows(
            points.map(({ count, value }) => ({
              key: count.key,
              label: count.label(t),
              count: value,
            })),
          )}
          isPie={chart.type === 'pie'}
          onRowClick={
            onSelectGroup
              ? (key) => {
                  const point = points.find(({ count }) => count.key === key);
                  // The groups chartCounts drew, before it added the window.
                  const group = (
                    (groupsByData
                      ? auditEntityTypeGroups(frequentTypes)
                      : undefined) ??
                    grouping?.groups ??
                    []
                  ).find((item) => item.key === key);
                  // A denied count would list nothing but the same denial.
                  if (point && group && point.value !== null) {
                    onSelectGroup?.(group.filter, point.count.label(t));
                  }
                }
              : undefined
          }
        />
      </ChartBox>
    ) : chart.type === 'radar' ? (
      <RadarCountChart
        label={title}
        points={points}
        fixedHeight={fixedHeight}
      />
    ) : (
      <CountChart
        chart={chart}
        label={title}
        points={points}
        fixedHeight={fixedHeight}
      />
    );
  return (
    <VStack
      align="stretch"
      gap={2}
      aria-busy={isSwitching}
      xstyle={fixedHeight ? undefined : styles.content}
    >
      {isSwitching ? (
        <ChartBox fixedHeight={fixedHeight}>
          <BAISkeleton />
        </ChartBox>
      ) : (
        chartBody
      )}
    </VStack>
  );
};

/** A bar of counts per group, or a line of counts per bucket; it fills the panel's height. */
const CountChart: React.FC<{
  chart: PanelChart;
  label: string;
  points: ReadonlyArray<{ count: ChartCount; value: number | null }>;
  fixedHeight?: number;
}> = ({ chart, label, points, fixedHeight }) => {
  'use memo';
  const { t } = useTranslation();
  const colors = useChartColors();
  const isTime = isTimeChartType(chart.type);
  // A bucket shows its start time; a range longer than a day also needs the date.
  const first = points[0]?.count.window;
  const last = points[points.length - 1]?.count.window;
  const spansDays =
    !!first &&
    !!last &&
    new Date(last.before).getTime() - new Date(first.after).getTime() > DAY_MS;
  const data = points.map(({ count, value }, index) => ({
    x: isTime ? index : count.label(t),
    value: value ?? 0,
    // A denied count reads "-", as the donut and the other cards show it.
    countText: value === null ? countText(value) : value.toLocaleString(),
    zero: 0,
    tooltip:
      isTime && count.window ? formatBucketSpan(count.window) : count.label(t),
  }));
  const color = colors.categorical(1)[0];

  return (
    <ChartBox fixedHeight={fixedHeight}>
      {(height) => (
        <Chart
          data={data}
          xKey="x"
          yKeys={['value']}
          height={height}
          // From zero, so an all-zero chart lies on the baseline.
          yDomain={[0, Math.max(1, ...data.map(({ value }) => value))]}
          label={label}
        >
          <ChartAxis
            position="bottom"
            maxTicks={isTime ? 4 : 8}
            truncate={12}
            tickFormat={
              isTime
                ? (value) => {
                    const window = points[Number(value)]?.count.window;
                    return window
                      ? dayjs(window.after).format(spansDays ? 'MM/DD' : 'LT')
                      : '';
                  }
                : undefined
            }
          />
          <ChartAxis
            position="left"
            tickCount={4}
            tickFormat={(value) =>
              Number.isInteger(Number(value)) ? String(value) : ''
            }
          />
          {chart.type === 'line' || chart.type === 'area' ? (
            <>
              {chart.type === 'area' ? (
                <ChartArea yUpper="value" yLower="zero" color={color} />
              ) : null}
              <ChartLine dataKey="value" color={color} strokeWidth={2} />
            </>
          ) : (
            <ChartBar dataKey="value" color={color} radius={2} />
          )}
          <ChartTooltip
            render={(datum) => (
              <ChartTooltipSurface
                title={String(datum.tooltip)}
                items={[
                  {
                    name: t('dashboard.card.Count'),
                    value: String(datum.countText),
                  },
                ]}
              />
            )}
          />
        </Chart>
      )}
    </ChartBox>
  );
};

/** A spider of counts, one axis per group; offered only for three groups or more. */
const RadarCountChart: React.FC<{
  label: string;
  points: ReadonlyArray<{ count: ChartCount; value: number | null }>;
  fixedHeight?: number;
}> = ({ label, points, fixedHeight }) => {
  'use memo';
  const { t } = useTranslation();
  const colors = useChartColors();
  const axes = points.map(({ count }) => count.label(t));
  const max = Math.max(1, ...points.map(({ value }) => value ?? 0));
  // RadialChart scales each axis to its own maximum; the undrawn `scale` row gives every axis the same one.
  const data = [
    {
      series: 'count',
      ...Object.fromEntries(
        points.map(({ count, value }) => [count.label(t), value ?? 0]),
      ),
    },
    { series: 'scale', ...Object.fromEntries(axes.map((axis) => [axis, max])) },
  ];

  return (
    <ChartBox fixedHeight={fixedHeight}>
      {(height) => (
        <RadialChart data={data} axes={axes} height={height} label={label}>
          <RadialGrid />
          <RadialArea dataKey="count" color={colors.categorical(1)[0]} dots />
          <RadialAxis />
        </RadialChart>
      )}
    </ChartBox>
  );
};

export default ResourceChartPanel;
