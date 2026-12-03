/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionStatusPanelDomainQuery } from '../../../__generated__/SessionStatusPanelDomainQuery.graphql';
import type { SessionStatusPanelMineQuery } from '../../../__generated__/SessionStatusPanelMineQuery.graphql';
import type {
  SessionStatusPanelProjectQuery,
  SessionV2Filter,
  SessionV2Status,
  SessionV2Type,
} from '../../../__generated__/SessionStatusPanelProjectQuery.graphql';
import { getSessionV2StatusBuckets } from '../../../helper/sessionStatusBuckets';
import SessionListModal, {
  sessionMinilangIn,
  type SessionListSelection,
} from '../SessionListModal';
import type { CardScope } from '../cardScope';
import DonutChart from '../charts/DonutChart';
import StatRow from '../charts/StatRow';
import { countText, readCounts, type CountAlias } from '../countAliases';
import { toDonutRows } from '../memberCards/memberCardData';
import type { PanelComponentProps } from '../types';
import ScopedCard from './ScopedCard';
import { BAIFlex, useSessionTypeLabel } from 'backend.ai-ui';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// Every active status is in one group, so the groups add up to the type donut's total.
const STATUS_GROUPS = [
  { key: 'pending', statuses: ['PENDING', 'PREEMPTED', 'RESCHEDULING'] },
  {
    key: 'starting',
    statuses: ['RESERVED', 'SCHEDULED', 'PREPARING', 'PREPARED', 'CREATING'],
  },
  { key: 'running', statuses: ['RUNNING', 'DEPRIORITIZING'] },
  { key: 'terminating', statuses: ['TERMINATING'] },
] as const satisfies ReadonlyArray<{
  key: string;
  statuses: ReadonlyArray<SessionV2Status>;
}>;

const SESSION_TYPES = [
  { key: 'interactive', type: 'INTERACTIVE' },
  { key: 'batch', type: 'BATCH' },
  { key: 'inference', type: 'INFERENCE' },
  { key: 'system', type: 'SYSTEM' },
] as const satisfies ReadonlyArray<{ key: string; type: SessionV2Type }>;

type CountKey =
  (typeof STATUS_GROUPS)[number]['key'] | (typeof SESSION_TYPES)[number]['key'];

type StatusCounts = Readonly<Record<CountKey, CountAlias>>;

const COUNT_KEYS: ReadonlyArray<CountKey> = [
  ...STATUS_GROUPS.map(({ key }) => key),
  ...SESSION_TYPES.map(({ key }) => key),
];

const ACTIVE_STATUSES = getSessionV2StatusBuckets(true).running;

/** One count alias per status group and per active session type, narrowed by `base`. */
export const sessionCountFilters = (
  base: SessionV2Filter = {},
): Record<CountKey, SessionV2Filter> => {
  const withStatus = (statuses: ReadonlyArray<SessionV2Status>) => ({
    ...base,
    status: { in: [...statuses] },
  });
  const activeOfType = (type: SessionV2Type): SessionV2Filter => ({
    ...withStatus(ACTIVE_STATUSES),
    sessionType: { equals: type },
  });
  return {
    pending: withStatus(STATUS_GROUPS[0].statuses),
    starting: withStatus(STATUS_GROUPS[1].statuses),
    running: withStatus(STATUS_GROUPS[2].statuses),
    terminating: withStatus(STATUS_GROUPS[3].statuses),
    interactive: activeOfType('INTERACTIVE'),
    batch: activeOfType('BATCH'),
    inference: activeOfType('INFERENCE'),
    system: activeOfType('SYSTEM'),
  };
};

/** The statuses as the stat row, the active sessions by type as a donut; each opens its sessions in a modal. */
const SessionStatusView: React.FC<{
  data: StatusCounts;
  isMine: boolean;
  fetchKey: string;
}> = ({ data, isMine, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const sessionTypeLabel = useSessionTypeLabel();
  const counts = readCounts(data, COUNT_KEYS);
  const [selection, setSelection] = useState<SessionListSelection | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  // A denied count would list nothing but the same denial.
  const openList = (key: CountKey, next: SessionListSelection) => {
    if (counts[key] === null) return;
    setSelection(next);
    setIsListOpen(true);
  };
  const statusLabels: Record<(typeof STATUS_GROUPS)[number]['key'], string> = {
    pending: t('dashboard.card.Pending'),
    starting: t('dashboard.card.Starting'),
    running: t('dashboard.card.Running'),
    terminating: t('dashboard.card.Terminating'),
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
        items={STATUS_GROUPS.map(({ key }) => ({
          key,
          label: statusLabels[key],
          value: countText(counts[key]),
          size: 'sm',
          onClick: () =>
            openList(key, {
              title: t('dashboard.card.RowsOfGroup', {
                title: t('session.Status'),
                group: statusLabels[key],
              }),
              filter: sessionMinilangIn(
                'status',
                STATUS_GROUPS.find((group) => group.key === key)!.statuses,
              ),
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
          openList(type.key, {
            title: t('dashboard.card.RowsOfGroup', {
              title: t('dashboard.card.ActiveByType'),
              group: sessionTypeLabel(type.type),
            }),
            filter: `(${sessionMinilangIn('status', ACTIVE_STATUSES)}) & (${sessionMinilangIn('type', [type.key])})`,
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

const MineSessionCounts: React.FC<{ projectId: string; fetchKey: string }> = ({
  projectId,
  fetchKey,
}) => {
  'use memo';
  const variables = useDeferredValue(
    sessionCountFilters({ projectId: { equals: projectId } }),
  );
  const data = useLazyLoadQuery<SessionStatusPanelMineQuery>(
    graphql`
      query SessionStatusPanelMineQuery(
        $pending: SessionV2Filter!
        $starting: SessionV2Filter!
        $running: SessionV2Filter!
        $terminating: SessionV2Filter!
        $interactive: SessionV2Filter!
        $batch: SessionV2Filter!
        $inference: SessionV2Filter!
        $system: SessionV2Filter!
      ) {
        pending: mySessionsV2(filter: $pending, limit: 1) @catch(to: RESULT) {
          count
        }
        starting: mySessionsV2(filter: $starting, limit: 1) @catch(to: RESULT) {
          count
        }
        running: mySessionsV2(filter: $running, limit: 1) @catch(to: RESULT) {
          count
        }
        terminating: mySessionsV2(filter: $terminating, limit: 1)
          @catch(to: RESULT) {
          count
        }
        interactive: mySessionsV2(filter: $interactive, limit: 1)
          @catch(to: RESULT) {
          count
        }
        batch: mySessionsV2(filter: $batch, limit: 1) @catch(to: RESULT) {
          count
        }
        inference: mySessionsV2(filter: $inference, limit: 1)
          @catch(to: RESULT) {
          count
        }
        system: mySessionsV2(filter: $system, limit: 1) @catch(to: RESULT) {
          count
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return <SessionStatusView data={data} isMine fetchKey={fetchKey} />;
};

const ProjectSessionCounts: React.FC<{
  projectId: string;
  fetchKey: string;
}> = ({ projectId, fetchKey }) => {
  'use memo';
  const variables = useDeferredValue({ projectId, ...sessionCountFilters() });
  const data = useLazyLoadQuery<SessionStatusPanelProjectQuery>(
    graphql`
      query SessionStatusPanelProjectQuery(
        $projectId: UUID!
        $pending: SessionV2Filter!
        $starting: SessionV2Filter!
        $running: SessionV2Filter!
        $terminating: SessionV2Filter!
        $interactive: SessionV2Filter!
        $batch: SessionV2Filter!
        $inference: SessionV2Filter!
        $system: SessionV2Filter!
      ) {
        pending: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $pending
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        starting: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $starting
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        running: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $running
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        terminating: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $terminating
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        interactive: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $interactive
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        batch: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $batch
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        inference: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $inference
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        system: projectSessionsV2(
          scope: { projectId: $projectId }
          filter: $system
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return <SessionStatusView data={data} isMine={false} fetchKey={fetchKey} />;
};

const DomainSessionCounts: React.FC<{ domainId: string; fetchKey: string }> = ({
  domainId,
  fetchKey,
}) => {
  'use memo';
  const variables = useDeferredValue({ domainId, ...sessionCountFilters() });
  const data = useLazyLoadQuery<SessionStatusPanelDomainQuery>(
    graphql`
      query SessionStatusPanelDomainQuery(
        $domainId: UUID!
        $pending: SessionV2Filter!
        $starting: SessionV2Filter!
        $running: SessionV2Filter!
        $terminating: SessionV2Filter!
        $interactive: SessionV2Filter!
        $batch: SessionV2Filter!
        $inference: SessionV2Filter!
        $system: SessionV2Filter!
      ) {
        pending: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $pending
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        starting: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $starting
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        running: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $running
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        terminating: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $terminating
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        interactive: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $interactive
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        batch: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $batch
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        inference: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $inference
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        system: scopedSessionsV2(
          scope: { domain: [{ value: $domainId }] }
          filter: $system
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return <SessionStatusView data={data} isMine={false} fetchKey={fetchKey} />;
};

const SessionCounts: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  switch (scope.kind) {
    case 'mine':
      return (
        <MineSessionCounts projectId={scope.projectId} fetchKey={fetchKey} />
      );
    case 'project':
      return (
        <ProjectSessionCounts projectId={scope.projectId} fetchKey={fetchKey} />
      );
    case 'domain':
      return (
        <DomainSessionCounts domainId={scope.domainId} fetchKey={fetchKey} />
      );
  }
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
        project: {
          title: t('dashboard.card.SessionStatus'),
          tooltip: t('dashboard.card.SessionStatusTooltip'),
        },
      }}
    >
      {(cardScope, key) => <SessionCounts scope={cardScope} fetchKey={key} />}
    </ScopedCard>
  );
};

export default SessionStatusPanel;
