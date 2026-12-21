/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminUserManagementQuery as AdminUserManagementQueryType,
  ScopedUserFilter,
  UserOrderBy,
} from '../../__generated__/AdminUserManagementQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { convertToV2OrderBy } from '../../helper';
import {
  useBrowserPopstateEffect,
  useKeyedSnapshot,
  useCurrentDomain,
} from '../../hooks';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useIsSuperAdmin } from '../../hooks/useIsDomainAdmin';
import AdminUserLoginSessionList from './components/AdminUserLoginSessionList';
import AdminUserManagement, {
  AdminUserManagementQuery,
  USER_LIST_DEFAULT_PAGE_SIZE,
  type AdminUserListState,
  type AdminUserListStatus,
} from './components/AdminUserManagement';
// The tab-list item shape now comes from `BAICard` itself (`BAICardTabItem`,
// restated in BUI when the card stopped being antd's) instead of the deep
// `antd/es/card` subpath the frontier note used to point at (P15).
import {
  BAIFlex,
  BAICard,
  BAISkeleton,
  availableUserV2SorterValues,
  combineFilters,
  toV2GraphQLFilter,
  type BAICardTabItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { Suspense, useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useQueryLoader,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const tabParser = parseAsStringLiteral(['users', 'loginSessions']).withDefault(
  'users',
);
const statusParser = parseAsStringLiteral(['ACTIVE', 'INACTIVE']).withDefault(
  'ACTIVE',
);

type TabKey = 'users' | 'loginSessions';
type UsersVariables = AdminUserManagementQueryType['variables'];

type TabSnapshot = {
  queryParams: {
    filter: string | null;
    order: string | null;
    status: 'ACTIVE' | 'INACTIVE';
  };
  tablePaginationOption: { current: number; pageSize: number };
};

const defaultSnapshotOf = (): TabSnapshot => ({
  queryParams: {
    filter: null,
    order: null,
    status: statusParser.defaultValue,
  },
  tablePaginationOption: {
    current: 1,
    pageSize: USER_LIST_DEFAULT_PAGE_SIZE,
  },
});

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

const AdminUsersPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { id: currentDomainId } = useCurrentDomain();
  const isSuperAdmin = useIsSuperAdmin();

  const [queryParams, setQueryParams] = useQueryStates(
    {
      tab: tabParser,
      filter: parseAsString,
      order: parseAsString,
      status: statusParser,
    },
    { history: 'replace' },
  );
  // The login sessions tab is a superadmin read: any other viewer lands on Users.
  const urlTab: TabKey = isSuperAdmin ? queryParams.tab : 'users';
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionStateOnSearchParam(
      defaultSnapshotOf().tablePaginationOption,
    );

  const [usersQueryRef, loadUsersQuery] =
    useQueryLoader<AdminUserManagementQueryType>(AdminUserManagementQuery);

  // What the URL currently describes — both the snapshot `useKeyedSnapshot`
  // stores for the active tab and what a browser navigation reloads from.
  const currentSnapshot: TabSnapshot = {
    queryParams: _.omit(queryParams, 'tab'),
    tablePaginationOption,
  };

  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(urlTab, currentSnapshot);

  const usersListStateOf = (snapshot: TabSnapshot): AdminUserListState => {
    const { queryParams: params, tablePaginationOption: pagination } = snapshot;
    return {
      status: params.status,
      filter: params.filter
        ? (toV2GraphQLFilter<ScopedUserFilter>(
            parseAsJson<ScopedUserFilter>(
              (value) => value as ScopedUserFilter,
            ).parse(params.filter),
          ) ?? null)
        : null,
      order: _.includes(availableUserV2SorterValues, params.order)
        ? params.order
        : null,
      current: pagination.current,
      pageSize: pagination.pageSize,
    };
  };

  const usersVariablesOf = (state: AdminUserListState): UsersVariables => ({
    scope: { domainIds: [currentDomainId] },
    filter:
      combineFilters<ScopedUserFilter>([
        statusFilterOf(state.status),
        state.filter,
      ]) ?? undefined,
    orderBy: convertToV2OrderBy<UserOrderBy>(state.order),
    limit: state.pageSize,
    offset: (state.current - 1) * state.pageSize,
  });

  const snapshotOfUsersState = (state: AdminUserListState): TabSnapshot => ({
    queryParams: {
      filter: _.isEmpty(state.filter) ? null : JSON.stringify(state.filter),
      order: state.order,
      status: state.status,
    },
    tablePaginationOption: { current: state.current, pageSize: state.pageSize },
  });

  const handleUsersReload = (
    state: AdminUserListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadUsersQuery(usersVariablesOf(state), {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    const snapshot = snapshotOfUsersState(state);
    setQueryParams(
      { tab: 'users', ...snapshot.queryParams },
      { history: 'replace' },
    );
    setTablePaginationOption(snapshot.tablePaginationOption);
  };

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    if (tab === 'users') {
      loadUsersQuery(usersVariablesOf(usersListStateOf(snapshot)), {
        fetchPolicy: 'store-and-network',
      });
    }
  };

  // Queries the tab the URL currently describes. Every tab change afterwards
  // restores its snapshot and queries inside onTabChange.
  const loadTabFromQueryParams = () => {
    loadTabQuery(urlTab, currentSnapshot);
  };

  // First visit: mount, direct URL entry, reload.
  const loadTabOnMount = useEffectEvent(loadTabFromQueryParams);
  useEffect(() => {
    loadTabOnMount();
  }, []);

  // Back/forward: the hook holds the callback until `queryParams` and
  // `tablePaginationOption` describe the URL the user navigated to.
  useBrowserPopstateEffect(loadTabFromQueryParams);
  // Nothing queries a router navigation to this same path; an in-app link to
  // another tab or filter here must reload the document instead (#10265).

  const tabItems: BAICardTabItem[] = [
    {
      key: 'users',
      label: t('credential.Users'),
    },
    // `adminLoginSessions` is a superadmin read; the scoped one takes user ids.
    ...(isSuperAdmin
      ? [{ key: 'loginSessions', label: t('credential.LoginSessions') }]
      : []),
  ];

  return (
    <BAICard
      activeTabKey={currentTab}
      onTabChange={(key) => {
        const tab = tabParser.parse(key) ?? tabParser.defaultValue;
        if (tab === currentTab) return;
        const snapshot = peekTabSnapshot(tab) ?? defaultSnapshotOf();
        setCurrentTab(tab);
        loadTabQuery(tab, snapshot);
        setQueryParams({ tab, ...snapshot.queryParams }, { history: 'push' });
        setTablePaginationOption(snapshot.tablePaginationOption);
      }}
      tabList={tabItems}
    >
      <Suspense fallback={<BAISkeleton />}>
        {currentTab === 'users' && (
          <BAIErrorBoundary>
            <BAIFlex direction="column" align="stretch">
              {usersQueryRef ? (
                <AdminUserManagement
                  queryRef={usersQueryRef}
                  listState={usersListStateOf(currentSnapshot)}
                  onReload={handleUsersReload}
                />
              ) : (
                <BAISkeleton />
              )}
            </BAIFlex>
          </BAIErrorBoundary>
        )}
        {currentTab === 'loginSessions' && (
          <BAIErrorBoundary>
            <BAIFlex direction="column" align="stretch">
              <AdminUserLoginSessionList />
            </BAIFlex>
          </BAIErrorBoundary>
        )}
      </Suspense>
    </BAICard>
  );
};

export default AdminUsersPage;
