/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourcePolicyV2Query as ResourcePolicyV2QueryType } from '../../__generated__/ResourcePolicyV2Query.graphql';
import type { StoragePolicyV2Query as StoragePolicyV2QueryType } from '../../__generated__/StoragePolicyV2Query.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../helper';
import { useBrowserPopstateEffect, useKeyedSnapshot } from '../../hooks';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import ResourcePolicyV2, {
  ResourcePolicyV2Query,
} from './components/ResourcePolicyV2';
import StoragePolicyV2, {
  StoragePolicyV2Query,
} from './components/StoragePolicyV2';
import {
  BAISkeleton,
  filterOutEmpty,
  BAICard,
  availableResourcePolicySorterValues,
  availableStoragePolicySorterValues,
  toV2GraphQLFilter,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import React, { Suspense, useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useQueryLoader,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

interface ResourcePolicyPageProps {}
const tabParser = parseAsStringLiteral(['resource', 'storage']).withDefault(
  'resource',
);
const orderParser = parseAsString.withDefault('-createdAt');
const filterParser = parseAsJson((value) => value);
const DEFAULT_PAGE_SIZE = 10;

type TabKey = typeof tabParser.defaultValue;
type TabVariables =
  | ResourcePolicyV2QueryType['variables']
  | StoragePolicyV2QueryType['variables'];

// Which `order` strings each tab's query accepts; anything else falls back
// to the default so a hand-edited URL cannot fail GraphQL variable validation.
const sorterValuesOf: Record<TabKey, readonly string[]> = {
  resource: availableResourcePolicySorterValues,
  storage: availableStoragePolicySorterValues,
};

type TabSnapshot = {
  queryParams: {
    filter: string | null;
    order: string;
  };
  tablePaginationOption: { current: number; pageSize: number };
};

const defaultSnapshot: TabSnapshot = {
  queryParams: {
    filter: null,
    order: orderParser.defaultValue,
  },
  tablePaginationOption: { current: 1, pageSize: DEFAULT_PAGE_SIZE },
};

const variablesOf = <V extends TabVariables>(
  tab: TabKey,
  snapshot: TabSnapshot,
) => {
  const { queryParams: params, tablePaginationOption: pagination } = snapshot;
  const order = _.includes(sorterValuesOf[tab], params.order)
    ? params.order
    : orderParser.defaultValue;
  return {
    // A filter in the URL may predate the v2 shape (`AND`, `OR` and `NOT`
    // are lists).
    filter: params.filter
      ? (toV2GraphQLFilter<NonNullable<V['filter']>>(
          filterParser.parse(params.filter) as Parameters<
            typeof toV2GraphQLFilter
          >[0],
        ) ?? null)
      : null,
    orderBy: convertToV2OrderBy<NonNullable<V['orderBy']>[number]>(order),
    limit: pagination.pageSize,
    offset: (pagination.current - 1) * pagination.pageSize,
  };
};

// Inverse of `variablesOf`, for mirroring child-driven reloads to the URL.
const snapshotOfVariables = (variables: TabVariables): TabSnapshot => {
  const pageSize = variables.limit ?? DEFAULT_PAGE_SIZE;
  return {
    queryParams: {
      filter: _.isEmpty(variables.filter)
        ? null
        : JSON.stringify(variables.filter),
      order:
        convertFirstV2OrderByToString(variables.orderBy) ??
        orderParser.defaultValue,
    },
    tablePaginationOption: {
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize,
    },
  };
};

const ResourcePolicyPage: React.FC<ResourcePolicyPageProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const [queryParams, setQueryParams] = useQueryStates(
    {
      tab: tabParser,
      filter: parseAsString,
      order: orderParser,
    },
    { history: 'replace' },
  );
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionStateOnSearchParam(
      defaultSnapshot.tablePaginationOption,
    );

  const [resourcePolicyQueryRef, loadResourcePolicyQuery] =
    useQueryLoader<ResourcePolicyV2QueryType>(ResourcePolicyV2Query);
  const [storagePolicyQueryRef, loadStoragePolicyQuery] =
    useQueryLoader<StoragePolicyV2QueryType>(StoragePolicyV2Query);

  // What the URL currently describes — both the snapshot `useKeyedSnapshot`
  // stores for the active tab and what a browser navigation reloads from.
  const currentSnapshot: TabSnapshot = {
    queryParams: { filter: queryParams.filter, order: queryParams.order },
    tablePaginationOption,
  };

  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(queryParams.tab, currentSnapshot);

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    const options = { fetchPolicy: 'store-and-network' } as const;
    if (tab === 'resource') {
      loadResourcePolicyQuery(
        variablesOf<ResourcePolicyV2QueryType['variables']>(tab, snapshot),
        options,
      );
    } else {
      loadStoragePolicyQuery(
        variablesOf<StoragePolicyV2QueryType['variables']>(tab, snapshot),
        options,
      );
    }
  };

  const mirrorSnapshot = (
    tab: TabKey,
    snapshot: TabSnapshot,
    history: 'push' | 'replace',
  ) => {
    setQueryParams({ tab, ...snapshot.queryParams }, { history });
    setTablePaginationOption(snapshot.tablePaginationOption);
  };

  // Child-driven reloads: load, then mirror the new variables to the URL.
  const reloadHandlerOf =
    <V extends TabVariables>(
      tab: TabKey,
      load: (variables: V, options?: UseQueryLoaderLoadQueryOptions) => void,
    ) =>
    (variables: V, options?: UseQueryLoaderLoadQueryOptions) => {
      load(variables, { fetchPolicy: 'store-and-network', ...options });
      mirrorSnapshot(tab, snapshotOfVariables(variables), 'replace');
    };

  // Queries the tab the URL currently describes. Every tab change afterwards
  // restores its snapshot and queries inside onTabChange.
  const loadTabFromQueryParams = () => {
    loadTabQuery(queryParams.tab, currentSnapshot);
  };

  // First visit: mount, direct URL entry, reload.
  const loadTabOnMount = useEffectEvent(() => {
    // A `tab` outside the allowed list (an old `keypair`, `user` or `project`
    // link) opens the default tab; its filter and order belong to a tab that
    // no longer exists, so they are dropped.
    const rawTab = new URLSearchParams(window.location.search).get('tab');
    if (rawTab !== null && tabParser.parse(rawTab) === null) {
      loadTabQuery(tabParser.defaultValue, defaultSnapshot);
      mirrorSnapshot(tabParser.defaultValue, defaultSnapshot, 'replace');
      return;
    }
    loadTabFromQueryParams();
  });
  useEffect(() => {
    loadTabOnMount();
  }, []);

  // Back/forward: the hook holds the callback until `queryParams` and
  // `tablePaginationOption` describe the URL the user navigated to.
  useBrowserPopstateEffect(loadTabFromQueryParams);
  // Nothing queries a router navigation to this same path; an in-app link to
  // another tab or filter here must reload the document instead (#10265).

  return (
    <BAICard
      activeTabKey={currentTab}
      onTabChange={(key) => {
        const tab = tabParser.parse(key) ?? tabParser.defaultValue;
        if (tab === currentTab) return;
        const snapshot = peekTabSnapshot(tab) ?? defaultSnapshot;
        setCurrentTab(tab);
        loadTabQuery(tab, snapshot);
        mirrorSnapshot(tab, snapshot, 'push');
      }}
      tabList={filterOutEmpty([
        {
          key: 'resource',
          label: t('resourcePolicy.ResourcePolicy'),
        },
        {
          key: 'storage',
          label: t('resourcePolicy.StoragePolicy'),
        },
      ])}
    >
      <Suspense fallback={<BAISkeleton />}>
        {currentTab === 'resource' && (
          <BAIErrorBoundary>
            {resourcePolicyQueryRef ? (
              <ResourcePolicyV2
                queryRef={resourcePolicyQueryRef}
                onReload={reloadHandlerOf('resource', loadResourcePolicyQuery)}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'storage' && (
          <BAIErrorBoundary>
            {storagePolicyQueryRef ? (
              <StoragePolicyV2
                queryRef={storagePolicyQueryRef}
                onReload={reloadHandlerOf('storage', loadStoragePolicyQuery)}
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

export default ResourcePolicyPage;
