/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/** `StorageVolumePermission` values in column order, with their label keys. */
export const STORAGE_PERMISSION_LABEL_KEYS: Record<string, string> = {
  CREATE: 'storageHost.permission.Create',
  DELETE: 'storageHost.permission.Delete',
  MODIFY: 'storageHost.permission.Modify',
  MOUNT_IN_SESSION: 'storageHost.permission.Mount',
  DOWNLOAD_FILE: 'storageHost.permission.Download',
  UPLOAD_FILE: 'storageHost.permission.Upload',
  INVITE_OTHERS: 'storageHost.permission.Invite',
  SET_USER_PERM: 'storageHost.permission.SetPermission',
};

export const STORAGE_PERMISSION_KEYS = Object.keys(
  STORAGE_PERMISSION_LABEL_KEYS,
);

/** True when mount is on but download or upload is off. */
export const hasMountWithoutFileOps = (enabled: ReadonlySet<string>): boolean =>
  enabled.has('MOUNT_IN_SESSION') &&
  (!enabled.has('DOWNLOAD_FILE') || !enabled.has('UPLOAD_FILE'));
