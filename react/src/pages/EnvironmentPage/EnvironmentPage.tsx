/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ContainerRegistryListQuery as ContainerRegistryListQueryType,
  ContainerRegistryV2Filter,
  ContainerRegistryV2OrderBy,
} from '../../__generated__/ContainerRegistryListQuery.graphql';
import { ImageListQuery as ImageListQueryType } from '../../__generated__/ImageListQuery.graphql';
import { ResourcePresetListQuery as ResourcePresetListQueryType } from '../../__generated__/ResourcePresetListQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import ImageList, {
  availableImageSorterValues,
  DEFAULT_IMAGE_ORDER,
  filterByStatusesFor,
  IMAGE_LIST_DEFAULT_PAGE_SIZE,
  ImageListQuery,
} from '../../components/ImageList';
import { convertFirstOrderByToString, convertToOrderBy } from '../../helper';
import {
  useKeyedSnapshot,
  useLoadOnNavigation,
  useSuspendedBackendaiClient,
  useWebUILocation,
} from '../../hooks';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { toProjectContext } from '../../types/projectContext';
import ContainerRegistryList, {
  ALLOWED_PROJECT_PREVIEW_COUNT,
  CONTAINER_REGISTRY_LIST_DEFAULT_PAGE_SIZE,
  ContainerRegistryListQuery,
} from './components/ContainerRegistryList';
import ResourcePresetList, {
  availableResourcePresetSorterValues,
  ResourcePresetListQuery,
} from './components/ResourcePresetList';
import { BAISkeleton, BAICard, filterOutEmpty } from 'backend.ai-ui';
import { find, isEmpty } from 'lodash-es';
import {
  createLoader,
  parseAsInteger,
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useQueryLoader,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const tabParser = parseAsStringLiteral([
  'image',
  'preset',
  'registry',
]).withDefault('image');
const queryParsers = {
  tab: tabParser,
  project: parseAsString,
  filter: parseAsString,
  order: parseAsString,
  current: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger,
};
const loadSearch = createLoader(queryParsers);
const registryFilterParser = parseAsJson<ContainerRegistryV2Filter>(
  (value) => value as ContainerRegistryV2Filter,
);

type TabKey = typeof tabParser.defaultValue;
type TabSnapshot = {
  queryParams: {
    project: string | null;
    filter: string | null;
    order: string | null;
  };
  tablePaginationOption: { current: number; pageSize: number };
};

const defaultPageSizeOf = (tab: TabKey) =>
  tab === 'registry'
    ? CONTAINER_REGISTRY_LIST_DEFAULT_PAGE_SIZE
    : IMAGE_LIST_DEFAULT_PAGE_SIZE;

const defaultSnapshotOf = (tab: TabKey): TabSnapshot => ({
  queryParams: { project: null, filter: null, order: null },
  tablePaginationOption: {
    current: 1,
    pageSize: defaultPageSizeOf(tab),
  },
});

// QA2-A: folded the hand-inlined `Card` + `VStack` + `TabList` copy back onto
// `BAICard tabList`, which now renders the strip as the card's header chrome
// (full-bleed rail, tab label on the body inset). See `AgentSummaryPage`.
const EnvironmentPage = () => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();

  // ADR-0001 (FR-3415): this page operates above project scope, so the header
  // project selector is not mounted here. The project the image list narrows
  // to is an explicit, visible, URL-persisted choice instead of an ambient
  // read.
  //
  // There is deliberately NO default: seeding it (from the ambient project or
  // from "the first project") would reintroduce exactly the invisible-scope
  // bug this epic removes. With nothing picked the list is domain-wide, so the
  // project is a pure OPTIONAL FILTER — an absent param means "all projects of
  // the domain", never "nothing to show".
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

  const [imagesQueryRef, loadImagesQuery] =
    useQueryLoader<ImageListQueryType>(ImageListQuery);
  const [presetsQueryRef, loadPresetsQuery] =
    useQueryLoader<ResourcePresetListQueryType>(ResourcePresetListQuery);
  const [registriesQueryRef, loadRegistriesQuery] =
    useQueryLoader<ContainerRegistryListQueryType>(ContainerRegistryListQuery);

  const currentSnapshot: TabSnapshot = { queryParams, tablePaginationOption };
  const [currentTab, setCurrentTab, peekTabSnapshot] = useKeyedSnapshot<
    TabKey,
    TabSnapshot
  >(urlTab, currentSnapshot);

  // Same source the in-list selector reads (`disableDefaultFilter` -> all
  // projects of the domain, not just the ones the admin is a member of), so
  // the id in the URL resolves to exactly the option the user sees. An id that
  // no longer resolves (deleted project, hand-edited URL) narrows to `null` —
  // i.e. falls back to the domain-wide view — rather than silently scoping to
  // something else.
  const { groups } = useAccessibleProjects({
    domain: baiClient._config.domainName,
  });
  const projectOf = (projectId: string | null) =>
    toProjectContext(find(groups, (group) => group?.id === projectId) ?? {});
  const selectedProject = projectOf(queryParams.project);

  // `image_nodes(scope_id:)` is NON-NULL, so there is no "omit it" form. With
  // no project the list covers the caller's own domain, never `system:`, which
  // raises for an admin who belongs to zero projects. See ADR-0001.
  const imageScopeIdOf = (projectId?: string) =>
    projectId
      ? `project:${projectId}`
      : `domain:${baiClient._config.domainName}`;

  const loadTabQuery = (tab: TabKey, snapshot: TabSnapshot) => {
    const options = { fetchPolicy: 'store-and-network' } as const;
    const { project, filter, order } = snapshot.queryParams;
    const { current, pageSize } = snapshot.tablePaginationOption;
    const offset = current > 1 ? (current - 1) * pageSize : 0;
    if (tab === 'image') {
      loadImagesQuery(
        {
          scopeId: imageScopeIdOf(projectOf(project)?.id),
          filter: filter || undefined,
          filterByStatuses: filterByStatusesFor(filter ?? ''),
          first: pageSize,
          offset,
          order:
            find(availableImageSorterValues, (value) => value === order) ??
            DEFAULT_IMAGE_ORDER,
        },
        options,
      );
    } else if (tab === 'preset') {
      loadPresetsQuery(
        {
          filter: filter || undefined,
          order: find(
            availableResourcePresetSorterValues,
            (value) => value === order,
          ),
        },
        options,
      );
    } else {
      loadRegistriesQuery(
        {
          domain: baiClient._config.domainName,
          filter: filter ? registryFilterParser.parse(filter) : null,
          orderBy: convertToOrderBy<ContainerRegistryV2OrderBy>(order) ?? null,
          limit: pageSize,
          offset,
          allowedProjectPreviewCount: ALLOWED_PROJECT_PREVIEW_COUNT,
        },
        options,
      );
    }
  };

  const handleImagesReload = (
    variables: ImageListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadImagesQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === imagesQueryRef?.variables) return;
    const pageSize = variables.first ?? IMAGE_LIST_DEFAULT_PAGE_SIZE;
    setQueryParams({
      filter: variables.filter ?? null,
      order:
        variables.order === DEFAULT_IMAGE_ORDER
          ? null
          : (variables.order ?? null),
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize: pageSize === defaultPageSizeOf('image') ? null : pageSize,
    });
  };

  const handlePresetsReload = (
    variables: ResourcePresetListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadPresetsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === presetsQueryRef?.variables) return;
    setQueryParams({
      filter: variables.filter ?? null,
      order: variables.order ?? null,
    });
  };

  const handleRegistriesReload = (
    variables: ContainerRegistryListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => {
    loadRegistriesQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === registriesQueryRef?.variables) return;
    const pageSize =
      variables.limit ?? CONTAINER_REGISTRY_LIST_DEFAULT_PAGE_SIZE;
    setQueryParams({
      filter: isEmpty(variables.filter)
        ? null
        : JSON.stringify(variables.filter),
      order: convertFirstOrderByToString(variables.orderBy),
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize: pageSize === defaultPageSizeOf('registry') ? null : pageSize,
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
        const { current, pageSize } = snapshot.tablePaginationOption;
        setQueryParams(
          {
            tab,
            ...snapshot.queryParams,
            current,
            pageSize: pageSize === defaultPageSizeOf(tab) ? null : pageSize,
          },
          { history: 'push' },
        );
      }}
      tabList={filterOutEmpty([
        { key: 'image', label: t('environment.Images') },
        { key: 'preset', label: t('environment.ResourcePresets') },
        baiClient.is_superadmin && {
          key: 'registry',
          label: t('environment.Registries'),
        },
      ])}
    >
      <Suspense fallback={<BAISkeleton rows={4} />}>
        {currentTab === 'image' && (
          <BAIErrorBoundary>
            {/* The project NARROWS what this tab lists, so the selector is a
                content-scoped control: it belongs in the list's own filter
                row, not in the card header (see `.claude/rules/use-bai-card.md`).
                Clearing it writes `null`, which drops `?project=` from the URL
                and returns the list to the domain-wide scope. */}
            {imagesQueryRef ? (
              <ImageList
                queryRef={imagesQueryRef}
                onReload={handleImagesReload}
                project={selectedProject}
                onChangeProject={(project) => {
                  loadImagesQuery(
                    {
                      ...imagesQueryRef.variables,
                      scopeId: imageScopeIdOf(project?.id),
                    },
                    { fetchPolicy: 'store-and-network' },
                  );
                  setQueryParams({ project: project?.id ?? null });
                }}
              />
            ) : (
              <BAISkeleton rows={4} />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'preset' && (
          <BAIErrorBoundary>
            {/* Nothing on this tab is project-scoped: a resource preset has
                no project dimension in the manager at all (it is either global
                or bound to exactly one resource group), so there is no project
                choice to offer here — see ADR-0001. */}
            {presetsQueryRef ? (
              <ResourcePresetList
                queryRef={presetsQueryRef}
                onReload={handlePresetsReload}
              />
            ) : (
              <BAISkeleton rows={4} />
            )}
          </BAIErrorBoundary>
        )}
        {currentTab === 'registry' && (
          <BAIErrorBoundary>
            {registriesQueryRef ? (
              <ContainerRegistryList
                queryRef={registriesQueryRef}
                onReload={handleRegistriesReload}
              />
            ) : (
              <BAISkeleton rows={4} />
            )}
          </BAIErrorBoundary>
        )}
      </Suspense>
    </BAICard>
  );
};

export default EnvironmentPage;
