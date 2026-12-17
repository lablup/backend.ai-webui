/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AgentStatsPanelQuery } from '../../../__generated__/AgentStatsPanelQuery.graphql';
import { AgentStatsView } from '../../AgentStats';
import { countText } from '../countAliases';
import {
  AGENT_LIMIT,
  agentSlotTotals,
} from '../memberCards/MemberAgentStatsPanel';
import { PanelPermissionBoundary, readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { BAIBoardItemErrorBoundary, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const AgentStatsContent: React.FC<{ fetchKey: string }> = ({ fetchKey }) => {
  'use memo';
  const data = useLazyLoadQuery<AgentStatsPanelQuery>(
    graphql`
      query AgentStatsPanelQuery($limit: Int!) {
        alive: adminAgents(
          filter: { status: { equals: ALIVE } }
          limit: $limit
        ) @catch(to: RESULT) {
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
    { limit: AGENT_LIMIT },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const alive = readPrimary(data.alive);
  return (
    <AgentStatsView
      totalResource={alive ? agentSlotTotals(alive.items) : null}
      schedulableText={countText(
        alive ? alive.items.filter((agent) => agent.schedulable).length : null,
      )}
      aliveText={countText(alive?.totalCount ?? null)}
    />
  );
};

/** The cluster's total resources and agent counts, fetched only while the card is on the board. */
const AgentStatsPanel: React.FC<PanelComponentProps> = ({ fetchKey }) => {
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
          <AgentStatsContent fetchKey={fetchKey} />
        </Suspense>
      </PanelPermissionBoundary>
    </BAIBoardItemErrorBoundary>
  );
};

export default AgentStatsPanel;
