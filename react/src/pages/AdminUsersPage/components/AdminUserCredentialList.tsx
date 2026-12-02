/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminUserCredentialListDeleteMutation } from '../../../__generated__/AdminUserCredentialListDeleteMutation.graphql';
import { AdminUserCredentialListModifyMutation } from '../../../__generated__/AdminUserCredentialListModifyMutation.graphql';
import {
  AdminUserCredentialListQuery as AdminUserCredentialListQueryType,
  AdminUserCredentialListQuery$data,
} from '../../../__generated__/AdminUserCredentialListQuery.graphql';
import { KeypairSettingModalFragment$key } from '../../../__generated__/KeypairSettingModalFragment.graphql';
import { App } from '../../../app-shim';
import { useSuspendedBackendaiClient } from '../../../hooks';
import KeypairInfoModal from './KeypairInfoModal';
import KeypairSettingModal from './KeypairSettingModal';
import { WebMCPAdminKeypairTools } from './WebMCPAdminUserTools';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAINameActionCell,
  BAIPropertyFilter,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelectionLabel,
  BAITable,
  BAIText,
  PRIMARY_TOKEN_COLOR,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useBAILogger,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  BanIcon,
  Info,
  PlusIcon,
  RotateCw,
  SquarePenIcon,
  Trash2,
  UndoIcon,
} from 'lucide-react';
import { useDeferredValue, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useMutation,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

// TODO(needs-backend): #11102 KeyPairV2 has no `concurrency_used` (column and
// KeypairInfoModal), so the list stays on legacy `keypair_list`.
export const AdminUserCredentialListQuery = graphql`
  query AdminUserCredentialListQuery(
    $limit: Int!
    $offset: Int!
    $filter: String
    $order: String
    $domain_name: String
    $email: String
    $is_active: Boolean
  ) {
    keypair_list(
      limit: $limit
      offset: $offset
      filter: $filter
      order: $order
      domain_name: $domain_name
      email: $email
      is_active: $is_active
    ) {
      items {
        id
        user_id
        full_name
        access_key
        is_admin
        resource_policy
        created_at
        last_used
        rate_limit
        num_queries
        concurrency_used

        ...KeypairSettingModalFragment
        ...KeypairInfoModalFragment
      }
      total_count
    }
  }
`;

type Keypair = NonNullable<
  NonNullable<
    AdminUserCredentialListQuery$data['keypair_list']
  >['items'][number]
>;

export const CREDENTIAL_LIST_DEFAULT_PAGE_SIZE = 20;

interface AdminUserCredentialListProps {
  queryRef: PreloadedQuery<AdminUserCredentialListQueryType>;
  onReload: (
    variables: AdminUserCredentialListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const AdminUserCredentialList: React.FC<AdminUserCredentialListProps> = ({
  queryRef,
  onReload,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  // Keypair management is out of scope for the scoped migration and stays
  // superadmin-only by design (ADR 0012).
  const isSuperAdmin = useSuspendedBackendaiClient().is_superadmin;

  const [keypairSettingModalFrgmt, setKeypairSettingModalFrgmt] =
    useState<KeypairSettingModalFragment$key | null>(null);
  const [openUserKeypairSettingModal, setOpenUserKeypairSettingModal] =
    useState(false);
  const [keypairInfoModalFrgmt, setKeypairInfoModalFrgmt] = useState<any>(null);
  const [isPendingInfoModalOpen, startInfoModalOpenTransition] =
    useTransition();
  const [isPendingSettingModalOpen, startSettingModalOpenTransition] =
    useTransition();
  const [deletingKeypair, setDeletingKeypair] = useState<Keypair | null>(null);
  const [selectedKeypairs, setSelectedKeypairs] = useState<Keypair[]>([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  // The page owns URL state and the fetch; this component derives every
  // filter/order/pagination control from the last requested variables and
  // funnels changes back through `onReload`.
  const variables = queryRef.variables;
  const activeType = variables.is_active === false ? 'inactive' : 'active';
  const pageSize = variables.limit ?? CREDENTIAL_LIST_DEFAULT_PAGE_SIZE;
  const current = Math.floor((variables.offset ?? 0) / pageSize) + 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;

  const { keypair_list } = usePreloadedQuery<AdminUserCredentialListQueryType>(
    AdminUserCredentialListQuery,
    deferredQueryRef,
  );

  const [commitModifyKeypair] =
    useMutation<AdminUserCredentialListModifyMutation>(graphql`
      mutation AdminUserCredentialListModifyMutation(
        $input: AdminUpdateKeypairInput!
      ) {
        adminUpdateKeypairV2(input: $input) {
          keypair {
            id
          }
        }
      }
    `);

  const [commitDeleteKeypair] =
    useMutation<AdminUserCredentialListDeleteMutation>(graphql`
      mutation AdminUserCredentialListDeleteMutation($accessKey: String!) {
        adminDeleteKeypairV2(accessKey: $accessKey) {
          accessKey
        }
      }
    `);

  const handleBulkStatusUpdate = (isActive: boolean) => {
    modal.confirm({
      title: isActive
        ? t('credential.BulkActivateCredentials')
        : t('credential.BulkDeactivateCredentials'),
      content: isActive
        ? t('credential.BulkActivateCredentialsDescription', {
            count: selectedKeypairs.length,
          })
        : t('credential.BulkDeactivateCredentialsDescription', {
            count: selectedKeypairs.length,
          }),
      okButtonProps: {
        danger: !isActive,
      },
      okText: isActive ? t('credential.Activate') : t('credential.Deactivate'),
      cancelText: t('button.Cancel'),
      onOk: async () => {
        setIsBulkUpdating(true);
        const results = await Promise.allSettled(
          selectedKeypairs.map(
            (keypair) =>
              new Promise<void>((resolve, reject) => {
                commitModifyKeypair({
                  variables: {
                    input: {
                      accessKey: keypair.access_key ?? '',
                      isActive,
                    },
                  },
                  onCompleted: (res, errors) => {
                    if (!res?.adminUpdateKeypairV2 || errors?.length) {
                      reject(new Error(errors?.[0]?.message ?? ''));
                      return;
                    }
                    resolve();
                  },
                  onError: (error) => {
                    logger.error(error);
                    reject(error);
                  },
                });
              }),
          ),
        );
        setIsBulkUpdating(false);
        const failedCount = results.filter(
          (r) => r.status === 'rejected',
        ).length;
        const successCount = results.length - failedCount;
        if (failedCount > 0) {
          message.error(
            isActive
              ? t('credential.BulkActivatePartialFailure', {
                  successCount,
                  failCount: failedCount,
                })
              : t('credential.BulkDeactivatePartialFailure', {
                  successCount,
                  failCount: failedCount,
                }),
          );
        } else {
          message.success(
            isActive
              ? t('credential.BulkActivateSuccess', { count: successCount })
              : t('credential.BulkDeactivateSuccess', { count: successCount }),
          );
        }
        setSelectedKeypairs([]);
        onReload(variables, { fetchPolicy: 'network-only' });
      },
    });
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" align="start" gap="xs" wrap="wrap">
        <BAIFlex gap={'sm'} align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={activeType}
            onChange={(value) => {
              onReload({
                ...variables,
                is_active: value === 'active',
                offset: 0,
              });
              setSelectedKeypairs([]);
            }}
          >
            <BAISegmentedControlItem
              value="active"
              label={t('general.Active')}
            />
            <BAISegmentedControlItem
              value="inactive"
              label={t('general.Inactive')}
            />
          </BAISegmentedControl>
          <BAIPropertyFilter
            filterProperties={[
              {
                key: 'email',
                propertyLabel: t('credential.UserID'),
                type: 'string',
              },
              {
                key: 'access_key',
                propertyLabel: t('credential.AccessKey'),
                type: 'string',
              },
              {
                key: 'is_admin',
                propertyLabel: t('credential.Permission'),
                type: 'boolean',
                strictSelection: true,
                defaultOperator: '==',
                options: [
                  {
                    label: 'admin',
                    value: 'true',
                  },
                  {
                    label: 'user',
                    value: 'false',
                  },
                ],
              },
              {
                key: 'full_name',
                propertyLabel: t('credential.FullName'),
                type: 'string',
              },
              {
                key: 'resource_policy',
                propertyLabel: t('credential.ResourcePolicy'),
                type: 'string',
              },
              {
                key: 'projects',
                propertyLabel: t('credential.Projects'),
                type: 'string',
              },
              {
                key: 'rate_limit',
                propertyLabel: t('credential.RateLimit'),
                type: 'number',
              },
              {
                key: 'num_queries',
                propertyLabel: t('credential.NumberOfQueries'),
                type: 'number',
              },
              {
                key: 'created_at',
                propertyLabel: t('credential.CreatedAt'),
                type: 'datetime',
              },
            ]}
            value={variables.filter ?? undefined}
            onChange={(value) => {
              onReload({
                ...variables,
                filter: value ?? null,
                offset: 0,
              });
              setSelectedKeypairs([]);
            }}
          />
        </BAIFlex>
        <BAIFlex gap={'xs'}>
          {isSuperAdmin && selectedKeypairs.length > 0 && (
            <BAIFlex gap="xs">
              <BAISelectionLabel
                count={selectedKeypairs.length}
                onClearSelection={() => setSelectedKeypairs([])}
              />
              {activeType === 'active' ? (
                <Tooltip content={t('credential.Deactivate')}>
                  <BAIButton
                    icon={<BanIcon style={{ color: token('--color-error') }} />}
                    loading={isBulkUpdating}
                    onClick={() => handleBulkStatusUpdate(false)}
                  />
                </Tooltip>
              ) : (
                <Tooltip content={t('credential.Activate')}>
                  <BAIButton
                    icon={<UndoIcon style={{ color: token('--color-info') }} />}
                    loading={isBulkUpdating}
                    onClick={() => handleBulkStatusUpdate(true)}
                  />
                </Tooltip>
              )}
            </BAIFlex>
          )}
          <Tooltip content={t('button.Refresh')}>
            <BAIButton
              loading={isPending}
              onClick={() => {
                onReload(variables, { fetchPolicy: 'network-only' });
              }}
              icon={<RotateCw size="1em" />}
            />
          </Tooltip>
          {isSuperAdmin && (
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              onClick={() => {
                setOpenUserKeypairSettingModal(true);
              }}
            >
              {t('credential.AddCredential')}
            </BAIButton>
          )}
        </BAIFlex>
      </BAIFlex>
      <WebMCPAdminKeypairTools
        keypairs={filterOutNullAndUndefined(keypair_list?.items)}
        page={current}
        pageSize={pageSize}
        total={keypair_list?.total_count}
        pending={isPending}
        viewParams={{
          tab: 'credentials',
          activeType,
          filter: variables.filter,
          order: variables.order,
        }}
        openedAccessKey={_.get(
          keypairInfoModalFrgmt ?? keypairSettingModalFrgmt,
          'access_key',
        )}
      />
      <BAITable<Keypair>
        rowKey={'id'}
        loading={isPending}
        // Width-less columns otherwise fall to proportional(1) and its 120px
        // floor, capping this table at ~892px — wide enough to hide the pin at
        // desktop widths. Restores what the antd file carried pre-migration.
        scroll={{ x: 'max-content' }}
        dataSource={filterOutNullAndUndefined(keypair_list?.items)}
        rowSelection={
          isSuperAdmin
            ? {
                type: 'checkbox',
                selectedRowKeys: _.compact(
                  selectedKeypairs.map((keypair) => keypair.id),
                ),
                onChange: (keys) => {
                  const items = filterOutNullAndUndefined(keypair_list?.items);
                  setSelectedKeypairs(
                    items.filter(
                      (keypair) => keypair.id && keys.includes(keypair.id),
                    ),
                  );
                },
              }
            : undefined
        }
        columns={filterOutEmpty([
          {
            key: 'userID',
            title: t('credential.UserID'),
            dataIndex: 'email',
            fixed: 'left',
            sorter: true,
            // TODO: user_id field in keypair_list is used as user's email, but sorting is done by email field
            render: (_value, record) => {
              const actions = [
                {
                  key: 'info',
                  title: t('button.Info'),
                  icon: <Info size="1em" />,
                  onClick: () => {
                    startInfoModalOpenTransition(() => {
                      setKeypairInfoModalFrgmt(record);
                    });
                  },
                },
                {
                  key: 'edit',
                  title: t('button.Edit'),
                  icon: <SquarePenIcon />,
                  onClick: () => {
                    startSettingModalOpenTransition(() => {
                      setKeypairSettingModalFrgmt(record);
                    });
                  },
                },
                ...(activeType === 'inactive'
                  ? [
                      {
                        key: 'activate',
                        title: t('credential.Activate'),
                        icon: <UndoIcon />,
                        popConfirm: {
                          title: t('credential.ActivateCredential'),
                          description: record.user_id,
                          okText: t('credential.Activate'),
                          cancelText: t('button.Cancel'),
                          onConfirm: () => {
                            return new Promise<void>((resolve) => {
                              commitModifyKeypair({
                                variables: {
                                  input: {
                                    accessKey: record.access_key ?? '',
                                    isActive: true,
                                  },
                                },
                                onCompleted: (res, errors) => {
                                  if (
                                    !res?.adminUpdateKeypairV2 ||
                                    errors?.length
                                  ) {
                                    message.error(errors?.[0]?.message);
                                    resolve();
                                    return;
                                  }
                                  message.success(
                                    t('credential.CredentialStatusUpdated'),
                                  );
                                  setSelectedKeypairs((prev) =>
                                    prev.filter(
                                      (kp) =>
                                        kp.access_key !== record.access_key,
                                    ),
                                  );
                                  onReload(variables, {
                                    fetchPolicy: 'network-only',
                                  });
                                  resolve();
                                },
                                onError: (error) => {
                                  message.error(error?.message);
                                  logger.error(error);
                                  resolve();
                                },
                              });
                            });
                          },
                        },
                      },
                    ]
                  : []),
                ...(activeType === 'active'
                  ? [
                      {
                        key: 'deactivate',
                        title: t('credential.Deactivate'),
                        icon: <BanIcon />,
                        type: 'danger' as const,
                        popConfirm: {
                          title: t('credential.DeactivateCredential'),
                          description: record.user_id,
                          okButtonProps: {
                            danger: true,
                          },
                          okText: t('credential.Deactivate'),
                          cancelText: t('button.Cancel'),
                          onConfirm: () => {
                            return new Promise<void>((resolve) => {
                              commitModifyKeypair({
                                variables: {
                                  input: {
                                    accessKey: record.access_key ?? '',
                                    isActive: false,
                                  },
                                },
                                onCompleted: (res, errors) => {
                                  if (
                                    !res?.adminUpdateKeypairV2 ||
                                    errors?.length
                                  ) {
                                    message.error(errors?.[0]?.message);
                                    resolve();
                                    return;
                                  }
                                  message.success(
                                    t('credential.CredentialStatusUpdated'),
                                  );
                                  setSelectedKeypairs((prev) =>
                                    prev.filter(
                                      (kp) =>
                                        kp.access_key !== record.access_key,
                                    ),
                                  );
                                  onReload(variables, {
                                    fetchPolicy: 'network-only',
                                  });
                                  resolve();
                                },
                                onError: (error) => {
                                  message.error(error?.message);
                                  logger.error(error);
                                  resolve();
                                },
                              });
                            });
                          },
                        },
                      },
                    ]
                  : [
                      {
                        key: 'delete',
                        title: t('button.Delete'),
                        icon: <Trash2 size="1em" />,
                        type: 'danger' as const,
                        onClick: () => {
                          setDeletingKeypair(record);
                        },
                      },
                    ]),
              ];
              return (
                <BAINameActionCell
                  title={record.user_id}
                  copyable
                  showActions="always"
                  actions={
                    isSuperAdmin
                      ? actions
                      : actions.filter((action) => action.key === 'info')
                  }
                />
              );
            },
          },
          {
            key: 'accessKey',
            title: t('credential.AccessKey'),
            // No `dataIndex` here (the cell renders from the record), so the
            // order string has to be named explicitly.
            sortKey: 'access_key',
            sorter: true,
            render: (_value, record) => {
              return (
                <BAIText monospace copyable={!!record.access_key}>
                  {record.access_key}
                </BAIText>
              );
            },
          },
          {
            key: 'fullName',
            title: t('credential.FullName'),
            dataIndex: 'full_name',
            sorter: true,
            render: (fullName) => fullName || '-',
          },
          {
            key: 'permission',
            title: t('credential.Permission'),
            dataIndex: 'is_admin',
            render: (isAdmin) =>
              isAdmin ? (
                <BAIFlex gap="xs">
                  <Token color={PRIMARY_TOKEN_COLOR} label="admin" />
                  <Token color="green" label="user" />
                </BAIFlex>
              ) : (
                <Token color="green" label="user" />
              ),
            sorter: true,
          },
          {
            key: 'keyAge',
            title: t('credential.KeyAge'),
            dataIndex: 'created_at',
            render: (createdAt) => {
              return t('credential.Days', {
                value: dayjs().diff(createdAt, 'day'),
              });
            },
            sorter: true,
          },
          {
            key: 'createdAt',
            title: t('credential.CreatedAt'),
            dataIndex: 'created_at',
            render: (createdAt) => dayjs(createdAt).format('lll'),
            sorter: true,
          },
          {
            key: 'lastUsed',
            title: t('credential.LastUsed'),
            dataIndex: 'last_used',
            // Not sortable / filterable on purpose: this cell comes from
            // Valkey (`KeyPair.resolve_last_used`) while the server's
            // `last_used` order and filter read the `keypairs.last_used`
            // column, which the manager leaves empty.
            render: (lastUsed) =>
              lastUsed ? dayjs(lastUsed).format('lll') : '-',
          },
          {
            key: 'resourcePolicy',
            title: t('credential.ResourcePolicy'),
            dataIndex: 'resource_policy',
            sorter: true,
          },
          {
            key: 'allocation',
            title: t('credential.Allocation'),
            // No `dataIndex` on this column, so the record comes from
            // `render`'s SECOND argument (Astryx/antd `(value, record)`).
            render: (_value, record: Keypair) => {
              // PILOT-DECISION: antd rendered these as one Typography.Text
              // with a nested secondary-colored/smaller-font unit label,
              // spaced via inline `marginLeft`. Astryx `Text` has no `style`
              // prop (only `xstyle`/`stylex.create()`), so the pair becomes
              // two Text nodes in a BAIFlex row with a small gap instead of a
              // manual margin (defaults-first / simplicity policy).
              return (
                <BAIFlex direction="column" align="start" gap="xxs">
                  <BAIFlex gap="xxs" align="baseline">
                    <Text>{record.concurrency_used}</Text>
                    <Text type="supporting" color="secondary">
                      {t('credential.Sessions')}
                    </Text>
                  </BAIFlex>
                  <BAIFlex gap="xxs" align="baseline">
                    <Text type="supporting">{record.rate_limit}</Text>
                    <Text type="supporting" color="secondary">
                      {t('credential.ReqPer15Min')}
                    </Text>
                  </BAIFlex>
                  <BAIFlex gap="xxs" align="baseline">
                    <Text type="supporting">{record.num_queries}</Text>
                    <Text type="supporting" color="secondary">
                      {t('credential.Queries')}
                    </Text>
                  </BAIFlex>
                </BAIFlex>
              );
            },
          },
        ])}
        pagination={{
          pageSize,
          total: keypair_list?.total_count || 0,
          current,
          // TODO: need to set more options to export CSV in current page's data
          onChange(nextCurrent, nextPageSize) {
            if (_.isNumber(nextCurrent) && _.isNumber(nextPageSize)) {
              onReload({
                ...variables,
                limit: nextPageSize,
                offset: (nextCurrent - 1) * nextPageSize,
              });
              setSelectedKeypairs([]);
            }
          },
        }}
        onChangeOrder={(nextOrder) => {
          onReload({
            ...variables,
            order: nextOrder ?? null,
          });
          setSelectedKeypairs([]);
        }}
        order={variables.order}
      />
      <KeypairInfoModal
        keypairInfoModalFrgmt={keypairInfoModalFrgmt}
        open={!!keypairInfoModalFrgmt || isPendingInfoModalOpen}
        loading={isPendingInfoModalOpen}
        onRequestClose={() => {
          setKeypairInfoModalFrgmt(null);
        }}
      />
      <KeypairSettingModal
        keypairSettingModalFrgmt={keypairSettingModalFrgmt}
        loading={isPendingSettingModalOpen}
        open={
          !!keypairSettingModalFrgmt ||
          isPendingSettingModalOpen ||
          openUserKeypairSettingModal
        }
        onRequestClose={(success) => {
          setKeypairSettingModalFrgmt(null);
          setOpenUserKeypairSettingModal(false);
          if (success) {
            onReload(variables, { fetchPolicy: 'network-only' });
          }
        }}
      />
      <BAIDeleteConfirmModal
        open={!!deletingKeypair}
        title={t('credential.DeleteCredential')}
        target={t('general.Credential')}
        items={
          deletingKeypair
            ? [
                {
                  key: deletingKeypair.access_key ?? '',
                  label: deletingKeypair.access_key ?? '',
                },
              ]
            : []
        }
        confirmText={deletingKeypair?.access_key ?? ''}
        requireConfirmInput
        onOk={() => {
          if (deletingKeypair) {
            commitDeleteKeypair({
              variables: {
                accessKey: deletingKeypair.access_key ?? '',
              },
              onCompleted: (res, errors) => {
                if (!res?.adminDeleteKeypairV2 || errors?.length) {
                  message.error(errors?.[0]?.message);
                  setDeletingKeypair(null);
                  return;
                }
                message.success(t('credential.CredentialSuccessfullyDeleted'));
                setSelectedKeypairs((prev) =>
                  prev.filter(
                    (kp) => kp.access_key !== deletingKeypair.access_key,
                  ),
                );
                setDeletingKeypair(null);
                onReload(variables, { fetchPolicy: 'network-only' });
              },
              onError: (error) => {
                message.error(error?.message);
                logger.error(error);
                setDeletingKeypair(null);
              },
            });
          }
        }}
        onCancel={() => setDeletingKeypair(null)}
      />
    </BAIFlex>
  );
};

export default AdminUserCredentialList;
