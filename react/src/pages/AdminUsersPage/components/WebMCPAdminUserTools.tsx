/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPAdminUserToolsFragment$key } from '../../../__generated__/WebMCPAdminUserToolsFragment.graphql';
import {
  openedItem,
  usePageReadTools,
  viewStateResult,
  visibleRowsResult,
  type PageToolColumn,
  type PageToolRow,
  type ViewParamValue,
} from '../../../helper/webmcpPageTools';
import {
  filterOutNullAndUndefined,
  toLocalId,
  useBAIWebMCPActive,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

/** `BAIAdminUserV2Table` columns that render a reported field. */
export const USER_TOOL_COLUMNS: ReadonlyArray<PageToolColumn> = [
  { key: 'email', fields: ['email'], required: true },
  { key: 'username', fields: ['username'] },
  { key: 'full_name', fields: ['fullName'] },
  { key: 'domain_name', fields: ['domainName'] },
  { key: 'system_role', fields: ['role'] },
  { key: 'resource_policy', fields: ['resourcePolicy'] },
  { key: 'main_access_key', fields: ['mainAccessKey'] },
  { key: 'status', fields: ['status'] },
  { key: 'status_info', fields: ['statusInfo'] },
  { key: 'created_at', fields: ['createdAt'] },
  { key: 'modified_at', fields: ['modifiedAt'] },
];

export interface WebMCPAdminUserToolsProps {
  usersFrgmt: WebMCPAdminUserToolsFragment$key;
  columnOverrides?: BAITableColumnOverrideRecord | null;
  page: number;
  pageSize: number;
  total?: number | null;
  /** The rows are still those of the previous view. */
  pending?: boolean;
  /** The Users tab's URL params (`tab`, `status`, `filter`, `order`). */
  viewParams: Readonly<Record<string, ViewParamValue>>;
  /** Relay id of the user whose detail or edit modal is open. */
  openedUserId?: string | null;
}

const AdminUserToolsRegistrar: React.FC<WebMCPAdminUserToolsProps> = ({
  usersFrgmt,
  columnOverrides,
  page,
  pageSize,
  total,
  pending,
  viewParams,
  openedUserId,
}) => {
  'use memo';
  const { pathname } = useLocation();

  const users = useFragment(
    graphql`
      fragment WebMCPAdminUserToolsFragment on UserV2 @relay(plural: true) {
        id
        basicInfo {
          email
          fullName
          username
        }
        organization {
          domainName
          role
          resourcePolicy
          mainAccessKey
        }
        status {
          status
          statusInfo
        }
        timestamps {
          createdAt
          modifiedAt
        }
      }
    `,
    usersFrgmt,
  );

  const rows: Array<PageToolRow> = _.map(
    filterOutNullAndUndefined(users),
    (user) => ({
      id: toLocalId(user.id) ?? user.id,
      email: user.basicInfo?.email ?? null,
      username: user.basicInfo?.username ?? null,
      fullName: user.basicInfo?.fullName ?? null,
      domainName: user.organization?.domainName ?? null,
      role: user.organization?.role ?? null,
      resourcePolicy: user.organization?.resourcePolicy ?? null,
      mainAccessKey: user.organization?.mainAccessKey ?? null,
      status: user.status?.status ?? null,
      statusInfo: user.status?.statusInfo ?? null,
      createdAt: user.timestamps?.createdAt ?? null,
      modifiedAt: user.timestamps?.modifiedAt ?? null,
    }),
  );
  const list = visibleRowsResult({
    rows,
    columns: USER_TOOL_COLUMNS,
    columnOverrides,
    page,
    pageSize,
    total,
    pending,
  });
  const openedId = openedUserId
    ? (toLocalId(openedUserId) ?? openedUserId)
    : null;

  usePageReadTools({
    noun: 'user',
    plural: 'users',
    rowFields:
      'Row fields: id (user UUID), email, username, fullName, domainName, role, resourcePolicy, mainAccessKey, status, statusInfo, createdAt, modifiedAt.',
    currentMeaning:
      'the user whose detail or edit modal is open; users have no deep link, so path is null',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () => openedItem(list.rows, openedId, null),
  });

  return null;
};

/**
 * `bai_list_visible_user`, `bai_get_user_filter` and `bai_get_current_user`
 * for the Users tab of the admin user page (ADR 0025).
 */
export const WebMCPAdminUserTools: React.FC<WebMCPAdminUserToolsProps> = (
  props,
) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <AdminUserToolsRegistrar {...props} /> : null;
};
