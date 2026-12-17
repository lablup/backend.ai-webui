/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AgentsPanelQuery } from '../../../__generated__/AgentsPanelQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import ScopedCard from '../cards/ScopedCard';
import StatRow from '../charts/StatRow';
import { countText } from '../countAliases';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { AGENT_STATUSES } from './superadminCardData';
import { BAIAgentTable, BAIFlex } from 'backend.ai-ui';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The most statuses an aggregate groups; every agent status fits. */
const STATUS_GROUP_LIMIT = 10;

const AgentList: React.FC<{ fetchKey: string }> = ({ fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 5 });
  const variables = {
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    groupLimit: STATUS_GROUP_LIMIT,
  };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<AgentsPanelQuery>(
    graphql`
      query AgentsPanelQuery($limit: Int!, $offset: Int!, $groupLimit: Int!) {
        statuses: adminAgentAggregate(
          groupBy: { status: {} }
          limit: $groupLimit
        ) @catch(to: RESULT) {
          groups {
            key {
              status
            }
            count
          }
        }
        agents: adminAgents(limit: $limit, offset: $offset) @catch(to: RESULT) {
          totalCount
          items {
            ...BAIAgentTableFragment
            entityId
            runningKernels: kernels(
              filter: { state: { equals: RUNNING } }
              limit: 1
            ) {
              totalCount
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const agents = readPrimary(data.agents);
  const runningKernelsOf = new Map(
    (agents?.items ?? []).map((agent) => [
      agent.entityId,
      agent.runningKernels.totalCount,
    ]),
  );
  const statuses = readPrimary(data.statuses);
  const counts = Object.fromEntries(
    AGENT_STATUSES.map((status) => [
      status,
      statuses
        ? (statuses.groups.find((group) => group.key.status === status)
            ?.count ?? 0)
        : null,
    ]),
  ) as Record<(typeof AGENT_STATUSES)[number], number | null>;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <StatRow
        items={AGENT_STATUSES.map((status) => ({
          key: status,
          label: status,
          value: countText(counts[status]),
          size: 'sm',
        }))}
      />
      <BAIAgentTable
        size="small"
        agentsFragment={agents?.items ?? []}
        loading={deferredVariables !== variables}
        scroll={{ x: 'max-content' }}
        // The card lists who and where the agents are, and their state.
        customizeColumns={(baseColumns) => [
          ...baseColumns.filter((column) =>
            ['name', 'resourceGroup', 'status', 'schedulable'].includes(
              String(column.key),
            ),
          ),
          {
            key: 'containers',
            title: t('dashboard.card.Containers'),
            align: 'right',
            render: (_value, agent) =>
              runningKernelsOf.get(agent.entityId) ?? '-',
          },
        ]}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: agents?.totalCount ?? 0,
          onChange: (current, pageSize) =>
            setTablePaginationOption({ current, pageSize }),
        }}
      />
    </BAIFlex>
  );
};

/** Every agent of the cluster by status, and the agents themselves. */
const AgentsPanel: React.FC<PanelComponentProps> = ({ scope, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const heading = {
    title: t('dashboard.card.Agents'),
    tooltip: t('dashboard.card.AgentsTooltip'),
  };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(_cardScope, key) => <AgentList fetchKey={key} />}
    </ScopedCard>
  );
};

export default AgentsPanel;
