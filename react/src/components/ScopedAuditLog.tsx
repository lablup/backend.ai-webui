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

export interface ScopedAuditLogViewProps extends Omit<
  BAIAuditLogNodesProps,
  'auditLogFrgmt' | 'loading' | 'dataSource' | 'pagination'
> {
  items: ReadonlyArray<
    BAIAuditLogNodesProps['auditLogFrgmt'][number] & {
      readonly triggeredBy: string | null | undefined;
    }
  >;
  total: number;
  pageSize: number;
  current: number;
  onPageChange: (current: number, pageSize: number) => void;
  filter: React.ComponentProps<typeof BAIGraphQLPropertyFilter>['value'];
  onFilterChange: (
    filter: React.ComponentProps<typeof BAIGraphQLPropertyFilter>['value'],
  ) => void;
  onRefresh: () => void;
  isRefetching: boolean;
  /** Where the audited entity lives; the requesters are searched there. */
  targetScope: AuditLogUserScope;
}

/** The filter bar, refresh button and table of a scoped audit log. */
export const ScopedAuditLogView = ({
  items,
  total,
  pageSize,
  current,
  onPageChange,
  filter,
  onFilterChange,
  onRefresh,
  isRefetching,
  targetScope,
  ...tableProps
}: ScopedAuditLogViewProps) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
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
          onChange={onFilterChange}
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
            onRefresh();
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
          total,
          onChange: onPageChange,
        }}
        auditLogFrgmt={items}
        userEmails={userEmails}
        {...tableProps}
      />
    </BAIFlex>
  );
};

/**
 * ScopedAuditLog - Reads a preloaded `scopedAuditLogs` query and renders it as
 * a `ScopedAuditLogView`. Mirrors the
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
  ...viewProps
}: ScopedAuditLogProps) => {
  'use memo';
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;

  const deferredQueryRef = useDeferredValue(queryRef);

  const data = usePreloadedQuery<ScopedAuditLogQueryType>(
    ScopedAuditLogQuery,
    deferredQueryRef,
  );

  return (
    <ScopedAuditLogView
      items={data.scopedAuditLogs.items}
      total={data.scopedAuditLogs.totalCount}
      pageSize={pageSize}
      current={pageSize ? Math.floor(offset / pageSize) + 1 : 1}
      onPageChange={(nextCurrent, nextPageSize) => {
        onReload(
          {
            ...queryRef.variables,
            limit: nextPageSize,
            offset: nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
          },
          { fetchPolicy: 'network-only' },
        );
      }}
      filter={queryRef.variables.filter ?? undefined}
      onFilterChange={(next) => {
        onReload(
          { ...queryRef.variables, filter: next, offset: 0 },
          { fetchPolicy: 'network-only' },
        );
      }}
      onRefresh={() => {
        onReload(queryRef.variables, { fetchPolicy: 'network-only' });
      }}
      isRefetching={deferredQueryRef !== queryRef}
      {...viewProps}
    />
  );
};

export default ScopedAuditLog;
