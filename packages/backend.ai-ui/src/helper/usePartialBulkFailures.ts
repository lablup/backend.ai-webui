import { useState } from 'react';

/** Every v2 partial bulk failure type carries the reason in `message`. */
export type PartialBulkFailureItem = { readonly message: string };

export type PartialBulkFailureRow<TFailure extends PartialBulkFailureItem> =
  TFailure & { key: string };

/**
 * Holds the `failed` list of a v2 partial bulk payload and the props that
 * open `BAIBulkErrorModal` with one row per failed item. The caller passes
 * the columns.
 */
export function usePartialBulkFailures<TFailure extends PartialBulkFailureItem>(
  getKey: (failure: TFailure) => string,
) {
  'use memo';
  const [failures, setFailures] = useState<
    Array<PartialBulkFailureRow<TFailure>>
  >([]);

  /** Shows the failed items; returns whether any item failed. */
  const report = (failed: ReadonlyArray<TFailure>): boolean => {
    setFailures(
      failed.map((failure) => ({ ...failure, key: getKey(failure) })),
    );
    return failed.length > 0;
  };

  const clear = () => setFailures([]);

  return {
    failures,
    hasFailures: failures.length > 0,
    report,
    clear,
    bulkErrorModalProps: {
      open: failures.length > 0,
      dataSource: failures,
      onRequestClose: clear,
    },
  };
}
