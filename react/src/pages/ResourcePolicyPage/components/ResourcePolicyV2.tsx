/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourcePolicyV2Mutation } from '../../../__generated__/ResourcePolicyV2Mutation.graphql';
import type {
  ResourcePolicyOrderBy,
  ResourcePolicyV2Query as ResourcePolicyV2QueryType,
} from '../../../__generated__/ResourcePolicyV2Query.graphql';
import { App } from '../../../app-shim';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../../helper';
import { exportCSVWithFormattingRules } from '../../../helper/csv-util';
import { CSV_EXPORT_MAX_ROWS } from '../../../helper/pagedExport';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { usePagedCSVExport } from '../../../hooks/usePagedCSVExport';
import ResourcePolicyV2SettingModal from './ResourcePolicyV2SettingModal';
import {
  availableResourcePolicyExportFields,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAIResourcePolicyV2Table,
  type BAIResourcePolicyV2TableProps,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  useFetchKey,
  formatNumber,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2, PlusIcon, SquarePenIcon } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

export const ResourcePolicyV2Query = graphql`
  query ResourcePolicyV2Query(
    $filter: AdminResourcePolicyFilter
    $orderBy: [ResourcePolicyOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminResourcePolicies(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        id
        entityId
        name
        defaultForUnspecified
        totalResourceSlots {
          slotName
          quantity
        }
        maxPendingSessionResourceSlots {
          slotName
          quantity
        }
        maxConcurrentSessions
        maxConcurrentSftpSessions
        maxContainersPerSession
        maxPendingSessionCount
        maxTier
        allowSudo
        containerUidMin
        containerUidMax
        maxSessionCountPerModelSession
        maxCustomizedImageCount
        maxConcurrentLogins
        maxNetworkCount
        createdAt
        ...BAIResourcePolicyV2TableFragment
        ...ResourcePolicyV2SettingModalFragment
      }
    }
  }
`;

type ResourcePolicyV2Node = NonNullable<
  ResourcePolicyV2QueryType['response']['adminResourcePolicies']
>['items'][number];

// Fails to compile if the query above stops selecting an exportable field.
type ResourcePolicyExportRow = Pick<
  ResourcePolicyV2Node,
  (typeof availableResourcePolicyExportFields)[number]
>;

const formatResourceSlots = (
  entries: ResourcePolicyV2Node['totalResourceSlots'] | null,
) =>
  _.isEmpty(entries)
    ? '-'
    : _.map(
        entries,
        (entry) =>
          `${entry.slotName}: ${_.isNil(entry.quantity) ? '∞' : formatNumber(entry.quantity)}`,
      ).join(', ');

export interface ResourcePolicyV2Props extends Omit<
  BAIResourcePolicyV2TableProps,
  | 'resourcePoliciesFrgmt'
  | 'loading'
  | 'order'
  | 'onChangeOrder'
  | 'dataSource'
  | 'pagination'
  | 'customizeColumns'
  | 'exportSettings'
> {
  queryRef: PreloadedQuery<ResourcePolicyV2QueryType>;
  onReload: (
    variables: ResourcePolicyV2QueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const ResourcePolicyV2 = ({
  queryRef,
  onReload,
  ...tableProps
}: ResourcePolicyV2Props) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const relayEnvironment = useRelayEnvironment();
  const exportPagedCSV = usePagedCSVExport();

  const [isCreatingPolicySetting, setIsCreatingPolicySetting] = useState(false);
  const [editingResourcePolicy, setEditingResourcePolicy] =
    useState<ResourcePolicyV2Node | null>(null);
  const [deletingPolicy, setDeletingPolicy] =
    useState<ResourcePolicyV2Node | null>(null);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ResourcePolicyV2',
  );

  const filter = queryRef.variables.filter ?? undefined;
  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy);
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<ResourcePolicyV2QueryType>(
    ResourcePolicyV2Query,
    deferredQueryRef,
  );

  const [commitDelete] = useMutation<ResourcePolicyV2Mutation>(graphql`
    mutation ResourcePolicyV2Mutation($id: UUID!) {
      purgeResourcePolicy(id: $id) {
        id
        entityId
      }
    }
  `);

  const resourcePolicies = data.adminResourcePolicies?.items ?? [];

  const handleExportCSV = (selectedExportKeys: string[]) => {
    if (_.isEmpty(selectedExportKeys)) {
      message.error(t('resourcePolicy.NoDataToExport'));
      return;
    }
    const exportKeys = selectedExportKeys as Array<
      keyof ResourcePolicyExportRow
    >;
    // Walks the current filter and order page by page (see `usePagedCSVExport`),
    // so the file is not limited to the page on screen.
    void exportPagedCSV<ResourcePolicyV2Node>({
      fetchPage: async (limit, offset) => {
        const page = await fetchQuery<ResourcePolicyV2QueryType>(
          relayEnvironment,
          ResourcePolicyV2Query,
          {
            filter: queryRef.variables.filter,
            orderBy: queryRef.variables.orderBy,
            limit,
            offset,
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return {
          count: page?.adminResourcePolicies?.totalCount ?? 0,
          rows: filterOutNullAndUndefined(page?.adminResourcePolicies?.items),
        };
      },
      writeCSV: (policies) => {
        const exportRows: Array<Partial<ResourcePolicyExportRow>> = _.map(
          policies,
          (policy) => _.pick(policy, exportKeys),
        );
        // A `null` limit is no limit.
        const limitOrInfinity = (value: number | null | undefined) =>
          _.isNil(value) ? '∞' : value;
        exportCSVWithFormattingRules(exportRows, 'resource_policies', {
          totalResourceSlots: formatResourceSlots,
          maxPendingSessionResourceSlots: formatResourceSlots,
          maxConcurrentSessions: limitOrInfinity,
          maxContainersPerSession: limitOrInfinity,
          maxPendingSessionCount: limitOrInfinity,
          maxConcurrentSftpSessions: limitOrInfinity,
          maxTier: limitOrInfinity,
          maxSessionCountPerModelSession: limitOrInfinity,
          maxCustomizedImageCount: limitOrInfinity,
          maxConcurrentLogins: limitOrInfinity,
          maxNetworkCount: limitOrInfinity,
          createdAt: (value) => (value ? dayjs(value).format('lll') : '-'),
        });
      },
    });
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify={'between'} wrap="wrap" gap="sm">
        <BAIGraphQLPropertyFilter
          value={filter}
          onChange={(next) => {
            onReload(
              {
                ...queryRef.variables,
                filter: next,
                offset: 0,
              },
              { fetchPolicy: 'network-only' },
            );
          }}
          filterProperties={[
            {
              key: 'name',
              propertyLabel: t('resourcePolicy.Name'),
              type: 'string',
              fixedOperator: 'contains',
            },
            {
              key: 'createdAt',
              propertyLabel: t('resourcePolicy.CreatedAt'),
              type: 'datetime',
              defaultOperator: 'after',
            },
            {
              key: 'maxConcurrentSessions',
              propertyLabel: t('resourcePolicy.Concurrency'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxContainersPerSession',
              propertyLabel: t('resourcePolicy.ClusterSize'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxConcurrentSftpSessions',
              propertyLabel: t('resourcePolicy.MaxConcurrentSFTPSessions'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxPendingSessionCount',
              propertyLabel: t('resourcePolicy.MaxPendingSessionCount'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxConcurrentLogins',
              propertyLabel: t('resourcePolicy.MaxConcurrentLogins'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxSessionCountPerModelSession',
              propertyLabel: t('resourcePolicy.MaxSessionCountPerModelSession'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxCustomizedImageCount',
              propertyLabel: t('resourcePolicy.MaxCustomizedImageCount'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
            {
              key: 'maxNetworkCount',
              propertyLabel: t('resourcePolicy.MaxNetworkCount'),
              type: 'number',
              defaultOperator: 'greaterThanOrEqual',
            },
          ]}
        />
        <BAIFlex gap="xs">
          <BAIFetchKeyButton
            value={fetchKey}
            onChange={(key) => {
              updateFetchKey(key);
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
            }}
            loading={isRefetching}
          />
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            onClick={() => {
              setIsCreatingPolicySetting(true);
            }}
          >
            {t('button.Create')}
          </BAIButton>
        </BAIFlex>
      </BAIFlex>
      <BAIResourcePolicyV2Table
        loading={isRefetching}
        tableSettings={{
          columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        order={order}
        onChangeOrder={(nextOrder) => {
          onReload(
            {
              ...queryRef.variables,
              orderBy: convertToV2OrderBy<ResourcePolicyOrderBy>(nextOrder),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        pagination={{
          pageSize,
          current,
          total: data.adminResourcePolicies?.totalCount ?? 0,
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
        customizeColumns={(columns) =>
          _.map(columns, (column) =>
            column.key === 'name'
              ? {
                  ...column,
                  render: (name: string, record) => (
                    <BAINameActionCell
                      title={name}
                      showActions="always"
                      actions={[
                        {
                          key: 'edit',
                          title: t('button.Edit'),
                          icon: <SquarePenIcon />,
                          onClick: () => {
                            setEditingResourcePolicy(
                              _.find(resourcePolicies, {
                                entityId: record.entityId,
                              }) ?? null,
                            );
                          },
                        },
                        {
                          key: 'delete',
                          title: t('button.Delete'),
                          icon: <Trash2 size="1em" />,
                          type: 'danger',
                          onClick: () => {
                            setDeletingPolicy(
                              _.find(resourcePolicies, {
                                entityId: record.entityId,
                              }) ?? null,
                            );
                          },
                        },
                      ]}
                    />
                  ),
                }
              : column,
          )
        }
        resourcePoliciesFrgmt={resourcePolicies}
        exportSettings={{
          supportedFields: [...availableResourcePolicyExportFields],
          notice:
            (data.adminResourcePolicies?.totalCount ?? 0) > CSV_EXPORT_MAX_ROWS
              ? t('resourcePolicy.ExportCapNotice', {
                  limit: CSV_EXPORT_MAX_ROWS,
                  count: data.adminResourcePolicies?.totalCount,
                })
              : undefined,
          onExport: async (selectedExportKeys) => {
            handleExportCSV(selectedExportKeys);
          },
        }}
        {...tableProps}
      />
      <BAIUnmountAfterClose>
        <ResourcePolicyV2SettingModal
          open={!!editingResourcePolicy || isCreatingPolicySetting}
          resourcePolicyFrgmt={editingResourcePolicy}
          onOk={() => {
            // A create adds a new row the offset query can't know about, so it
            // needs a refetch. An update returns every field, so Relay merges the
            // record by id into the store and the list reflects it without one.
            if (isCreatingPolicySetting) {
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
            }
            setEditingResourcePolicy(null);
            setIsCreatingPolicySetting(false);
          }}
          onCancel={() => {
            setEditingResourcePolicy(null);
            setIsCreatingPolicySetting(false);
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <BAIDeleteConfirmModal
          open={!!deletingPolicy}
          items={
            deletingPolicy
              ? [{ key: deletingPolicy.entityId, label: deletingPolicy.name }]
              : []
          }
          title={t('resourcePolicy.DeletePolicy')}
          target={t('resourcePolicy.ResourcePolicy')}
          confirmText={deletingPolicy?.name ?? ''}
          requireConfirmInput
          onOk={() => {
            if (deletingPolicy) {
              return new Promise<void>((resolve) => {
                commitDelete({
                  variables: { id: deletingPolicy.entityId },
                  onCompleted: (_res, errors) => {
                    if (errors && errors.length > 0) {
                      for (const error of errors) {
                        message.error(error.message);
                      }
                    } else {
                      onReload(queryRef.variables, {
                        fetchPolicy: 'network-only',
                      });
                      message.success(
                        t('resourcePolicy.ResourcePolicyDeleted'),
                      );
                    }
                    setDeletingPolicy(null);
                    resolve();
                  },
                  onError(err) {
                    message.error(getErrorMessage(err));
                    setDeletingPolicy(null);
                    resolve();
                  },
                });
              });
            }
          }}
          onCancel={() => setDeletingPolicy(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default ResourcePolicyV2;
