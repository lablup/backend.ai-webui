import { usePartialBulkFailures } from './usePartialBulkFailures';
import { act, renderHook } from '@testing-library/react';

type Failure = { id: string; message: string };

describe('usePartialBulkFailures', () => {
  it('starts closed with no failures', () => {
    const { result } = renderHook(() =>
      usePartialBulkFailures<Failure>((failure) => failure.id),
    );
    expect(result.current.hasFailures).toBe(false);
    expect(result.current.bulkErrorModalProps.open).toBe(false);
    expect(result.current.bulkErrorModalProps.dataSource).toEqual([]);
  });

  it('opens the modal with one keyed row per failed item', () => {
    const { result } = renderHook(() =>
      usePartialBulkFailures<Failure>((failure) => failure.id),
    );
    let reported = false;
    act(() => {
      reported = result.current.report([
        { id: 'u1', message: 'not found' },
        { id: 'u2', message: 'forbidden' },
      ]);
    });
    expect(reported).toBe(true);
    expect(result.current.bulkErrorModalProps.open).toBe(true);
    expect(result.current.bulkErrorModalProps.dataSource).toEqual([
      { id: 'u1', message: 'not found', key: 'u1' },
      { id: 'u2', message: 'forbidden', key: 'u2' },
    ]);
  });

  it('stays closed when nothing failed', () => {
    const { result } = renderHook(() =>
      usePartialBulkFailures<Failure>((failure) => failure.id),
    );
    let reported = true;
    act(() => {
      reported = result.current.report([]);
    });
    expect(reported).toBe(false);
    expect(result.current.bulkErrorModalProps.open).toBe(false);
  });

  it('clears the failures when the modal closes', () => {
    const { result } = renderHook(() =>
      usePartialBulkFailures<Failure>((failure) => failure.id),
    );
    act(() => {
      result.current.report([{ id: 'u1', message: 'not found' }]);
    });
    act(() => {
      result.current.bulkErrorModalProps.onRequestClose();
    });
    expect(result.current.hasFailures).toBe(false);
    expect(result.current.failures).toEqual([]);
  });
});
