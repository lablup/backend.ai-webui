/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentPresetQuery as AdminDeploymentPresetQueryType,
  DeploymentRevisionPresetOrderBy,
} from '../../__generated__/AdminDeploymentPresetQuery.graphql';
import type {
  AdminDeploymentFilter,
  AdminDeploymentQuery as AdminDeploymentQueryType,
  DeploymentOrderBy,
} from '../../__generated__/AdminDeploymentQuery.graphql';
import type {
  AdminModelCardQuery as AdminModelCardQueryType,
  ModelCardOrderBy,
  ScopedModelCardFilter,
} from '../../__generated__/AdminModelCardQuery.graphql';
import type {
  AdminMetricPresetFilter,
  AdminPrometheusPresetQuery as AdminPrometheusPresetQueryType,
  MetricPresetOrderBy,
} from '../../__generated__/AdminPrometheusPresetQuery.graphql';
import type {
  AdminRuntimeVariantListQuery as AdminRuntimeVariantListQueryType,
  AdminRuntimeVariantFilter,
  RuntimeVariantOrderBy,
} from '../../__generated__/AdminRuntimeVariantListQuery.graphql';
import type {
  AdminRuntimeVariantPresetQuery as AdminRuntimeVariantPresetQueryType,
  AdminRuntimeVariantPresetFilter,
  RuntimeVariantPresetOrderBy,
} from '../../__generated__/AdminRuntimeVariantPresetQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import {
  deploymentStatusCategoryFilter,
  deploymentStatusCategoryOf,
  omitDeploymentStatusCategoryScope,
  sanitizeDeploymentFilter,
  ADMIN_DEPLOYMENT_FILTER_KEYS,
} from '../../components/DeploymentStatusCategoryControl';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../helper';
import {
  ADMIN_MODEL_CARD_FILTER_KEYS,
  sanitizeModelCardFilter,
} from '../../helper/modelCardFilter';
import { useCurrentDomain } from '../../hooks';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import AdminDeployment, {
  AdminDeploymentQuery,
  sanitizeDeploymentOrder,
} from './components/AdminDeployment';
import AdminDeploymentPreset, {
  AdminDeploymentPresetQuery,
} from './components/AdminDeploymentPreset';
import AdminModelCard, {
  AdminModelCardQuery,
  sanitizeModelCardOrder,
} from './components/AdminModelCard';
import AdminPrometheusPreset, {
  AdminPrometheusPresetQuery,
  PROMETHEUS_PRESET_FILTER_KEYS,
  sanitizePrometheusPresetOrder,
} from './components/AdminPrometheusPreset';
import AdminRuntimeVariantList, {
  AdminRuntimeVariantListQuery,
  sanitizeRuntimeVariantOrder,
} from './components/AdminRuntimeVariantList';
import AdminRuntimeVariantPreset, {
  AdminRuntimeVariantPresetQuery,
} from './components/AdminRuntimeVariantPreset';
import { BAISkeleton } from 'backend.ai-ui';
import { BAICard, type BAICardProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { UseQueryLoaderLoadQueryOptions, useQueryLoader } from 'react-relay';

const TAB_KEYS = [
  'deployments',
  'model-store-management',
  'prometheus-preset',
  'deployment-presets',
  'runtime-variants',
  'runtime-variant-presets',
] as const;

type TabKey = (typeof TAB_KEYS)[number];

const tabParser = parseAsStringLiteral(TAB_KEYS).withDefault('deployments');

// Per-tab default order. Tabs not listed default to no sort; the presets tabs
// default to newest-first. Because all tabs now share a single `order` URL key
// (see below), these defaults are applied explicitly on tab switch and on the
// initial load of each tab (in `loadTab`).
const DEFAULT_ORDER_BY_TAB: Record<TabKey, string | null> = {
  deployments: null,
  'model-store-management': null,
  'prometheus-preset': null,
  'deployment-presets': '-createdAt',
  'runtime-variants': 'name',
  'runtime-variant-presets': '-createdAt',
};

type DeploymentTabQueryParams = {
  filter: unknown;
  order: string | null;
};

const AdminDeploymentPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();

  // A single `{ tab, filter, order }` URL state is shared by every tab, plus a
  // single pagination state. Only the active tab's values are ever present in
  // the URL; on a tab switch we snapshot the current tab's values into
  // `queryMapRef` and restore the target tab's (or its defaults). This is the
  // `AdminComputeSessionList` idiom. Prefixed / per-tab URL keys are
  // deliberately avoided: with one shared key set, an inactive tab can never
  // leak its `filter`/`order` into another tab (the previous per-tab
  // `useQueryStates` design leaked because every mounted tab read the same
  // unprefixed `filter`/`order` keys simultaneously).
  const [queryParams, setQueryParams] = useQueryStates(
    {
      tab: tabParser,
      order: parseAsString,
      filter: parseAsJson<unknown>((value) => value),
    },
    { history: 'replace' },
  );
  const currentTab = queryParams.tab;
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionStateOnSearchParam({ current: 1, pageSize: 10 });

  // Snapshot of each tab's `{ filter, order }` + pagination, so switching away
  // and back restores what the user had without persisting every tab's state
  // in the URL at once.
  const queryMapRef = useRef<
    Record<
      string,
      {
        queryParams: DeploymentTabQueryParams;
        tablePaginationOption: { pageSize: number; current: number };
      }
    >
  >({
    [currentTab]: {
      queryParams: { filter: queryParams.filter, order: queryParams.order },
      tablePaginationOption,
    },
  });
  useEffect(() => {
    queryMapRef.current[currentTab] = {
      queryParams: { filter: queryParams.filter, order: queryParams.order },
      tablePaginationOption,
    };
  }, [
    currentTab,
    queryParams.filter,
    queryParams.order,
    tablePaginationOption,
  ]);

  // Every tab's query ref is owned here (not inside the tab component) so the
  // ref — and its already-fetched rows — survive the tab unmounting on a tab
  // switch; only a full page reload resets it.

  // --- Deployments tab ---
  const [deploymentQueryRef, loadDeploymentQuery] =
    useQueryLoader<AdminDeploymentQueryType>(AdminDeploymentQuery);
  const [deploymentColumnOverrides, setDeploymentColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminDeployment');

  const reloadDeployments = (
    variables: AdminDeploymentQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadDeploymentQuery(variables, options);
  };

  // --- Model store management tab ---
  const { id: currentDomainId } = useCurrentDomain();
  const [modelCardQueryRef, loadModelCardQuery] =
    useQueryLoader<AdminModelCardQueryType>(AdminModelCardQuery);
  const [modelCardColumnOverrides, setModelCardColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminModelCard');

  // The URL may hold keys or values this screen no longer offers.
  const modelCardUserFilter = useMemo(
    () =>
      sanitizeModelCardFilter(
        queryParams.filter as ScopedModelCardFilter | null,
        ADMIN_MODEL_CARD_FILTER_KEYS,
      ),
    [queryParams.filter],
  );
  const reloadModelCards = (
    variables: AdminModelCardQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadModelCardQuery(variables, options);
  };

  // --- Prometheus preset tab ---
  const [prometheusQueryRef, loadPrometheusQuery] =
    useQueryLoader<AdminPrometheusPresetQueryType>(AdminPrometheusPresetQuery);
  const [prometheusColumnOverrides, setPrometheusColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminPrometheusPreset');

  const reloadPrometheusPresets = (
    variables: AdminPrometheusPresetQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadPrometheusQuery(variables, options);
  };

  // --- Deployment presets tab ---
  const [deploymentPresetQueryRef, loadDeploymentPresetQuery] =
    useQueryLoader<AdminDeploymentPresetQueryType>(AdminDeploymentPresetQuery);
  const [deploymentPresetColumnOverrides, setDeploymentPresetColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminDeploymentPreset');

  const reloadDeploymentPresets = (
    variables: AdminDeploymentPresetQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadDeploymentPresetQuery(variables, options);
  };

  // --- Runtime variants tab ---
  const [variantQueryRef, loadVariantQuery] =
    useQueryLoader<AdminRuntimeVariantListQueryType>(
      AdminRuntimeVariantListQuery,
    );
  const [variantColumnOverrides, setVariantColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminRuntimeVariantList');

  const reloadRuntimeVariants = (
    variables: AdminRuntimeVariantListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadVariantQuery(variables, options);
  };

  // --- Runtime parameters tab ---
  const [presetQueryRef, loadPresetQuery] =
    useQueryLoader<AdminRuntimeVariantPresetQueryType>(
      AdminRuntimeVariantPresetQuery,
    );
  const [presetColumnOverrides, setPresetColumnOverrides] =
    useBAISettingUserState('table_column_overrides.AdminRuntimeVariantPreset');

  const reloadRuntimeVariantPresets = (
    variables: AdminRuntimeVariantPresetQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    const nextLimit = variables.limit ?? 10;
    const nextOffset = variables.offset ?? 0;
    setQueryParams({
      filter: variables.filter ?? null,
      order: convertFirstV2OrderByToString(variables.orderBy),
    });
    setTablePaginationOption({
      pageSize: nextLimit,
      current: nextOffset > 0 ? Math.floor(nextOffset / nextLimit) + 1 : 1,
    });
    loadPresetQuery(variables, options);
  };

  // Single entry point that lazily loads a tab's query when it becomes active
  // and isn't already loaded (guarded per-tab by its ref), so a query never
  // runs while its tab is hidden and returning to a loaded tab shows the same
  // rows without refetching. `store-and-network` shows cached rows immediately
  // while revalidating. Derives `limit`/`offset` from the passed pagination so
  // callers can load with exact values in hand (render-as-you-fetch).
  const loadTab = (
    tab: TabKey,
    params: DeploymentTabQueryParams,
    pagination: { current: number; pageSize: number },
  ) => {
    const limit = pagination.pageSize;
    const offset =
      pagination.current > 1
        ? (pagination.current - 1) * pagination.pageSize
        : 0;
    switch (tab) {
      case 'deployments':
        if (!deploymentQueryRef) {
          const urlFilter = params.filter as AdminDeploymentFilter | null;
          loadDeploymentQuery(
            {
              // The tab owns `desiredState` and `replicaCount`: a link from
              // elsewhere, or one saved before v2, is rescoped.
              filter: {
                ...omitDeploymentStatusCategoryScope(
                  sanitizeDeploymentFilter(
                    urlFilter,
                    ADMIN_DEPLOYMENT_FILTER_KEYS,
                  ),
                ),
                ...deploymentStatusCategoryFilter(
                  deploymentStatusCategoryOf(urlFilter),
                ),
              },
              // `loadTab` runs before the tab mounts, so a URL-supplied
              // sorter the table does not know is dropped here.
              orderBy: convertToV2OrderBy<DeploymentOrderBy>(
                sanitizeDeploymentOrder(params.order),
              ),
              limit,
              offset,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
      case 'model-store-management': {
        // No longer project-scoped, so loading once is enough.
        if (!modelCardQueryRef) {
          loadModelCardQuery(
            {
              filter: sanitizeModelCardFilter(
                params.filter as ScopedModelCardFilter | null,
                ADMIN_MODEL_CARD_FILTER_KEYS,
              ),
              orderBy: convertToV2OrderBy<ModelCardOrderBy>(
                sanitizeModelCardOrder(params.order),
              ),
              limit,
              offset,
              // Every domain has its own MODEL_STORE project.
              domainId: currentDomainId,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
      }
      case 'prometheus-preset':
        if (!prometheusQueryRef) {
          loadPrometheusQuery(
            {
              // A link saved before v2 may hold keys the v2 filter lacks.
              filter: sanitizeDeploymentFilter(
                params.filter as AdminMetricPresetFilter | null,
                PROMETHEUS_PRESET_FILTER_KEYS,
              ),
              orderBy: convertToV2OrderBy<MetricPresetOrderBy>(
                sanitizePrometheusPresetOrder(params.order),
              ),
              limit,
              offset,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
      case 'deployment-presets':
        if (!deploymentPresetQueryRef) {
          loadDeploymentPresetQuery(
            {
              filter:
                (params.filter as AdminDeploymentPresetQueryType['variables']['filter']) ??
                undefined,
              orderBy: convertToV2OrderBy<DeploymentRevisionPresetOrderBy>(
                params.order ?? DEFAULT_ORDER_BY_TAB['deployment-presets'],
              ),
              limit,
              offset,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
      case 'runtime-variants':
        if (!variantQueryRef) {
          loadVariantQuery(
            {
              filter:
                (params.filter as AdminRuntimeVariantFilter | null) ??
                undefined,
              orderBy: convertToV2OrderBy<RuntimeVariantOrderBy>(
                sanitizeRuntimeVariantOrder(params.order),
              ),
              limit,
              offset,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
      case 'runtime-variant-presets':
        if (!presetQueryRef) {
          loadPresetQuery(
            {
              filter:
                (params.filter as AdminRuntimeVariantPresetFilter | null) ??
                undefined,
              orderBy: convertToV2OrderBy<RuntimeVariantPresetOrderBy>(
                params.order ?? DEFAULT_ORDER_BY_TAB['runtime-variant-presets'],
              ),
              limit,
              offset,
            },
            { fetchPolicy: 'store-and-network' },
          );
        }
        break;
    }
  };

  // Render-as-you-fetch: start the target tab's fetch in the click handler,
  // before the re-render, rather than reacting to the tab change in an effect.
  const onTabChange = (key: string) => {
    const tab = key as TabKey;
    const stored = queryMapRef.current[key] ?? {
      queryParams: {
        filter: null,
        order: DEFAULT_ORDER_BY_TAB[tab] ?? null,
      },
      tablePaginationOption: undefined,
    };
    const nextPagination = stored.tablePaginationOption ?? {
      current: 1,
      pageSize: 10,
    };
    // Reset to defaults first, then apply the target tab's snapshot, so no
    // stale `filter`/`order` from the previous tab bleeds through. Pagination is
    // shared across tabs, so a tab with no snapshot must reset both `current`
    // and `pageSize` (a partial nuqs update would leave the previous tab's
    // `pageSize` untouched).
    setQueryParams(null);
    setQueryParams({
      tab,
      filter: stored.queryParams.filter,
      order: stored.queryParams.order,
    });
    setTablePaginationOption(nextPagination);
    loadTab(tab, stored.queryParams, nextPagination);
  };

  // For entries that don't go through `onTabChange` — the initial mount, a full
  // reload, or a direct `?tab=...` URL — load the active tab. Mount-only:
  // `/admin/deployments` is project-agnostic (ADR-0001, FR-3414), so the
  // header selector is not mounted and there is no ambient project that could
  // change underneath this page. A plain tab switch is already handled by
  // `onTabChange` (render-as-you-fetch), so `currentTab` is intentionally not
  // a dependency either.
  const loadActiveTab = useEffectEvent(() => {
    loadTab(
      currentTab,
      { filter: queryParams.filter, order: queryParams.order },
      tablePaginationOption,
    );
  });
  useEffect(() => {
    loadActiveTab();
  }, []);

  // The antd `CardTabListType` import is replaced by the tab-item shape
  // `BAICard` itself accepts — this array's only consumer.
  const tabItems: NonNullable<BAICardProps['tabList']> = [
    {
      key: 'deployments',
      label: t('webui.menu.Deployments'),
    },
    {
      key: 'model-store-management',
      label: t('adminModelCard.ModelStoreManagement'),
    },
    {
      key: 'prometheus-preset',
      label: t('webui.menu.PrometheusPreset'),
    },
    {
      key: 'deployment-presets',
      label: t('adminDeploymentPreset.TabTitle'),
    },
    {
      key: 'runtime-variants',
      label: t('adminRuntimeVariant.TabTitle'),
    },
    {
      key: 'runtime-variant-presets',
      label: t('adminRuntimeVariantPreset.TabTitle'),
    },
  ];

  return (
    <BAICard
      variant="borderless"
      activeTabKey={currentTab}
      onTabChange={onTabChange}
      tabList={tabItems}
    >
      <Suspense fallback={<BAISkeleton />}>
        {currentTab === 'deployments' && (
          <BAIErrorBoundary>
            {deploymentQueryRef ? (
              <AdminDeployment
                queryRef={deploymentQueryRef}
                onReload={reloadDeployments}
                tableSettings={{
                  columnOverrides: deploymentColumnOverrides,
                  onColumnOverridesChange: setDeploymentColumnOverrides,
                }}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'model-store-management' && (
          <BAIErrorBoundary>
            {modelCardQueryRef ? (
              <AdminModelCard
                queryRef={modelCardQueryRef}
                filter={modelCardUserFilter}
                onReload={reloadModelCards}
                tableSettings={{
                  columnOverrides: modelCardColumnOverrides,
                  onColumnOverridesChange: setModelCardColumnOverrides,
                }}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'prometheus-preset' && (
          <BAIErrorBoundary>
            {prometheusQueryRef ? (
              <AdminPrometheusPreset
                queryRef={prometheusQueryRef}
                onReload={reloadPrometheusPresets}
                tableSettings={{
                  columnOverrides: prometheusColumnOverrides,
                  onColumnOverridesChange: setPrometheusColumnOverrides,
                }}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'deployment-presets' && (
          <BAIErrorBoundary>
            {deploymentPresetQueryRef ? (
              <AdminDeploymentPreset
                queryRef={deploymentPresetQueryRef}
                onReload={reloadDeploymentPresets}
                tableSettings={{
                  columnOverrides: deploymentPresetColumnOverrides,
                  onColumnOverridesChange: setDeploymentPresetColumnOverrides,
                }}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'runtime-variants' && (
          <BAIErrorBoundary>
            {variantQueryRef ? (
              <AdminRuntimeVariantList
                queryRef={variantQueryRef}
                onReload={reloadRuntimeVariants}
                tableSettings={{
                  columnOverrides: variantColumnOverrides,
                  onColumnOverridesChange: setVariantColumnOverrides,
                }}
              />
            ) : (
              <BAISkeleton />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'runtime-variant-presets' && (
          <BAIErrorBoundary>
            {presetQueryRef ? (
              <AdminRuntimeVariantPreset
                queryRef={presetQueryRef}
                onReload={reloadRuntimeVariantPresets}
                tableSettings={{
                  columnOverrides: presetColumnOverrides,
                  onColumnOverridesChange: setPresetColumnOverrides,
                }}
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

export default AdminDeploymentPage;
