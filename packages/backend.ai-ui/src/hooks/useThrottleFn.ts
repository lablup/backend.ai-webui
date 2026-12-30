import { useLatest } from './internal/useLatest';
import * as _ from 'lodash-es';
import type { DebouncedFunc } from 'lodash-es';
import { useEffect, useState } from 'react';

/**
 * Throttled wrapper around a callback.
 *
 * Ported from ahooks (alibaba/hooks, MIT) — `useThrottleFn`, which delegates
 * to `lodash/throttle`. This port delegates to `lodash-es` (already a
 * dependency), so leading/trailing semantics are identical.
 */
export interface ThrottleOptions {
  /** Defaults to 1000ms, matching ahooks. */
  wait?: number;
  leading?: boolean;
  trailing?: boolean;
}

type AnyFn = (...args: any[]) => any;

// Annotated: the inferred `DebouncedFuncLeading` lives in `@types/lodash`, which this
// package cannot name in its declarations (TS2883 in `vite:dts`).
// eslint-disable-next-line bai/no-react-compiler-skip -- hands a ref to the throttled function it creates during render
function useThrottleFn<T extends AnyFn>(
  fn: T,
  options?: ThrottleOptions,
): {
  run: DebouncedFunc<(...args: Parameters<T>) => ReturnType<T>>;
  cancel: () => void;
  flush: () => ReturnType<T> | undefined;
} {
  const fnRef = useLatest(fn);
  const wait = options?.wait ?? 1000;

  // eslint-disable-next-line react-hooks/refs -- `fnRef` is only dereferenced when the wrapper actually fires, never during render.
  const [throttled] = useState(() =>
    _.throttle(
      (...args: Parameters<T>): ReturnType<T> => fnRef.current(...args),
      wait,
      options,
    ),
  );

  useEffect(() => {
    return () => {
      throttled.cancel();
    };
  }, [throttled]);

  return {
    run: throttled,
    cancel: throttled.cancel,
    flush: throttled.flush,
  };
}

export default useThrottleFn;
