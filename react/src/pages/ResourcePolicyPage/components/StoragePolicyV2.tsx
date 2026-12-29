/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StoragePolicyV2Mutation } from '../../../__generated__/StoragePolicyV2Mutation.graphql';
import type {
  StoragePolicyOrderBy,
  StoragePolicyV2Query as StoragePolicyV2QueryType,
} from '../../../__generated__/StoragePolicyV2Query.graphql';
import { App } from '../../../app-shim';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../../helper';
import { exportCSVWithFormattingRules } from '../../../helper/csv-util';
import { CSV_EXPORT_MAX_ROWS } from '../../../helper/pagedExport';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { usePagedCSVExport } from '../../../hooks/usePagedCSVExport';
import StoragePolicyV2SettingModal from './StoragePolicyV2SettingModal';
import {
  availableStoragePolicyExportFields,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAIUnmountAfterClose,
  BAIStoragePolicyV2Table,
  type BAIStoragePolicyV2TableProps,
  filterOutNullAndUndefined,
  useFetchKey,
  convertToDecimalUnit,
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

export const StoragePolicyV2Query = graphql`
  query StoragePolicyV2Query(
    $filter: AdminStoragePolicyFilter
    $orderBy: [StoragePolicyOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminStoragePolicies(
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
        maxVfolderCount
        maxQuotaScopeSize
        permissions
        createdAt
        ...BAIStoragePolicyV2TableFragment
        ...StoragePolicyV2SettingModalFragment
      }
    }
  }
`;

type StoragePolicyV2Node = NonNullable<
  StoragePolicyV2QueryType['response']['adminStoragePolicies']
>['items'][number];

// Fails to compile if the query above stops selecting an exportable field.
type StoragePolicyExportRow = Pick<
  StoragePolicyV2Node,
  (typeof availableStoragePolicyExportFields)[number]
>;

export interface StoragePolicyV2Props extends Omit<
  BAIStoragePolicyV2TableProps,
  | 'storagePoliciesFrgmt'
  | 'loading'
  | 'order'
  | 'onChangeOrder'
  | 'dataSource'
  | 'pagination'
  | 'customizeColumns'
  | 'exportSettings'
> {
  queryRef: PreloadedQuery<StoragePolicyV2QueryType>;
  onReload: (
    variables: StoragePolicyV2QueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const StoragePolicyV2 = ({
  queryRef,
  onReload,
  ...tableProps
}: StoragePolicyV2Props) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const relayEnvironment = useRelayEnvironment();
  const exportPagedCSV = usePagedCSVExport();

  const [isCreatingPolicySetting, setIsCreatingPolicySetting] = useState(false);
  const [editingStoragePolicy, setEditingStoragePolicy] =
    useState<StoragePolicyV2Node | null>(null);
  const [deletingPolicy, setDeletingPolicy] =
    useState<StoragePolicyV2Node | null>(null);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.StoragePolicyV2',
  );

  const filter = queryRef.variables.filter ?? undefined;
  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy);
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<StoragePolicyV2QueryType>(
    StoragePolicyV2Query,
    deferredQueryRef,
  );

  const [commitDelete] = useMutation<StoragePolicyV2Mutation>(graphql`
    mutation StoragePolicyV2Mutation($id: UUID!) {
      purgeStoragePolicy(id: $id) {
        id
        entityId
      }
    }
  `);

  const storagePolicies = data.adminStoragePolicies?.items ?? [];

  const handleExportCSV = (selectedExportKeys: string[]) => {
    if (_.isEmpty(selectedExportKeys)) {
      message.error(t('resourcePolicy.NoDataToExport'));
      return;
    }
    const exportKeys = selectedExportKeys as Array<
      keyof StoragePolicyExportRow
    >;
    // Walks the current filter and order page by page (see `usePagedCSVExport`),
    // so the file is not limited to the page on screen.
    void exportPagedCSV<StoragePolicyV2Node>({
      fetchPage: async (limit, offset) => {
        const page = await fetchQuery<StoragePolicyV2QueryType>(
          relayEnvironment,
          StoragePolicyV2Query,
          {
            filter: queryRef.variables.filter,
            orderBy: queryRef.variables.orderBy,
            limit,
            offset,
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return {
          count: page?.adminStoragePolicies?.totalCount ?? 0,
          rows: filterOutNullAndUndefined(page?.adminStoragePolicies?.items),
        };
      },
      writeCSV: (policies) => {
        const exportRows: Array<Partial<StoragePolicyExportRow>> = _.map(
          policies,
          (policy) => _.pick(policy, exportKeys),
        );
        exportCSVWithFormattingRules(exportRows, 'storage_policies', {
          // A `null` limit is no limit.
          maxVfolderCount: (value) => (_.isNil(value) ? '∞' : value),
          maxQuotaScopeSize: (value) =>
            _.isNil(value)
              ? '∞'
              : (convertToDecimalUnit(_.toString(value), 'auto')
                  ?.displayValue ?? '-'),
          permissions: (value) => (_.isEmpty(value) ? '-' : value?.join(', ')),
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
      <BAIStoragePolicyV2Table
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
              orderBy: convertToV2OrderBy<StoragePolicyOrderBy>(nextOrder),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        pagination={{
          pageSize,
          current,
          total: data.adminStoragePolicies?.totalCount ?? 0,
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
                            setEditingStoragePolicy(
                              _.find(storagePolicies, {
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
                              _.find(storagePolicies, {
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
        storagePoliciesFrgmt={storagePolicies}
        exportSettings={{
          supportedFields: [...availableStoragePolicyExportFields],
          notice:
            (data.adminStoragePolicies?.totalCount ?? 0) > CSV_EXPORT_MAX_ROWS
              ? t('resourcePolicy.ExportCapNotice', {
                  limit: CSV_EXPORT_MAX_ROWS,
                  count: data.adminStoragePolicies?.totalCount,
                })
              : undefined,
          onExport: async (selectedExportKeys) => {
            handleExportCSV(selectedExportKeys);
          },
        }}
        {...tableProps}
      />
      <BAIUnmountAfterClose>
        <StoragePolicyV2SettingModal
          open={!!editingStoragePolicy || isCreatingPolicySetting}
          storagePolicyFrgmt={editingStoragePolicy}
          onOk={() => {
            // A create adds a new row the offset query can't know about, so it
            // needs a refetch. An update returns every field, so Relay merges the
            // record by id into the store and the list reflects it without one.
            if (isCreatingPolicySetting) {
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
            }
            setEditingStoragePolicy(null);
            setIsCreatingPolicySetting(false);
          }}
          onCancel={() => {
            setEditingStoragePolicy(null);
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
          target={t('resourcePolicy.StoragePolicy')}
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
                      message.success(t('resourcePolicy.StoragePolicyDeleted'));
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

export default StoragePolicyV2;
