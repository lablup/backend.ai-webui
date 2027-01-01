/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminUserManagementDeleteUserMutation } from '../../../__generated__/AdminUserManagementDeleteUserMutation.graphql';
import {
  AdminUserManagementQuery as AdminUserManagementQueryType,
  AdminUserManagementQuery$data,
  ScopedUserFilter,
} from '../../../__generated__/AdminUserManagementQuery.graphql';
import { AdminUserManagementRestoreUserMutation } from '../../../__generated__/AdminUserManagementRestoreUserMutation.graphql';
import { AdminUserManagementUpdateUserMutation } from '../../../__generated__/AdminUserManagementUpdateUserMutation.graphql';
import { App } from '../../../app-shim';
import { type ActAsTarget } from '../../../helper/actAs';
import { isActAsSupported } from '../../../helper/actAsSupport';
import { buildUserCSVExportFilter } from '../../../helper/userCSVExportFilter';
import {
  useCurrentDomainValue,
  useSuspendedBackendaiClient,
} from '../../../hooks';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useCSVExport } from '../../../hooks/useCSVExport';
import { useIsDomainAdmin } from '../../../hooks/useIsDomainAdmin';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useUnblockUserLogin } from '../../../hooks/useUnblockUserLogin';
import ActAsConfirmModal from './ActAsConfirmModal';
import BulkCreateUserFromCSVModal from './BulkCreateUserFromCSVModal';
import PurgeUsersModal from './PurgeUsersModal';
import UpdateUsersModal from './UpdateUsersModal';
import UserInfoModal from './UserInfoModal';
import UserSettingModal from './UserSettingModal';
import { WebMCPAdminUserTools } from './WebMCPAdminUserTools';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminUserV2Table,
  BAIButton,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLFilterProperty,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAIText,
  BAISelectionLabel,
  BAIUnmountAfterClose,
  UserV2InList,
  filterOutEmpty,
  combineFilters,
  filterOutNullAndUndefined,
  useBAILogger,
  useReloadEntityLabelsOnClose,
  useToggle,
  useStatusPolling,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  BanIcon,
  Ellipsis,
  Info,
  LockOpen,
  PlusIcon,
  SquarePenIcon,
  Trash2,
  UndoIcon,
  UserRoundCheckIcon,
} from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useMutation,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const AdminUserManagementQuery = graphql`
  query AdminUserManagementQuery(
    $scope: UserScope!
    $filter: ScopedUserFilter
    $orderBy: [UserOrderBy!] = [{ createdAt: DESC }]
    $limit: Int!
    $offset: Int!
  ) {
    scopedUsers(
      scope: $scope
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        id
        entityId
        email
        isActive
        state
        desiredState
        ...BAIAdminUserV2TableFragment @arguments(withProjects: true)
        ...PurgeUsersModalFragment
        ...UpdateUsersModalFragment
        ...UserInfoModalFragment
        ...UserSettingModalFragment
        ...WebMCPAdminUserToolsFragment
      }
    }
  }
`;

export const USER_LIST_DEFAULT_PAGE_SIZE = 10;

export type AdminUserListStatus = 'ACTIVE' | 'INACTIVE';

/** What the Users tab shows. The page keeps it in the URL. */
export interface AdminUserListState {
  status: AdminUserListStatus;
  /** The property filter, without the status condition. */
  filter: ScopedUserFilter | null;
  order: string | null;
  current: number;
  pageSize: number;
}

// The Inactive tab lists every user that cannot log in: an inactive user, a
// deleted one and one being purged. Without a `state` condition the server
// returns only the `READY` users.
const statusFilterOf = (status: AdminUserListStatus): ScopedUserFilter =>
  status === 'ACTIVE'
    ? { isActive: true }
    : {
        state: { in: ['READY', 'DELETED', 'PURGING'] },
        OR: [{ isActive: false }, { state: { in: ['DELETED', 'PURGING'] } }],
      };

/** The `filter` variable of the list query for a status tab and filter. */
export const userListFilterOf = (
  status: AdminUserListStatus,
  filter: ScopedUserFilter | null,
) =>
  combineFilters<ScopedUserFilter>([statusFilterOf(status), filter]) ??
  undefined;

interface AdminUserManagementProps {
  queryRef: PreloadedQuery<AdminUserManagementQueryType>;
  listState: AdminUserListState;
  onReload: (
    nextState: AdminUserListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

type UserNode = NonNullable<
  AdminUserManagementQuery$data['scopedUsers']
>['items'][number];

const AdminUserManagement: React.FC<AdminUserManagementProps> = ({
  queryRef,
  listState,
  onReload,
}) => {
  'use memo';

  const { logger } = useBAILogger();
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();

  const bailClient = useSuspendedBackendaiClient();
  const currentDomainName = useCurrentDomainValue();
  const { message } = App.useApp();

  const [selectedUserForInfoModal, setSelectedUserForInfoModal] =
    useState<UserNode | null>(null);
  useReloadEntityLabelsOnClose(selectedUserForInfoModal?.id);
  const [selectedUserForSettingModal, setSelectedUserForSettingModal] =
    useState<UserNode | null>(null);
  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [openBulkCreateModal, setOpenBulkCreateModal] =
    useState<boolean>(false);
  const [openBulkCreateCSVModal, setOpenBulkCreateCSVModal] =
    useState<boolean>(false);
  const [selectedUserList, setSelectedUserList] = useState<UserNode[]>([]);
  const [openPurgeUsersModal, { toggle: togglePurgeUsersModal }] =
    useToggle(false);
  const [purgeTargetId, setPurgeTargetId] = useState<string | null>(null);
  const [openUpdateUsersModal, { toggle: toggleUpdateUsersModal }] =
    useToggle(false);
  const [actAsTarget, setActAsTarget] = useState<ActAsTarget | null>(null);

  // The page owns URL state and the fetch; this component funnels every
  // filter/order/pagination change back through `onReload`.
  const { status, filter, order, current, pageSize } = listState;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AdminUserManagement',
  );

  const { supportedFields, exportCSV } = useCSVExport('users');
  const unblockUserLogin = useUnblockUserLogin();

  const { scopedUsers } = usePreloadedQuery<AdminUserManagementQueryType>(
    AdminUserManagementQuery,
    deferredQueryRef,
  );
  const users = filterOutNullAndUndefined(scopedUsers.items);

  const [commitUpdateUser] = useMutation<AdminUserManagementUpdateUserMutation>(
    graphql`
      mutation AdminUserManagementUpdateUserMutation(
        $id: UUID!
        $input: UpdateUserInput!
      ) {
        updateUser(id: $id, input: $input) {
          id
          isActive
          state
        }
      }
    `,
  );
  const [commitDeleteUser] = useMutation<AdminUserManagementDeleteUserMutation>(
    graphql`
      mutation AdminUserManagementDeleteUserMutation($id: UUID!) {
        deleteUser(id: $id) {
          id
          isActive
          state
        }
      }
    `,
  );
  const [commitRestoreUser] =
    useMutation<AdminUserManagementRestoreUserMutation>(graphql`
      mutation AdminUserManagementRestoreUserMutation($id: UUID!) {
        restoreUser(id: $id) {
          id
          isActive
          state
        }
      }
    `);

  const selectedUserFragmentRefs = selectedUserList;

  // After a browser navigation `listState` moves before the query does.
  const { limit, offset, filter: queryFilter } = deferredQueryRef.variables;
  const isOtherList =
    limit !== pageSize ||
    offset !== (current - 1) * pageSize ||
    !_.isEqual(queryFilter, userListFilterOf(status, filter));

  useLastPageFallback({
    current,
    pageSize,
    totalCount: scopedUsers.totalCount,
    isStale: isPending || isOtherList,
    onChangePage: (page) =>
      onReload(
        { ...listState, current: page },
        { fetchPolicy: 'network-only' },
      ),
  });

  // The worker purges later: the rows being purged are re-read until they go.
  useStatusPolling({
    nodesQuery: graphql`
      query AdminUserManagementPurgingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on User {
            id
            state
            desiredState
          }
        }
      }
    `,
    transitionIds: _.map(
      _.filter(
        users,
        (user) => user.state === 'PURGING' || user.desiredState != null,
      ),
      'id',
    ),
    onStableTick: _.noop,
    onVanished: (ids) => {
      setSelectedUserList((prev) =>
        prev.filter((user) => !ids.includes(user.id)),
      );
      onReload(listState, { fetchPolicy: 'network-only' });
    },
  });

  // Resolve the full user node (carrying the modal fragment refs) for a row id.
  // The detail / edit modals are driven by the presence of this fragment rather
  // than by an id, so `open` follows whether a user is selected.
  const findUserNode = (id: string) =>
    users.find((user) => user.id === id) ?? null;

  // A domain admin creates, edits, activates and deactivates single users; every
  // other write on this screen is a superadmin's (ADR 0061).
  const isSuperAdmin = bailClient.is_superadmin;
  const isDomainAdmin = useIsDomainAdmin();
  const canCreateUser = isSuperAdmin || isDomainAdmin;

  const canActAs = isSuperAdmin && isActAsSupported();

  // Runs a status-changing user mutation and reloads the list.
  const runUserMutation = (
    commit: (config: {
      onCompleted: (
        res: unknown,
        errors: ReadonlyArray<{ message: string }> | null,
      ) => void;
      onError: (error: Error) => void;
    }) => void,
    userId: string,
  ) =>
    new Promise<void>((resolve) => {
      commit({
        onCompleted: (_res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('error.UnknownError'));
            logger.error(errors);
            resolve();
            return;
          }
          message.success(t('credential.StatusUpdatedSuccessfully'));
          setSelectedUserList((prev) =>
            prev.filter((user) => user.id !== userId),
          );
          onReload(listState, { fetchPolicy: 'network-only' });
          resolve();
        },
        onError: (error) => {
          message.error(getErrorMessage(error));
          logger.error(error);
          resolve();
        },
      });
    });

  const renderEmailWithActions = (__: unknown, record: UserV2InList) => {
    const email = record.email;
    const isActive = record.isActive;
    const isDeleted = record.state === 'DELETED' && !record.desiredState;
    const userId = record.entityId;
    const isPurging = record.state === 'PURGING' || record.desiredState != null;
    const isReady = record.state === 'READY' && !isPurging;
    // The manager refuses a domain admin's change of a superadmin, a monitor or
    // the admin's own account.
    const canChangeUser =
      isSuperAdmin ||
      (isDomainAdmin &&
        record.role !== 'SUPERADMIN' &&
        record.role !== 'MONITOR' &&
        userId !== bailClient.user_uuid);
    return (
      <BAINameActionCell
        title={
          isPurging ? (
            <BAIFlex gap="xs">
              <BAIText ellipsis={{ tooltip: true }}>{email}</BAIText>
              <Badge variant="warning" label={t('general.Deleting')} />
            </BAIFlex>
          ) : (
            email
          )
        }
        showActions="always"
        actions={filterOutEmpty([
          {
            key: 'info',
            title: t('credential.UserDetail'),
            icon: <Info size="1em" />,
            onClick: () => {
              setSelectedUserForInfoModal(findUserNode(record.id));
            },
          },
          canChangeUser &&
            isReady && {
              key: 'edit',
              title: t('button.Edit'),
              icon: <SquarePenIcon />,
              onClick: () => {
                setSelectedUserForSettingModal(findUserNode(record.id));
              },
            },
          canChangeUser &&
            isReady && {
              key: 'toggle-status',
              title: isActive
                ? t('credential.Deactivate')
                : t('credential.Activate'),
              icon: isActive ? <BanIcon /> : <UndoIcon />,
              type: isActive ? ('danger' as const) : ('default' as const),
              popConfirm: {
                title: isActive
                  ? t('credential.DeactivateUser')
                  : t('credential.ActivateUser'),
                description: email,
                okText: isActive
                  ? t('credential.Deactivate')
                  : t('credential.Activate'),
                cancelText: t('button.Cancel'),
                okButtonProps: isActive ? { danger: true } : undefined,
                onConfirm: () =>
                  runUserMutation(
                    (config) =>
                      commitUpdateUser({
                        variables: {
                          id: userId,
                          input: { isActive: !isActive },
                        },
                        ...config,
                      }),
                    record.id,
                  ),
              },
            },
          canActAs &&
            isActive &&
            isReady &&
            userId !== bailClient.user_uuid && {
              key: 'act-as',
              title: t('actAs.UseAsThisUser'),
              icon: <UserRoundCheckIcon />,
              showInMenu: 'always' as const,
              onClick: () =>
                setActAsTarget({
                  userId,
                  email,
                  name: record.fullName || record.username || '',
                }),
            },
          isSuperAdmin &&
            !isPurging && {
              key: 'unblock-login',
              title: t('credential.UnblockLogin'),
              icon: <LockOpen />,
              showInMenu: 'always' as const,
              popConfirm: {
                title: t('credential.UnblockLoginConfirm'),
                description: email,
                okText: t('credential.UnblockLogin'),
                cancelText: t('button.Cancel'),
                onConfirm: () => unblockUserLogin(userId),
              },
            },
          isSuperAdmin &&
            isReady && {
              key: 'delete',
              title: t('credential.DeleteUser'),
              icon: <Trash2 size="1em" />,
              type: 'danger' as const,
              showInMenu: 'always' as const,
              popConfirm: {
                title: t('credential.DeleteUser'),
                description: email,
                okText: t('button.Delete'),
                cancelText: t('button.Cancel'),
                okButtonProps: { danger: true },
                onConfirm: () =>
                  runUserMutation(
                    (config) =>
                      commitDeleteUser({
                        variables: { id: userId },
                        ...config,
                      }),
                    record.id,
                  ),
              },
            },
          isSuperAdmin &&
            isDeleted && {
              key: 'restore',
              title: t('credential.RestoreUser'),
              icon: <UndoIcon />,
              popConfirm: {
                title: t('credential.RestoreUser'),
                description: email,
                okText: t('credential.Restore'),
                cancelText: t('button.Cancel'),
                onConfirm: () =>
                  runUserMutation(
                    (config) =>
                      commitRestoreUser({
                        variables: { id: userId },
                        ...config,
                      }),
                    record.id,
                  ),
              },
            },
          isSuperAdmin &&
            isDeleted && {
              key: 'purge',
              title: t('credential.PermanentlyDelete'),
              icon: <Trash2 size="1em" />,
              type: 'danger' as const,
              onClick: () => {
                setPurgeTargetId(record.id);
              },
            },
        ])}
      />
    );
  };

  const extendedFilterProperties: Array<BAIGraphQLFilterProperty> = [
    {
      key: 'fullName',
      propertyLabel: t('credential.FullName'),
      type: 'string',
    },
    {
      key: 'description',
      propertyLabel: t('credential.Description'),
      type: 'string',
    },
  ];

  const filterProperties: Array<BAIGraphQLFilterProperty> = filterOutEmpty([
    {
      key: 'email',
      propertyLabel: t('general.E-Mail'),
      type: 'string',
    },
    {
      key: 'entityId',
      propertyLabel: 'ID',
      type: 'uuid',
    },
    {
      key: 'username',
      propertyLabel: t('credential.Name'),
      type: 'string',
    },
    {
      key: 'integrationName',
      propertyLabel: t('credential.IntegrationName'),
      type: 'string',
    },
    {
      key: 'createdAt',
      propertyLabel: t('general.CreatedAt'),
      type: 'datetime',
      defaultOperator: 'after',
    },
    {
      key: 'role',
      propertyLabel: t('credential.Role'),
      type: 'enum',
      strictSelection: true,
      options: [
        {
          label: 'superadmin',
          value: 'SUPERADMIN',
        },
        {
          label: 'user',
          value: 'USER',
        },
        {
          label: 'monitor',
          value: 'MONITOR',
        },
      ],
    },
    ...extendedFilterProperties,
  ]);

  const applyPropertyFilter = (value: ScopedUserFilter | undefined) => {
    onReload({ ...listState, filter: value ?? null, current: 1 });
    setSelectedUserList([]);
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" align="start" gap="xs" wrap="wrap">
        <BAIFlex
          direction="row"
          gap={'sm'}
          align="start"
          wrap="wrap"
          style={{ flexShrink: 1 }}
        >
          <BAISegmentedControl
            value={status}
            onChange={(value) => {
              onReload({
                ...listState,
                status: value as AdminUserListStatus,
                current: 1,
              });
              setSelectedUserList([]);
            }}
          >
            <BAISegmentedControlItem
              value="ACTIVE"
              label={t('general.Active')}
            />
            <BAISegmentedControlItem
              value="INACTIVE"
              label={t('general.Inactive')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<ScopedUserFilter>
            filterProperties={filterProperties}
            value={filter ?? undefined}
            onChange={applyPropertyFilter}
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          {selectedUserList.length > 0 && (
            <BAIFlex gap="xs">
              <BAISelectionLabel
                count={selectedUserList.length}
                onClearSelection={() => setSelectedUserList([])}
              />
              {isSuperAdmin && (
                <BAIButton
                  icon={
                    <SquarePenIcon style={{ color: token('--color-info') }} />
                  }
                  onClick={toggleUpdateUsersModal}
                />
              )}
              {isSuperAdmin && status === 'INACTIVE' && (
                <BAIButton
                  icon={
                    <Trash2
                      style={{ color: token('--color-error') }}
                      size="1em"
                    />
                  }
                  // Only a deleted user can be purged; the others need a delete
                  // first.
                  disabled={
                    !_.every(
                      selectedUserList,
                      (user) => user.state === 'DELETED' && !user.desiredState,
                    )
                  }
                  onClick={togglePurgeUsersModal}
                />
              )}
            </BAIFlex>
          )}
          <BAIFetchKeyButton
            loading={isPending}
            onChange={() => {
              onReload(listState, { fetchPolicy: 'network-only' });
            }}
          />
          {isSuperAdmin ? (
            <ButtonGroup label={t('credential.CreateUser')}>
              <Button
                variant="primary"
                icon={<PlusIcon size="1em" />}
                label={t('credential.CreateUser')}
                onClick={() => {
                  setOpenCreateModal(true);
                }}
              />
              <DropdownMenu
                button={{
                  label: t('button.More'),
                  variant: 'primary',
                  isIconOnly: true,
                  icon: <Ellipsis size="1em" />,
                }}
                hasChevron={false}
                placement="below"
                alignment="end"
                items={[
                  {
                    label: t('credential.BulkCreateUser'),
                    onClick: () => {
                      setOpenBulkCreateModal(true);
                    },
                  },
                  {
                    label: t('credential.BulkCreateUserFromCSV'),
                    onClick: () => {
                      setOpenBulkCreateCSVModal(true);
                    },
                  },
                ]}
              />
            </ButtonGroup>
          ) : (
            canCreateUser && (
              <Button
                variant="primary"
                icon={<PlusIcon size="1em" />}
                label={t('credential.CreateUser')}
                onClick={() => {
                  setOpenCreateModal(true);
                }}
              />
            )
          )}
        </BAIFlex>
      </BAIFlex>
      <WebMCPAdminUserTools
        usersFrgmt={users}
        columnOverrides={columnOverrides}
        page={current}
        pageSize={pageSize}
        total={scopedUsers.totalCount}
        pending={isPending}
        viewParams={{
          tab: 'users',
          status,
          filter: _.isEmpty(filter) ? null : JSON.stringify(filter),
          order,
        }}
        openedUserId={
          selectedUserForInfoModal?.entityId ??
          selectedUserForSettingModal?.entityId
        }
      />
      <BAIAdminUserV2Table
        usersFrgmt={users}
        withProjects
        customizeColumns={(baseColumns) => [
          {
            ...baseColumns[0],
            render: renderEmailWithActions,
          },
          ...baseColumns.slice(1),
        ]}
        pagination={{
          pageSize,
          total: scopedUsers.totalCount,
          current,
          onChange: (nextCurrent, nextPageSize) => {
            if (_.isNumber(nextCurrent) && _.isNumber(nextPageSize)) {
              onReload({
                ...listState,
                current: nextCurrent,
                pageSize: nextPageSize,
              });
              setSelectedUserList([]);
            }
          },
        }}
        rowSelection={{
          type: 'checkbox',
          onChange: (keys) => {
            setSelectedUserList(users.filter((user) => keys.includes(user.id)));
          },
          selectedRowKeys: selectedUserList.map((user) => user.id),
          getCheckboxProps: (record) => ({
            disabled: record.state === 'PURGING' || record.desiredState != null,
          }),
        }}
        onChangeOrder={(nextOrder) => {
          onReload({ ...listState, order: nextOrder, current: 1 });
          setSelectedUserList([]);
        }}
        order={order ?? undefined}
        loading={isPending}
        tableSettings={{
          columnOverrides: columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        exportSettings={
          !_.isEmpty(supportedFields)
            ? {
                supportedFields,
                onExport: async (selectedExportKeys) => {
                  const { filter: exportFilter, unsupportedKeys } =
                    buildUserCSVExportFilter({
                      ...filter,
                      domainName: { equals: currentDomainName },
                    });
                  if (unsupportedKeys.length > 0) {
                    message.warning(
                      t('credential.SomeFiltersAreNotAppliedToCSVExport'),
                    );
                  }
                  await exportCSV(selectedExportKeys, {
                    ...exportFilter,
                    status: [_.toLower(status)],
                  }).catch((err) => {
                    message.error(t('general.ErrorOccurred'));
                    logger.error(err);
                  });
                },
              }
            : undefined
        }
      />
      <BAIUnmountAfterClose>
        <ActAsConfirmModal
          open={!!actAsTarget}
          target={actAsTarget}
          onRequestClose={() => setActAsTarget(null)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <UserInfoModal
          userInfoFrgmt={selectedUserForInfoModal}
          open={!!selectedUserForInfoModal}
          onRequestClose={() => setSelectedUserForInfoModal(null)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <UserSettingModal
          userSettingFrgmt={selectedUserForSettingModal}
          open={!!selectedUserForSettingModal}
          onRequestClose={(success) => {
            setSelectedUserForSettingModal(null);
            if (success) {
              onReload(listState, { fetchPolicy: 'network-only' });
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <UserSettingModal
          userSettingFrgmt={null}
          open={openCreateModal || openBulkCreateModal}
          bulkCreate={openBulkCreateModal}
          onRequestClose={(success) => {
            setOpenCreateModal(false);
            setOpenBulkCreateModal(false);
            if (success) {
              onReload(listState, { fetchPolicy: 'network-only' });
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <BulkCreateUserFromCSVModal
          open={openBulkCreateCSVModal}
          onRequestClose={(success) => {
            setOpenBulkCreateCSVModal(false);
            if (success) {
              onReload(listState, { fetchPolicy: 'network-only' });
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <PurgeUsersModal
          open={openPurgeUsersModal}
          onOk={() => {
            togglePurgeUsersModal();
            setSelectedUserList([]);
            onReload(listState, { fetchPolicy: 'network-only' });
          }}
          onCancel={() => {
            togglePurgeUsersModal();
          }}
          usersFrgmt={selectedUserFragmentRefs}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <PurgeUsersModal
          open={!!purgeTargetId}
          onOk={() => {
            setSelectedUserList((prev) =>
              prev.filter((user) => user.id !== purgeTargetId),
            );
            setPurgeTargetId(null);
            onReload(listState, { fetchPolicy: 'network-only' });
          }}
          onCancel={() => {
            setPurgeTargetId(null);
          }}
          usersFrgmt={users.filter((user) => user.id === purgeTargetId)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <UpdateUsersModal
          open={openUpdateUsersModal}
          onOk={() => {
            toggleUpdateUsersModal();
            setSelectedUserList([]);
            onReload(listState, { fetchPolicy: 'network-only' });
          }}
          onCancel={() => {
            toggleUpdateUsersModal();
          }}
          usersFrgmt={selectedUserFragmentRefs}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AdminUserManagement;
