/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentListQuery as AgentListQueryType } from '../../__generated__/AgentListQuery.graphql';
import {
  ResourceGroupFilter,
  ResourceGroupListQuery as ResourceGroupListQueryType,
  ResourceGroupOrderBy,
} from '../../__generated__/ResourceGroupListQuery.graphql';
import { StorageProxyListQuery as StorageProxyListQueryType } from '../../__generated__/StorageProxyListQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { convertFirstOrderByToString, convertToOrderBy } from '../../helper';
import {
  useKeyedSnapshot,
  useLoadOnNavigation,
  useWebUILocation,
} from '../../hooks';
import AgentList, {
  AGENT_LIST_DEFAULT_PAGE_SIZE,
  AgentListQuery,
  agentListVariablesOf,
  type AgentListState,
} from './components/AgentList';
import ResourceGroupList, {
  availableResourceGroupSorterValues,
  RESOURCE_GROUP_LIST_DEFAULT_PAGE_SIZE,
  ResourceGroupListQuery,
} from './components/ResourceGroupList';
import StorageProxyList, {
  STORAGE_PROXY_LIST_DEFAULT_PAGE_SIZE,
  StorageProxyListQuery,
} from './components/StorageProxyList';
import { BAISkeleton, BAICard } from 'backend.ai-ui';
import { find, isEmpty, isEqual, omit } from 'lodash-es';
import {
  createLoader,
  parseAsInteger,
  parseAsJson,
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

interface ResourcesPageProps {}

const tabParser = parseAsStringLiteral([
  'agents',
  'storages',
  'resourceGroup',
]).withDefault('agents');
const statusParser = parseAsString.withDefault('ALIVE');
const queryParsers = {
  tab: tabParser,
  status: statusParser,
  filter: parseAsString,
  order: parseAsString,
  current: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger,
};
const resourceGroupFilterParser = parseAsJson<ResourceGroupFilter>(
  (value) => value as ResourceGroupFilter,
);
const loadSearch = createLoader(queryParsers);

type TabKey = typeof tabParser.defaultValue;
type TabSnapshot = AgentListState;

const defaultPageSizeOf = (tab: TabKey) =>
  tab === 'agents'
    ? AGENT_LIST_DEFAULT_PAGE_SIZE
    : tab === 'storages'
      ? STORAGE_PROXY_LIST_DEFAULT_PAGE_SIZE
      : RESOURCE_GROUP_LIST_DEFAULT_PAGE_SIZE;

const defaultSnapshotOf = (tab: TabKey): TabSnapshot => ({
  queryParams: {
    status: statusParser.defaultValue,
    filter: null,
    order: null,
  },
  tablePaginationOption: {
    current: 1,
    pageSize: defaultPageSizeOf(tab),
  },
});

// QA2-A: folded the hand-inlined `Card` + `VStack` + `TabList` copy back onto
// `BAICard tabList`, which now renders the strip as the card's header chrome
// (full-bleed rail, tab label on the body inset). See `AgentSummaryPage`.
const ResourcesPage: React.FC<ResourcesPageProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const {
    tab: urlTab,
    current,
    pageSize,
    ...queryParams
  } = loadSearch(useWebUILocation().search);
  const tablePaginationOption = {
    current,
    pageSize: pageSize ?? defaultPageSizeOf(urlTab),
  };
  const [, setQueryParams] = useQueryStates(queryParsers, {
    history: 'replace',
  });

  const [agentsQueryRef, loadAgentsQuery] =
    useQueryLoader<AgentListQueryType>(AgentListQuery);
  const [storagesQueryRef, loadStoragesQuery] =
    useQueryLoader<StorageProxyListQueryType>(StorageProxyListQuery);
  const [resourceGroupsQueryRef, loadResourceGroupsQuery] =
    useQueryLoader<ResourceGroupListQueryType>(ResourceGroupListQuery);

  const currentSnapshot: TabSnapshot = { queryParams, tablePaginationOption };
  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(urlTab, currentSnapshot);

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    const options = { fetchPolicy: 'store-and-network' } as const;
    if (tab === 'agents') {
      loadAgentsQuery(agentListVariablesOf(snapshot), options);
    } else if (tab === 'storages') {
      const { current, pageSize } = snapshot.tablePaginationOption;
      loadStoragesQuery(
        {
          limit: pageSize,
          offset: current > 1 ? (current - 1) * pageSize : 0,
        },
        options,
      );
    } else {
      const { status, filter, order } = snapshot.queryParams;
      const { current, pageSize } = snapshot.tablePaginationOption;
      loadResourceGroupsQuery(
        {
          limit: pageSize,
          offset: current > 1 ? (current - 1) * pageSize : 0,
          filter: {
            ...(filter ? resourceGroupFilterParser.parse(filter) : null),
            isActive: status !== 'INACTIVE',
          },
          orderBy:
            convertToOrderBy<ResourceGroupOrderBy>(
              find(
                availableResourceGroupSorterValues,
                (value) => value === order,
              ),
            ) ?? null,
        },
        options,
      );
    }
  };

  const mirrorSnapshot = (
    tab: TabKey,
    snapshot: TabSnapshot,
    history: 'push' | 'replace',
  ) => {
    const { current, pageSize } = snapshot.tablePaginationOption;
    setQueryParams(
      {
        tab,
        ...snapshot.queryParams,
        current,
        pageSize: pageSize === defaultPageSizeOf(tab) ? null : pageSize,
      },
      { history },
    );
  };

  const handleAgentsReload = (
    listState: AgentListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const variables = agentListVariablesOf(listState);
    loadAgentsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (isEqual(listState, currentSnapshot)) return;
    mirrorSnapshot('agents', listState, 'replace');
  };

  const handleStoragesReload = (
    variables: StorageProxyListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadStoragesQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === storagesQueryRef?.variables) return;
    setQueryParams({
      current: Math.floor(variables.offset / variables.limit) + 1,
      pageSize:
        variables.limit === defaultPageSizeOf('storages')
          ? null
          : variables.limit,
    });
  };

  const handleResourceGroupsReload = (
    variables: ResourceGroupListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadResourceGroupsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === resourceGroupsQueryRef?.variables) return;
    const filter = omit(variables.filter ?? {}, 'isActive');
    const pageSize = variables.limit ?? RESOURCE_GROUP_LIST_DEFAULT_PAGE_SIZE;
    setQueryParams({
      status: variables.filter?.isActive === false ? 'INACTIVE' : null,
      filter: isEmpty(filter) ? null : JSON.stringify(filter),
      order: convertFirstOrderByToString(variables.orderBy),
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize:
        pageSize === defaultPageSizeOf('resourceGroup') ? null : pageSize,
    });
  };

  useLoadOnNavigation((search) => {
    const { tab, current, pageSize, ...params } = loadSearch(search);
    loadTabQuery(tab, {
      queryParams: params,
      tablePaginationOption: {
        current,
        pageSize: pageSize ?? defaultPageSizeOf(tab),
      },
    });
  });

  return (
    <BAICard
      activeTabKey={currentTab}
      onTabChange={(key) => {
        const tab = tabParser.parse(key) ?? tabParser.defaultValue;
        if (tab === currentTab) return;
        const snapshot = peekTabSnapshot(tab) ?? defaultSnapshotOf(tab);
        setCurrentTab(tab);
        loadTabQuery(tab, snapshot);
        mirrorSnapshot(tab, snapshot, 'push');
      }}
      tabList={[
        { key: 'agents', label: t('agent.Agent') },
        { key: 'storages', label: t('general.StorageProxies') },
        { key: 'resourceGroup', label: t('general.ResourceGroup') },
      ]}
    >
      <Suspense fallback={<BAISkeleton />}>
        {currentTab === 'agents' && (
          <BAIErrorBoundary>
            {agentsQueryRef ? (
              <AgentList
                queryRef={agentsQueryRef}
                listState={currentSnapshot}
                onReload={handleAgentsReload}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'storages' && (
          <BAIErrorBoundary>
            {storagesQueryRef ? (
              <StorageProxyList
                queryRef={storagesQueryRef}
                onReload={handleStoragesReload}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'resourceGroup' && (
          <BAIErrorBoundary>
            {resourceGroupsQueryRef ? (
              <ResourceGroupList
                queryRef={resourceGroupsQueryRef}
                onReload={handleResourceGroupsReload}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
      </Suspense>
    </BAICard>
  );
};

export default ResourcesPage;
