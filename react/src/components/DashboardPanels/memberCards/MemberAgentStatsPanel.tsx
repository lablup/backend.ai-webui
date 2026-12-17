/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { MemberAgentStatsPanelQuery } from '../../../__generated__/MemberAgentStatsPanelQuery.graphql';
import { AgentStatsView, type AgentSlotTotals } from '../../AgentStats';
import { useDashboardResourceGroups } from '../DashboardResourceGroups';
import { countText } from '../countAliases';
import { PanelPermissionBoundary, readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { BAIBoardItemErrorBoundary, BAISkeleton } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// One page holds every agent a user can see; the aggregates have no resource sums.
export const AGENT_LIMIT = 1000;

interface AgentSlots {
  readonly resources: ReadonlyArray<{
    readonly slotName: string;
    readonly capacity: unknown;
    readonly used: unknown;
  }>;
}

/** Sums the agents' resources per slot; what is free is capacity less usage. */
export const agentSlotTotals = (
  agents: ReadonlyArray<AgentSlots>,
): AgentSlotTotals => {
  const capacity: Record<string, number> = {};
  const used: Record<string, number> = {};
  for (const resource of agents.flatMap((agent) => agent.resources)) {
    capacity[resource.slotName] =
      (capacity[resource.slotName] ?? 0) + (Number(resource.capacity) || 0);
    used[resource.slotName] =
      (used[resource.slotName] ?? 0) + (Number(resource.used) || 0);
  }
  const free = _.mapValues(capacity, (total, key) =>
    Math.max(total - (used[key] ?? 0), 0),
  );
  return { capacity, used, free };
};

const MemberAgentStats: React.FC<{ fetchKey: string }> = ({ fetchKey }) => {
  'use memo';
  const allowed = useDashboardResourceGroups();
  const data = useLazyLoadQuery<MemberAgentStatsPanelQuery>(
    graphql`
      query MemberAgentStatsPanelQuery(
        $scope: AgentScope!
        $limit: Int!
        $hasScope: Boolean!
      ) {
        scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          limit: $limit
        ) @include(if: $hasScope) @catch(to: RESULT) {
          totalCount
          items {
            schedulable
            resources {
              slotName
              capacity
              used
            }
          }
        }
      }
    `,
    {
      scope: { resourceGroupIds: allowed?.ids ?? [] },
      limit: AGENT_LIMIT,
      hasScope: (allowed?.ids.length ?? 0) > 0,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const page = readPrimary(data.scopedAgents);
  const items = page?.items ?? [];
  return (
    <AgentStatsView
      totalResource={page ? agentSlotTotals(items) : null}
      schedulableText={countText(
        items.filter((item) => item.schedulable).length,
      )}
      aliveText={countText(page?.totalCount ?? null)}
    />
  );
};

/** Agent totals over the nodes a user may see, without the SFTP-only ones. */
const MemberAgentStatsPanel: React.FC<PanelComponentProps> = ({ fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIBoardItemErrorBoundary
      title={t('agentStats.AgentStats')}
      status="error"
      resetKeys={[fetchKey]}
    >
      <PanelPermissionBoundary resetKeys={[fetchKey]}>
        <Suspense fallback={<BAISkeleton />}>
          <MemberAgentStats fetchKey={fetchKey} />
        </Suspense>
      </PanelPermissionBoundary>
    </BAIBoardItemErrorBoundary>
  );
};

export default MemberAgentStatsPanel;
