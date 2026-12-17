/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PARTIAL_BULK_ITEM_LIMIT } from 'backend.ai-ui';
import * as _ from 'lodash-es';

export interface ModelCardToDelete {
  entityId: string;
  vfolderId: string;
  name: string;
}

export interface BulkCommitResult {
  succeededIds: string[];
  failed: Array<{ id: string; message: string }>;
}

export type BulkCommit = (ids: string[]) => Promise<BulkCommitResult>;

export interface ModelCardDeleteFailure {
  /** `entityId` of the model card. */
  key: string;
  name: string;
  message: string;
}

export interface DeleteModelCardsResult {
  /** The cards that were purged. */
  purged: ModelCardToDelete[];
  /** The cards that were not purged. */
  cardFailures: ModelCardDeleteFailure[];
  /** The purged cards whose folder was not moved to trash. */
  folderFailures: ModelCardDeleteFailure[];
}

// Sends `ids` in requests of at most `PARTIAL_BULK_ITEM_LIMIT`. A request that
// is rejected counts every id in it as failed.
const runChunks = async (
  ids: string[],
  commit: BulkCommit,
  getErrorMessage: (error: unknown) => string,
): Promise<BulkCommitResult> => {
  const results: BulkCommitResult[] = [];
  for (const chunk of _.chunk(ids, PARTIAL_BULK_ITEM_LIMIT)) {
    try {
      results.push(await commit(chunk));
    } catch (error) {
      results.push({
        succeededIds: [],
        failed: chunk.map((id) => ({ id, message: getErrorMessage(error) })),
      });
    }
  }
  return {
    succeededIds: _.flatMap(results, 'succeededIds'),
    failed: _.flatMap(results, 'failed'),
  };
};

/**
 * Purges the cards, then, with `withFolders`, soft deletes (moves to trash)
 * the folders of the cards that were purged. The folder is never purged.
 */
export const deleteModelCards = async ({
  cards,
  withFolders,
  purgeCards,
  deleteFolders,
  getErrorMessage,
}: {
  cards: ModelCardToDelete[];
  withFolders: boolean;
  purgeCards: BulkCommit;
  deleteFolders: BulkCommit;
  getErrorMessage: (error: unknown) => string;
}): Promise<DeleteModelCardsResult> => {
  const purgedResult = await runChunks(
    cards.map((card) => card.entityId),
    purgeCards,
    getErrorMessage,
  );
  const purgedIds = new Set(purgedResult.succeededIds);
  const purged = cards.filter((card) => purgedIds.has(card.entityId));
  const cardFailures = _.flatMap(purgedResult.failed, (f) =>
    cards
      .filter((card) => card.entityId === f.id)
      .map((card) => ({
        key: card.entityId,
        name: card.name,
        message: f.message,
      })),
  );

  let folderFailures: ModelCardDeleteFailure[] = [];
  if (withFolders && purged.length > 0) {
    const cardsByFolder = _.groupBy(purged, (card) => card.vfolderId);
    const folderResult = await runChunks(
      _.keys(cardsByFolder),
      deleteFolders,
      getErrorMessage,
    );
    folderFailures = _.flatMap(folderResult.failed, (f) =>
      (cardsByFolder[f.id] ?? []).map((card) => ({
        key: card.entityId,
        name: card.name,
        message: f.message,
      })),
    );
  }
  return { purged, cardFailures, folderFailures };
};
