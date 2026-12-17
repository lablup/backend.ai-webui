/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AgentStatsPanelQuery } from '../../../__generated__/AgentStatsPanelQuery.graphql';
import { AgentStatsView } from '../../AgentStats';
import { countText } from '../countAliases';
import {
  agentSlotTotals,
  readAgentPages,
} from '../memberCards/MemberAgentStatsPanel';
import { PanelPermissionBoundary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { BAIBoardItemErrorBoundary, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const AgentStatsContent: React.FC<{ fetchKey: string }> = ({ fetchKey }) => {
  'use memo';
  const data = useLazyLoadQuery<AgentStatsPanelQuery>(
    graphql`
      query AgentStatsPanelQuery {
        page0: adminAgents(
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 0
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
        page1: adminAgents(
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 100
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
        page2: adminAgents(
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 200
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
        page3: adminAgents(
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 300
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
        page4: adminAgents(
          filter: { status: { equals: ALIVE } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 400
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
    {},
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const alive = readAgentPages([
    data.page0,
    data.page1,
    data.page2,
    data.page3,
    data.page4,
  ]);
  return (
    <AgentStatsView
      totalResource={alive ? agentSlotTotals(alive.items) : null}
      schedulableText={`${countText(
        alive ? alive.items.filter((agent) => agent.schedulable).length : null,
      )}${alive?.truncated ? '+' : ''}`}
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
