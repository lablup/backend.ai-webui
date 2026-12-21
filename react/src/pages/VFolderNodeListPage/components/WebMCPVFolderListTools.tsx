/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPVFolderListToolsFragment$key } from '../../../__generated__/WebMCPVFolderListToolsFragment.graphql';
import { getVFolderOwnership } from '../../../components/VFolderOwnershipTypeCell';
import {
  openedItem,
  pathWithSearchParam,
  usePageReadTools,
  viewStateResult,
  visibleRowsResult,
  type PageToolColumn,
  type PageToolRow,
  type ViewParamValue,
} from '../../../helper/webmcpPageTools';
import {
  convertToUUID,
  filterOutNullAndUndefined,
  useBAIWebMCPActive,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

/** `FolderExplorerOpener`'s params. */
const FOLDER_PARAM = 'folder';
const FOLDER_PATH_PARAM = 'path';

const ownershipTypeOf = (quotaScopeId: string) => {
  const ownership = getVFolderOwnership(quotaScopeId);
  return ownership === null ? null : ownership === 'USER' ? 'USER' : 'GROUP';
};

/** `VFolderNodesV2` columns that render a reported field, with their defaults. */
export const VFOLDER_TOOL_COLUMNS: ReadonlyArray<PageToolColumn> = [
  { key: 'name', fields: ['name'], required: true },
  { key: 'status', fields: ['status'] },
  { key: 'host', fields: ['host'] },
  { key: 'ownership_type', fields: ['ownershipType'] },
  { key: 'owner', fields: ['owner'] },
  { key: 'usage_mode', fields: ['usageMode'], defaultHidden: true },
  { key: 'cloneable', fields: ['cloneable'], defaultHidden: true },
  { key: 'created_at', fields: ['createdAt'], defaultHidden: true },
];

export interface WebMCPVFolderListToolsProps {
  vfoldersFrgmt: WebMCPVFolderListToolsFragment$key;
  columnOverrides?: BAITableColumnOverrideRecord | null;
  page: number;
  pageSize: number;
  total?: number | null;
  /** The rows are still those of the previous view. */
  pending?: boolean;
  /** The list's URL params (`statusCategory`, `mode`, `filter`, `order`). */
  viewParams: Readonly<Record<string, ViewParamValue>>;
}

const VFolderListToolsRegistrar: React.FC<WebMCPVFolderListToolsProps> = ({
  vfoldersFrgmt,
  columnOverrides,
  page,
  pageSize,
  total,
  pending,
  viewParams,
}) => {
  'use memo';
  const { pathname, search } = useLocation();

  const vfolders = useFragment(
    graphql`
      fragment WebMCPVFolderListToolsFragment on VFolder @relay(plural: true) {
        entityId
        name
        vfolderState: state
        usageMode
        cloneable
        createdAt
        quotaScopeId
        storageVolume {
          name
        }
        project {
          name
          type
          creator {
            email
          }
        }
      }
    `,
    vfoldersFrgmt,
  );

  const rows: Array<PageToolRow> = _.map(
    filterOutNullAndUndefined(vfolders),
    (vfolder) => ({
      id: vfolder.entityId,
      name: vfolder.name,
      status: vfolder.vfolderState,
      host: vfolder.storageVolume?.name ?? null,
      ownershipType: ownershipTypeOf(vfolder.quotaScopeId),
      owner:
        (getVFolderOwnership(vfolder.quotaScopeId) === 'USER'
          ? vfolder.project?.creator?.email
          : vfolder.project?.name) ?? null,
      usageMode: vfolder.usageMode,
      cloneable: vfolder.cloneable,
      createdAt: vfolder.createdAt,
    }),
  );
  const list = visibleRowsResult({
    rows,
    columns: VFOLDER_TOOL_COLUMNS,
    columnOverrides,
    page,
    pageSize,
    total,
    pending,
  });
  const params = new URLSearchParams(search);
  const openedId = params.get(FOLDER_PARAM);
  const folderPath = params.get(FOLDER_PATH_PARAM);

  usePageReadTools({
    noun: 'vfolder',
    plural: 'folders',
    rowFields:
      'Row fields: id (folder UUID), name, status, host, ownershipType (USER or GROUP, null where unknown), owner, usageMode, cloneable, createdAt.',
    currentMeaning:
      'the folder open in the file explorer, with folderPath being the directory shown inside it',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () => {
      // The explorer puts the folder id in the URL without dashes.
      const opened = openedItem(
        list.rows,
        openedId && convertToUUID(openedId).toLowerCase(),
        pathWithSearchParam(pathname, search, FOLDER_PARAM, openedId ?? ''),
      );
      return opened && { ...opened, folderPath: folderPath ?? null };
    },
  });

  return null;
};

/**
 * `bai_list_visible_vfolder`, `bai_get_vfolder_filter` and
 * `bai_get_current_vfolder` for the folder list (ADR 0025).
 */
const WebMCPVFolderListTools: React.FC<WebMCPVFolderListToolsProps> = (
  props,
) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <VFolderListToolsRegistrar {...props} /> : null;
};

export default WebMCPVFolderListTools;
