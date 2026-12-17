/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// import { offset_to_cursor } from "../helper";
import { convertToV2OrderBy, type OrderByField } from '../helper';
import { LazyLoadQueryOptions } from '../helper/types';
import {
  INITIAL_FETCH_KEY,
  toV2GraphQLFilter,
  useFetchKey,
  type V2GraphQLFilter,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsJson,
  parseAsString,
  useQueryStates,
} from 'nuqs';
import type React from 'react';
import { useDeferredValue, useMemo, useState } from 'react';
import {
  fetchQuery,
  GraphQLTaggedNode,
  useRelayEnvironment,
} from 'react-relay';

/**
 * A table sort descriptor: which column, which direction.
 *
 * Was `Pick<SorterResult<any>, 'field' | 'order'>` from
 * `antd/lib/table/interface` — a type-only import, so it shipped nothing, but
 * it kept this module (a 388-file taint hub) inside the import-graph gate's
 * antd-reachable set and kept antd required for `tsc`. The two picked members
 * are restated here verbatim; `BAITable` is the only producer and consumer.
 */
export interface SorterInterface {
  field?: React.Key | readonly React.Key[];
  order?: 'ascend' | 'descend' | null;
}

export const antdSorterResultToOrder = (
  sorter: SorterInterface | SorterInterface[],
) => {
  const sorterArray = _.castArray(sorter).filter((s) => s.field);

  return _.filter(
    _.map(sorterArray, (s) =>
      _.isNull(s.order)
        ? undefined
        : `${_.snakeCase(s.field as string).toUpperCase()}_${
            s.order === 'ascend' ? 'ASC' : 'DESC'
          }`,
    ),
  );
};

export const orderToAntdSorterResult = (order: string[]) => {
  return _.map(order, (o) => {
    const names = o.split('_');
    const orderKey = names.pop();
    const field = _.camelCase(names.join('_'));
    return {
      field,
      order: (orderKey === 'ASC' ? 'ascend' : 'descend') as
        'ascend' | 'descend' | null,
    };
  });
};

export const getSortOrderByName = (order: string[], name: string) => {
  const sorterResult = orderToAntdSorterResult(order);
  const sorter = _.find(sorterResult, (s) => s.field === name);
  return sorter?.order;
};

export const useRelayPaginationQueryOptions = <
  // Q, N,
  O,
  F,
>({
  query,
  defaultVariables,
  getVariables = ({ pageSize, order, filter }) => {
    return {
      first: pageSize,
      //   after: page > 1 ? offset_to_cursor((page - 1) * pageSize - 1) : undefined,
      order: order,
      filter: filter,
    };
  },
}: {
  query: GraphQLTaggedNode;
  defaultVariables: {
    page: number;
    pageSize: number;
    order: O[];
    filter?: F;
    // sorter?: SorterResult<N>[];
  };
  getVariables?: (params: {
    page: number;
    pageSize: number;
    order: O[];
    filter?: F;
  }) => any;
}) => {
  const [isPending, setIsPending] = useState(false);

  const [params, setParams] = useQueryStates(
    {
      page: parseAsInteger,
      pageSize: parseAsInteger,
      order: parseAsArrayOf(parseAsString),
      filter: parseAsJson<F>((value) => value as F),
    },
    {
      history: 'replace',
    },
  );

  const page = params.page || defaultVariables.page;
  const pageSize = params.pageSize || defaultVariables.pageSize;
  //TODO: not use as
  const order = (params.order || defaultVariables.order) as O[];
  const filter = (params.filter || defaultVariables.filter) as F;

  const relayEnvironment = useRelayEnvironment();

  const [refreshedQueryOptions, setRefreshedQueryOptions] =
    useState<LazyLoadQueryOptions>({
      fetchKey: 0,
      fetchPolicy: 'store-and-network',
    });

  const prevLocationRef = window.location.href;
  const refresh = (
    newPage: number = defaultVariables.page,
    newPageSize: number = defaultVariables.pageSize,
    // sorter: SorterResult<N>[],
    newOrder: O[] = defaultVariables.order,
    newFilter: F | undefined = defaultVariables.filter,
    options?: {
      withoutPendingStatus: boolean;
    },
  ) => {
    if (options?.withoutPendingStatus !== true) {
      setIsPending(true);
    }
    fetchQuery<any>(
      relayEnvironment,
      query,
      getVariables({
        page: newPage,
        pageSize: newPageSize,
        order: newOrder,
        filter: newFilter,
      }),
    ).subscribe({
      complete: () => {
        if (window.location.href !== prevLocationRef) return;
        setIsPending(false);
        setParams({
          page: newPage,
          pageSize: newPageSize,
          order: newOrder as string[], // TODO: not use as []
          // nuqs skips `undefined` in partial updates; `null` removes the key,
          // matching the legacy clearing behavior when refreshing to defaults.
          filter: newFilter ?? null,
        });
        setRefreshedQueryOptions((prev) => ({
          ...prev,
          fetchPolicy: 'store-only',
          fetchKey: new Date().toISOString(),
        }));
      },
    });
  };

  const variables = getVariables({
    page,
    pageSize,
    order,
    filter,
  });

  return [
    {
      refreshedQueryOptions,
      page,
      pageSize,
      order,
      isPending,
      variables,
      filter,
      //   after: page > 1 ? offset_to_cursor((page - 1) * pageSize - 1) : undefined,
    },
    {
      refresh,
    },
  ] as const;
};

export const useBAIPaginationQueryOptions = ({
  query,
  defaultVariables,
  getVariables = ({ page, pageSize, order, filter }) => {
    return {
      limit: pageSize,
      offset: page > 1 ? (page - 1) * pageSize : 0,
      filter: filter,
      order: order,
    };
  },
}: {
  query: GraphQLTaggedNode;
  defaultVariables: {
    page: number;
    pageSize: number;
    order?: string;
    filter?: string;
  };
  getVariables?: (params: {
    page: number;
    pageSize: number;
    order?: string;
    filter?: string;
  }) => any;
}) => {
  const [params, setParams] = useQueryStates(
    {
      page: parseAsInteger,
      pageSize: parseAsInteger,
      filter: parseAsString,
      order: parseAsString,
    },
    {
      history: 'replace',
    },
  );
  const page = params.page || defaultVariables.page;
  const pageSize = params.pageSize || defaultVariables.pageSize;
  const order = params.order || defaultVariables.order;
  const filter = params.filter || defaultVariables.filter;

  const relayEnvironment = useRelayEnvironment();

  const [refreshedQueryOptions, setRefreshedQueryOptions] =
    useState<LazyLoadQueryOptions>({
      fetchKey: 0,
      fetchPolicy: 'store-and-network',
    });

  const prevLocationRef = window.location.href;
  const refresh = (
    newPage: number = defaultVariables.page,
    newPageSize: number = defaultVariables.pageSize,
    newOrder: string | undefined = defaultVariables.order,
    newFilter: string | undefined = defaultVariables.filter,
  ) => {
    fetchQuery<any>(
      relayEnvironment,
      query,
      getVariables({
        page: newPage,
        pageSize: newPageSize,
        order: newOrder,
        filter: newFilter,
      }),
    ).subscribe({
      complete: () => {
        if (window.location.href !== prevLocationRef) return;
        setParams({
          page: newPage,
          pageSize: newPageSize,
          // `null` removes the key (nuqs skips `undefined`), so refreshing
          // back to defaults clears stale order/filter from the URL.
          order: newOrder ?? null,
          filter: newFilter ?? null,
        });
        setRefreshedQueryOptions((prev) => ({
          ...prev,
          fetchPolicy: 'store-only',
          fetchKey: new Date().toISOString(),
        }));
      },
    });
  };

  const variables = getVariables({
    page,
    pageSize,
    order,
    filter,
  });

  return [
    {
      refreshedQueryOptions,
      page,
      pageSize,
      order,
      variables,
      filter,
    },
    {
      refresh,
    },
  ] as const;
};

interface BAIPaginationOption {
  limit: number;
  offset: number;
  first?: number;
  // filter?: string;
  // order?: string;
}

interface AntdBasicPaginationOption {
  pageSize: number;
  current: number;
}

interface InitialPaginationOption
  extends
    AntdBasicPaginationOption,
    Omit<BAIPaginationOption, 'limit' | 'offset'> {}

interface BAIPaginationOptionState {
  baiPaginationOption: BAIPaginationOption;
  tablePaginationOption: AntdBasicPaginationOption;
  setTablePaginationOption: (
    pagination: Partial<AntdBasicPaginationOption>,
  ) => void;
}

/**
 * @deprecated Returns `first` next to `offset`. Use `useBAIOffsetPageState`
 * for a v2 `<X>Page` field.
 */
export const useBAIPaginationOptionState = (
  initialOptions: InitialPaginationOption,
): BAIPaginationOptionState => {
  const [options, setOptions] =
    useState<AntdBasicPaginationOption>(initialOptions);

  const { pageSize, current } = options;
  return useMemo<BAIPaginationOptionState>(() => {
    return {
      baiPaginationOption: {
        limit: pageSize,
        first: pageSize,
        offset: current > 1 ? (current - 1) * pageSize : 0,
      },
      tablePaginationOption: {
        pageSize: pageSize,
        current: current,
      },
      setTablePaginationOption: (pagination) => {
        if (
          !_.isEqual(pagination, {
            pageSize,
            current,
          })
        ) {
          setOptions((current) => ({
            ...current,
            ...pagination,
          }));
        }
      },
    };
  }, [pageSize, current]);
};

/**
 * @deprecated Returns `first` next to `offset`. Use
 * `useBAIOffsetPageStateOnSearchParam` for a v2 `<X>Page` field.
 */
export const useBAIPaginationOptionStateOnSearchParam = (
  initialOptions: InitialPaginationOption,
): BAIPaginationOptionState => {
  'use memo';
  const [{ pageSize, current }, setQueryParams] = useQueryStates(
    {
      current: parseAsInteger.withDefault(initialOptions.current),
      pageSize: parseAsInteger.withDefault(initialOptions.pageSize),
    },
    {
      history: 'replace',
    },
  );

  return {
    baiPaginationOption: {
      limit: pageSize,
      first: pageSize,
      offset: current > 1 ? (current - 1) * pageSize : 0,
    },
    tablePaginationOption: {
      pageSize: pageSize,
      current: current,
    },
    setTablePaginationOption: (
      pagination: Partial<AntdBasicPaginationOption> | null,
    ) => {
      if (
        !_.isEqual(pagination, {
          pageSize,
          current,
        })
      ) {
        setQueryParams(pagination);
      }
    },
  };
};

interface BAIOffsetPageInitialOption<TOrderBy> {
  pageSize: number;
  current?: number;
  /** UI order string, e.g. `-createdAt`. */
  order?: string;
  /**
   * The v2 OrderBy fields the list sorts by. A stored order on another field
   * falls back to `order`.
   */
  orderFields: ReadonlyArray<OrderByField<TOrderBy>>;
  orderFieldNameMap?: Record<string, OrderByField<TOrderBy>>;
}

export interface BAIOffsetPageVariables<TFilter, TOrderBy> {
  limit: number;
  offset: number;
  filter?: TFilter;
  orderBy?: ReadonlyArray<TOrderBy>;
}

export interface BAIOffsetPageState<TFilter, TOrderBy> {
  /** `limit`, `offset`, `filter` and `orderBy` of a v2 `<X>Page` field. */
  variables: BAIOffsetPageVariables<TFilter, TOrderBy>;
  tablePaginationOption: AntdBasicPaginationOption;
  setTablePaginationOption: (
    pagination: Partial<AntdBasicPaginationOption>,
  ) => void;
  order: string | undefined;
  /** Sets the order and returns to the first page. */
  setOrder: (order: string | null | undefined) => void;
  filter: TFilter | undefined;
  /** Sets the filter and returns to the first page. */
  setFilter: (filter: TFilter | null | undefined) => void;
  fetchKey: string;
  updateFetchKey: (newValue?: string) => void;
  /**
   * The deferred fetchKey with `store-and-network` on the first load and
   * `network-only` after `updateFetchKey`.
   */
  queryOptions: {
    fetchKey: string;
    fetchPolicy: 'store-and-network' | 'network-only';
  };
}

interface OffsetPageValues {
  current: number;
  pageSize: number;
  order: string | null | undefined;
  filter: V2GraphQLFilter | null | undefined;
}

const useOffsetPageState = <TFilter extends V2GraphQLFilter, TOrderBy>(
  values: OffsetPageValues,
  setValues: (values: Partial<OffsetPageValues>) => void,
  initialOptions: BAIOffsetPageInitialOption<TOrderBy>,
): BAIOffsetPageState<TFilter, TOrderBy> => {
  'use memo';
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);
  const { current, pageSize } = values;
  const toOrderBy = (value: string | null | undefined) =>
    convertToV2OrderBy<TOrderBy & object>(
      value,
      initialOptions.orderFieldNameMap as Record<
        string,
        OrderByField<TOrderBy & object>
      >,
    );
  const storedOrderBy = toOrderBy(values.order);
  const isSortable = _.every(storedOrderBy, (entry) =>
    _.every(_.keys(entry), (key) =>
      _.includes(initialOptions.orderFields, key),
    ),
  );
  const order =
    values.order && isSortable ? values.order : initialOptions.order;
  const filter = toV2GraphQLFilter<TFilter>(values.filter);

  return {
    variables: {
      limit: pageSize,
      offset: current > 1 ? (current - 1) * pageSize : 0,
      filter,
      orderBy: toOrderBy(order),
    },
    tablePaginationOption: { pageSize, current },
    setTablePaginationOption: (pagination) => {
      if (!_.isMatch({ pageSize, current }, pagination)) {
        setValues(pagination);
      }
    },
    order,
    setOrder: (nextOrder) => setValues({ order: nextOrder, current: 1 }),
    filter,
    setFilter: (nextFilter) =>
      setValues({ filter: toV2GraphQLFilter(nextFilter), current: 1 }),
    fetchKey,
    updateFetchKey,
    queryOptions: {
      fetchKey: deferredFetchKey,
      fetchPolicy:
        deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
    },
  };
};

/** Offset page state of a v2 `<X>Page` field, kept in component state. */
export const useBAIOffsetPageState = <
  TFilter extends V2GraphQLFilter = V2GraphQLFilter,
  TOrderBy = object,
>(
  initialOptions: BAIOffsetPageInitialOption<TOrderBy>,
): BAIOffsetPageState<TFilter, TOrderBy> => {
  'use memo';
  const [values, setValues] = useState<OffsetPageValues>({
    current: initialOptions.current ?? 1,
    pageSize: initialOptions.pageSize,
    order: undefined,
    filter: undefined,
  });
  return useOffsetPageState<TFilter, TOrderBy>(
    values,
    (next) => setValues((prev) => ({ ...prev, ...next })),
    initialOptions,
  );
};

/**
 * Offset page state of a v2 `<X>Page` field, kept in the URL (`current`,
 * `pageSize`, `order`, `filter`). A stored filter is read in the v2 shape.
 */
export const useBAIOffsetPageStateOnSearchParam = <
  TFilter extends V2GraphQLFilter = V2GraphQLFilter,
  TOrderBy = object,
>(
  initialOptions: BAIOffsetPageInitialOption<TOrderBy>,
): BAIOffsetPageState<TFilter, TOrderBy> => {
  'use memo';
  const [values, setQueryParams] = useQueryStates(
    {
      current: parseAsInteger.withDefault(initialOptions.current ?? 1),
      pageSize: parseAsInteger.withDefault(initialOptions.pageSize),
      order: parseAsString,
      filter: parseAsJson<V2GraphQLFilter>((value) => value as V2GraphQLFilter),
    },
    {
      history: 'replace',
    },
  );
  return useOffsetPageState<TFilter, TOrderBy>(
    values,
    // `null` removes the key; nuqs skips `undefined`.
    (next) =>
      setQueryParams(
        _.mapValues(next, (value) => value ?? null) as Parameters<
          typeof setQueryParams
        >[0],
      ),
    initialOptions,
  );
};
