/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionStatusPanelQuery } from '../../../__generated__/SessionStatusPanelQuery.graphql';
import { PermissionDeniedError } from '../../../helper/permissionDenied';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import SessionListModal, {
  type SessionListSelection,
} from '../SessionListModal';
import type { CardScope } from '../cardScope';
import DonutChart from '../charts/DonutChart';
import StatRow from '../charts/StatRow';
import { countText } from '../countAliases';
import { toDonutRows } from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import ScopedCard from './ScopedCard';
import { BAIFlex, useSessionTypeLabel } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type SessionState =
  | 'PENDING'
  | 'RESERVED'
  | 'PREPARING'
  | 'CREATING'
  | 'RUNNING'
  | 'STOPPING'
  | 'STOPPED'
  | 'TERMINATING';

// Every state of a live session is in one group, so the groups but `stopped` add up to the type donut's total.
const STATUS_GROUPS = [
  { key: 'pending', states: ['PENDING'] },
  { key: 'starting', states: ['RESERVED', 'PREPARING', 'CREATING'] },
  { key: 'running', states: ['RUNNING'] },
  { key: 'terminating', states: ['STOPPING', 'TERMINATING'] },
  // A stopped session can be started again, so it is not active.
  { key: 'stopped', states: ['STOPPED'] },
] as const satisfies ReadonlyArray<{
  key: string;
  states: ReadonlyArray<SessionState>;
}>;

const ACTIVE_STATES: ReadonlyArray<SessionState> = STATUS_GROUPS.filter(
  ({ key }) => key !== 'stopped',
).flatMap(({ states }) => states);

const SESSION_TYPES = [
  { key: 'interactive', type: 'INTERACTIVE' },
  { key: 'batch', type: 'BATCH' },
  { key: 'inference', type: 'INFERENCE' },
  { key: 'system', type: 'SYSTEM' },
] as const;

type StatusKey = (typeof STATUS_GROUPS)[number]['key'];
type TypeKey = (typeof SESSION_TYPES)[number]['key'];
type CountKey = StatusKey | TypeKey;

/** The counts of the status groups and of the active sessions by type. */
type StatusCounts = Readonly<Record<CountKey, number>>;

/** Groups the per-(state, type) counts of one aggregate request. */
export const toStatusCounts = (
  groups: ReadonlyArray<{
    readonly key: {
      readonly state?: string | null;
      readonly sessionType?: string | null;
    };
    readonly count: number;
  }>,
): StatusCounts => {
  const countOf = (states: ReadonlyArray<string>, type?: string): number =>
    _.sumBy(groups, (group) =>
      states.includes(group.key.state ?? '') &&
      (!type || group.key.sessionType === type)
        ? group.count
        : 0,
    );
  return {
    ...Object.fromEntries(
      STATUS_GROUPS.map(({ key, states }) => [key, countOf(states)]),
    ),
    ...Object.fromEntries(
      SESSION_TYPES.map(({ key, type }) => [key, countOf(ACTIVE_STATES, type)]),
    ),
  } as StatusCounts;
};

/** The statuses as the stat row, the active sessions by type as a donut; each opens its sessions in a modal. */
const SessionStatusView: React.FC<{
  counts: StatusCounts;
  isMine: boolean;
  fetchKey: string;
}> = ({ counts, isMine, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const sessionTypeLabel = useSessionTypeLabel();
  const [selection, setSelection] = useState<SessionListSelection | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const openList = (next: SessionListSelection) => {
    setSelection(next);
    setIsListOpen(true);
  };
  const statusLabels: Record<StatusKey, string> = {
    pending: t('dashboard.card.Pending'),
    starting: t('dashboard.card.Starting'),
    running: t('dashboard.card.Running'),
    terminating: t('dashboard.card.Terminating'),
    stopped: t('dashboard.card.Stopped'),
  };
  // Every session has one of the four types, so the ring's sum is the active total.
  const typeRows = toDonutRows(
    SESSION_TYPES.map(({ key, type }) => ({
      key: type,
      label: sessionTypeLabel(type),
      count: counts[key],
    })),
  );
  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="sm"
      style={{ flex: 1, minHeight: 0 }}
    >
      <StatRow
        compact
        items={STATUS_GROUPS.map(({ key, states }) => ({
          key,
          label: statusLabels[key],
          value: countText(counts[key]),
          size: 'sm',
          onClick: () =>
            openList({
              title: t('dashboard.card.RowsOfGroup', {
                title: t('session.Status'),
                group: statusLabels[key],
              }),
              filter: { state: { in: [...states] } },
            }),
        }))}
      />
      <DonutChart
        label={t('dashboard.card.ActiveByType')}
        emptyText={t('dashboard.card.NoActiveSessions')}
        columnLabels={{
          name: t('session.SessionType'),
          value: t('dashboard.card.Count'),
          percent: t('dashboard.card.Share'),
        }}
        rows={typeRows}
        onRowClick={(rowType) => {
          const type = SESSION_TYPES.find((item) => item.type === rowType);
          if (!type) return;
          openList({
            title: t('dashboard.card.RowsOfGroup', {
              title: t('dashboard.card.ActiveByType'),
              group: sessionTypeLabel(type.type),
            }),
            filter: {
              state: { in: [...ACTIVE_STATES] },
              sessionType: { equals: type.type },
            },
          });
        }}
      />
      <SessionListModal
        selection={selection}
        isOpen={isListOpen}
        isMine={isMine}
        fetchKey={fetchKey}
        onClose={() => setIsListOpen(false)}
      />
    </BAIFlex>
  );
};

/** Room for every (state, type) pair of the live states, so no group is cut. */
const GROUP_LIMIT = 100;

/** The sessions by state and type in one aggregate request; a scope the viewer may not read throws a denial. */
const SessionCounts: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const [userInfo] = useCurrentUserInfo();
  // Terminated sessions are left out of the request.
  const live = { state: { in: [...ACTIVE_STATES, 'STOPPED' as const] } };
  const variables = useDeferredValue(
    scope.kind === 'mine'
      ? {
          scope: [{ userId: userInfo.uuid }],
          filter: { ...live, projectId: { equals: scope.projectId } },
        }
      : scope.kind === 'project'
        ? { scope: [{ projectId: scope.projectId }], filter: live }
        : { scope: [{ domainId: scope.domainId }], filter: live },
  );
  const data = useLazyLoadQuery<SessionStatusPanelQuery>(
    graphql`
      query SessionStatusPanelQuery(
        $scope: [SessionAggregateScope!]!
        $filter: ScopedSessionFilter
        $limit: Int!
      ) {
        scopedSessionAggregates(
          scope: $scope
          filter: $filter
          groupBy: { state: {}, sessionType: {} }
          limit: $limit
        ) @catch(to: RESULT) {
          error
          groups {
            key {
              state
              sessionType
            }
            count
          }
        }
      }
    `,
    { ...variables, limit: GROUP_LIMIT },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const aggregate = readPrimary(data.scopedSessionAggregates)?.[0];
  // The server answers a refused scope with an error text of the scope; the card shows the denial.
  if (aggregate?.error) throw new PermissionDeniedError('forbidden');
  return (
    <SessionStatusView
      counts={toStatusCounts(aggregate?.groups ?? [])}
      isMine={scope.kind === 'mine'}
      fetchKey={fetchKey}
    />
  );
};

/** Sessions right now by status, and the active ones by type, in the page's scope. */
const SessionStatusPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        mine: {
          title: t('session.MySessions'),
          tooltip: t('dashboard.card.MySessionsTooltip'),
        },
        project: { title: t('dashboard.card.SessionStatus') },
      }}
    >
      {(cardScope, key) => <SessionCounts scope={cardScope} fetchKey={key} />}
    </ScopedCard>
  );
};

export default SessionStatusPanel;
