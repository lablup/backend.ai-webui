/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DependencyList, useEffect, useMemo, useRef, useState } from 'react';

// eslint-disable-next-line bai/no-react-compiler-skip -- forwards the caller's dependency list
export const useMemoWithPrevious = <T,>(
  factory: () => T,
  deps: DependencyList,
  { initialPrev }: { initialPrev?: T } | undefined = {},
) => {
  const prevRef = useRef(initialPrev);
  const [prevResetKey, setPrevResetKey] = useState({});

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo, bai/no-manual-memoization -- the caller passes the dependency list
  const current = useMemo(factory, deps);
  // eslint-disable-next-line bai/no-manual-memoization -- reads a ref, keyed by the caller's dependency list
  const memoizedPrev = useMemo(() => {
    return prevRef.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo -- the caller passes the dependency list; `prevResetKey` re-reads the ref after a reset
  }, [...deps, prevResetKey]);

  useEffect(() => {
    prevRef.current = current;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller passes the dependency list
  }, deps);

  return [
    {
      previous: memoizedPrev,
      current: current,
    },
    {
      resetPrevious: () => {
        prevRef.current = initialPrev;
        setPrevResetKey({});
      },
    },
  ] as const;
};
