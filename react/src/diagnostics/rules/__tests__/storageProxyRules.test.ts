/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { checkStorageVolumeState } from '../storageProxyRules';
import type { StorageVolumeInfo } from '../storageProxyRules';

describe('checkStorageVolumeState', () => {
  it('returns null for a ready volume, with or without a declared backend', () => {
    // The manager leaves `storageBackendId` null until a service declares the
    // volume, so it is not part of the check.
    expect(
      checkStorageVolumeState({
        id: 'vol-1',
        name: 'local:volume1',
        state: 'READY',
      }),
    ).toBeNull();
  });

  it('returns a warning for a deleted volume', () => {
    const volume: StorageVolumeInfo = {
      id: 'vol-2',
      name: 'local:volume2',
      state: 'DELETED',
    };
    const result = checkStorageVolumeState(volume);
    expect(result?.severity).toBe('warning');
    expect(result?.titleKey).toBe('diagnostics.StorageVolumeDeleted');
    expect(result?.id).toBe('storage-volume-deleted-vol-2');
  });
});
