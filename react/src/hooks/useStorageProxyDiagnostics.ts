/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useStorageProxyDiagnosticsQuery } from '../__generated__/useStorageProxyDiagnosticsQuery.graphql';
import { checkStorageVolumeState } from '../diagnostics/rules/storageProxyRules';
import type { DiagnosticResult } from '../types/diagnostics';
import { graphql, useLazyLoadQuery } from 'react-relay';

const VOLUMES_PER_STATE = 100;

/**
 * Hook that checks the state and the storage backend of the storage volumes.
 * Suspends while loading storage volume data via GraphQL.
 *
 * TODO(needs-backend): the usage check returns when `StorageVolume` carries
 * the usage values.
 */
export function useStorageProxyDiagnostics(
  fetchKey?: string,
): DiagnosticResult[] {
  'use memo';

  const { ready, deleted } = useLazyLoadQuery<useStorageProxyDiagnosticsQuery>(
    graphql`
      query useStorageProxyDiagnosticsQuery($limit: Int!) {
        ready: adminStorageVolumes(
          filter: { state: { equals: READY } }
          limit: $limit
        ) {
          totalCount
          items {
            id
            entityId
            name
            state
            storageBackendId
          }
        }
        deleted: adminStorageVolumes(
          filter: { state: { equals: DELETED } }
          limit: $limit
        ) {
          items {
            id
            entityId
            name
            state
            storageBackendId
          }
        }
      }
    `,
    { limit: VOLUMES_PER_STATE },
    { fetchPolicy: 'store-and-network', fetchKey },
  );

  const results: DiagnosticResult[] = [];

  for (const item of [...ready.items, ...deleted.items]) {
    const issue = checkStorageVolumeState({
      id: item.entityId,
      name: item.name,
      state: item.state,
      storageBackendId: item.storageBackendId,
    });
    if (issue) results.push(issue);
  }

  if (ready.totalCount === 0) {
    results.push({
      id: 'storage-no-volumes',
      severity: 'passed',
      category: 'storage',
      titleKey: 'diagnostics.StorageNoVolumes',
      descriptionKey: 'diagnostics.StorageNoVolumesDesc',
    });
  } else if (results.length === 0) {
    results.push({
      id: 'storage-health-passed',
      severity: 'passed',
      category: 'storage',
      titleKey: 'diagnostics.StorageStatePassed',
      descriptionKey: 'diagnostics.StorageStatePassedDesc',
      interpolationValues: {
        count: String(ready.items.length + deleted.items.length),
      },
    });
  }

  return results;
}
