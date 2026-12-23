/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ModelDeploymentAuditLogQuery,
  ScopedAuditLogFilter,
} from '../../../__generated__/ModelDeploymentAuditLogQuery.graphql';
import {
  ScopedAuditLogView,
  type ScopedAuditLogViewProps,
} from '../../../components/ScopedAuditLog';
import { INITIAL_FETCH_KEY, useFetchKey } from 'backend.ai-ui';
import dayjs from 'dayjs';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface ModelDeploymentAuditLogProps extends Pick<
  ScopedAuditLogViewProps,
  'targetScope' | 'tableSettings'
> {
  deploymentId: string;
}

const INITIAL_PAGE: {
  current: number;
  pageSize: number;
  filter: ScopedAuditLogFilter | undefined;
} = { current: 1, pageSize: 10, filter: undefined };

/** `filter` without the records that the read of the other entity type returns. */
const withoutEntityType = (
  filter: ScopedAuditLogFilter | undefined,
  entityType: 'deployment' | 'model_deployment',
): ScopedAuditLogFilter => {
  const condition = { entityType: { notEquals: entityType } };
  return filter ? { AND: [filter, condition] } : condition;
};

/** Merges two lists that are each newest first, keeping the order of each. */
const mergeNewestFirst = <T extends { readonly createdAt: string }>(
  a: ReadonlyArray<T>,
  b: ReadonlyArray<T>,
): T[] => {
  const merged: T[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    merged.push(
      dayjs(b[j].createdAt).isAfter(a[i].createdAt) ? b[j++] : a[i++],
    );
  }
  return merged.concat(a.slice(i), b.slice(j));
};

/**
 * ModelDeploymentAuditLog - the audit log of a model deployment, whose records
 * are under two entity types of one UUID. A scoped search takes one target, so
 * each type is read from the newest record up to the end of the page, and the
 * page is cut out of the merged list. Render inside a `Suspense`
 * (+ `BAIErrorBoundary`) boundary.
 */
const ModelDeploymentAuditLog = ({
  deploymentId,
  ...viewProps
}: ModelDeploymentAuditLogProps) => {
  'use memo';
  const [page, setPage] = useState(INITIAL_PAGE);
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredPage = useDeferredValue(page);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const offset = (deferredPage.current - 1) * deferredPage.pageSize;
  const limit = offset + deferredPage.pageSize;

  const data = useLazyLoadQuery<ModelDeploymentAuditLogQuery>(
    graphql`
      query ModelDeploymentAuditLogQuery(
        $target: AuditLogTargetInput!
        $modelTarget: AuditLogTargetInput!
        $filter: ScopedAuditLogFilter!
        $modelFilter: ScopedAuditLogFilter!
        $limit: Int!
      ) {
        deploymentLogs: scopedAuditLogs(
          target: $target
          filter: $filter
          limit: $limit
          offset: 0
        ) {
          totalCount
          items {
            createdAt
            triggeredBy
            ...BAIAuditLogNodesFragment
          }
        }
        modelDeploymentLogs: scopedAuditLogs(
          target: $modelTarget
          filter: $modelFilter
          limit: $limit
          offset: 0
        ) {
          totalCount
          items {
            createdAt
            triggeredBy
            ...BAIAuditLogNodesFragment
          }
        }
      }
    `,
    {
      target: { entity: { type: 'deployment', id: deploymentId } },
      modelTarget: { entity: { type: 'model_deployment', id: deploymentId } },
      filter: withoutEntityType(deferredPage.filter, 'model_deployment'),
      modelFilter: withoutEntityType(deferredPage.filter, 'deployment'),
      limit,
    },
    {
      fetchKey: deferredFetchKey,
      // A later read waits for its response, so the loading state lasts until then.
      fetchPolicy:
        deferredPage === INITIAL_PAGE && deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
    },
  );

  return (
    <ScopedAuditLogView
      {...viewProps}
      items={mergeNewestFirst(
        data.deploymentLogs.items,
        data.modelDeploymentLogs.items,
      ).slice(offset, limit)}
      total={
        data.deploymentLogs.totalCount + data.modelDeploymentLogs.totalCount
      }
      pageSize={page.pageSize}
      current={page.current}
      onPageChange={(current, pageSize) =>
        setPage({ ...page, current, pageSize })
      }
      filter={page.filter}
      onFilterChange={(filter) =>
        setPage({ ...page, current: 1, filter: filter ?? undefined })
      }
      onRefresh={() => updateFetchKey()}
      isRefetching={deferredPage !== page || deferredFetchKey !== fetchKey}
    />
  );
};

export default ModelDeploymentAuditLog;
