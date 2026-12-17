/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useMyStorageVolumePermissions } from './useMyStorageVolumePermissions';
import * as _ from 'lodash-es';

/**
 * Storage volumes a session may mount folders from: those granting
 * `MOUNT_IN_SESSION` to the caller. Suspends.
 */
export const useMountableStorageHosts = (): Array<string> => {
  'use memo';
  const { myStorageVolumePermissions } = useMyStorageVolumePermissions();

  return _.map(
    _.filter(myStorageVolumePermissions, (volume) =>
      _.includes(volume.permissions, 'MOUNT_IN_SESSION'),
    ),
    'storageVolumeId',
  );
};
