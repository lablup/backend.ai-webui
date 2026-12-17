/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminUserManagementQuery as AdminUserManagementQueryType,
  UserV2Filter,
  UserV2OrderBy,
} from '../../__generated__/AdminUserManagementQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { convertFirstOrderByToString, convertToOrderBy } from '../../helper';
import {
  useBrowserPopstateEffect,
  useKeyedSnapshot,
  useCurrentDomain,
} from '../../hooks';
import { useSuspendedTOTPSupported } from '../../hooks/backendai';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import AdminUserLoginSessionList from './components/AdminUserLoginSessionList';
import AdminUserManagement, {
  AdminUserManagementQuery,
  USER_LIST_DEFAULT_PAGE_SIZE,
} from './components/AdminUserManagement';
// The tab-list item shape now comes from `BAICard` itself (`BAICardTabItem`,
// restated in BUI when the card stopped being antd's) instead of the deep
// `antd/es/card` subpath the frontier note used to point at (P15).
import {
  BAIFlex,
  BAICard,
  BAISkeleton,
  availableUserV2SorterValues,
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

const AdminUsersPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const isTOTPSupported = useSuspendedTOTPSupported();
  const { name: currentDomain, id: currentDomainId } = useCurrentDomain();
  const domainScope = { domain: [{ value: currentDomainId }] };
  // The list is fixed to the signed-in domain; the condition never reaches the URL.
  const withCurrentDomain = (
    variables: Omit<UsersVariables, 'scope'>,
  ): UsersVariables => ({
    ...variables,
    filter: { ...variables.filter, domainName: { equals: currentDomain } },
    scope: domainScope,
  });

  const [queryParams, setQueryParams] = useQueryStates(
    {
      tab: tabParser,
      filter: parseAsString,
      order: parseAsString,
      status: statusParser,
    },
    { history: 'replace' },
  );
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
  >(queryParams.tab, currentSnapshot);

  const usersVariablesOf = (snapshot: TabSnapshot): UsersVariables => {
    const { queryParams: params, tablePaginationOption: pagination } = snapshot;
    const filter = params.filter
      ? parseAsJson<UserV2Filter>((value) => value as UserV2Filter).parse(
          params.filter,
        )
      : null;
    const order = _.includes(availableUserV2SorterValues, params.order)
      ? params.order
      : null;
    return withCurrentDomain({
      filter: {
        ..._.omit(filter ?? {}, ['status', 'domainName']),
        status:
          params.status === 'ACTIVE'
            ? { equals: 'ACTIVE' }
            : { notEquals: 'ACTIVE' },
      },
      orderBy: convertToOrderBy<Required<UserV2OrderBy>>(order),
      limit: pagination.pageSize,
      offset: (pagination.current - 1) * pagination.pageSize,
      isNotSupportTotp: !isTOTPSupported,
    });
  };

  // Child-driven changes arrive as complete GraphQL variables; mirror them
  // back to the URL keys so the snapshot effect captures the new state.
  const snapshotOfVariables = (variables: UsersVariables): TabSnapshot => {
    const pageSize =
      variables.limit ?? defaultSnapshotOf().tablePaginationOption.pageSize;
    const restFilter = _.omit(variables.filter ?? {}, ['status', 'domainName']);
    return {
      queryParams: {
        filter: _.isEmpty(restFilter) ? null : JSON.stringify(restFilter),
        order: convertFirstOrderByToString(variables.orderBy),
        status:
          variables.filter?.status?.equals === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
      },
      tablePaginationOption: {
        current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
        pageSize,
      },
    };
  };

  const handleUsersReload = (
    variables: UsersVariables,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadUsersQuery(withCurrentDomain(variables), {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    const snapshot = snapshotOfVariables(variables);
    setQueryParams(
      { tab: 'users', ...snapshot.queryParams },
      { history: 'replace' },
    );
    setTablePaginationOption(snapshot.tablePaginationOption);
  };

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    if (tab === 'users') {
      loadUsersQuery(usersVariablesOf(snapshot), {
        fetchPolicy: 'store-and-network',
      });
    }
  };

  // Queries the tab the URL currently describes. Every tab change afterwards
  // restores its snapshot and queries inside onTabChange.
  const loadTabFromQueryParams = () => {
    loadTabQuery(queryParams.tab, currentSnapshot);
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
    {
      key: 'loginSessions',
      label: t('credential.LoginSessions'),
    },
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
