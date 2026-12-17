import type { AdminVFolderFilter } from '../__generated__/AdminVFolderNodeListPageQuery.graphql';

// `VFolder.state` values the list tabs and the row actions tell apart.
const DELETED_STATES: ReadonlyArray<string> = ['DELETED', 'PURGING'];

/** Whether the folder is in the trash: soft deleted, or being purged. */
export const isDeletedCategory = (state?: string | null) => {
  return state != null && DELETED_STATES.includes(state);
};

/**
 * State filters of the Data pages' tabs. Without a `state` condition the
 * server returns only `READY` folders, so each tab names its states.
 */
export const VFOLDER_STATE_FILTER_ACTIVE = {
  state: { in: ['CREATING', 'READY', 'FAILED'] },
} as const satisfies AdminVFolderFilter;
export const VFOLDER_STATE_FILTER_TRASH = {
  state: { in: ['DELETED', 'PURGING'] },
} as const satisfies AdminVFolderFilter;
