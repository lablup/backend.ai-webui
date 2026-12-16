/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  convertToUUID,
  mountDestinationToInput,
  type VFolderMountConfigValue,
} from 'backend.ai-ui';
import { map, omit, some } from 'lodash-es';

/**
 * The pre-`vfolderMounts` launcher mount fields, carrying `mount_ids` as
 * 32-hex ids. They still arrive from `?formValues=` URLs and the stored
 * recent-session history.
 */
interface LegacyMountFormFields {
  mount_ids?: Array<string>;
  mount_id_map?: Record<string, string>;
  vfoldersNameMap?: Record<string, string>;
}

const LEGACY_MOUNT_KEYS = [
  'mount_ids',
  'mount_id_map',
  'vfoldersNameMap',
] as const;

/**
 * Read-time migration of the legacy mount fields into `vfolderMounts`, which
 * an existing `vfolderMounts` wins over (the legacy fields are then dropped).
 */
export const normalizeLegacyMountFields = <T extends object>(
  values: T,
): T & { vfolderMounts?: Array<VFolderMountConfigValue> } => {
  const legacy = values as LegacyMountFormFields;
  if (!some(LEGACY_MOUNT_KEYS, (key) => key in values)) {
    return values as T & { vfolderMounts?: Array<VFolderMountConfigValue> };
  }

  const rest = omit(values, LEGACY_MOUNT_KEYS) as T & {
    vfolderMounts?: Array<VFolderMountConfigValue>;
  };
  if (rest.vfolderMounts) return rest;

  return {
    ...rest,
    vfolderMounts: map(legacy.mount_ids ?? [], (id) => {
      const name = legacy.vfoldersNameMap?.[id];
      return {
        vfolderId: convertToUUID(id),
        name,
        mountDestination: mountDestinationToInput(
          name ?? '',
          legacy.mount_id_map?.[id],
        ),
        subpath: '',
      };
    }),
  };
};
