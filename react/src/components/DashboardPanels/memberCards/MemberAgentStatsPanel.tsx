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

// The aggregates have no resource sums, so the agents are read in pages of the
// maximum size (100) and summed. The pages beyond the last one hold no agent.
export const AGENT_PAGE_COUNT = 5;

/** The agents of the pages that were read, with the total the first page reports. */
export const readAgentPages = <
  T extends {
    readonly totalCount: number;
    readonly items: ReadonlyArray<unknown>;
  },
>(
  pages: ReadonlyArray<Parameters<typeof readPrimary<T>>[0]>,
): {
  totalCount: number;
  items: Array<T['items'][number]>;
  /** More agents exist than the pages hold, so sums and counts of the items fall short. */
  truncated: boolean;
} | null => {
  const first = readPrimary(pages[0]);
  if (!first) return null;
  const items = pages.flatMap((page) => readPrimary(page)?.items ?? []);
  return {
    totalCount: first.totalCount,
    items,
    truncated: first.totalCount > items.length,
  };
};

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
        $hasScope: Boolean!
      ) {
        page0: scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 0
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
        page1: scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 100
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
        page2: scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 200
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
        page3: scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 300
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
        page4: scopedAgents(
          scope: $scope
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 400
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
      hasScope: (allowed?.ids.length ?? 0) > 0,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const page = readAgentPages([
    data.page0,
    data.page1,
    data.page2,
    data.page3,
    data.page4,
  ]);
  const items = page?.items ?? [];
  return (
    <AgentStatsView
      totalResource={page ? agentSlotTotals(items) : null}
      schedulableText={`${countText(
        items.filter((item) => item.schedulable).length,
      )}${page?.truncated ? '+' : ''}`}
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
