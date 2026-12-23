/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEffect, useEffectEvent } from 'react';

/**
 * Moves an offset paged list whose page lies past the end (its rows were purged)
 * to the last page. `totalCount` counts only once `isStale` is false.
 */
export const useLastPageFallback = ({
  current,
  pageSize,
  totalCount,
  isStale,
  onChangePage,
}: {
  current: number;
  pageSize: number;
  totalCount: number;
  isStale: boolean;
  onChangePage: (page: number) => void;
}) => {
  'use memo';
  const lastPage = Math.max(1, Math.ceil(totalCount / pageSize));
  const isPastEnd = !isStale && current > lastPage;
  const changePage = useEffectEvent(onChangePage);
  useEffect(() => {
    if (isPastEnd) changePage(lastPage);
  }, [isPastEnd, lastPage]);
};
