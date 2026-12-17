/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DiagnosticResult } from '../../types/diagnostics';

export interface StorageVolumeInfo {
  id: string;
  name: string;
  state: 'READY' | 'DELETED' | '%future added value';
  storageBackendId?: string | null;
}

/**
 * Checks the setup of a storage volume: a deleted volume, or a volume with no
 * storage backend behind it. Returns null for a volume with neither problem.
 */
export function checkStorageVolumeState(
  volume: StorageVolumeInfo,
): DiagnosticResult | null {
  if (volume.state === 'DELETED') {
    return {
      id: `storage-volume-deleted-${volume.id}`,
      severity: 'warning',
      category: 'storage',
      titleKey: 'diagnostics.StorageVolumeDeleted',
      descriptionKey: 'diagnostics.StorageVolumeDeletedDesc',
      remediationKey: 'diagnostics.StorageVolumeDeletedFix',
      interpolationValues: { volumeName: volume.name },
    };
  }

  if (!volume.storageBackendId) {
    return {
      id: `storage-volume-no-backend-${volume.id}`,
      severity: 'warning',
      category: 'storage',
      titleKey: 'diagnostics.StorageVolumeNoBackend',
      descriptionKey: 'diagnostics.StorageVolumeNoBackendDesc',
      remediationKey: 'diagnostics.StorageVolumeNoBackendFix',
      interpolationValues: { volumeName: volume.name },
    };
  }

  return null;
}
