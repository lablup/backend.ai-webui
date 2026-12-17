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
  { key: 'status', fields: ['status'] },
  { key: 'created_at', fields: ['createdAt'] },
  { key: 'modified_at', fields: ['updatedAt'] },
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
  /** UUID of the user whose detail or edit modal is open. */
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
      fragment WebMCPAdminUserToolsFragment on User @relay(plural: true) {
        entityId
        email
        username
        fullName
        role
        isActive
        state
        createdAt
        updatedAt
        domain {
          name
        }
        resourcePolicy {
          name
        }
      }
    `,
    usersFrgmt,
  );

  const rows: Array<PageToolRow> = _.map(
    filterOutNullAndUndefined(users),
    (user) => ({
      id: user.entityId,
      email: user.email,
      username: user.username,
      fullName: user.fullName ?? null,
      domainName: user.domain?.name ?? null,
      role: user.role,
      resourcePolicy: user.resourcePolicy?.name ?? null,
      status:
        user.state === 'READY'
          ? user.isActive
            ? 'ACTIVE'
            : 'INACTIVE'
          : user.state,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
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
  usePageReadTools({
    noun: 'user',
    plural: 'users',
    rowFields:
      'Row fields: id (user UUID), email, username, fullName, domainName, role, resourcePolicy, status, createdAt, updatedAt.',
    currentMeaning:
      'the user whose detail or edit modal is open; users have no deep link, so path is null',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () => openedItem(list.rows, openedUserId, null),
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
