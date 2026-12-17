/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useStorageProxyDiagnosticsQuery } from '../__generated__/useStorageProxyDiagnosticsQuery.graphql';
import type { DiagnosticResult } from '../types/diagnostics';
import { graphql, useLazyLoadQuery } from 'react-relay';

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

  const { adminStorageVolumes } =
    useLazyLoadQuery<useStorageProxyDiagnosticsQuery>(
      graphql`
        query useStorageProxyDiagnosticsQuery {
          adminStorageVolumes(
            filter: { state: { in: [READY, DELETED] } }
            limit: 100
          ) {
            items {
              entityId
              name
              state
              storageBackendId
              storageBackend {
                name
              }
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network', fetchKey },
    );

  const results: DiagnosticResult[] = [];
  const items = adminStorageVolumes?.items ?? [];

  if (items.length === 0) {
    results.push({
      id: 'storage-no-volumes',
      severity: 'passed',
      category: 'storage',
      titleKey: 'diagnostics.StorageNoVolumes',
      descriptionKey: 'diagnostics.StorageNoVolumesDesc',
    });
    return results;
  }

  let healthIssueCount = 0;

  for (const item of items) {
    if (item.state === 'DELETED') {
      results.push({
        id: `storage-volume-deleted-${item.entityId}`,
        severity: 'warning',
        category: 'storage',
        titleKey: 'diagnostics.StorageVolumeDeleted',
        descriptionKey: 'diagnostics.StorageVolumeDeletedDesc',
        remediationKey: 'diagnostics.StorageVolumeDeletedFix',
        interpolationValues: { volumeName: item.name },
      });
      healthIssueCount++;
    } else if (!item.storageBackendId) {
      results.push({
        id: `storage-volume-no-backend-${item.entityId}`,
        severity: 'warning',
        category: 'storage',
        titleKey: 'diagnostics.StorageVolumeNoBackend',
        descriptionKey: 'diagnostics.StorageVolumeNoBackendDesc',
        remediationKey: 'diagnostics.StorageVolumeNoBackendFix',
        interpolationValues: { volumeName: item.name },
      });
      healthIssueCount++;
    }
  }

  if (healthIssueCount === 0) {
    results.push({
      id: 'storage-health-passed',
      severity: 'passed',
      category: 'storage',
      titleKey: 'diagnostics.StorageStatePassed',
      descriptionKey: 'diagnostics.StorageStatePassedDesc',
      interpolationValues: { count: String(items.length) },
    });
  }

  return results;
}
