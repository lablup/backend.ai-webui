/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { waitForMountableVFolderQuery } from '../__generated__/waitForMountableVFolderQuery.graphql';
import { mountableVFolderFilter, type VFolderScope } from 'backend.ai-ui';
import { fetchQuery, graphql } from 'react-relay';
import type { Environment } from 'relay-runtime';

export type VFolderWaitResult = 'ready' | 'failed' | 'timeout' | 'cancelled';

export interface WaitForMountableVFolderOptions {
  scope: VFolderScope;
  mountableHosts: ReadonlyArray<string>;
  isCancelled: () => boolean;
  intervalMs?: number;
  timeoutMs?: number;
}

const DEFAULT_INTERVAL_MS = 1000;
const DEFAULT_TIMEOUT_MS = 30 * 1000;

/**
 * Waits until the folder shows in the lookup the mount input resolves a
 * selection with (same scope, READY, a mountable volume), so adding it to the
 * selection is not undone as unresolved.
 */
export const waitForMountableVFolder = async (
  env: Environment,
  vfolderId: string,
  {
    scope,
    mountableHosts,
    isCancelled,
    intervalMs = DEFAULT_INTERVAL_MS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: WaitForMountableVFolderOptions,
): Promise<VFolderWaitResult> => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const data = await fetchQuery<waitForMountableVFolderQuery>(
      env,
      graphql`
        query waitForMountableVFolderQuery(
          $scope: VFolderScope!
          $mountableFilter: ScopedVFolderFilter!
          $anyFilter: ScopedVFolderFilter!
        ) {
          mountable: scopedVFolders(
            scope: $scope
            filter: $mountableFilter
            limit: 1
          ) {
            items {
              entityId
            }
          }
          current: scopedVFolders(scope: $scope, filter: $anyFilter, limit: 1) {
            items {
              entityId
              state
            }
          }
        }
      `,
      {
        scope,
        mountableFilter: {
          AND: [
            mountableVFolderFilter(mountableHosts),
            { entityId: { in: [vfolderId] } },
          ],
        },
        anyFilter: { entityId: { in: [vfolderId] } },
      },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(() => undefined);
    if (isCancelled()) return 'cancelled';
    if (data?.mountable.items.length) return 'ready';
    const state = data?.current.items[0]?.state;
    if (state === 'FAILED' || state === 'DELETED' || state === 'PURGING') {
      return 'failed';
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    if (isCancelled()) return 'cancelled';
  }
  return 'timeout';
};
