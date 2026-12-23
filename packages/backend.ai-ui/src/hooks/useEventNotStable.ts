import { useCallback, useLayoutEffect, useRef } from 'react';

export function useEventNotStable<Args extends unknown[], Return>(
  handler: (...args: Args) => Return,
) {
  const handlerRef = useRef<typeof handler>(handler);

  // In a real implementation, this would run before layout effects
  useLayoutEffect(() => {
    handlerRef.current = handler;
  });

  // @ts-ignore
  // eslint-disable-next-line bai/no-manual-memoization -- this hook's contract is one function identity for the component's lifetime
  return useCallback((...args: Args) => {
    // In a real implementation, this would throw if called during render
    const fn = handlerRef.current;
    return fn(...args);
  }, []);
}
