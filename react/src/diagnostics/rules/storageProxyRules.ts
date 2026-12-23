/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DiagnosticResult } from '../../types/diagnostics';

export interface StorageVolumeInfo {
  id: string;
  name: string;
  state: 'READY' | 'DELETED' | '%future added value';
}

/**
 * Checks the state of a storage volume. Returns null unless it is deleted. A
 * volume with no storage backend is not a problem: the manager leaves it null
 * until a service declares the volume.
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

  return null;
}
