import { useEventNotStable } from './useEventNotStable';
import * as _ from 'lodash-es';
import { useState, useTransition, useMemo, useRef, useEffect } from 'react';
import { GraphQLTaggedNode, useLazyLoadQuery } from 'react-relay';
import { OperationType } from 'relay-runtime';

type extraOptions<Result, ItemType> = {
  getItem: (result: Result) => any;
  getTotal: (result: Result) => number | undefined;
  getId: (item: ItemType) => string | undefined | null;
};

type OffsetPage<ItemType> = {
  readonly items: ReadonlyArray<ItemType>;
  readonly totalCount: number;
};

type OffsetPageOptions<Result, ItemType> = {
  /** The v2 `<X>Page` of the result, e.g. `(r) => r.adminDomains`. */
  getPage: (result: Result) => OffsetPage<ItemType> | null | undefined;
  /** Defaults to the item's `id`. Items with no id are never deduplicated. */
  getId?: (item: ItemType) => string | undefined | null;
};

/**
 * @deprecated Reads the items and the total through two getters. Use
 * `useLazyOffsetPageQuery` for a v2 `<X>Page` (`items`, `totalCount`).
 */
export function useLazyPaginatedQuery<
  T extends OperationType & {
    variables: { limit: number; offset: number };
  },
  ItemType,
>(
  query: GraphQLTaggedNode,
  initialPaginationVariables: Pick<T['variables'], 'limit'>,
  otherVariables: Omit<Partial<T['variables']>, 'limit' | 'offset'>,
  options: Parameters<typeof useLazyLoadQuery<T>>[2],
  { getItem, getId, getTotal }: extraOptions<T['response'], ItemType>,
) {
  return useLazyOffsetPageQuery<T, ItemType>(
    query,
    initialPaginationVariables,
    otherVariables,
    options,
    {
      getPage: (result) => {
        const items = getItem(result);
        return items
          ? { items, totalCount: getTotal(result) as number }
          : undefined;
      },
      getId,
    },
  );
}

/**
 * Loads a v2 `<X>Page` with `limit` and `offset`, and appends each next page
 * to the items already loaded (select, "load more").
 */
export function useLazyOffsetPageQuery<
  T extends OperationType & {
    variables: { limit: number; offset: number };
  },
  ItemType,
>(
  query: GraphQLTaggedNode,
  initialPaginationVariables: Pick<T['variables'], 'limit'>,
  otherVariables: Omit<Partial<T['variables']>, 'limit' | 'offset'>,
  options: Parameters<typeof useLazyLoadQuery<T>>[2],
  {
    getPage,
    getId = (item) => (item as { id?: string | null } | null)?.id,
  }: OffsetPageOptions<T['response'], ItemType>,
) {
  const previousResult = useRef<ItemType[]>([]);
  const [isLoadingNext, startLoadingNextTransition] = useTransition();

  // limit doesn't change after the first render
  const [limit] = useState(initialPaginationVariables.limit);
  const [offset, setOffset] = useState(0);

  const fetchKey = options?.fetchKey;
  const previousQueryKeyRef = useRef({ otherVariables, fetchKey });

  const isNewQuery = !_.isEqual(
    // eslint-disable-next-line react-hooks/refs -- render-phase previous-page tracking kept per review
    previousQueryKeyRef.current,
    { otherVariables, fetchKey },
  );
  const currentOffset = isNewQuery ? 0 : offset;

  // Fetch the initial data using useLazyLoadQuery
  const result = useLazyLoadQuery<T>(
    query,
    {
      limit: isNewQuery ? initialPaginationVariables.limit : limit,
      offset: currentOffset,
      ...otherVariables,
    },
    options,
  );

  const page = getPage(result);

  const data = useMemo(() => {
    const items = page?.items;
    if (isNewQuery) {
      // eslint-disable-next-line react-hooks/refs -- render-phase previous-page tracking kept per review
      previousResult.current = [];
    }
    if (!items) return undefined;
    const seenIds = new Set<string>();
    // eslint-disable-next-line react-hooks/refs -- render-phase previous-page tracking kept per review
    return _.filter([...previousResult.current, ...items], (item) => {
      const id = getId(item);
      if (_.isNil(id)) return true;
      if (seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const hasNext = currentOffset + limit < (page?.totalCount as number);

  const loadNext = useEventNotStable(() => {
    if (isLoadingNext || !hasNext) return;
    previousResult.current = data || [];
    startLoadingNextTransition(() => {
      const nextOffset = currentOffset + limit;
      setOffset(nextOffset);
    });
  });

  useEffect(() => {
    // Reset the offset when otherVariables or fetchKey change after success rendering
    if (isNewQuery) {
      previousQueryKeyRef.current = { otherVariables, fetchKey };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- offset reset on variable change kept per review
      setOffset(0);
    }
  }, [isNewQuery, otherVariables, fetchKey]);

  return {
    paginationData: data,
    result,
    loadNext,
    hasNext,
    isLoadingNext,
  };
}
