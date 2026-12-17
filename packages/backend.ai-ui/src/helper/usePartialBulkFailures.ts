import { useState } from 'react';

/** The server accepts at most this many `items` or `ids` in one partial bulk request. */
export const PARTIAL_BULK_ITEM_LIMIT = 100;

/** Every v2 partial bulk failure type carries the reason in `message`. */
export type PartialBulkFailureItem = { readonly message: string };

/**
 * Row identity of a failure row. A failure type may have its own `key` or
 * `id` field (`PartialBulkSetEntityLabelFailure.key` is the label key), so
 * the row key lives in a property no failure type uses.
 */
export const PARTIAL_BULK_FAILURE_ROW_KEY = 'failureRowKey';

export type PartialBulkFailureRow<TFailure extends PartialBulkFailureItem> =
  TFailure & { [PARTIAL_BULK_FAILURE_ROW_KEY]: string };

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
      failed.map((failure) => ({
        ...failure,
        [PARTIAL_BULK_FAILURE_ROW_KEY]: getKey(failure),
      })),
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
      idKey: PARTIAL_BULK_FAILURE_ROW_KEY,
      onRequestClose: clear,
    },
  };
}
