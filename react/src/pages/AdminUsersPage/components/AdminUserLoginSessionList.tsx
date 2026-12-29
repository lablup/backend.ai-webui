/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminUserLoginSessionListQuery,
  type AdminLoginSessionFilter,
  type LoginSessionOrderBy,
} from '../../../__generated__/AdminUserLoginSessionListQuery.graphql';
import { AdminUserLoginSessionListRevokeMutation } from '../../../__generated__/AdminUserLoginSessionListRevokeMutation.graphql';
import { AdminUserLoginSessionListRevokeUserMutation } from '../../../__generated__/AdminUserLoginSessionListRevokeUserMutation.graphql';
import { App } from '../../../app-shim';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { Badge } from '@lablup/ui-common/Badge';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIButton,
  BAIFlex,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  badgeVariantForStatus,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useBAILogger,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { LogOut, RotateCw, UsersRound } from 'lucide-react';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

type StatusFilter = 'ACTIVE' | 'ENDED';

const ACTIVE_FILTER: AdminLoginSessionFilter = {
  status: { equals: 'ACTIVE' },
};
const ENDED_FILTER: AdminLoginSessionFilter = {
  status: { in: ['INVALIDATED', 'REVOKED'] },
};

const DEFAULT_PAGE_SIZE = 20;

const STATUS_LABEL_KEYS = {
  ACTIVE: 'loginSession.StatusActive',
  INVALIDATED: 'loginSession.StatusInvalidated',
  REVOKED: 'loginSession.StatusRevoked',
} as const;

const AdminUserLoginSessionList: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    filter,
    setFilter,
    order,
    setOrder,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<
    AdminLoginSessionFilter,
    LoginSessionOrderBy
  >({
    pageSize: DEFAULT_PAGE_SIZE,
    order: '-createdAt',
    orderFields: ['createdAt'],
  });

  const statusFilter: StatusFilter = filter?.status?.in ? 'ENDED' : 'ACTIVE';
  const deferredVariables = useDeferredValue(variables);
  const isPending = deferredVariables !== variables;
  const queryVariables = {
    ...deferredVariables,
    filter: deferredVariables.filter ?? ACTIVE_FILTER,
  };

  const { adminLoginSessions } =
    useLazyLoadQuery<AdminUserLoginSessionListQuery>(
      graphql`
        query AdminUserLoginSessionListQuery(
          $limit: Int
          $offset: Int
          $filter: AdminLoginSessionFilter
          $orderBy: [LoginSessionOrderBy!]
        ) {
          adminLoginSessions(
            limit: $limit
            offset: $offset
            filter: $filter
            orderBy: $orderBy
          ) {
            items {
              id
              fieldId
              userId
              status
              createdAt
              lastAccessedAt
              invalidatedAt
              user {
                email
                fullName
              }
              loginClientType {
                name
              }
            }
            totalCount
          }
        }
      `,
      queryVariables,
      queryOptions,
    );

  const [commitRevokeSession] =
    useMutation<AdminUserLoginSessionListRevokeMutation>(graphql`
      mutation AdminUserLoginSessionListRevokeMutation($id: UUID!) {
        revokeLoginSession(id: $id) {
          id
          status
          invalidatedAt
        }
      }
    `);

  const [commitRevokeUserSessions] =
    useMutation<AdminUserLoginSessionListRevokeUserMutation>(graphql`
      mutation AdminUserLoginSessionListRevokeUserMutation($userId: UUID!) {
        revokeUserLoginSessions(id: $userId) {
          revokedSessions {
            id
            status
            invalidatedAt
          }
        }
      }
    `);

  const revokeSession = (sessionId: string) =>
    new Promise<void>((resolve) => {
      commitRevokeSession({
        variables: { id: sessionId },
        onCompleted: (_res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('loginSession.RevokeFailed'));
          } else {
            message.success(t('loginSession.RevokeSucceeded'));
            updateFetchKey();
          }
          resolve();
        },
        onError: (error) => {
          logger.error(error);
          message.error(getErrorMessage(error, t('loginSession.RevokeFailed')));
          resolve();
        },
      });
    });

  const revokeUserSessions = (userId: string) =>
    new Promise<void>((resolve) => {
      commitRevokeUserSessions({
        variables: { userId },
        onCompleted: (res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('loginSession.RevokeFailed'));
          } else {
            message.success(
              t('loginSession.UserSessionsRevoked', {
                count: res.revokeUserLoginSessions.revokedSessions.length,
              }),
            );
            updateFetchKey();
          }
          resolve();
        },
        onError: (error) => {
          logger.error(error);
          message.error(getErrorMessage(error, t('loginSession.RevokeFailed')));
          resolve();
        },
      });
    });

  const confirmRevokeUserSessions = (userId: string, email: string) => {
    modal.confirm({
      title: t('loginSession.RevokeUserSessions'),
      content: t('loginSession.RevokeUserSessionsConfirm', { email }),
      okText: t('button.Revoke'),
      okButtonProps: { danger: true },
      cancelText: t('button.Cancel'),
      onOk: () => revokeUserSessions(userId),
    });
  };

  const statusLabel = (status: string) =>
    status in STATUS_LABEL_KEYS
      ? t(STATUS_LABEL_KEYS[status as keyof typeof STATUS_LABEL_KEYS])
      : status;

  const sessions = filterOutNullAndUndefined(adminLoginSessions.items);
  type LoginSessionRow = (typeof sessions)[number];

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" align="start" gap="xs" wrap="wrap">
        <BAISegmentedControl
          value={statusFilter}
          onChange={(value) => {
            setFilter(value === 'ENDED' ? ENDED_FILTER : null);
          }}
        >
          <BAISegmentedControlItem value="ACTIVE" label={t('general.Active')} />
          <BAISegmentedControlItem
            value="ENDED"
            label={t('loginSession.Ended')}
          />
        </BAISegmentedControl>
        <Tooltip content={t('button.Refresh')}>
          <BAIButton
            loading={isPending}
            icon={<RotateCw size="1em" />}
            onClick={() => updateFetchKey()}
          />
        </Tooltip>
      </BAIFlex>
      <BAITable<LoginSessionRow>
        rowKey="id"
        size="small"
        scroll={{ x: 'max-content' }}
        loading={isPending}
        dataSource={sessions}
        columns={filterOutEmpty([
          {
            key: 'user',
            title: t('credential.UserID'),
            fixed: 'left',
            render: (_value, record) => {
              const email = record.user?.email ?? '-';
              return (
                <BAINameActionCell
                  title={email}
                  showActions="always"
                  actions={filterOutEmpty([
                    record.status === 'ACTIVE' && {
                      key: 'revoke',
                      title: t('loginSession.RevokeSession'),
                      icon: <LogOut size="1em" />,
                      type: 'danger' as const,
                      popConfirm: {
                        title: t('loginSession.RevokeSessionConfirm'),
                        description: email,
                        okText: t('button.Revoke'),
                        okButtonProps: { danger: true },
                        cancelText: t('button.Cancel'),
                        onConfirm: () => revokeSession(record.fieldId),
                      },
                    },
                    {
                      key: 'revoke-user',
                      title: t('loginSession.RevokeUserSessions'),
                      icon: <UsersRound size="1em" />,
                      type: 'danger' as const,
                      onClick: () =>
                        confirmRevokeUserSessions(record.userId, email),
                    },
                  ])}
                />
              );
            },
          },
          {
            key: 'fullName',
            title: t('credential.FullName'),
            render: (_value, record) => record.user?.fullName || '-',
          },
          {
            key: 'status',
            title: t('loginSession.Status'),
            render: (_value, record) => (
              <Badge
                variant={badgeVariantForStatus('loginSession', record.status)}
                label={statusLabel(record.status)}
              />
            ),
          },
          {
            key: 'clientType',
            title: t('loginSession.ClientType'),
            render: (_value, record) => record.loginClientType?.name ?? '-',
          },
          {
            key: 'createdAt',
            title: t('loginSession.CreatedAt'),
            dataIndex: 'createdAt',
            sorter: true,
            render: (createdAt) => dayjs(createdAt).format('lll'),
          },
          {
            key: 'lastAccessedAt',
            title: t('loginSession.LastAccessedAt'),
            dataIndex: 'lastAccessedAt',
            render: (value) => (value ? dayjs(value).format('lll') : '-'),
          },
          {
            key: 'invalidatedAt',
            title: t('loginSession.InvalidatedAt'),
            dataIndex: 'invalidatedAt',
            render: (value) => (value ? dayjs(value).format('lll') : '-'),
          },
        ])}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminLoginSessions.totalCount,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
        }}
        order={order}
        onChangeOrder={(nextOrder) => setOrder(nextOrder)}
      />
    </BAIFlex>
  );
};

export default AdminUserLoginSessionList;
