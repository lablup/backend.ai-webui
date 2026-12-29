/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AuditLogPanelScopedHistoryQuery } from '../../../__generated__/AuditLogPanelScopedHistoryQuery.graphql';
import type {
  AuditLogPanelScopedListQuery,
  AuditLogPanelScopedListQuery$data,
} from '../../../__generated__/AuditLogPanelScopedListQuery.graphql';
import type {
  AuditLogPanelScopedQuery,
  AuditLogPanelScopedQuery$data,
} from '../../../__generated__/AuditLogPanelScopedQuery.graphql';
import { rbacTypeLabel } from '../../../helper/rbacElementTypes';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import {
  useScopedAuditLogUserEmails,
  type AuditLogUserScope,
} from '../../../hooks/useScopedAuditLogUserEmails';
import type { CardScope } from '../cardScope';
import SuccessFailureStats from '../charts/SuccessFailureStats';
import {
  readSuccessFailure,
  successFailureVariables,
  type Outcome,
} from '../countAliases';
import {
  AUDIT_FAILURE_STATUSES,
  FAILURES_ONLY_FILTER,
  isFailuresOnlyFilter,
} from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import { projectAuditScope } from '../projectAdminCards/projectCardData';
import { withinWindow, type DateTimeWindow } from '../timeRange';
import {
  auditTargetVariables,
  type AuditLogFilter,
  type AuditLogScope,
  type PanelComponentProps,
} from '../types';
import ScopedCard from './ScopedCard';
import {
  BAIAuditLogNodes,
  BAIFlex,
  BAISkeleton,
  BAISwitch,
  BAIText,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const CLIENT_IP_MAX_WIDTH = 120;
// Seven columns at this width fit a 6-column card on a 1024px window.
const CARD_COLUMN_MIN_WIDTH = 80;
// With the counts above it and the pager below, a page this long fits the card's default four board rows.
const CARD_PAGE_SIZE = 4;

export const auditOutcomeFilter = (
  outcome: Outcome,
  window: DateTimeWindow,
): AuditLogFilter => ({
  ...withinWindow('createdAt', window),
  status:
    outcome === 'success'
      ? { equals: 'SUCCESS' }
      : { in: [...AUDIT_FAILURE_STATUSES] },
});

type LiveVariables = Omit<AuditLogPanelScopedQuery['variables'], 'target'>;
type HistoryVariables = Omit<
  AuditLogPanelScopedHistoryQuery['variables'],
  'target'
>;
type LiveData = AuditLogPanelScopedQuery$data;
type CountData = Parameters<typeof readSuccessFailure>[2];

// TODO(needs-backend): BA-8746 - one count grouped by time bucket and status would
// replace the per-bucket success/failure aliases in the four queries below.
interface QueryProps<TVariables, TData> {
  variables: TVariables;
  fetchKey: string;
  children: (data: TData) => React.ReactNode;
}

/** Whose audit log a scope reads: the viewer's own actions, or a project and the entities in it. */
export const auditLogScope = (
  scope: Exclude<CardScope, { kind: 'domain' }>,
  userId: string,
): AuditLogScope =>
  scope.kind === 'mine'
    ? { kind: 'target', target: { triggeredByUserId: userId } }
    : projectAuditScope(scope.projectId);

/**
 * The superadmin page's audit log scope: every record of the cluster, read
 * through `adminAuditLogs`. The cluster scope never reaches `scopedAuditLogs`.
 */
export const CLUSTER_AUDIT_SCOPE: AuditLogScope = { kind: 'cluster' };

export const isClusterAuditScope = (scope: AuditLogScope | null | undefined) =>
  scope?.kind === 'cluster';

/** The superadmin page's audit log scope; null `domain` (any other page) reads nothing. */
export const useDomainAuditScope = (
  domain: Pick<
    Extract<CardScope, { kind: 'domain' }>,
    'domainId' | 'domainName'
  > | null,
): AuditLogScope | null => (domain ? CLUSTER_AUDIT_SCOPE : null);

export const DomainAuditScope: React.FC<{
  scope: Extract<CardScope, { kind: 'domain' }>;
  fetchKey: string;
  children: (scope: AuditLogScope) => React.ReactNode;
}> = ({ scope, children }) => {
  'use memo';
  const auditScope = useDomainAuditScope(scope);
  return auditScope ? children(auditScope) : null;
};

const ScopedAuditLogHistory: React.FC<
  QueryProps<HistoryVariables, CountData> & { scope: AuditLogScope }
> = ({ scope, variables, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<AuditLogPanelScopedHistoryQuery>(
    isClusterAuditScope(scope)
      ? graphql`
          query AuditLogPanelClusterHistoryQuery(
            $previousSuccess: AdminAuditLogFilter
            $previousFailure: AdminAuditLogFilter
            $previousOn: Boolean!
            $s0: AdminAuditLogFilter
            $s0On: Boolean!
            $s1: AdminAuditLogFilter
            $s1On: Boolean!
            $s2: AdminAuditLogFilter
            $s2On: Boolean!
            $s3: AdminAuditLogFilter
            $s3On: Boolean!
            $s4: AdminAuditLogFilter
            $s4On: Boolean!
            $s5: AdminAuditLogFilter
            $s5On: Boolean!
            $s6: AdminAuditLogFilter
            $s6On: Boolean!
            $s7: AdminAuditLogFilter
            $s7On: Boolean!
            $f0: AdminAuditLogFilter
            $f0On: Boolean!
            $f1: AdminAuditLogFilter
            $f1On: Boolean!
            $f2: AdminAuditLogFilter
            $f2On: Boolean!
            $f3: AdminAuditLogFilter
            $f3On: Boolean!
            $f4: AdminAuditLogFilter
            $f4On: Boolean!
            $f5: AdminAuditLogFilter
            $f5On: Boolean!
            $f6: AdminAuditLogFilter
            $f6On: Boolean!
            $f7: AdminAuditLogFilter
            $f7On: Boolean!
          ) {
            previousSuccess: adminAuditLogs(filter: $previousSuccess, limit: 1)
              @include(if: $previousOn)
              @catch(to: RESULT) {
              totalCount
            }
            previousFailure: adminAuditLogs(filter: $previousFailure, limit: 1)
              @include(if: $previousOn)
              @catch(to: RESULT) {
              totalCount
            }
            s0: adminAuditLogs(filter: $s0, limit: 1)
              @include(if: $s0On)
              @catch(to: RESULT) {
              totalCount
            }
            s1: adminAuditLogs(filter: $s1, limit: 1)
              @include(if: $s1On)
              @catch(to: RESULT) {
              totalCount
            }
            s2: adminAuditLogs(filter: $s2, limit: 1)
              @include(if: $s2On)
              @catch(to: RESULT) {
              totalCount
            }
            s3: adminAuditLogs(filter: $s3, limit: 1)
              @include(if: $s3On)
              @catch(to: RESULT) {
              totalCount
            }
            s4: adminAuditLogs(filter: $s4, limit: 1)
              @include(if: $s4On)
              @catch(to: RESULT) {
              totalCount
            }
            s5: adminAuditLogs(filter: $s5, limit: 1)
              @include(if: $s5On)
              @catch(to: RESULT) {
              totalCount
            }
            s6: adminAuditLogs(filter: $s6, limit: 1)
              @include(if: $s6On)
              @catch(to: RESULT) {
              totalCount
            }
            s7: adminAuditLogs(filter: $s7, limit: 1)
              @include(if: $s7On)
              @catch(to: RESULT) {
              totalCount
            }
            f0: adminAuditLogs(filter: $f0, limit: 1)
              @include(if: $f0On)
              @catch(to: RESULT) {
              totalCount
            }
            f1: adminAuditLogs(filter: $f1, limit: 1)
              @include(if: $f1On)
              @catch(to: RESULT) {
              totalCount
            }
            f2: adminAuditLogs(filter: $f2, limit: 1)
              @include(if: $f2On)
              @catch(to: RESULT) {
              totalCount
            }
            f3: adminAuditLogs(filter: $f3, limit: 1)
              @include(if: $f3On)
              @catch(to: RESULT) {
              totalCount
            }
            f4: adminAuditLogs(filter: $f4, limit: 1)
              @include(if: $f4On)
              @catch(to: RESULT) {
              totalCount
            }
            f5: adminAuditLogs(filter: $f5, limit: 1)
              @include(if: $f5On)
              @catch(to: RESULT) {
              totalCount
            }
            f6: adminAuditLogs(filter: $f6, limit: 1)
              @include(if: $f6On)
              @catch(to: RESULT) {
              totalCount
            }
            f7: adminAuditLogs(filter: $f7, limit: 1)
              @include(if: $f7On)
              @catch(to: RESULT) {
              totalCount
            }
          }
        `
      : graphql`
          query AuditLogPanelScopedHistoryQuery(
            $target: AuditLogTargetInput!
            $previousSuccess: ScopedAuditLogFilter
            $previousFailure: ScopedAuditLogFilter
            $previousOn: Boolean!
            $s0: ScopedAuditLogFilter
            $s0On: Boolean!
            $s1: ScopedAuditLogFilter
            $s1On: Boolean!
            $s2: ScopedAuditLogFilter
            $s2On: Boolean!
            $s3: ScopedAuditLogFilter
            $s3On: Boolean!
            $s4: ScopedAuditLogFilter
            $s4On: Boolean!
            $s5: ScopedAuditLogFilter
            $s5On: Boolean!
            $s6: ScopedAuditLogFilter
            $s6On: Boolean!
            $s7: ScopedAuditLogFilter
            $s7On: Boolean!
            $f0: ScopedAuditLogFilter
            $f0On: Boolean!
            $f1: ScopedAuditLogFilter
            $f1On: Boolean!
            $f2: ScopedAuditLogFilter
            $f2On: Boolean!
            $f3: ScopedAuditLogFilter
            $f3On: Boolean!
            $f4: ScopedAuditLogFilter
            $f4On: Boolean!
            $f5: ScopedAuditLogFilter
            $f5On: Boolean!
            $f6: ScopedAuditLogFilter
            $f6On: Boolean!
            $f7: ScopedAuditLogFilter
            $f7On: Boolean!
          ) {
            previousSuccess: scopedAuditLogs(
              target: $target
              filter: $previousSuccess
              limit: 1
            ) @include(if: $previousOn) @catch(to: RESULT) {
              totalCount
            }
            previousFailure: scopedAuditLogs(
              target: $target
              filter: $previousFailure
              limit: 1
            ) @include(if: $previousOn) @catch(to: RESULT) {
              totalCount
            }
            s0: scopedAuditLogs(target: $target, filter: $s0, limit: 1)
              @include(if: $s0On)
              @catch(to: RESULT) {
              totalCount
            }
            s1: scopedAuditLogs(target: $target, filter: $s1, limit: 1)
              @include(if: $s1On)
              @catch(to: RESULT) {
              totalCount
            }
            s2: scopedAuditLogs(target: $target, filter: $s2, limit: 1)
              @include(if: $s2On)
              @catch(to: RESULT) {
              totalCount
            }
            s3: scopedAuditLogs(target: $target, filter: $s3, limit: 1)
              @include(if: $s3On)
              @catch(to: RESULT) {
              totalCount
            }
            s4: scopedAuditLogs(target: $target, filter: $s4, limit: 1)
              @include(if: $s4On)
              @catch(to: RESULT) {
              totalCount
            }
            s5: scopedAuditLogs(target: $target, filter: $s5, limit: 1)
              @include(if: $s5On)
              @catch(to: RESULT) {
              totalCount
            }
            s6: scopedAuditLogs(target: $target, filter: $s6, limit: 1)
              @include(if: $s6On)
              @catch(to: RESULT) {
              totalCount
            }
            s7: scopedAuditLogs(target: $target, filter: $s7, limit: 1)
              @include(if: $s7On)
              @catch(to: RESULT) {
              totalCount
            }
            f0: scopedAuditLogs(target: $target, filter: $f0, limit: 1)
              @include(if: $f0On)
              @catch(to: RESULT) {
              totalCount
            }
            f1: scopedAuditLogs(target: $target, filter: $f1, limit: 1)
              @include(if: $f1On)
              @catch(to: RESULT) {
              totalCount
            }
            f2: scopedAuditLogs(target: $target, filter: $f2, limit: 1)
              @include(if: $f2On)
              @catch(to: RESULT) {
              totalCount
            }
            f3: scopedAuditLogs(target: $target, filter: $f3, limit: 1)
              @include(if: $f3On)
              @catch(to: RESULT) {
              totalCount
            }
            f4: scopedAuditLogs(target: $target, filter: $f4, limit: 1)
              @include(if: $f4On)
              @catch(to: RESULT) {
              totalCount
            }
            f5: scopedAuditLogs(target: $target, filter: $f5, limit: 1)
              @include(if: $f5On)
              @catch(to: RESULT) {
              totalCount
            }
            f6: scopedAuditLogs(target: $target, filter: $f6, limit: 1)
              @include(if: $f6On)
              @catch(to: RESULT) {
              totalCount
            }
            f7: scopedAuditLogs(target: $target, filter: $f7, limit: 1)
              @include(if: $f7On)
              @catch(to: RESULT) {
              totalCount
            }
          }
        `,
    { ...auditTargetVariables(scope), ...variables },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(data);
};

const ScopedAuditLog: React.FC<
  QueryProps<LiveVariables, LiveData> & { scope: AuditLogScope }
> = ({ scope, variables, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<AuditLogPanelScopedQuery>(
    isClusterAuditScope(scope)
      ? graphql`
          query AuditLogPanelClusterQuery(
            $previousSuccess: AdminAuditLogFilter
            $previousFailure: AdminAuditLogFilter
            $previousOn: Boolean!
            $liveS0: AdminAuditLogFilter
            $liveF0: AdminAuditLogFilter
            $live0On: Boolean!
            $liveS1: AdminAuditLogFilter
            $liveF1: AdminAuditLogFilter
            $live1On: Boolean!
          ) {
            previousSuccess: adminAuditLogs(filter: $previousSuccess, limit: 1)
              @include(if: $previousOn)
              @catch(to: RESULT) {
              totalCount
            }
            previousFailure: adminAuditLogs(filter: $previousFailure, limit: 1)
              @include(if: $previousOn)
              @catch(to: RESULT) {
              totalCount
            }
            liveS0: adminAuditLogs(filter: $liveS0, limit: 1)
              @include(if: $live0On)
              @catch(to: RESULT) {
              totalCount
            }
            liveF0: adminAuditLogs(filter: $liveF0, limit: 1)
              @include(if: $live0On)
              @catch(to: RESULT) {
              totalCount
            }
            liveS1: adminAuditLogs(filter: $liveS1, limit: 1)
              @include(if: $live1On)
              @catch(to: RESULT) {
              totalCount
            }
            liveF1: adminAuditLogs(filter: $liveF1, limit: 1)
              @include(if: $live1On)
              @catch(to: RESULT) {
              totalCount
            }
          }
        `
      : graphql`
          query AuditLogPanelScopedQuery(
            $target: AuditLogTargetInput!
            $previousSuccess: ScopedAuditLogFilter
            $previousFailure: ScopedAuditLogFilter
            $previousOn: Boolean!
            $liveS0: ScopedAuditLogFilter
            $liveF0: ScopedAuditLogFilter
            $live0On: Boolean!
            $liveS1: ScopedAuditLogFilter
            $liveF1: ScopedAuditLogFilter
            $live1On: Boolean!
          ) {
            previousSuccess: scopedAuditLogs(
              target: $target
              filter: $previousSuccess
              limit: 1
            ) @include(if: $previousOn) @catch(to: RESULT) {
              totalCount
            }
            previousFailure: scopedAuditLogs(
              target: $target
              filter: $previousFailure
              limit: 1
            ) @include(if: $previousOn) @catch(to: RESULT) {
              totalCount
            }
            liveS0: scopedAuditLogs(target: $target, filter: $liveS0, limit: 1)
              @include(if: $live0On)
              @catch(to: RESULT) {
              totalCount
            }
            liveF0: scopedAuditLogs(target: $target, filter: $liveF0, limit: 1)
              @include(if: $live0On)
              @catch(to: RESULT) {
              totalCount
            }
            liveS1: scopedAuditLogs(target: $target, filter: $liveS1, limit: 1)
              @include(if: $live1On)
              @catch(to: RESULT) {
              totalCount
            }
            liveF1: scopedAuditLogs(target: $target, filter: $liveF1, limit: 1)
              @include(if: $live1On)
              @catch(to: RESULT) {
              totalCount
            }
          }
        `,
    { ...auditTargetVariables(scope), ...variables },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(data);
};

type ListVariables = Omit<AuditLogPanelScopedListQuery['variables'], 'target'>;
type ListData = AuditLogPanelScopedListQuery$data;

export const ScopedAuditLogList: React.FC<
  QueryProps<ListVariables, ListData> & { scope: AuditLogScope }
> = ({ scope, variables, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<AuditLogPanelScopedListQuery>(
    isClusterAuditScope(scope)
      ? graphql`
          query AuditLogPanelClusterListQuery(
            $filter: AdminAuditLogFilter!
            $limit: Int!
            $offset: Int!
          ) {
            logs: adminAuditLogs(
              filter: $filter
              limit: $limit
              offset: $offset
            ) @catch(to: RESULT) {
              totalCount
              items {
                triggeredBy
                ...BAIAuditLogNodesFragment
              }
            }
          }
        `
      : graphql`
          query AuditLogPanelScopedListQuery(
            $target: AuditLogTargetInput!
            $filter: ScopedAuditLogFilter!
            $limit: Int!
            $offset: Int!
          ) {
            logs: scopedAuditLogs(
              target: $target
              filter: $filter
              limit: $limit
              offset: $offset
            ) @catch(to: RESULT) {
              totalCount
              items {
                triggeredBy
                ...BAIAuditLogNodesFragment
              }
            }
          }
        `,
    { ...auditTargetVariables(scope), ...variables },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(data);
};

/** The visible columns in order; on the viewer's own log the client IP follows the action. */
export const auditColumnOrder = (hideTriggeredBy: boolean): Array<string> =>
  hideTriggeredBy
    ? [
        'createdAt',
        'actionName',
        'clientIp',
        'status',
        'description',
        'entityType',
      ]
    : [
        'createdAt',
        'actionName',
        'status',
        'description',
        'triggeredBy',
        'clientIp',
        'entityType',
      ];

/** One page of audit log rows in the dashboard's columns, with the table's pager. */
export const AuditLogRows: React.FC<{
  data: ListData;
  /** What the card reads; the requesters are searched there. */
  targetScope: AuditLogUserScope;
  /** The fetch key of the card's refresh. */
  fetchKey: string;
  hideTriggeredBy: boolean;
  loading: boolean;
  current: number;
  pageSize: number;
  onChangePage: (current: number, pageSize: number) => void;
  /** Adds a copy button for the full description beside the truncated text. */
  copyableDescription?: boolean;
  /** In a card, fits the table to the card's width; omitted, it scrolls sideways. */
  fitCardWidth?: boolean;
  /** Off in a card, so the page size stays one the card's height holds. */
  showSizeChanger?: boolean;
}> = ({
  data,
  targetScope,
  fetchKey,
  hideTriggeredBy,
  loading,
  current,
  pageSize,
  onChangePage,
  copyableDescription,
  fitCardWidth,
  showSizeChanger = true,
}) => {
  'use memo';
  const { t } = useTranslation();
  const logs = readPrimary(data.logs);
  const userEmails = useScopedAuditLogUserEmails(
    _.uniq(_.compact(_.map(logs?.items, (log) => log.triggeredBy))),
    targetScope,
    fetchKey,
  );
  const order = auditColumnOrder(hideTriggeredBy);
  return (
    <BAIAuditLogNodes
      auditLogFrgmt={logs?.items ?? []}
      userEmails={userEmails}
      {...(fitCardWidth ? { scroll: { x: undefined } } : {})}
      loading={loading}
      customizeColumns={(columns) =>
        _.sortBy(
          columns
            .filter((column) => order.includes(String(column.key)))
            .map((column) =>
              fitCardWidth
                ? { ...column, minWidth: CARD_COLUMN_MIN_WIDTH }
                : column,
            ),
          (column) => order.indexOf(String(column.key)),
        ).map((column) =>
          column.key === 'clientIp'
            ? {
                ...column,
                defaultHidden: false,
                render: (
                  _value: unknown,
                  record: { clientIp?: string | null },
                ) => (
                  <BAIText
                    ellipsis={{ tooltip: true }}
                    style={{ maxWidth: CLIENT_IP_MAX_WIDTH }}
                  >
                    {record.clientIp || '-'}
                  </BAIText>
                ),
              }
            : column.key === 'description' && copyableDescription
              ? {
                  ...column,
                  defaultHidden: false,
                  render: (
                    _value: unknown,
                    record: {
                      status?: string | null;
                      description?: string | null;
                    },
                  ) =>
                    (record.status === 'ERROR' || record.status === 'DENIED') &&
                    record.description ? (
                      <BAIText
                        ellipsis={{ tooltip: true }}
                        copyable={{ text: record.description }}
                        style={{ width: '100%' }}
                      >
                        {record.description}
                      </BAIText>
                    ) : (
                      '-'
                    ),
                }
              : column.key === 'entityType'
                ? {
                    ...column,
                    defaultHidden: false,
                    render: (
                      _value: unknown,
                      record: { entityType?: string | null },
                    ) =>
                      record.entityType
                        ? rbacTypeLabel(t, record.entityType)
                        : '-',
                  }
                : { ...column, defaultHidden: false },
        )
      }
      pagination={{
        pageSize,
        showSizeChanger,
        current,
        total: logs?.totalCount ?? 0,
        hideOnSinglePage: false,
        onChange: onChangePage,
      }}
    />
  );
};

/** Whether a live count query has anything to count: a past fixed range reads history only. */
export const hasLiveCounts = (live: {
  live0On: boolean;
  live1On: boolean;
  previousOn: boolean;
}) => live.live0On || live.live1On || live.previousOn;

const AuditLogTable: React.FC<{
  scope: AuditLogScope;
  targetScope: AuditLogUserScope;
  /** The viewer's own actions: every row's actor is the viewer, so the column is left out. */
  hideTriggeredBy: boolean;
  range: string;
  refreshedAt: number;
  failuresOnly: boolean;
  fetchKey: string;
  manualFetchKey: string;
}> = ({
  scope,
  targetScope,
  hideTriggeredBy,
  range,
  refreshedAt,
  failuresOnly,
  fetchKey,
  manualFetchKey,
}) => {
  'use memo';
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({
    current: 1,
    pageSize: CARD_PAGE_SIZE,
  });
  // A new range, filter or scope starts on the first page.
  const resetKey = JSON.stringify([range, failuresOnly, scope]);
  const [pagedKey, setPagedKey] = useState(resetKey);
  if (pagedKey !== resetKey) {
    setPagedKey(resetKey);
    setTablePaginationOption({ current: 1 });
  }
  const { plan, hasHistory, history, live } = successFailureVariables(
    auditOutcomeFilter,
    range,
    refreshedAt,
  );
  const counts = useDeferredValue({ plan, hasHistory, history, live });
  const listVariables: ListVariables = {
    filter: {
      ...withinWindow('createdAt', plan.window),
      ...(failuresOnly ? FAILURES_ONLY_FILTER : {}),
    },
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  // Deferred together, so a page change keeps the current rows until the next page arrives.
  const deferredList = useDeferredValue(listVariables);

  const renderStats = (historyData: CountData | null, data: CountData) => (
    <SuccessFailureStats
      counts={readSuccessFailure(counts.plan, historyData, data)}
      buckets={counts.plan.buckets}
    />
  );

  const withHistory = (
    children: (data: CountData | null) => React.ReactNode,
  ) =>
    !counts.hasHistory ? (
      children(null)
    ) : (
      <ScopedAuditLogHistory
        scope={scope}
        variables={counts.history}
        fetchKey={manualFetchKey}
      >
        {children}
      </ScopedAuditLogHistory>
    );

  const stats = !hasLiveCounts(counts.live) ? (
    withHistory((historyData) => renderStats(historyData, {}))
  ) : (
    <>
      {/* A sibling, so the history request starts alongside the live one instead of after it. */}
      {withHistory(() => null)}
      <ScopedAuditLog scope={scope} variables={counts.live} fetchKey={fetchKey}>
        {(data) => withHistory((historyData) => renderStats(historyData, data))}
      </ScopedAuditLog>
    </>
  );

  const renderList = (data: ListData) => (
    <AuditLogRows
      data={data}
      targetScope={targetScope}
      fetchKey={fetchKey}
      hideTriggeredBy={hideTriggeredBy}
      fitCardWidth
      showSizeChanger={false}
      loading={deferredList !== listVariables}
      current={tablePaginationOption.current}
      pageSize={tablePaginationOption.pageSize}
      onChangePage={(current, pageSize) =>
        setTablePaginationOption({ current, pageSize })
      }
    />
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <Suspense fallback={<BAISkeleton />}>{stats}</Suspense>
      <Suspense fallback={<BAISkeleton />}>
        <ScopedAuditLogList
          scope={scope}
          variables={deferredList}
          fetchKey={fetchKey}
        >
          {renderList}
        </ScopedAuditLogList>
      </Suspense>
    </BAIFlex>
  );
};

/** The audit log in the page's scope over the card's range; "failures only" is saved on the board. */
const AuditLogPanel: React.FC<PanelComponentProps> = ({
  panel,
  scope,
  vars,
  fetchKey,
  manualFetchKey,
  onChangeFilter,
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const failuresOnly = isFailuresOnlyFilter(panel.filter);
  const setFailuresOnly = (next: boolean) =>
    onChangeFilter?.(next ? FAILURES_ONLY_FILTER : null);

  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        mine: { title: t('dashboard.card.MyActivity') },
        project: {
          title: t('auditLog.AuditLog'),
          tooltip: t('dashboard.card.ProjectAuditLogTooltip'),
        },
        domain: {
          title: t('auditLog.AuditLog'),
          tooltip: t('dashboard.card.DomainAuditLogTooltip'),
        },
      }}
      extra={
        <BAISwitch
          size="sm"
          value={failuresOnly}
          onChange={(checked) => setFailuresOnly(checked)}
          disabled={!onChangeFilter}
        >
          {t('dashboard.card.FailuresOnly')}
        </BAISwitch>
      }
    >
      {(cardScope, key) => {
        const table = (scope: AuditLogScope) => (
          <AuditLogTable
            scope={scope}
            // The viewer's own log names no scope: the viewer is its only requester.
            targetScope={
              cardScope.kind === 'project'
                ? { projectId: cardScope.projectId }
                : {}
            }
            hideTriggeredBy={cardScope.kind === 'mine'}
            range={vars.range}
            refreshedAt={vars.refreshedAt}
            failuresOnly={failuresOnly}
            fetchKey={key}
            manualFetchKey={manualFetchKey}
          />
        );
        return cardScope.kind === 'domain' ? (
          <Suspense fallback={<BAISkeleton />}>
            <DomainAuditScope scope={cardScope} fetchKey={key}>
              {table}
            </DomainAuditScope>
          </Suspense>
        ) : (
          table(auditLogScope(cardScope, baiClient.user_uuid))
        );
      }}
    </ScopedCard>
  );
};

export default AuditLogPanel;
