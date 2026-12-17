/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useMyStorageVolumePermissionsQuery } from '../__generated__/useMyStorageVolumePermissionsQuery.graphql';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * What the caller may do on each storage volume. Suspends. Callers share one
 * query, so the volumes are read once.
 */
export const useMyStorageVolumePermissions = () => {
  'use memo';
  const { myStorageVolumePermissions } =
    useLazyLoadQuery<useMyStorageVolumePermissionsQuery>(
      graphql`
        query useMyStorageVolumePermissionsQuery {
          myStorageVolumePermissions {
            storageVolumeId
            permissions
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    );

  /** The permissions on one storage volume; empty when the volume is unknown. */
  const permissionsOf = (storageVolumeId: string | null | undefined) =>
    _.find(
      myStorageVolumePermissions,
      (volume) => volume.storageVolumeId === storageVolumeId,
    )?.permissions ?? [];

  return { myStorageVolumePermissions, permissionsOf };
};
