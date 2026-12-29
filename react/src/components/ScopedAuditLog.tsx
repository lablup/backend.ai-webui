import type {
  AuditLogTargetInput,
  ScopedAuditLogQuery as ScopedAuditLogQueryType,
} from '../__generated__/ScopedAuditLogQuery.graphql';
import {
  useScopedAuditLogUserEmails,
  type AuditLogUserScope,
} from '../hooks/useScopedAuditLogUserEmails';
import AutoUpdateFetchKeyButton from './AutoUpdateFetchKeyButton';
import {
  BAIAuditLogNodes,
  type BAIAuditLogNodesProps,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  useFetchKey,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export type { AuditLogTargetInput };

export const ScopedAuditLogQuery = graphql`
  query ScopedAuditLogQuery(
    $target: AuditLogTargetInput!
    $filter: ScopedAuditLogFilter
    $limit: Int
    $offset: Int
  ) {
    scopedAuditLogs(
      target: $target
      filter: $filter
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        triggeredBy
        ...BAIAuditLogNodesFragment
      }
    }
  }
`;

export interface ScopedAuditLogProps extends Omit<
  BAIAuditLogNodesProps,
  'auditLogFrgmt' | 'loading' | 'dataSource' | 'pagination'
> {
  queryRef: PreloadedQuery<ScopedAuditLogQueryType>;
  onReload: (
    variables: ScopedAuditLogQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  /** Where the audited entity lives; the requesters are searched there. */
  targetScope: AuditLogUserScope;
}

/**
 * ScopedAuditLog - Reads a preloaded `scopedAuditLogs` query and renders it as
 * a `BAIAuditLogNodes` table with a filter bar and a refresh button. Mirrors the
 * `DeploymentSchedulingHistoryModal` idiom: the consumer owns `useQueryLoader` /
 * `loadQuery` (and the target); this view reads the `queryRef` via
 * `usePreloadedQuery` and re-runs filter / refresh / paging through `onReload`.
 * Reading the *deferred* `queryRef` keeps the previous rows visible while the
 * next result loads (inline loading, no Suspense-fallback flash). Render inside a
 * `Suspense` (+ `BAIErrorBoundary`) boundary.
 */
const ScopedAuditLog = ({
  queryRef,
  onReload,
  targetScope,
  ...tableProps
}: ScopedAuditLogProps) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();

  const filter = queryRef.variables.filter ?? undefined;
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<ScopedAuditLogQueryType>(
    ScopedAuditLogQuery,
    deferredQueryRef,
  );

  const items = data.scopedAuditLogs.items;
  const userEmails = useScopedAuditLogUserEmails(
    _.uniq(_.compact(_.map(items, (item) => item.triggeredBy))),
    targetScope,
    fetchKey,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIGraphQLPropertyFilter
          value={filter}
          onChange={(next) => {
            onReload(
              { ...queryRef.variables, filter: next, offset: 0 },
              { fetchPolicy: 'network-only' },
            );
          }}
          filterProperties={[
            {
              key: 'status',
              propertyLabel: t('auditLog.Result'),
              type: 'enum',
              strictSelection: true,
              options: [
                { label: t('auditLog.ResultSuccess'), value: 'SUCCESS' },
                { label: t('auditLog.ResultFailed'), value: 'ERROR' },
                { label: t('auditLog.ResultDenied'), value: 'DENIED' },
              ],
            },
            {
              key: 'actionName',
              propertyLabel: t('auditLog.Action'),
              type: 'string',
              fixedOperator: 'contains',
            },
            {
              key: 'operation',
              propertyLabel: t('auditLog.Operation'),
              type: 'enum',
              strictSelection: true,
              options: _.map(
                [
                  'CREATE',
                  'GET',
                  'SEARCH',
                  'UPDATE',
                  'DELETE',
                  'RESTORE',
                  'PURGE',
                ],
                (value) => ({ label: value, value }),
              ),
            },
            {
              key: 'triggeredBy',
              propertyLabel: t('auditLog.TriggeredBy'),
              type: 'uuid',
              fixedOperator: 'equals',
              placeholder: t('auditLog.TriggeredByFilterPlaceholder'),
            },
            {
              key: 'createdAt',
              propertyLabel: t('auditLog.Time'),
              type: 'datetime',
              defaultOperator: 'after',
            },
          ]}
        />
        <AutoUpdateFetchKeyButton
          settingId="scoped-audit-log"
          value={fetchKey}
          onChange={(key) => {
            updateFetchKey(key);
            onReload(queryRef.variables, { fetchPolicy: 'network-only' });
          }}
          loading={isRefetching}
        />
      </BAIFlex>
      <BAIAuditLogNodes
        resizable
        loading={isRefetching}
        pagination={{
          pageSize,
          current,
          total: data.scopedAuditLogs.totalCount,
          onChange: (nextCurrent, nextPageSize) => {
            onReload(
              {
                ...queryRef.variables,
                limit: nextPageSize,
                offset: nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
              },
              { fetchPolicy: 'network-only' },
            );
          },
        }}
        auditLogFrgmt={items}
        userEmails={userEmails}
        {...tableProps}
      />
    </BAIFlex>
  );
};

export default ScopedAuditLog;
