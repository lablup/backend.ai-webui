/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminComputeSessionListQuery as AdminComputeSessionListQueryType } from '../../__generated__/AdminComputeSessionListQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import SessionDetailAndContainerLogOpenerLegacy from '../../components/SessionDetailAndContainerLogOpenerLegacy';
import {
  useKeyedSnapshot,
  useLoadOnNavigation,
  useWebUILocation,
} from '../../hooks';
import AdminComputeSessionList, {
  ADMIN_SESSION_LIST_DEFAULT_PAGE_SIZE,
  AdminComputeSessionListQuery,
  adminComputeSessionListVariablesOf,
  adminSessionListParsers,
  type AdminComputeSessionListState,
} from './components/AdminComputeSessionList';
import PendingSessionNodeList from './components/PendingSessionNodeList';
import { BAISkeleton, BAICard, filterOutEmpty } from 'backend.ai-ui';
import { isEqual, omit } from 'lodash-es';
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
  current: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(ADMIN_SESSION_LIST_DEFAULT_PAGE_SIZE),
};
const loadSearch = createLoader(queryParsers);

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
  const {
    tab: urlTab,
    current,
    pageSize,
    ...queryParams
  } = loadSearch(useWebUILocation().search);
  const tablePaginationOption = { current, pageSize };
  const [, setQueryParams] = useQueryStates(queryParsers, {
    history: 'replace',
  });

  const [sessionsQueryRef, loadSessionsQuery] =
    useQueryLoader<AdminComputeSessionListQueryType>(
      AdminComputeSessionListQuery,
    );

  const currentSnapshot: TabSnapshot = { queryParams, tablePaginationOption };
  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(urlTab, currentSnapshot);
  const listState: AdminComputeSessionListState = {
    queryParams: omit(queryParams, ['resourceGroup', 'sessionDetail']),
    tablePaginationOption,
  };

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    if (tab === 'compute-sessions') {
      loadSessionsQuery(adminComputeSessionListVariablesOf(snapshot), {
        fetchPolicy: 'store-and-network',
      });
    }
  };

  const handleSessionsReload = (
    nextListState: AdminComputeSessionListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadSessionsQuery(adminComputeSessionListVariablesOf(nextListState), {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (isEqual(nextListState, listState)) return;
    setQueryParams({
      ...nextListState.queryParams,
      ...nextListState.tablePaginationOption,
    });
  };

  useLoadOnNavigation((search) => {
    const { tab, current, pageSize, ...params } = loadSearch(search);
    const snapshot: TabSnapshot = {
      queryParams: params,
      tablePaginationOption: {
        current,
        pageSize,
      },
    };
    if (
      tab === currentTab &&
      isEqual(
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
          setQueryParams(
            { tab, ...snapshot.queryParams, ...snapshot.tablePaginationOption },
            { history: 'push' },
          );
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
                  listState={listState}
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
