/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminUserCredentialListQuery as AdminUserCredentialListQueryType } from '../../__generated__/AdminUserCredentialListQuery.graphql';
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
import AdminUserCredentialList, {
  AdminUserCredentialListQuery,
  CREDENTIAL_LIST_DEFAULT_PAGE_SIZE,
} from './components/AdminUserCredentialList';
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
import { includes, isEmpty, omit } from 'lodash-es';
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

const tabParser = parseAsStringLiteral(['users', 'credentials']).withDefault(
  'users',
);
const statusParser = parseAsStringLiteral(['ACTIVE', 'INACTIVE']).withDefault(
  'ACTIVE',
);
const activeTypeParser = parseAsStringLiteral([
  'active',
  'inactive',
]).withDefault('active');

type TabKey = 'users' | 'credentials';
type UsersVariables = AdminUserManagementQueryType['variables'];
type CredentialsVariables = AdminUserCredentialListQueryType['variables'];
type TabVariables = UsersVariables | CredentialsVariables;

type TabSnapshot = {
  queryParams: {
    filter: string | null;
    order: string | null;
    status: 'ACTIVE' | 'INACTIVE';
    activeType: 'active' | 'inactive';
  };
  tablePaginationOption: { current: number; pageSize: number };
};

const defaultSnapshotOf = (tab: TabKey): TabSnapshot => ({
  queryParams: {
    filter: null,
    order: null,
    status: statusParser.defaultValue,
    activeType: activeTypeParser.defaultValue,
  },
  tablePaginationOption: {
    current: 1,
    pageSize:
      tab === 'users'
        ? USER_LIST_DEFAULT_PAGE_SIZE
        : CREDENTIAL_LIST_DEFAULT_PAGE_SIZE,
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
      activeType: activeTypeParser,
    },
    { history: 'replace' },
  );
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionStateOnSearchParam(
      defaultSnapshotOf(queryParams.tab).tablePaginationOption,
    );

  const [usersQueryRef, loadUsersQuery] =
    useQueryLoader<AdminUserManagementQueryType>(AdminUserManagementQuery);
  const [credentialsQueryRef, loadCredentialsQuery] =
    useQueryLoader<AdminUserCredentialListQueryType>(
      AdminUserCredentialListQuery,
    );

  // What the URL currently describes — both the snapshot `useKeyedSnapshot`
  // stores for the active tab and what a browser navigation reloads from.
  const currentSnapshot: TabSnapshot = {
    queryParams: omit(queryParams, 'tab'),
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
    const order = includes(availableUserV2SorterValues, params.order)
      ? params.order
      : null;
    return withCurrentDomain({
      filter: {
        ...omit(filter ?? {}, ['status', 'domainName']),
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

  const credentialsVariablesOf = (
    snapshot: TabSnapshot,
  ): CredentialsVariables => {
    const { queryParams: params, tablePaginationOption: pagination } = snapshot;
    return {
      limit: pagination.pageSize,
      offset: (pagination.current - 1) * pagination.pageSize,
      is_active: params.activeType !== 'inactive',
      filter: params.filter,
      order: params.order,
    };
  };

  // Child-driven changes arrive as complete GraphQL variables; mirror them
  // back to the URL keys so the snapshot effect captures the new state.
  const snapshotOfVariables = (
    tab: TabKey,
    variables: TabVariables,
  ): TabSnapshot => {
    const pageSize =
      variables.limit ?? defaultSnapshotOf(tab).tablePaginationOption.pageSize;
    const tablePaginationOption = {
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize,
    };
    if (tab === 'users') {
      const v = variables as UsersVariables;
      const restFilter = omit(v.filter ?? {}, ['status', 'domainName']);
      return {
        queryParams: {
          filter: isEmpty(restFilter) ? null : JSON.stringify(restFilter),
          order: convertFirstOrderByToString(v.orderBy),
          status: v.filter?.status?.equals === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
          activeType: 'active',
        },
        tablePaginationOption,
      };
    }
    const v = variables as CredentialsVariables;
    return {
      queryParams: {
        filter: v.filter ?? null,
        order: v.order ?? null,
        status: 'ACTIVE',
        activeType: v.is_active === false ? 'inactive' : 'active',
      },
      tablePaginationOption,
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
    const snapshot = snapshotOfVariables('users', variables);
    setQueryParams(
      { tab: 'users', ...snapshot.queryParams },
      { history: 'replace' },
    );
    setTablePaginationOption(snapshot.tablePaginationOption);
  };

  const handleCredentialsReload = (
    variables: CredentialsVariables,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadCredentialsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    const snapshot = snapshotOfVariables('credentials', variables);
    setQueryParams(
      { tab: 'credentials', ...snapshot.queryParams },
      { history: 'replace' },
    );
    setTablePaginationOption(snapshot.tablePaginationOption);
  };

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    if (tab === 'users') {
      loadUsersQuery(usersVariablesOf(snapshot), {
        fetchPolicy: 'store-and-network',
      });
    } else {
      loadCredentialsQuery(credentialsVariablesOf(snapshot), {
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
      key: 'credentials',
      label: t('credential.Credentials'),
    },
  ];

  return (
    <BAICard
      activeTabKey={currentTab}
      onTabChange={(key) => {
        const tab = tabParser.parse(key) ?? tabParser.defaultValue;
        if (tab === currentTab) return;
        const snapshot = peekTabSnapshot(tab) ?? defaultSnapshotOf(tab);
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
        {currentTab === 'credentials' && (
          <BAIErrorBoundary>
            <BAIFlex direction="column" align="stretch">
              {credentialsQueryRef ? (
                <AdminUserCredentialList
                  queryRef={credentialsQueryRef}
                  onReload={handleCredentialsReload}
                />
              ) : (
                <BAISkeleton />
              )}
            </BAIFlex>
          </BAIErrorBoundary>
        )}
      </Suspense>
    </BAICard>
  );
};

export default AdminUsersPage;
