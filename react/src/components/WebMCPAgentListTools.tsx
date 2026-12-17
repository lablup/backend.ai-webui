/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPAgentListToolsFragment$key } from '../__generated__/WebMCPAgentListToolsFragment.graphql';
import {
  openedItem,
  usePageReadTools,
  viewStateResult,
  visibleRowsResult,
  type PageToolColumn,
  type PageToolRow,
  type ViewParamValue,
} from '../helper/webmcpPageTools';
import {
  filterOutNullAndUndefined,
  useBAIWebMCPActive,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

/** `BAIAgentTable` columns that render a reported field, with their defaults. */
export const AGENT_TOOL_COLUMNS: ReadonlyArray<PageToolColumn> = [
  { key: 'name', fields: ['endpoint'] },
  { key: 'region', fields: ['region'] },
  { key: 'architecture', fields: ['architecture'] },
  { key: 'version', fields: ['version'], defaultHidden: true },
  { key: 'firstContactAt', fields: ['firstContact'] },
  { key: 'lostAt', fields: ['lostAt'], defaultHidden: true },
  { key: 'allocation', fields: ['resources'] },
  { key: 'resourceGroup', fields: ['resourceGroup'] },
  { key: 'status', fields: ['status'] },
  { key: 'schedulable', fields: ['schedulable'] },
];

export interface WebMCPAgentListToolsProps {
  agentsFrgmt: WebMCPAgentListToolsFragment$key;
  columnOverrides?: BAITableColumnOverrideRecord | null;
  page: number;
  pageSize: number;
  total?: number | null;
  /** The time of the latest `lost` observation, keyed by the agent `entityId`. */
  lostAtByAgentId?: Readonly<Record<string, string | null | undefined>>;
  /** The rows are still those of the previous view. */
  pending?: boolean;
  /** The list's URL params (`tab`, `status`, `filter`, `order`). */
  viewParams: Readonly<Record<string, ViewParamValue>>;
  /** `entityId` of the agent whose detail drawer is open. */
  openedAgentId?: string | null;
}

const AgentListToolsRegistrar: React.FC<WebMCPAgentListToolsProps> = ({
  agentsFrgmt,
  columnOverrides,
  lostAtByAgentId,
  page,
  pageSize,
  total,
  pending,
  viewParams,
  openedAgentId,
}) => {
  'use memo';
  const { pathname } = useLocation();

  const agents = useFragment(
    graphql`
      fragment WebMCPAgentListToolsFragment on Agent @relay(plural: true) {
        entityId
        name
        addr
        region
        architecture
        version
        firstContactAt
        resources {
          slotName
          capacity
          used
        }
        resourceGroupId
        resourceGroup {
          name
        }
        status
        schedulable
      }
    `,
    agentsFrgmt,
  );

  const nodes = filterOutNullAndUndefined(agents);
  const rows: Array<PageToolRow> = _.map(nodes, (agent) => ({
    id: agent.name,
    endpoint: agent.addr ?? null,
    region: agent.region ?? null,
    architecture: agent.architecture ?? null,
    version: agent.version ?? null,
    firstContact: agent.firstContactAt ?? null,
    lostAt: lostAtByAgentId?.[agent.entityId] ?? null,
    resources: _.map(agent.resources, (resource) => ({
      slotName: resource.slotName,
      capacity: resource.capacity,
      used: resource.used,
    })),
    resourceGroup: agent.resourceGroup?.name ?? agent.resourceGroupId,
    status: agent.status ?? null,
    schedulable: agent.schedulable ?? null,
  }));
  const list = visibleRowsResult({
    rows,
    columns: AGENT_TOOL_COLUMNS,
    columnOverrides,
    page,
    pageSize,
    total,
    pending,
  });
  const openedRowId = openedAgentId
    ? (_.find(nodes, (agent) => agent.entityId === openedAgentId)?.name ??
      openedAgentId)
    : null;

  usePageReadTools({
    noun: 'agent',
    plural: 'agents',
    rowFields:
      'Row fields: id (agent name), endpoint, region, architecture, version, firstContact, lostAt, resources (slotName, capacity and used of each resource slot), resourceGroup, status, schedulable.',
    currentMeaning:
      'the agent whose detail drawer is open; agents have no deep link, so path is null',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () => openedItem(list.rows, openedRowId, null),
  });

  return null;
};

/**
 * `bai_list_visible_agent`, `bai_get_agent_filter` and
 * `bai_get_current_agent` for the agent list (ADR 0025).
 */
const WebMCPAgentListTools: React.FC<WebMCPAgentListToolsProps> = (props) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <AgentListToolsRegistrar {...props} /> : null;
};

export default WebMCPAgentListTools;
