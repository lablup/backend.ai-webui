import type {
  ScopedVFolderFilter as VFolderFilter,
  VFolderScope,
} from '../__generated__/BAIScopedVFolderSelectQuery.graphql';
import type { useMountableVFoldersAutoMountedQuery } from '../__generated__/useMountableVFoldersAutoMountedQuery.graphql';
import { useFetchKey } from './useFetchKey';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type { VFolderFilter, VFolderScope };

/** A folder the session mounts on its own, identified so it can be linked. */
export interface AutoMountedFolder {
  vfolderId: string;
  name: string;
  /** Set by an auto-mount setting; otherwise the folder takes its default path. */
  mountDestination?: string;
}

export interface VFolderMountScope {
  /** The scopes a session mounts from, usually {@link mountableVFolderScope}. */
  scope: VFolderScope;
  /** `entityId`s (UUIDs) of the storage volumes granting `mount-in-session`. */
  mountableHosts: ReadonlyArray<string>;
}

/** The caller's own folders plus the current project's, the reach a session mounts from. */
export const mountableVFolderScope = (
  userId: string,
  currentProjectId?: string,
): VFolderScope => ({
  userIds: [userId],
  ...(currentProjectId ? { projectIds: [currentProjectId] } : {}),
});

/**
 * The server-side half of the mount gate: a ready folder on a storage volume
 * granting `mount-in-session`. The volumes are sorted so every caller sends
 * the same variables and shares one Relay cache entry.
 */
export const mountableVFolderFilter = (
  mountableHosts: ReadonlyArray<string>,
): VFolderFilter => ({
  storageVolumeId: { in: _.sortBy(mountableHosts) },
  state: { equals: 'READY' },
});

/** Leaves out folders being deleted or already deleted. */
export const notDeletedVFolderFilter: VFolderFilter = {
  state: { notIn: ['DELETED', 'PURGING'] },
};

/** Leaves out folders auto-mounted on the scope's projects or users, which a session mounts on its own. */
export const notAutoMountedVFolderFilter = (
  scope: VFolderScope,
): VFolderFilter => ({
  AND: _.compact([
    !_.isEmpty(scope.projectIds) && {
      autoMounts: {
        none: { projectId: { in: [...(scope.projectIds ?? [])] } },
      },
    },
    !_.isEmpty(scope.userIds) && {
      autoMounts: { none: { userId: { in: [...(scope.userIds ?? [])] } } },
    },
  ]),
});

export type AutoMountedVFoldersLoadError = 'forbidden' | 'failed';

const AUTO_MOUNTED_FOLDER_LIMIT = 100;

/**
 * The ready folders the user's and the project's auto-mount settings mount
 * into a session in `scope`, without those the caller's mount level is NONE for.
 * Suspends. Callers passing the same scope share one query, so a `refetch`
 * from any of them updates all.
 */
export const useSuspendedAutoMountedVFolders = ({
  scope,
  mountableHosts,
}: VFolderMountScope) => {
  'use memo';
  const [fetchKey, updateFetchKey] = useFetchKey();
  const { scopedVFolderAutoMounts } =
    useLazyLoadQuery<useMountableVFoldersAutoMountedQuery>(
      graphql`
        query useMountableVFoldersAutoMountedQuery(
          $autoMountScope: VFolderAutoMountScope!
          $limit: Int!
        ) {
          scopedVFolderAutoMounts(
            scope: $autoMountScope
            limit: $limit
            orderBy: [{ mountDestination: ASC }]
          ) @catch(to: RESULT) {
            items {
              id
              vfolderId
              mountDestination
              vfolder {
                storageVolumeId
                state
                mountPermission
                name
              }
            }
          }
        }
      `,
      {
        // The auto-mount scope has no domain; a session mounts the user's and the project's.
        autoMountScope: {
          projectIds: scope.projectIds,
          userIds: scope.userIds,
        },
        limit: AUTO_MOUNTED_FOLDER_LIMIT,
      },
      { fetchKey, fetchPolicy: 'store-and-network' },
    );

  const loadError: AutoMountedVFoldersLoadError | undefined =
    scopedVFolderAutoMounts.ok
      ? undefined
      : _.some(scopedVFolderAutoMounts.errors, (error) =>
            _.endsWith(_.get(error, 'extensions.code'), '_forbidden'),
          )
        ? 'forbidden'
        : 'failed';
  const autoMountedFolders: Array<AutoMountedFolder> = _.compact(
    _.map(
      scopedVFolderAutoMounts.ok ? scopedVFolderAutoMounts.value?.items : [],
      (node) =>
        node.vfolder?.state === 'READY' &&
        !!node.vfolder.mountPermission &&
        node.vfolder.mountPermission !== 'NONE' &&
        !!node.vfolder.storageVolumeId &&
        _.includes(mountableHosts, node.vfolder.storageVolumeId)
          ? {
              vfolderId: node.vfolderId,
              name: node.vfolder.name,
              mountDestination: node.mountDestination,
            }
          : null,
    ),
  );
  return {
    autoMountedFolders,
    /** Set when the read failed, so `autoMountedFolders` is empty rather than known. */
    loadError,
    refetch: () => updateFetchKey(),
  };
};
