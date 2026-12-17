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
    expect(result.current.bulkErrorModalProps.idKey).toBe('failureRowKey');
    expect(result.current.bulkErrorModalProps.dataSource).toEqual([
      { id: 'u1', message: 'not found', failureRowKey: 'u1' },
      { id: 'u2', message: 'forbidden', failureRowKey: 'u2' },
    ]);
  });

  it('keeps a key field of the failure itself', () => {
    type LabelFailure = {
      entityType: string;
      entityId: string;
      key: string;
      message: string;
    };
    const { result } = renderHook(() =>
      usePartialBulkFailures<LabelFailure>(
        (failure) => `${failure.entityId}:${failure.key}`,
      ),
    );
    act(() => {
      result.current.report([
        { entityType: 'user', entityId: 'u1', key: 'team', message: 'taken' },
      ]);
    });
    expect(result.current.bulkErrorModalProps.dataSource).toEqual([
      {
        entityType: 'user',
        entityId: 'u1',
        key: 'team',
        message: 'taken',
        failureRowKey: 'u1:team',
      },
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
