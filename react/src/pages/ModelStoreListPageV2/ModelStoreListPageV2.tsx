/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ModelStoreListPageV2Query,
  ScopedModelCardFilter,
} from '../../__generated__/ModelStoreListPageV2Query.graphql';
import { ModelStoreListPageV2_ModelCardFragment$key } from '../../__generated__/ModelStoreListPageV2_ModelCardFragment.graphql';
import ModelBrandIcon from '../../components/ModelBrandIcon';
import ModelCardDrawer from '../../components/ModelCardDrawer';
import {
  MODEL_STORE_FILTER_KEYS,
  sanitizeModelCardFilter,
} from '../../helper/modelCardFilter';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useModelStoreProject } from '../../hooks/useModelStoreProject';
import AuthorIcon from './components/AuthorIcon';
import WebMCPModelCardListTools from './components/WebMCPModelCardListTools';
import { Banner } from '@lablup/ui-common/Banner';
import { Card } from '@lablup/ui-common/Card';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Grid } from '@lablup/ui-common/Grid';
import { Pagination } from '@lablup/ui-common/Pagination';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAISelect,
  isValidUUID,
  useUpdatableState,
  BAITextHighlighter,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import {
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import React, { useDeferredValue, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

const SORT_VALUES = [
  'NAME_ASC',
  'NAME_DESC',
  'CREATED_AT_ASC',
  'CREATED_AT_DESC',
] as const;

type SortField = 'NAME' | 'CREATED_AT';
type SortDirection = 'ASC' | 'DESC';

const parseSortValue = (value: string) => {
  const parts = value.split('_');
  const direction = parts.pop() as SortDirection;
  const field = parts.join('_') as SortField;
  return { field, direction };
};

// Walk the filter tree (including AND/OR branches) and return the first
// name string-match value found (across iContains/iEquals/equals/contains),
// for use as a highlight keyword.
const NAME_KEYWORD_OPERATORS = [
  'iContains',
  'iEquals',
  'contains',
  'equals',
] as const;

const extractFirstNameKeyword = (
  filter: ScopedModelCardFilter | undefined,
): string => {
  if (!filter) return '';
  const name = filter.name;
  if (name) {
    for (const op of NAME_KEYWORD_OPERATORS) {
      const v = name[op];
      if (v) return v;
    }
  }
  const branches = [filter.AND, filter.OR];
  for (const branch of branches) {
    if (!branch) continue;
    const items = Array.isArray(branch) ? branch : [branch];
    for (const item of items) {
      const found = extractFirstNameKeyword(item);
      if (found) return found;
    }
  }
  return '';
};

const ModelCardV2Card: React.FC<{
  modelCardFrgmt: ModelStoreListPageV2_ModelCardFragment$key;
  searchKeyword?: string;
  onClick?: () => void;
}> = ({ modelCardFrgmt, searchKeyword, onClick }) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const modelCard = useFragment(
    graphql`
      fragment ModelStoreListPageV2_ModelCardFragment on ModelCard {
        name
        title
        task
        author
        updatedAt
        createdAt
        availablePresets(orderBy: [{ rank: ASC }], limit: 1) {
          totalCount
        }
      }
    `,
    modelCardFrgmt,
  );

  const hasNoPresets = modelCard.availablePresets.totalCount === 0;

  return (
    // PILOT-DECISION: antd `Card hoverable` (shadow-on-hover affordance) has
    // no direct Astryx prop equivalent (no `isHoverable`) — `cursor: pointer`
    // preserves the "this is clickable" affordance; the elevation change on
    // hover is dropped (simplicity policy).
    <Card
      onClick={onClick}
      padding={3}
      style={{
        height: '100%',
        cursor: 'pointer',
        opacity: hasNoPresets ? 0.5 : 1,
      }}
    >
      <BAIFlex direction="column" align="stretch" gap="xs">
        <BAIFlex direction="row" align="center" gap="xs">
          <ModelBrandIcon modelName={modelCard.name} />
          <Text weight="semibold" maxLines={1} style={{ flex: 1 }}>
            <BAITextHighlighter keyword={searchKeyword}>
              {modelCard.title || modelCard.name}
            </BAITextHighlighter>
          </Text>
        </BAIFlex>
        <BAIFlex direction="row" justify="between" wrap="wrap" gap="xs">
          <BAIFlex direction="row" wrap="wrap" gap="xs">
            {modelCard.task && <Token label={modelCard.task} />}
            {(modelCard.updatedAt || modelCard.createdAt) && (
              <Text
                color="secondary"
                style={{ fontSize: token('--font-size-sm') }}
              >
                {t('modelStore.RelativeTime', {
                  time: dayjs(
                    modelCard.updatedAt ?? modelCard.createdAt,
                  ).fromNow(),
                })}
              </Text>
            )}
          </BAIFlex>
          {modelCard.author && (
            <Text
              color="secondary"
              style={{
                fontSize: token('--font-size-sm'),
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <AuthorIcon
                author={modelCard.author}
                size={token('--font-size-sm')}
              />
              {modelCard.author}
            </Text>
          )}
        </BAIFlex>
      </BAIFlex>
    </Card>
  );
};

const ModelCardV2Grid: React.FC<{
  projectId: string;
  filter?: ScopedModelCardFilter;
  sortField: SortField;
  sortDirection: SortDirection;
  fetchKey: string;
  searchKeyword?: string;
  pageSize: number;
  offset: number;
  onTotalChange: (total: number) => void;
  onCardClick?: (id: string) => void;
  /** The grid still shows the previous view; reported by the WebMCP tools. */
  pending: boolean;
  /** The store's URL params, reported by the WebMCP tools. */
  viewParams: {
    filter: string | null;
    sort: string;
    current: number;
    pageSize: number;
  };
}> = ({
  projectId,
  filter,
  sortField,
  sortDirection,
  fetchKey,
  searchKeyword,
  pageSize,
  offset,
  onTotalChange,
  onCardClick,
  pending,
  viewParams,
}) => {
  'use memo';

  const { t } = useTranslation();

  // The store lists public cards only, whoever is looking; private ones live
  // on the admin page. The manager never applies the access level itself.
  const effectiveFilter: ScopedModelCardFilter = {
    AND: [{ accessLevel: { equals: 'PUBLIC' } }, ...(filter ? [filter] : [])],
  };

  const result = useLazyLoadQuery<ModelStoreListPageV2Query>(
    graphql`
      query ModelStoreListPageV2Query(
        $projectId: UUID!
        $filter: ScopedModelCardFilter
        $orderBy: [ModelCardOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        scopedModelCards(
          scope: { projectIds: [$projectId] }
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          totalCount
          items {
            id
            entityId
            ...ModelStoreListPageV2_ModelCardFragment
            ...WebMCPModelCardListToolsFragment
          }
        }
      }
    `,
    {
      projectId,
      filter: effectiveFilter,
      orderBy: [
        sortField === 'NAME'
          ? { name: sortDirection }
          : { createdAt: sortDirection },
      ],
      limit: pageSize,
      offset,
    },
    {
      fetchPolicy: 'store-and-network',
      fetchKey,
    },
  );

  const items = result.scopedModelCards.items;
  const total = result.scopedModelCards.totalCount;

  const onTotalChanged = useEffectEvent(() => {
    onTotalChange(total);
  });

  React.useEffect(() => {
    onTotalChanged();
  }, [total]);

  const webMCPTools = (
    <WebMCPModelCardListTools
      modelCardsFrgmt={items}
      page={pageSize > 0 ? Math.floor(offset / pageSize) + 1 : 1}
      pageSize={pageSize}
      total={total}
      pending={pending}
      viewParams={viewParams}
    />
  );

  if (items.length === 0) {
    return (
      <>
        {webMCPTools}
        <EmptyState title={t('modelStore.NoModelsFound')} />
      </>
    );
  }

  // PILOT-DECISION (ADR 0020 R1): identical recipe to
  // AIAgentPage's grid — `xs={24} sm={24} lg={12} xl={12} xxl={8} xxxl={6}`
  // first goes 2-up at `lg` (992px) -> `minWidth: 496`; `xxxl={6}` -> `max: 4`.
  return (
    <>
      {webMCPTools}
      <Grid columns={{ minWidth: 496, max: 4 }} gap={4}>
        {items.map((item) => (
          <ModelCardV2Card
            key={item.id}
            modelCardFrgmt={item}
            searchKeyword={searchKeyword}
            onClick={() => onCardClick?.(item.entityId)}
          />
        ))}
      </Grid>
    </>
  );
};

const ModelStoreListPageV2: React.FC = () => {
  'use memo';

  const { t } = useTranslation();
  const modelStoreProject = useModelStoreProject();

  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const deferredFetchKey = useDeferredValue(fetchKey);

  const [queryParams, setQueryParams] = useQueryStates(
    {
      sort: parseAsStringLiteral(SORT_VALUES).withDefault('CREATED_AT_DESC'),
      modelCard: parseAsString,
      filter: parseAsJson<ScopedModelCardFilter>(
        (value) => value as ScopedModelCardFilter,
      ),
    },
    { history: 'replace' },
  );

  const { field: sortField, direction: sortDirection } = parseSortValue(
    queryParams.sort,
  );

  // The URL may hold keys or values this screen no longer offers.
  const filter = React.useMemo(
    () => sanitizeModelCardFilter(queryParams.filter, MODEL_STORE_FILTER_KEYS),
    [queryParams.filter],
  );
  const deferredFilter = useDeferredValue(filter);
  const deferredSortField = useDeferredValue(sortField);
  const deferredSortDirection = useDeferredValue(sortDirection);
  const [total, setTotal] = React.useState(0);

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionStateOnSearchParam({
    current: 1,
    pageSize: 10,
  });

  const deferredLimit = useDeferredValue(baiPaginationOption.limit);
  const deferredOffset = useDeferredValue(baiPaginationOption.offset);

  // Drawer data is intentionally NOT fetched as part of the main list query
  // — the per-card drawer fragment (readme, all presets, vfolder metadata)
  // is heavy, and including it via `...ModelCardDrawerFragment` on every
  // edge multiplies the list-page payload. `ModelCardDrawer` owns its own
  // query and gates the fetch on `useDeferredValue(open)` so the network
  // only kicks in once the drawer actually commits to opening.
  const selectedModelCardId = queryParams.modelCard;
  const drawerOpen = !!selectedModelCardId;
  // A hand-edited `?modelCard=` must not reach the `UUID!` query variable.
  const validModelCardId =
    selectedModelCardId && isValidUUID(selectedModelCardId)
      ? selectedModelCardId
      : undefined;

  const isPendingPage =
    deferredLimit !== baiPaginationOption.limit ||
    deferredOffset !== baiPaginationOption.offset;
  const isPendingSort =
    deferredSortField !== sortField || deferredSortDirection !== sortDirection;
  const isPendingFilter = deferredFilter !== filter;
  const isPendingRefetch = deferredFetchKey !== fetchKey;
  const isPending =
    isPendingSort || isPendingRefetch || isPendingPage || isPendingFilter;

  const sortOptions = [
    {
      value: 'NAME_ASC' as const,
      label: t('modelStore.SortByNameAsc'),
    },
    {
      value: 'NAME_DESC' as const,
      label: t('modelStore.SortByNameDesc'),
    },
    {
      value: 'CREATED_AT_ASC' as const,
      label: t('modelStore.SortByCreatedAtAsc'),
    },
    {
      value: 'CREATED_AT_DESC' as const,
      label: t('modelStore.SortByCreatedAtDesc'),
    },
  ];

  if (!modelStoreProject.id) {
    return (
      <Banner
        role="alert"
        status="error"
        title={t('modelStore.ProjectNotFound')}
        description={t('modelStore.ProjectNotFoundDescription')}
      />
    );
  }

  const searchKeyword = extractFirstNameKeyword(filter);

  return (
    <BAIFlex direction="column" align="stretch" justify="center" gap="lg">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm" align="start" style={{ flexShrink: 1 }} wrap="wrap">
          <BAIGraphQLPropertyFilter<ScopedModelCardFilter>
            combinationMode="AND"
            value={filter}
            onChange={(value) => {
              setQueryParams({ filter: value ?? null });
              setTablePaginationOption({ current: 1 });
            }}
            filterProperties={[
              {
                key: 'name',
                propertyLabel: t('modelStore.ModelName'),
                type: 'string',
              },
              // NOTE(FR-3120): the domain filter is intentionally NOT exposed to
              // end users on the Model Store list. The list is already scoped to
              // the current domain's MODEL_STORE project via `scope.projectId`,
              // so it only ever shows cards available in that project — a
              // user-facing domain (or project) filter is redundant here.
              // TODO(needs-backend): the model card filter has no storage
              // volume key, so the storage host filter is gone.
            ]}
          />
          <BAISelect
            style={{ minWidth: 180 }}
            value={queryParams.sort}
            onChange={(value) => {
              setQueryParams({ sort: value });
              setTablePaginationOption({ current: 1 });
            }}
            options={sortOptions}
          />
        </BAIFlex>
        <BAIFetchKeyButton
          loading={isPendingRefetch}
          value={fetchKey}
          onChange={(newFetchKey) => {
            updateFetchKey(newFetchKey);
          }}
        />
      </BAIFlex>
      <div
        style={{
          opacity: isPending ? 0.5 : 1,
          transition: 'opacity 0.2s',
          pointerEvents: isPending ? 'none' : undefined,
        }}
      >
        <ModelCardV2Grid
          projectId={modelStoreProject.id}
          filter={deferredFilter}
          sortField={deferredSortField}
          sortDirection={deferredSortDirection}
          fetchKey={deferredFetchKey}
          searchKeyword={searchKeyword}
          pageSize={deferredLimit}
          offset={deferredOffset}
          onTotalChange={setTotal}
          onCardClick={(id) => {
            setQueryParams({ modelCard: id });
          }}
          pending={isPendingPage || isPendingSort || isPendingFilter}
          viewParams={{
            filter: filter ? JSON.stringify(filter) : null,
            sort: queryParams.sort,
            current: tablePaginationOption.current,
            pageSize: tablePaginationOption.pageSize,
          }}
        />
      </div>
      {total > 0 && (
        // PILOT-DECISION: antd's `ConfigProvider` Pagination component-token
        // override (transparent item background) has no equivalent — Astryx
        // `Pagination` has no per-instance background token (MAPPING.md §5.6
        // notes Astryx theming is semantic-key, not per-call-site CSS).
        // `variant="count"` replaces `showTotal` (ticket-19 idiom, see
        // ImageInstallModal).
        <BAIFlex justify="end" gap="xs">
          <Pagination
            size="sm"
            variant="count"
            pageSizeOptions={[10, 20, 50]}
            onPageSizeChange={(pageSize) => {
              setTablePaginationOption({ pageSize });
            }}
            page={tablePaginationOption.current}
            pageSize={tablePaginationOption.pageSize}
            totalItems={total}
            onChange={(page) => {
              setTablePaginationOption({ current: page });
            }}
          />
        </BAIFlex>
      )}

      <ModelCardDrawer
        modelCardId={validModelCardId}
        open={drawerOpen}
        onClose={() => {
          setQueryParams({ modelCard: null });
        }}
      />
    </BAIFlex>
  );
};

export default ModelStoreListPageV2;
