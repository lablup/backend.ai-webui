/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { checkStorageVolumeState } from '../storageProxyRules';
import type { StorageVolumeInfo } from '../storageProxyRules';

describe('checkStorageVolumeState', () => {
  it('returns null for a ready volume with a storage backend', () => {
    const volume: StorageVolumeInfo = {
      id: 'vol-1',
      name: 'local:volume1',
      state: 'READY',
      storageBackendId: 'backend-1',
    };
    expect(checkStorageVolumeState(volume)).toBeNull();
  });

  it('returns a warning for a ready volume without a storage backend', () => {
    const volume: StorageVolumeInfo = {
      id: 'vol-1',
      name: 'local:volume1',
      state: 'READY',
      storageBackendId: null,
    };
    const result = checkStorageVolumeState(volume);
    expect(result?.severity).toBe('warning');
    expect(result?.category).toBe('storage');
    expect(result?.titleKey).toBe('diagnostics.StorageVolumeNoBackend');
    expect(result?.interpolationValues?.volumeName).toBe('local:volume1');
  });

  it('returns a warning for a deleted volume', () => {
    const volume: StorageVolumeInfo = {
      id: 'vol-2',
      name: 'local:volume2',
      state: 'DELETED',
      storageBackendId: 'backend-1',
    };
    const result = checkStorageVolumeState(volume);
    expect(result?.severity).toBe('warning');
    expect(result?.titleKey).toBe('diagnostics.StorageVolumeDeleted');
    expect(result?.id).toBe('storage-volume-deleted-vol-2');
  });

  it('reports a deleted volume without a backend as deleted only', () => {
    const volume: StorageVolumeInfo = {
      id: 'vol-3',
      name: 'local:volume3',
      state: 'DELETED',
    };
    expect(checkStorageVolumeState(volume)?.titleKey).toBe(
      'diagnostics.StorageVolumeDeleted',
    );
  });
});
