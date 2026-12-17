/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RoleAssignmentTabBulkRevokeMutation } from '../../../__generated__/RoleAssignmentTabBulkRevokeMutation.graphql';
import { RoleAssignmentTabFragment$key } from '../../../__generated__/RoleAssignmentTabFragment.graphql';
import {
  AdminRoleUserFilter,
  RoleAssignmentTabQuery,
  RoleUserOrderBy,
} from '../../../__generated__/RoleAssignmentTabQuery.graphql';
import { App } from '../../../app-shim';
import { reasonMessage } from '../../../helper/mutationError';
import { useBAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import AssignRoleModal from './AssignRoleModal';
import { Banner } from '@lablup/ui-common/Banner';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminUserV2Select,
  BAIBulkErrorModal,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISelect,
  BAISelectionLabel,
  BAITable,
  BAIUnmountAfterClose,
  combineFilters,
  useBAILogger,
  useMutationWithPromise,
  usePartialBulkFailures,
  type BAIColumnsType,
  type PartialBulkFailureRow,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { PlusIcon, Trash2 } from 'lucide-react';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

/** The most pairs one partial bulk link or unlink takes. */
const ROLE_USER_BULK_MAX_ITEMS = 100;

/** One refused revocation, as `RoleUserFailure` reports it. */
interface RevocationFailure {
  roleId: string;
  userId: string;
  userLabel: string;
  message: string;
}

interface RoleAssignmentTabProps {
  roleNodeFrgmt: RoleAssignmentTabFragment$key;
}

const RoleAssignmentTab: React.FC<RoleAssignmentTabProps> = ({
  roleNodeFrgmt,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [revokingTargets, setRevokingTargets] = useState<
    { userId: string; label: string }[] | null
  >(null);
  // One row per user the server refused on the last revoke; the error modal
  // is open while there are rows.
  const revocationFailures = usePartialBulkFailures<RevocationFailure>(
    (failure) => failure.userId,
  );

  // Pagination / order / filter live in local React state (not the URL);
  // they reset whenever the drawer content remounts.
  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    order,
    setOrder,
    setFilter,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageState<AdminRoleUserFilter, RoleUserOrderBy>({
    pageSize: 10,
    order: '-grantedAt',
    orderFields: ['grantedAt'],
  });

  const data = useFragment(
    graphql`
      fragment RoleAssignmentTabFragment on Role {
        id
        entityId
        name
        source
        scopeType
        scopeId
      }
    `,
    roleNodeFrgmt,
  );

  const roleId = data.entityId;

  // System project admin roles are managed from the project page (FR-3424).
  const isReadOnly =
    data.source === 'SYSTEM' &&
    data.scopeType?.toLowerCase() === 'project' &&
    !!data.name?.toLowerCase().includes('admin');

  const mutateBulkRevokeRole =
    useMutationWithPromise<RoleAssignmentTabBulkRevokeMutation>(graphql`
      mutation RoleAssignmentTabBulkRevokeMutation(
        $input: PartialBulkUnlinkRoleUserInput!
      ) {
        partialBulkUnlinkRoleUser(input: $input) {
          successes {
            purgedId @deleteRecord
          }
          failed {
            roleId
            userId
            message
          }
        }
      }
    `);

  const queryVariables = {
    ...variables,
    filter:
      combineFilters<AdminRoleUserFilter>([
        { roleId: { equals: roleId } },
        variables.filter,
      ]) ?? undefined,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  // RBAC management is superadmin-only, so this reads adminRoleUsers on
  // purpose instead of a scoped search (ADR 0011's system-management exception).
  const { adminRoleUsers } = useLazyLoadQuery<RoleAssignmentTabQuery>(
    graphql`
      query RoleAssignmentTabQuery(
        $filter: AdminRoleUserFilter
        $orderBy: [RoleUserOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        adminRoleUsers(
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          items {
            id
            userId
            grantedAt
            user {
              id
              email
              fullName
            }
          }
          totalCount
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );
  const isPendingRefetch =
    !_.isEqual(deferredQueryVariables, queryVariables) ||
    queryOptions.fetchKey !== fetchKey;

  const assignments = adminRoleUsers.items.map((item) => ({
    userId: item.userId,
    email: item.user?.email,
    fullName: item.user?.fullName,
    grantedAt: item.grantedAt,
  }));
  const totalCount = adminRoleUsers.totalCount;

  const handleBulkRevoke = (userIds: string[]) => {
    const targets = userIds.map((userId) => {
      const assignment = assignments.find((a) => a.userId === userId);
      const label = assignment?.email || assignment?.fullName || userId;
      return { userId, label };
    });
    setRevokingTargets(targets);
  };

  const failureColumns: BAIColumnsType<
    PartialBulkFailureRow<RevocationFailure>
  > = [
    {
      key: 'user',
      title: t('credential.UserID'),
      dataIndex: 'userLabel',
    },
    {
      key: 'message',
      title: t('rbac.ErrorMessage'),
      dataIndex: 'message',
    },
  ];

  return (
    <BAIFlex align="stretch" direction="column" gap="sm">
      {/* `showIcon` dropped — Banner always shows its status icon (MAPPING §4). */}
      {isReadOnly && (
        <Banner
          role="alert"
          status="warning"
          title={t('rbac.SystemRoleNoAssignments')}
        />
      )}
      <BAIFlex justify="between" align="start" gap="sm" wrap="wrap">
        {/* TODO(needs-backend): AdminRoleUserFilter has no condition on the
            user's email or name, so the filter picks the user by UUID. */}
        <BAIGraphQLPropertyFilter<AdminRoleUserFilter>
          filterProperties={[
            {
              key: 'userId',
              propertyLabel: t('credential.UserID'),
              type: 'uuid',
              fixedOperator: 'equals',
              renderInput: ({ onAddCondition, value, isDisabled }) => (
                <Suspense fallback={<BAISelect disabled loading />}>
                  <BAIAdminUserV2Select
                    valuePropName="id"
                    value={value}
                    isDisabled={isDisabled}
                    label={t('credential.UserID')}
                    isLabelHidden
                    onChange={(userId, option) =>
                      onAddCondition(
                        userId as string | undefined,
                        Array.isArray(option)
                          ? option[0]?.label
                          : option?.label,
                      )
                    }
                  />
                </Suspense>
              ),
            },
          ]}
          value={variables.filter}
          onChange={(newFilter) => setFilter(newFilter ?? null)}
        />
        <BAIFlex gap="xs">
          {selectedRowKeys.length > 0 && (
            <BAIFlex gap="xs" align="center">
              <BAISelectionLabel
                count={selectedRowKeys.length}
                onClearSelection={() => setSelectedRowKeys([])}
              />
              <Tooltip content={t('rbac.RevokeUser')}>
                <BAIButton
                  icon={
                    <Trash2
                      style={{ color: token('--color-error') }}
                      size="1em"
                    />
                  }
                  onClick={() => {
                    handleBulkRevoke(selectedRowKeys.map(String));
                  }}
                />
              </Tooltip>
            </BAIFlex>
          )}
          <BAIFetchKeyButton
            loading={isPendingRefetch}
            value={fetchKey}
            onChange={updateFetchKey}
          />
          {!isReadOnly && (
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              onClick={() => setIsAssignModalOpen(true)}
            >
              {t('rbac.AssignUser')}
            </BAIButton>
          )}
        </BAIFlex>
      </BAIFlex>
      <BAITable
        rowKey="userId"
        dataSource={assignments}
        loading={isPendingRefetch}
        size="small"
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: totalCount,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
        }}
        rowSelection={
          isReadOnly
            ? undefined
            : {
                type: 'checkbox',
                selectedRowKeys,
                onChange: (keys) => setSelectedRowKeys(keys),
                getRowLabel: (record) => record.email ?? record.userId,
              }
        }
        order={order}
        onChangeOrder={(newOrder) => setOrder(newOrder)}
        columns={[
          {
            key: 'email',
            dataIndex: 'email',
            title: t('credential.UserID'),
            fixed: 'left',
            render: (_, record) => (
              <BAINameActionCell
                title={record.email || '-'}
                showActions="always"
                actions={
                  isReadOnly
                    ? []
                    : [
                        {
                          key: 'delete',
                          title: t('rbac.RevokeUser'),
                          icon: <Trash2 size="1em" />,
                          type: 'danger',
                          onClick: () => handleBulkRevoke([record.userId]),
                        },
                      ]
                }
              />
            ),
          },
          {
            key: 'username',
            dataIndex: 'username',
            // TODO(needs-backend): RoleUserOrderBy sorts by grantedAt only, so the email and name columns do not sort.
            title: t('credential.FullName'),
            render: (_, record) => record.fullName || '-',
          },
          {
            key: 'grantedAt',
            dataIndex: 'grantedAt',
            title: t('rbac.GrantedAt'),
            render: (_, record) =>
              record.grantedAt
                ? dayjs(record.grantedAt).format('YYYY-MM-DD HH:mm')
                : '-',
            sorter: true,
          },
        ]}
      />
      <BAIUnmountAfterClose>
        <AssignRoleModal
          open={isAssignModalOpen}
          roleId={roleId}
          onRequestClose={(success) => {
            setIsAssignModalOpen(false);
            if (success) {
              updateFetchKey();
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIDeleteConfirmModal
        open={!!revokingTargets}
        title={t('rbac.RevokeUser')}
        description={t('rbac.ConfirmRevokeWithName')}
        items={
          revokingTargets?.map(({ userId, label }) => ({
            key: userId,
            label,
          })) ?? []
        }
        reversible
        okText={t('rbac.RevokeUser')}
        onOk={() => {
          if (!revokingTargets) return;
          const targets = revokingTargets;
          // Keep only the failed users selected so the next revoke retries them.
          const markFailures = (failures: ReadonlyArray<RevocationFailure>) => {
            setSelectedRowKeys(failures.map((failure) => failure.userId));
            message.error(
              t('rbac.BulkRevokePartialFailure', { count: failures.length }),
            );
            revocationFailures.report(failures);
          };
          const labelOf = (userId: string) =>
            targets.find((target) => target.userId === userId)?.label ?? userId;
          // One request per chunk of pairs; a rejected chunk fails every pair in it.
          const requests = _.chunk(targets, ROLE_USER_BULK_MAX_ITEMS).map(
            (chunk) =>
              mutateBulkRevokeRole({
                input: {
                  items: chunk.map(({ userId }) => ({ roleId, userId })),
                },
              }).then(
                ({ partialBulkUnlinkRoleUser: { successes, failed } }) => ({
                  revoked: successes.length,
                  failed: failed.map((failure) => ({
                    ...failure,
                    userLabel: labelOf(failure.userId),
                  })),
                }),
                (error) => {
                  // A rejected request counts every requested user as failed.
                  logger.error('Failed to bulk revoke role', error);
                  return {
                    revoked: 0,
                    failed: chunk.map(({ userId, label }) => ({
                      roleId,
                      userId,
                      userLabel: label,
                      message: reasonMessage(error),
                    })),
                  };
                },
              ),
          );
          return Promise.all(requests).then((results) => {
            setRevokingTargets(null);
            const failed = results.flatMap((result) => result.failed);
            if (_.sumBy(results, 'revoked') > 0) {
              updateFetchKey();
            }
            if (_.isEmpty(failed)) {
              message.success(t('rbac.UserRevoked'));
              setSelectedRowKeys([]);
              return;
            }
            failed.forEach((failure) =>
              logger.error('Failed to revoke role', failure.message),
            );
            markFailures(failed);
          });
        }}
        onCancel={() => setRevokingTargets(null)}
      />
      <BAIBulkErrorModal<PartialBulkFailureRow<RevocationFailure>>
        alertDescription={t('rbac.BulkRevokePartialFailure', {
          count: revocationFailures.failures.length,
        })}
        columns={failureColumns}
        {...revocationFailures.bulkErrorModalProps}
      />
    </BAIFlex>
  );
};

export default RoleAssignmentTab;
