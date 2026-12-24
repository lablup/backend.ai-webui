/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserResourcePolicyV2Mutation } from '../../../__generated__/UserResourcePolicyV2Mutation.graphql';
import type {
  UserResourcePolicyV2OrderBy,
  UserResourcePolicyV2Query as UserResourcePolicyV2QueryType,
} from '../../../__generated__/UserResourcePolicyV2Query.graphql';
import { App } from '../../../app-shim';
import { convertToOrderBy } from '../../../helper';
import { exportCSVWithFormattingRules } from '../../../helper/csv-util';
import { CSV_EXPORT_MAX_ROWS } from '../../../helper/pagedExport';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { usePagedCSVExport } from '../../../hooks/usePagedCSVExport';
import UserResourcePolicyV2SettingModal from './UserResourcePolicyV2SettingModal';
import {
  availableUserResourcePolicyExportFields,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAIUnmountAfterClose,
  BAIUserResourcePolicyV2Table,
  type BAIUserResourcePolicyV2TableProps,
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

export const UserResourcePolicyV2Query = graphql`
  query UserResourcePolicyV2Query(
    $filter: UserResourcePolicyV2Filter
    $orderBy: [UserResourcePolicyV2OrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminUserResourcePoliciesV2(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      count
      edges {
        node {
          id
          entityId
          name
          maxVfolderCount
          maxConcurrentLogins
          maxSessionCountPerModelSession
          maxQuotaScopeSize {
            expr
          }
          maxCustomizedImageCount
          createdAt
          ...BAIUserResourcePolicyV2TableFragment
          ...UserResourcePolicyV2SettingModalFragment
        }
      }
    }
  }
`;

type UserResourcePolicyV2Node = NonNullable<
  NonNullable<
    NonNullable<
      UserResourcePolicyV2QueryType['response']['adminUserResourcePoliciesV2']
    >['edges'][number]
  >['node']
>;

// Fails to compile if the query above stops selecting an exportable field.
type UserResourcePolicyExportRow = Pick<
  UserResourcePolicyV2Node,
  (typeof availableUserResourcePolicyExportFields)[number]
>;

interface UserResourcePolicyV2Props extends Omit<
  BAIUserResourcePolicyV2TableProps,
  | 'userResourcePoliciesFrgmt'
  | 'loading'
  | 'order'
  | 'onChangeOrder'
  | 'dataSource'
  | 'pagination'
  | 'customizeColumns'
  | 'exportSettings'
> {
  queryRef: PreloadedQuery<UserResourcePolicyV2QueryType>;
  onReload: (
    variables: UserResourcePolicyV2QueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const UserResourcePolicyV2 = ({
  queryRef,
  onReload,
  ...tableProps
}: UserResourcePolicyV2Props) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const relayEnvironment = useRelayEnvironment();
  const exportPagedCSV = usePagedCSVExport();

  const [isCreatingPolicySetting, setIsCreatingPolicySetting] = useState(false);
  const [editingUserResourcePolicy, setEditingUserResourcePolicy] =
    useState<UserResourcePolicyV2Node | null>(null);
  const [deletingPolicy, setDeletingPolicy] =
    useState<UserResourcePolicyV2Node | null>(null);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.UserResourcePolicyV2',
  );

  const filter = queryRef.variables.filter ?? undefined;
  const orderBy = queryRef.variables.orderBy?.[0];
  const order = orderBy
    ? `${orderBy.direction === 'DESC' ? '-' : ''}${_.camelCase(orderBy.field)}`
    : null;
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<UserResourcePolicyV2QueryType>(
    UserResourcePolicyV2Query,
    deferredQueryRef,
  );

  const [commitDelete] = useMutation<UserResourcePolicyV2Mutation>(graphql`
    mutation UserResourcePolicyV2Mutation($id: UUID!) {
      purgeUserResourcePolicyV2(id: $id) {
        purgedId
        entityId
      }
    }
  `);

  const userResourcePolicies = filterOutNullAndUndefined(
    (data.adminUserResourcePoliciesV2?.edges ?? []).map((edge) => edge?.node),
  );

  const handleExportCSV = (selectedExportKeys: string[]) => {
    if (_.isEmpty(selectedExportKeys)) {
      message.error(t('resourcePolicy.NoDataToExport'));
      return;
    }
    const exportKeys = selectedExportKeys as Array<
      keyof UserResourcePolicyExportRow
    >;
    // Walks the current filter and order page by page (see `usePagedCSVExport`),
    // so the file is not limited to the page on screen.
    void exportPagedCSV<UserResourcePolicyV2Node>({
      fetchPage: async (limit, offset) => {
        const page = await fetchQuery<UserResourcePolicyV2QueryType>(
          relayEnvironment,
          UserResourcePolicyV2Query,
          {
            filter: queryRef.variables.filter,
            orderBy: queryRef.variables.orderBy,
            limit,
            offset,
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return {
          count: page?.adminUserResourcePoliciesV2?.count ?? 0,
          rows: filterOutNullAndUndefined(
            (page?.adminUserResourcePoliciesV2?.edges ?? []).map(
              (edge) => edge?.node,
            ),
          ),
        };
      },
      writeCSV: (policies) => {
        const exportRows: Array<Partial<UserResourcePolicyExportRow>> = _.map(
          policies,
          (policy) => _.pick(policy, exportKeys),
        );
        exportCSVWithFormattingRules(exportRows, 'user_resource_policies', {
          maxVfolderCount: (value) => (_.toNumber(value) === 0 ? '∞' : value),
          maxConcurrentLogins: (value) => value ?? '∞',
          maxQuotaScopeSize: (value) =>
            value?.expr === '-1'
              ? '∞'
              : (convertToDecimalUnit(value?.expr, 'auto')?.displayValue ??
                '-'),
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
              key: 'maxVfolderCount',
              propertyLabel: t('resourcePolicy.MaxVFolderCount'),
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
      <BAIUserResourcePolicyV2Table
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
              orderBy: convertToOrderBy<UserResourcePolicyV2OrderBy>(nextOrder),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        pagination={{
          pageSize,
          current,
          total: data.adminUserResourcePoliciesV2?.count ?? 0,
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
                            setEditingUserResourcePolicy(
                              _.find(userResourcePolicies, {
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
                              _.find(userResourcePolicies, {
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
        userResourcePoliciesFrgmt={userResourcePolicies}
        exportSettings={{
          supportedFields: [...availableUserResourcePolicyExportFields],
          notice:
            (data.adminUserResourcePoliciesV2?.count ?? 0) > CSV_EXPORT_MAX_ROWS
              ? t('resourcePolicy.ExportCapNotice', {
                  limit: CSV_EXPORT_MAX_ROWS,
                  count: data.adminUserResourcePoliciesV2?.count,
                })
              : undefined,
          onExport: async (selectedExportKeys) => {
            handleExportCSV(selectedExportKeys);
          },
        }}
        {...tableProps}
      />
      <BAIUnmountAfterClose>
        <UserResourcePolicyV2SettingModal
          open={!!editingUserResourcePolicy || isCreatingPolicySetting}
          userResourcePolicyFrgmt={editingUserResourcePolicy}
          onOk={() => {
            // A create adds a new row the offset query can't know about, so it
            // needs a refetch. An update returns every field, so Relay merges the
            // record by id into the store and the list reflects it without one.
            if (isCreatingPolicySetting) {
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
            }
            setEditingUserResourcePolicy(null);
            setIsCreatingPolicySetting(false);
          }}
          onCancel={() => {
            setEditingUserResourcePolicy(null);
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

export default UserResourcePolicyV2;
