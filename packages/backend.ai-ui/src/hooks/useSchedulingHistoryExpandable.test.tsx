import { useSchedulingHistoryExpandable } from './useSchedulingHistoryExpandable';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./useBAIi18n', () => ({
  useBAIi18n: () => ({ t: (key: string) => key }),
}));

const row = (id: string, result: 'SUCCESS' | 'FAILURE') => ({
  id,
  result,
  subSteps: [{}],
});

describe('useSchedulingHistoryExpandable', () => {
  it('returns to the mode on a refresh by default', () => {
    const { result, rerender } = renderHook(
      ({ rows }) => useSchedulingHistoryExpandable(rows),
      { initialProps: { rows: [row('a', 'SUCCESS'), row('b', 'FAILURE')] } },
    );
    expect(result.current.expandedRowKeys).toEqual(['b']);

    act(() => result.current.onExpandedRowsChange(['a', 'b']));
    rerender({
      rows: [row('c', 'SUCCESS'), row('a', 'SUCCESS'), row('b', 'FAILURE')],
    });

    expect(result.current.expandedRowKeys).toEqual(['b']);
  });

  it('keeps the rows the user opened or closed when asked to, and applies the mode to new rows', () => {
    const { result, rerender } = renderHook(
      ({ rows }) =>
        useSchedulingHistoryExpandable(rows, { keepsManualToggles: true }),
      { initialProps: { rows: [row('a', 'SUCCESS'), row('b', 'FAILURE')] } },
    );

    // The user opens the success row and closes the failed one.
    act(() => result.current.onExpandedRowsChange(['a']));
    rerender({
      rows: [row('c', 'FAILURE'), row('a', 'SUCCESS'), row('b', 'FAILURE')],
    });

    expect([...result.current.expandedRowKeys].sort()).toEqual(['a', 'c']);
  });
});
