/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEventWhileMounted } from '.';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('useEventWhileMounted', () => {
  it('runs the latest handler from a callback captured earlier, and nothing after unmount', () => {
    const reload = vi.fn();
    const { result, rerender, unmount } = renderHook(
      ({ filter }) => useEventWhileMounted(() => reload(filter)),
      { initialProps: { filter: 'python' }, reactStrictMode: true },
    );
    const capturedBeforeChange = result.current;

    rerender({ filter: 'r' });
    capturedBeforeChange();
    expect(reload.mock.calls).toEqual([['r']]);

    unmount();
    capturedBeforeChange();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
