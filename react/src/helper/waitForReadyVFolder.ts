/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { waitForReadyVFolderQuery } from '../__generated__/waitForReadyVFolderQuery.graphql';
import type { VFolderWaitResult } from './waitForMountableVFolder';
import { fetchQuery, graphql } from 'react-relay';
import type { Environment } from 'relay-runtime';

export interface WaitForReadyVFolderOptions {
  intervalMs?: number;
  timeoutMs?: number;
}

const DEFAULT_INTERVAL_MS = 1000;
const DEFAULT_TIMEOUT_MS = 30 * 1000;

/**
 * Waits until the worker has made a new folder: the server refuses an
 * auto-mount on a folder that is not READY.
 */
export const waitForReadyVFolder = async (
  env: Environment,
  vfolderId: string,
  {
    intervalMs = DEFAULT_INTERVAL_MS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: WaitForReadyVFolderOptions = {},
): Promise<VFolderWaitResult> => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const data = await fetchQuery<waitForReadyVFolderQuery>(
      env,
      graphql`
        query waitForReadyVFolderQuery($id: UUID!) {
          vfolder(id: $id) {
            id
            entityId
            state
          }
        }
      `,
      { id: vfolderId },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(() => undefined);
    const state = data?.vfolder?.state;
    if (state === 'READY') return 'ready';
    if (state === 'FAILED' || state === 'DELETED' || state === 'PURGING') {
      return 'failed';
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  return 'timeout';
};
