/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminComputeSessionListQuery as AdminComputeSessionListQueryType } from '../../__generated__/AdminComputeSessionListQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import SessionDetailAndContainerLogOpenerLegacy from '../../components/SessionDetailAndContainerLogOpenerLegacy';
import { useKeyedSnapshot, useLoadOnNavigation } from '../../hooks';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import AdminComputeSessionList, {
  ADMIN_SESSION_LIST_DEFAULT_PAGE_SIZE,
  AdminComputeSessionListQuery,
  adminComputeSessionListVariablesOf,
  adminSessionListParsers,
  type AdminComputeSessionListState,
} from './components/AdminComputeSessionList';
import PendingSessionNodeList from './components/PendingSessionNodeList';
import { BAISkeleton, BAICard, filterOutEmpty } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  createLoader,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useQueryLoader,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const tabParser = parseAsStringLiteral([
  'compute-sessions',
  'pending-sessions',
]).withDefault('compute-sessions');

const queryParsers = {
  tab: tabParser,
  ...adminSessionListParsers,
  resourceGroup: parseAsString,
  sessionDetail: parseAsString,
};
const loadSearch = createLoader({
  ...queryParsers,
  current: parseAsInteger,
  pageSize: parseAsInteger,
});

type TabKey = typeof tabParser.defaultValue;
type TabSnapshot = {
  queryParams: AdminComputeSessionListState['queryParams'] & {
    resourceGroup: string | null;
    sessionDetail: string | null;
  };
  tablePaginationOption: AdminComputeSessionListState['tablePaginationOption'];
};

const defaultSnapshot: TabSnapshot = {
  queryParams: {
    order: null,
    filter: '',
    type: 'all',
    statusCategory: 'running',
    view: 'table',
    resourceGroup: null,
    sessionDetail: null,
  },
  tablePaginationOption: {
    current: 1,
    pageSize: ADMIN_SESSION_LIST_DEFAULT_PAGE_SIZE,
  },
};

const AdminSessionPage: React.FC = () => {
  'use memo';

  const { t } = useTranslation();
  const [{ tab: urlTab, ...queryParams }, setQueryParams] = useQueryStates(
    queryParsers,
    { history: 'replace' },
  );
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionStateOnSearchParam(
      defaultSnapshot.tablePaginationOption,
    );

  const [sessionsQueryRef, loadSessionsQuery] =
    useQueryLoader<AdminComputeSessionListQueryType>(
      AdminComputeSessionListQuery,
    );

  const currentSnapshot: TabSnapshot = { queryParams, tablePaginationOption };
  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(urlTab, currentSnapshot);

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    if (tab === 'compute-sessions') {
      loadSessionsQuery(adminComputeSessionListVariablesOf(snapshot), {
        fetchPolicy: 'store-and-network',
      });
    }
  };

  const handleSessionsReload = (
    listState: AdminComputeSessionListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const variables = adminComputeSessionListVariablesOf(listState);
    loadSessionsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (_.isEqual(variables, sessionsQueryRef?.variables)) return;
    setQueryParams(
      _.omit(listState.queryParams, ['resourceGroup', 'sessionDetail']),
    );
    setTablePaginationOption(listState.tablePaginationOption);
  };

  useLoadOnNavigation((search) => {
    const { tab, current, pageSize, ...params } = loadSearch(search);
    const snapshot: TabSnapshot = {
      queryParams: params,
      tablePaginationOption: {
        current: current ?? defaultSnapshot.tablePaginationOption.current,
        pageSize: pageSize ?? defaultSnapshot.tablePaginationOption.pageSize,
      },
    };
    if (
      tab === currentTab &&
      _.isEqual(
        sessionsQueryRef?.variables,
        adminComputeSessionListVariablesOf(snapshot),
      )
    ) {
      return;
    }
    loadTabQuery(tab, snapshot);
  });

  return (
    <>
      <BAICard
        activeTabKey={currentTab}
        onTabChange={(key) => {
          const tab = tabParser.parse(key) ?? tabParser.defaultValue;
          if (tab === currentTab) return;
          const snapshot = peekTabSnapshot(tab) ?? defaultSnapshot;
          setCurrentTab(tab);
          loadTabQuery(tab, snapshot);
          setQueryParams({ tab, ...snapshot.queryParams }, { history: 'push' });
          setTablePaginationOption(snapshot.tablePaginationOption);
        }}
        tabList={filterOutEmpty([
          {
            key: 'compute-sessions',
            label: t('webui.menu.Sessions'),
          },
          {
            key: 'pending-sessions',
            label: t('adminSession.PendingSessions'),
          },
        ])}
      >
        {currentTab === 'compute-sessions' && (
          <BAIErrorBoundary>
            <Suspense fallback={<BAISkeleton />}>
              {sessionsQueryRef ? (
                <AdminComputeSessionList
                  queryRef={sessionsQueryRef}
                  listState={currentSnapshot}
                  onReload={handleSessionsReload}
                  onChangeView={(view) => setQueryParams({ view })}
                />
              ) : (
                <BAISkeleton />
              )}
            </Suspense>
          </BAIErrorBoundary>
        )}
        {currentTab === 'pending-sessions' && (
          <BAIErrorBoundary>
            <Suspense fallback={<BAISkeleton />}>
              <PendingSessionNodeList />
            </Suspense>
          </BAIErrorBoundary>
        )}
      </BAICard>
      {/* Super-admin page (ADR-0001, FR-3413): no ambient project context —
          the session-detail drawer (also opened from the pending-sessions
          tab) renders without a project-mismatch alert. */}
      <SessionDetailAndContainerLogOpenerLegacy project={null} />
    </>
  );
};

export default AdminSessionPage;
