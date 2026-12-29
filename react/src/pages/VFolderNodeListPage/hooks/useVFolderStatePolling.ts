/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useStatusPolling } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { graphql } from 'react-relay';

interface PollableVFolder {
  id: string;
  vfolderState: string;
  vfolderDesiredState?: string | null;
}

// A folder is in transition while the worker makes it (`CREATING`), purges it
// (`PURGING`) or has a purge request to handle (`desiredState`).
const isInTransition = (vfolder: PollableVFolder) =>
  vfolder.vfolderState === 'CREATING' ||
  vfolder.vfolderState === 'PURGING' ||
  vfolder.vfolderDesiredState != null;

/**
 * Keeps the folders of a list in step with the worker: the folders in
 * transition are read through `nodes(ids)` every 2 seconds, and a folder that
 * is gone (purge done) refetches the list. The stable list refresh belongs to
 * the page's `AutoUpdateFetchKeyButton`.
 */
export const useVFolderStatePolling = (
  vfolders: ReadonlyArray<PollableVFolder>,
  onVanished: () => void,
) => {
  'use memo';
  useStatusPolling({
    nodesQuery: graphql`
      query useVFolderStatePollingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on VFolder {
            id
            state
            desiredState
          }
        }
      }
    `,
    transitionIds: _.map(_.filter(vfolders, isInTransition), 'id'),
    onStableTick: _.noop,
    onVanished,
  });
};
