/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPSessionListToolsFragment$key } from '../../../__generated__/WebMCPSessionListToolsFragment.graphql';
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
import { useCurrentUserRole } from '../../../hooks/backendai';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import {
  filterOutNullAndUndefined,
  useBAIWebMCPActive,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

export const SESSION_DETAIL_PARAM = 'sessionDetail';

/** `SessionNodes` columns that render a reported field, with their defaults. */
export const sessionToolColumns = ({
  showAgents,
  showOwner,
}: {
  showAgents: boolean;
  showOwner: boolean;
}): Array<PageToolColumn> => [
  { key: 'name', fields: ['name'], required: true },
  { key: 'state', fields: ['status'] },
  { key: 'tier', fields: ['tier'] },
  { key: 'priority', fields: ['priority'] },
  { key: 'result', fields: ['result'], defaultHidden: true },
  { key: 'resourceGroup', fields: ['resourceGroup'], defaultHidden: true },
  { key: 'sessionType', fields: ['type'], defaultHidden: true },
  { key: 'createdAt', fields: ['createdAt'], defaultHidden: true },
  { key: 'terminatedAt', fields: ['terminatedAt'], defaultHidden: true },
  { key: 'domain', fields: ['domainName'], defaultHidden: true },
  { key: 'project', fields: ['projectName'], defaultHidden: true },
  { key: 'agent', fields: ['agentNames'], absent: !showAgents },
  { key: 'owner', fields: ['ownerEmail'], absent: !showOwner },
];

export interface WebMCPSessionListToolsProps {
  sessionsFrgmt: WebMCPSessionListToolsFragment$key;
  /** The table's effective overrides: its `defaultColumnOverrides` merged under the user's. */
  columnOverrides?: BAITableColumnOverrideRecord | null;
  page: number;
  pageSize: number;
  total?: number | null;
  /** The rows are still those of the previous view. */
  pending?: boolean;
  /** The list's URL params (`type`, `statusCategory`, `filter`, `order`, …). */
  viewParams: Readonly<Record<string, ViewParamValue>>;
}

const SessionListToolsRegistrar: React.FC<WebMCPSessionListToolsProps> = ({
  sessionsFrgmt,
  columnOverrides,
  page,
  pageSize,
  total,
  pending,
  viewParams,
}) => {
  'use memo';
  const loginConfig = useEffectiveLoginConfig();
  const userRole = useCurrentUserRole();
  const { pathname, search } = useLocation();

  const sessions = useFragment(
    graphql`
      fragment WebMCPSessionListToolsFragment on Session @relay(plural: true) {
        entityId
        name
        state
        tier
        priority
        result
        sessionType
        createdAt
        terminatedAt
        resourceGroup {
          name
        }
        domain {
          name
        }
        project {
          name
        }
        kernels(limit: 100) {
          items {
            agent {
              name
            }
          }
        }
        user {
          email
        }
      }
    `,
    sessionsFrgmt,
  );

  const rows: Array<PageToolRow> = _.map(
    filterOutNullAndUndefined(sessions),
    (session) => ({
      id: session.entityId,
      name: session.name,
      status: session.state,
      tier: session.tier,
      priority: session.priority,
      result: session.result,
      resourceGroup: session.resourceGroup?.name ?? null,
      type: session.sessionType,
      createdAt: session.createdAt,
      terminatedAt: session.terminatedAt ?? null,
      domainName: session.domain?.name ?? null,
      projectName: session.project?.name ?? null,
      agentNames: _.uniq(
        _.compact(session.kernels.items.map((kernel) => kernel.agent?.name)),
      ).join(', '),
      ownerEmail: session.user?.email ?? null,
    }),
  );
  const list = visibleRowsResult({
    rows,
    columns: sessionToolColumns({
      showAgents: userRole === 'superadmin' || !loginConfig.hideAgents,
      showOwner: userRole === 'superadmin',
    }),
    columnOverrides,
    page,
    pageSize,
    total,
    pending,
  });
  const openedId = new URLSearchParams(search).get(SESSION_DETAIL_PARAM);

  usePageReadTools({
    noun: 'session',
    plural: 'sessions',
    rowFields:
      'Row fields: id (session UUID), name, status, tier, priority, result, resourceGroup, type, createdAt, terminatedAt, domainName, projectName, agentNames, ownerEmail.',
    currentMeaning: 'the session whose detail drawer is open',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () =>
      openedItem(
        list.rows,
        openedId,
        pathWithSearchParam(
          pathname,
          search,
          SESSION_DETAIL_PARAM,
          openedId ?? '',
        ),
      ),
  });

  return null;
};

/**
 * `bai_list_visible_session`, `bai_get_session_filter` and
 * `bai_get_current_session` for the session list (ADR 0025).
 */
const WebMCPSessionListTools: React.FC<WebMCPSessionListToolsProps> = (
  props,
) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <SessionListToolsRegistrar {...props} /> : null;
};

export default WebMCPSessionListTools;
