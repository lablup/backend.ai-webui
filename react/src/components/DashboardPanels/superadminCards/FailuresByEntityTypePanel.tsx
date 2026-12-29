/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FailuresByEntityTypePanelClusterQuery } from '../../../__generated__/FailuresByEntityTypePanelClusterQuery.graphql';
import type { FailuresByEntityTypePanelQuery } from '../../../__generated__/FailuresByEntityTypePanelQuery.graphql';
import { rbacTypeLabel } from '../../../helper/rbacElementTypes';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import {
  AuditLogRows,
  DomainAuditScope,
  isClusterAuditScope,
  ScopedAuditLogList,
} from '../cards/AuditLogPanel';
import ScopedCard from '../cards/ScopedCard';
import DonutChart from '../charts/DonutChart';
import { readCounts } from '../countAliases';
import { toDonutRows } from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import { projectAuditScope } from '../projectAdminCards/projectCardData';
import { withTopLevelCreatedAt, type DateTimeWindow } from '../timeRange';
import {
  auditTargetVariables,
  type AuditLogFilter,
  type AuditLogScope,
  type PanelComponentProps,
} from '../types';
import { failuresWithin } from './superadminCardData';
import {
  AUDIT_ENTITY_TYPES,
  ENTITY_TYPE_ALIASES,
  type AuditEntityType,
  entityTypeFailureFilters,
} from './superadminCardData';
import {
  BAIFlex,
  BAIModal,
  BAISkeleton,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const AGGREGATE_GROUP_LIMIT = 100;

/** One entity type's failed audit entries in the card's window, a page at a time. */
export const FailedEntries: React.FC<{
  scope: AuditLogScope;
  filter: AuditLogFilter;
  fetchKey: string;
}> = ({ scope, filter, fetchKey }) => {
  'use memo';
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });
  const variables = {
    filter,
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  const deferred = useDeferredValue(variables);
  return (
    <ScopedAuditLogList scope={scope} variables={deferred} fetchKey={fetchKey}>
      {(data) => (
        <AuditLogRows
          // The superadmin page searches every user, with no scope.
          targetScope={{}}
          fetchKey={fetchKey}
          data={data}
          hideTriggeredBy={false}
          copyableDescription
          loading={deferred !== variables}
          current={tablePaginationOption.current}
          pageSize={tablePaginationOption.pageSize}
          onChangePage={(current, pageSize) =>
            setTablePaginationOption({ current, pageSize })
          }
        />
      )}
    </ScopedAuditLogList>
  );
};

type EntityTypeCounts = Record<
  (typeof ENTITY_TYPE_ALIASES)[AuditEntityType] | 'other',
  number
>;

/** The cluster's failed entries per entity type, from one grouped count; types outside the listed ones add up to `other`. */
const ClusterEntityTypeCounts: React.FC<{
  timeRange: DateTimeWindow;
  fetchKey: string;
  children: (counts: EntityTypeCounts) => React.ReactNode;
}> = ({ timeRange, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<FailuresByEntityTypePanelClusterQuery>(
    graphql`
      query FailuresByEntityTypePanelClusterQuery(
        $filter: AdminAuditLogFilter!
        $limit: Int!
      ) {
        adminAuditLogAggregate(
          filter: $filter
          groupBy: { entityType: { includeNull: false } }
          orderBy: [{ count: DESC }]
          limit: $limit
        ) @catch(to: RESULT) {
          total {
            count
          }
          groups {
            key {
              entityType
            }
            count
          }
        }
      }
    `,
    {
      filter: withTopLevelCreatedAt(failuresWithin(timeRange)),
      limit: AGGREGATE_GROUP_LIMIT,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const aggregate = readPrimary(data.adminAuditLogAggregate);
  const countOfType = (type: AuditEntityType) =>
    aggregate?.groups.find((group) => group.key.entityType === type)?.count ??
    0;
  const counts = {
    ..._.mapValues(
      _.mapKeys(
        _.fromPairs(
          AUDIT_ENTITY_TYPES.map((type) => [type, countOfType(type)]),
        ),
        (_count, type) => ENTITY_TYPE_ALIASES[type as AuditEntityType],
      ),
    ),
    other: 0,
  } as EntityTypeCounts;
  counts.other = Math.max(
    0,
    (aggregate?.total.count ?? 0) -
      _.sum(AUDIT_ENTITY_TYPES.map((type) => countOfType(type))),
  );
  return children(counts);
};

const ScopedEntityTypeCounts: React.FC<{
  scope: AuditLogScope;
  filters: ReturnType<typeof entityTypeFailureFilters>;
  fetchKey: string;
  children: (counts: EntityTypeCounts) => React.ReactNode;
}> = ({ scope, filters, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<FailuresByEntityTypePanelQuery>(
    graphql`
      query FailuresByEntityTypePanelQuery(
        $target: AuditLogTargetInput!
        $session: ScopedAuditLogFilter!
        $vfolder: ScopedAuditLogFilter!
        $deployment: ScopedAuditLogFilter!
        $user: ScopedAuditLogFilter!
        $project: ScopedAuditLogFilter!
        $resourceGroup: ScopedAuditLogFilter!
        $artifactRegistry: ScopedAuditLogFilter!
        $other: ScopedAuditLogFilter!
      ) {
        session: scopedAuditLogs(target: $target, filter: $session, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        vfolder: scopedAuditLogs(target: $target, filter: $vfolder, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        deployment: scopedAuditLogs(
          target: $target
          filter: $deployment
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        user: scopedAuditLogs(target: $target, filter: $user, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        project: scopedAuditLogs(target: $target, filter: $project, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        resourceGroup: scopedAuditLogs(
          target: $target
          filter: $resourceGroup
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        artifactRegistry: scopedAuditLogs(
          target: $target
          filter: $artifactRegistry
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        other: scopedAuditLogs(target: $target, filter: $other, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
      }
    `,
    { ...auditTargetVariables(scope), ...filters } as Parameters<
      typeof useLazyLoadQuery<FailuresByEntityTypePanelQuery>
    >[1],
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(
    readCounts(data, [
      ...AUDIT_ENTITY_TYPES.map((type) => ENTITY_TYPE_ALIASES[type]),
      'other',
    ]) as EntityTypeCounts,
  );
};

const EntityTypeFailures: React.FC<{
  scope: AuditLogScope;
  timeRange: DateTimeWindow;
  fetchKey: string;
}> = ({ scope, timeRange, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const filters = useDeferredValue(entityTypeFailureFilters(timeRange));
  // The legend row whose failed entries are listed, with its label.
  const [listed, setListed] = useState<{ key: string; label: string } | null>(
    null,
  );
  const [isListOpen, setIsListOpen] = useState(false);
  const renderCounts = (counts: EntityTypeCounts) => {
    const rows = toDonutRows([
      ...AUDIT_ENTITY_TYPES.map((type) => ({
        key: type,
        label: rbacTypeLabel(t, type),
        count: counts[ENTITY_TYPE_ALIASES[type]],
      })),
      {
        key: 'other',
        label: t('dashboard.card.OtherTypes'),
        count: counts.other,
      },
    ]);
    return (
      <BAIFlex direction="column" align="stretch" gap="xs" style={{ flex: 1 }}>
        <DonutChart
          label={t('dashboard.card.FailuresByEntityType')}
          emptyText={t('dashboard.card.NoFailures')}
          columnLabels={{
            name: t('dashboard.card.EntityType'),
            value: t('dashboard.card.Failed'),
            percent: t('dashboard.card.Share'),
          }}
          rows={rows}
          onRowClick={(key) => {
            const row = rows.find((item) => item.key === key);
            if (!row) return;
            setListed({ key, label: row.label });
            setIsListOpen(true);
          }}
        />
        <BAIUnmountAfterClose>
          <BAIModal
            open={isListOpen}
            title={t('dashboard.card.FailuresOfType', {
              type: listed?.label ?? '',
            })}
            width={1400}
            footer={null}
            onCancel={() => setIsListOpen(false)}
          >
            {listed ? (
              <Suspense fallback={<BAISkeleton />}>
                <FailedEntries
                  scope={scope}
                  filter={
                    filters[
                      listed.key === 'other'
                        ? 'other'
                        : ENTITY_TYPE_ALIASES[listed.key as AuditEntityType]
                    ]
                  }
                  fetchKey={fetchKey}
                />
              </Suspense>
            ) : null}
          </BAIModal>
        </BAIUnmountAfterClose>
      </BAIFlex>
    );
  };
  return isClusterAuditScope(scope) ? (
    <ClusterEntityTypeCounts timeRange={timeRange} fetchKey={fetchKey}>
      {renderCounts}
    </ClusterEntityTypeCounts>
  ) : (
    <ScopedEntityTypeCounts scope={scope} filters={filters} fetchKey={fetchKey}>
      {renderCounts}
    </ScopedEntityTypeCounts>
  );
};

/** Audit log entries of the page's project or domain that ended in an error or were denied, per entity type. */
const FailuresByEntityTypePanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const heading = {
    title: t('dashboard.card.FailuresByEntityType'),
    tooltip: t('dashboard.card.FailuresByEntityTypeTooltip'),
  };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(cardScope, key) =>
        cardScope.kind === 'domain' ? (
          <Suspense fallback={<BAISkeleton />}>
            <DomainAuditScope scope={cardScope} fetchKey={key}>
              {(scope) => (
                <EntityTypeFailures
                  scope={scope}
                  timeRange={vars.timeRange}
                  fetchKey={key}
                />
              )}
            </DomainAuditScope>
          </Suspense>
        ) : cardScope.kind === 'project' ? (
          <EntityTypeFailures
            scope={projectAuditScope(cardScope.projectId)}
            timeRange={vars.timeRange}
            fetchKey={key}
          />
        ) : null
      }
    </ScopedCard>
  );
};

export default FailuresByEntityTypePanel;
