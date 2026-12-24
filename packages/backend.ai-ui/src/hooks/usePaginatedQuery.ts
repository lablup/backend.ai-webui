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
  const previousResult = useRef<T['response'][]>([]);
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

  // eslint-disable-next-line bai/no-manual-memoization -- reads and resets a ref; must run only when `result` changes
  const data = useMemo(() => {
    const items = getItem(result);
    if (isNewQuery) {
      // eslint-disable-next-line react-hooks/refs -- render-phase previous-page tracking kept per review
      previousResult.current = [];
    }
    return items
      ? _.uniqBy([...previousResult.current, ...items], getId) // eslint-disable-line react-hooks/refs
      : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const hasNext = currentOffset + limit < (getTotal(result) as number);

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
