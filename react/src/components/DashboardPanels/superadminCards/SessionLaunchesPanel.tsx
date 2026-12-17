/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionLaunchesPanelQuery } from '../../../__generated__/SessionLaunchesPanelQuery.graphql';
import type { SessionLaunchesPanelWaitQuery } from '../../../__generated__/SessionLaunchesPanelWaitQuery.graphql';
import { searchScopeIds, type CardScope } from '../cardScope';
import ScopedCard from '../cards/ScopedCard';
import StatRow from '../charts/StatRow';
import { countText, readCounts } from '../countAliases';
import { readPrimary, readSecondary } from '../panelPermission';
import type { DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import {
  LAUNCH_OUTCOMES,
  launchOutcomeFilter,
  queueWaitStats,
} from './superadminCardData';
import { Text } from '@lablup/ui-common/Text';
import { BAIFlex, formatCompactDuration } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The newest started sessions the queue wait is computed over. */
const WAIT_SAMPLE_SIZE = 100;

const SESSION_TARGET_TYPE = 'session';
const RESERVED_STATE = 'reserved';

/** The reservation time of each sampled session, from its transition history. */
const QueueWait: React.FC<{
  sessions: ReadonlyArray<{ entityId: string; createdAt: string }>;
  started: number;
  fetchKey: string;
}> = ({ sessions, started, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const data = useLazyLoadQuery<SessionLaunchesPanelWaitQuery>(
    graphql`
      query SessionLaunchesPanelWaitQuery(
        $filter: AdminTransitionHistoryFilter!
        $limit: Int!
      ) {
        adminTransitionHistories(filter: $filter, limit: $limit)
          @catch(to: RESULT) {
          items {
            targetId
            createdAt
          }
        }
      }
    `,
    {
      filter: {
        targetType: { equals: SESSION_TARGET_TYPE },
        targetId: { in: sessions.map((session) => session.entityId) },
        category: { equals: 'STATE' },
        toState: { equals: RESERVED_STATE },
        result: { equals: 'SUCCESS' },
      },
      limit: sessions.length,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const reservedAt = _.mapValues(
    _.keyBy(
      readSecondary(data.adminTransitionHistories).value?.items,
      'targetId',
    ),
    'createdAt',
  );
  const wait = queueWaitStats(
    sessions.map((session) => ({
      createdAt: session.createdAt,
      reservedAt: reservedAt[session.entityId],
    })),
  );
  return (
    <>
      <StatRow
        items={[
          {
            key: 'mean',
            label: t('dashboard.card.MeanQueueWait'),
            value: wait ? formatCompactDuration(wait.meanMs) : '-',
            size: 'sm',
          },
          {
            key: 'median',
            label: t('dashboard.card.MedianQueueWait'),
            value: wait ? formatCompactDuration(wait.medianMs) : '-',
            size: 'sm',
          },
        ]}
      />
      {wait && started > sessions.length ? (
        <Text type="supporting" size="sm">
          {t('dashboard.card.QueueWaitSampled', {
            sampled: sessions.length,
            total: started,
          })}
        </Text>
      ) : null}
    </>
  );
};

const SessionLaunches: React.FC<{
  scope: CardScope;
  timeRange: DateTimeWindow;
  fetchKey: string;
}> = ({ scope, timeRange, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const variables = useDeferredValue({
    scope: searchScopeIds(scope),
    started: launchOutcomeFilter(timeRange, 'started'),
    cancelled: launchOutcomeFilter(timeRange, 'cancelled'),
    pending: launchOutcomeFilter(timeRange, 'pending'),
    sampleSize: WAIT_SAMPLE_SIZE,
  });
  const data = useLazyLoadQuery<SessionLaunchesPanelQuery>(
    graphql`
      query SessionLaunchesPanelQuery(
        $scope: SessionScope!
        $started: ScopedSessionFilter!
        $cancelled: ScopedSessionFilter!
        $pending: ScopedSessionFilter!
        $sampleSize: Int!
      ) {
        started: scopedSessions(
          scope: $scope
          filter: $started
          orderBy: [{ createdAt: DESC }]
          limit: $sampleSize
        ) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            createdAt
          }
        }
        cancelled: scopedSessions(scope: $scope, filter: $cancelled, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        pending: scopedSessions(scope: $scope, filter: $pending, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const counts = readCounts(data, LAUNCH_OUTCOMES);
  const sampled = readPrimary(data.started)?.items ?? [];
  const labels = {
    started: t('dashboard.card.LaunchStarted'),
    cancelled: t('dashboard.card.LaunchCancelled'),
    pending: t('dashboard.card.Pending'),
  };
  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <StatRow
        compact
        items={LAUNCH_OUTCOMES.map((outcome) => ({
          key: outcome,
          label: labels[outcome],
          value: countText(counts[outcome]),
          size: 'sm',
        }))}
      />
      {sampled.length > 0 ? (
        <QueueWait
          sessions={sampled}
          started={counts.started ?? 0}
          fetchKey={fetchKey}
        />
      ) : null}
    </BAIFlex>
  );
};

/** Sessions created in the card's range by how their launch went, and how long they queued before being reserved. */
const SessionLaunchesPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const heading = {
    title: t('dashboard.card.SessionLaunches'),
    tooltip: t('dashboard.card.SessionLaunchesTooltip'),
  };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(cardScope, key) => (
        <SessionLaunches
          scope={cardScope}
          timeRange={vars.timeRange}
          fetchKey={key}
        />
      )}
    </ScopedCard>
  );
};

export default SessionLaunchesPanel;
