/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  LoginSessionOrderBy,
  LoginSessionQuery as LoginSessionQueryType,
} from '../__generated__/LoginSessionQuery.graphql';
import type { LoginSessionRevokeMutation } from '../__generated__/LoginSessionRevokeMutation.graphql';
import { App } from '../app-shim';
import { convertFirstV2OrderByToString, convertToV2OrderBy } from '../helper';
import AutoUpdateFetchKeyButton from './AutoUpdateFetchKeyButton';
import {
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAILoginSessionTable,
  type BAILoginSessionTableProps,
  BAINameActionCell,
  type LoginSessionNodeInList,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useMutationWithPromise,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { LogOut } from 'lucide-react';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const LoginSessionQuery = graphql`
  query LoginSessionQuery(
    $filter: ScopedLoginSessionFilter
    $orderBy: [LoginSessionOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    myLoginSessions(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        ...BAILoginSessionTableFragment
      }
    }
  }
`;

export interface LoginSessionProps extends Omit<
  BAILoginSessionTableProps,
  | 'loginSessionsFrgmt'
  | 'loading'
  | 'order'
  | 'onChangeOrder'
  | 'dataSource'
  | 'pagination'
  | 'customizeColumns'
> {
  queryRef: PreloadedQuery<LoginSessionQueryType>;
  onReload: (
    variables: LoginSessionQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

/**
 * LoginSession - Reads a preloaded `myLoginSessions` query and renders it as a
 * `BAILoginSessionTable` with a filter bar and a refresh button. The consumer owns
 * `useQueryLoader` / `loadQuery`; this view reads the `queryRef` via
 * `usePreloadedQuery` and re-runs filter / sort / refresh through `onReload`.
 * Reading the *deferred* `queryRef` keeps the previous rows visible while the
 * next result loads (inline loading, no Suspense-fallback flash). Attaches the
 * per-row revoke action (`revokeLoginSession`) to the user column via
 * `customizeColumns`. Render inside a `Suspense` (+ `BAIErrorBoundary`) boundary.
 */
const LoginSession = ({
  queryRef,
  onReload,
  ...tableProps
}: LoginSessionProps) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();

  const revokeSessionMutation =
    useMutationWithPromise<LoginSessionRevokeMutation>(graphql`
      mutation LoginSessionRevokeMutation($sessionId: UUID!) {
        revokeLoginSession(id: $sessionId) {
          id
        }
      }
    `);

  const filter = queryRef.variables.filter ?? undefined;
  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy);
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<LoginSessionQueryType>(
    LoginSessionQuery,
    deferredQueryRef,
  );

  const revokeSession = async (record: LoginSessionNodeInList) => {
    try {
      const res = await revokeSessionMutation({
        sessionId: record.fieldId,
      });
      if (!res.revokeLoginSession?.id) {
        message.error(t('loginSession.RevokeFailed'));
        return;
      }
      message.success(t('loginSession.RevokeSucceeded'));
      onReload(queryRef.variables, { fetchPolicy: 'network-only' });
    } catch (error) {
      message.error(
        (Array.isArray(error)
          ? error[0]?.message
          : (error as Error)?.message) ?? t('loginSession.RevokeFailed'),
      );
    }
  };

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
              key: 'createdAt',
              propertyLabel: t('loginSession.CreatedAt'),
              type: 'datetime',
              defaultOperator: 'after',
            },
          ]}
        />
        <AutoUpdateFetchKeyButton
          settingId="login-session"
          value=""
          onChange={() => {
            onReload(queryRef.variables, { fetchPolicy: 'network-only' });
          }}
          loading={isRefetching}
        />
      </BAIFlex>
      <BAILoginSessionTable
        resizable
        loading={isRefetching}
        order={order}
        onChangeOrder={(nextOrder) => {
          onReload(
            {
              ...queryRef.variables,
              orderBy: convertToV2OrderBy<LoginSessionOrderBy>(nextOrder),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        pagination={{
          pageSize,
          current,
          total: data.myLoginSessions?.totalCount ?? 0,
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
        customizeColumns={(baseColumns) =>
          _.map(baseColumns, (column) =>
            column.key === 'user'
              ? {
                  ...column,
                  render: (__: unknown, record: LoginSessionNodeInList) => (
                    <BAINameActionCell
                      title={record.user?.email || '-'}
                      showActions="always"
                      actions={filterOutEmpty([
                        {
                          key: 'revoke',
                          title: t('loginSession.RevokeSession'),
                          icon: <LogOut size="1em" />,
                          type: 'danger' as const,
                          popConfirm: {
                            title: t('loginSession.RevokeSessionConfirm'),
                            description: dayjs(record.createdAt).format('lll'),
                            okText: t('button.Revoke'),
                            okButtonProps: { danger: true },
                            cancelText: t('button.Cancel'),
                            onConfirm: () => revokeSession(record),
                          },
                        },
                      ])}
                    />
                  ),
                }
              : column,
          )
        }
        loginSessionsFrgmt={filterOutNullAndUndefined(
          data.myLoginSessions?.items,
        )}
        {...tableProps}
      />
    </BAIFlex>
  );
};

export default LoginSession;
