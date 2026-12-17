/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PARTIAL_BULK_ITEM_LIMIT } from 'backend.ai-ui';
import * as _ from 'lodash-es';

export interface PartialBulkVFolderFailure {
  /** `entityId` of the folder. */
  readonly id: string;
  readonly message: string;
}

export interface PartialBulkVFolderResult {
  succeeded: number;
  failed: ReadonlyArray<PartialBulkVFolderFailure>;
}

/**
 * Sends `ids` in requests of at most `PARTIAL_BULK_ITEM_LIMIT` and merges the
 * answers. A request that is rejected counts every id in it as failed.
 */
export const runPartialBulkVFolder = async (
  ids: ReadonlyArray<string>,
  commit: (chunk: string[]) => Promise<PartialBulkVFolderResult>,
  getErrorMessage: (error: unknown) => string,
): Promise<PartialBulkVFolderResult> => {
  const results: PartialBulkVFolderResult[] = [];
  for (const chunk of _.chunk(ids, PARTIAL_BULK_ITEM_LIMIT)) {
    try {
      results.push(await commit(chunk));
    } catch (error) {
      results.push({
        succeeded: 0,
        failed: _.map(chunk, (id) => ({ id, message: getErrorMessage(error) })),
      });
    }
  }
  return {
    succeeded: _.sumBy(results, 'succeeded'),
    failed: _.flatMap(results, (r) => [...r.failed]),
  };
};
