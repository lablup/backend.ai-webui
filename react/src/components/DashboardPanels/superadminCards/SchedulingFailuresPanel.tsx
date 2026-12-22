/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SchedulingFailuresPanelQuery } from '../../../__generated__/SchedulingFailuresPanelQuery.graphql';
import type { SchedulingFailuresPanelSessionsQuery } from '../../../__generated__/SchedulingFailuresPanelSessionsQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import ScopedCard from '../cards/ScopedCard';
import DonutChart from '../charts/DonutChart';
import { readCounts } from '../countAliases';
import { toDonutRows } from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import { withinWindow, type DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import { useOpenSessionDetail } from '../useOpenSessionDetail';
import { useResetPageOn } from '../useResetPageOn';
import {
  SCHEDULING_FAILURE_STATES,
  type SchedulingFailureState,
} from './superadminCardData';
import {
  BAIFlex,
  BAILink,
  BAIModal,
  BAISchedulingHistoryNodes,
  BAISkeleton,
  BAIText,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  type GraphQLFilter,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type FailureGroup = SchedulingFailureState | 'other';

const FAILURE_GROUPS: ReadonlyArray<FailureGroup> = [
  ...SCHEDULING_FAILURE_STATES,
  'other',
];

/** Every failed attempt of `window`, whatever state it was moving the session to. */
const failureFilter = (window: DateTimeWindow): GraphQLFilter => ({
  ...withinWindow('createdAt', window),
  targetType: { equals: 'session' },
  category: { equals: 'STATE' },
  result: { equals: 'FAILURE' },
});

/** The failed attempts of `window` that were moving a session to the group's state. */
const groupFilter = (
  window: DateTimeWindow,
  groups: ReadonlyArray<FailureGroup>,
): GraphQLFilter => {
  const states = groups.filter(
    (group): group is SchedulingFailureState => group !== 'other',
  );
  return {
    ...failureFilter(window),
    ...(groups.includes('other')
      ? { toState: { notIn: [...SCHEDULING_FAILURE_STATES] } }
      : { toState: { in: states } }),
  };
};

/** The session name and project of the listed attempts. */
const SessionLookup: React.FC<{
  sessionIds: ReadonlyArray<string>;
  fetchKey: string;
  children: (
    sessionById: Map<
      string,
      { entityId: string; name: string; projectName: string | null }
    >,
  ) => React.ReactNode;
}> = ({ sessionIds, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<SchedulingFailuresPanelSessionsQuery>(
    graphql`
      query SchedulingFailuresPanelSessionsQuery(
        $filter: AdminSessionFilter!
        $limit: Int!
      ) {
        adminSessions(filter: $filter, limit: $limit) @catch(to: RESULT) {
          items {
            entityId
            name
            project {
              name
            }
          }
        }
      }
    `,
    { filter: { entityId: { in: [...sessionIds] } }, limit: sessionIds.length },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(
    new Map(
      (readPrimary(data.adminSessions)?.items ?? []).map((session) => [
        session.entityId,
        {
          entityId: session.entityId,
          name: session.name,
          projectName: session.project?.name ?? null,
        },
      ]),
    ),
  );
};

const SchedulingFailures: React.FC<{
  /** The range setting; a new one starts the list on page 1. */
  range: string;
  timeRange: DateTimeWindow;
  fetchKey: string;
  /** Lists only these groups, without the donut: the modal a donut row opens. */
  listedGroups?: ReadonlyArray<FailureGroup>;
}> = ({ range, timeRange, fetchKey, listedGroups }) => {
  'use memo';
  const { t } = useTranslation();
  const [listed, setListed] = useState<FailureGroup | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const openSessionDetail = useOpenSessionDetail();
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({
    current: 1,
    pageSize: listedGroups ? 10 : 5,
  });
  useResetPageOn(range, setTablePaginationOption);
  const variables: SchedulingFailuresPanelQuery['variables'] = {
    filter: listedGroups
      ? groupFilter(timeRange, listedGroups)
      : failureFilter(timeRange),
    pending: groupFilter(timeRange, ['pending']),
    preparing: groupFilter(timeRange, ['preparing']),
    creating: groupFilter(timeRange, ['creating']),
    other: groupFilter(timeRange, ['other']),
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<SchedulingFailuresPanelQuery>(
    graphql`
      query SchedulingFailuresPanelQuery(
        $filter: AdminTransitionHistoryFilter!
        $pending: AdminTransitionHistoryFilter!
        $preparing: AdminTransitionHistoryFilter!
        $creating: AdminTransitionHistoryFilter!
        $other: AdminTransitionHistoryFilter!
        $limit: Int!
        $offset: Int!
      ) {
        pending: adminTransitionHistories(filter: $pending, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        preparing: adminTransitionHistories(filter: $preparing, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        creating: adminTransitionHistories(filter: $creating, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        other: adminTransitionHistories(filter: $other, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        histories: adminTransitionHistories(
          filter: $filter
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            id
            targetId
            phase
            errorCode
            message
            ...BAISchedulingHistoryNodesFragment
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const histories = readPrimary(data.histories);
  const counts = readCounts(data, FAILURE_GROUPS);
  const rows = histories?.items ?? [];
  const rowById = new Map(rows.map((row) => [row.id, row]));
  const sessionIds = [...new Set(rows.map((row) => row.targetId))];

  const table = (
    sessionById: Parameters<
      React.ComponentProps<typeof SessionLookup>['children']
    >[0],
  ) => (
    <BAISchedulingHistoryNodes
      schedulingHistoryFrgmt={rows}
      size="small"
      loading={deferredVariables !== variables}
      customizeColumns={(columns) => {
        const pick = (key: string) => columns.find((c) => c.key === key);
        const message = pick('message');
        return filterOutNullAndUndefined([
          pick('createdAt'),
          {
            key: 'session',
            title: t('session.SessionName'),
            render: (_value: unknown, history: { id: string }) => {
              const session = sessionById.get(
                rowById.get(history.id)?.targetId ?? '',
              );
              if (!session) return '-';
              return openSessionDetail ? (
                <BAILink
                  type="hover"
                  onClick={() => openSessionDetail(session.entityId)}
                >
                  {session.name}
                </BAILink>
              ) : (
                session.name
              );
            },
          },
          {
            key: 'project',
            title: t('general.Project'),
            render: (_value: unknown, history: { id: string }) =>
              sessionById.get(rowById.get(history.id)?.targetId ?? '')
                ?.projectName ?? '-',
          },
          pick('result'),
          message && {
            ...message,
            title: t('dashboard.card.Reason'),
            // Takes the width left over, so the message ellipsizes only when the card is narrow.
            onCell: () => ({ style: { maxWidth: 0, width: '100%' } }),
            render: (_value: unknown, history: { id: string }) => {
              const row = rowById.get(history.id);
              const reason = row?.errorCode ?? row?.message ?? row?.phase;
              return <BAIText ellipsis={{ tooltip: reason }}>{reason}</BAIText>;
            },
          },
        ]);
      }}
      pagination={{
        pageSize: tablePaginationOption.pageSize,
        current: tablePaginationOption.current,
        total: histories?.totalCount ?? 0,
        onChange: (current, pageSize) =>
          setTablePaginationOption({ current, pageSize }),
      }}
    />
  );

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="md"
      style={{ flex: 1, minHeight: 0 }}
    >
      {listedGroups ? null : (
        <>
          <DonutChart
            label={t('dashboard.card.SchedulingFailures')}
            emptyText={t('dashboard.card.NoSchedulingFailures')}
            columnLabels={{
              name: t('dashboard.card.SchedulingResult'),
              value: t('dashboard.card.Count'),
              percent: t('dashboard.card.Share'),
            }}
            rows={toDonutRows(
              FAILURE_GROUPS.map((group) => ({
                key: group,
                label:
                  group === 'other' ? t('dashboard.card.OtherTypes') : group,
                count: counts[group],
              })),
            )}
            onRowClick={(key) => {
              const group = FAILURE_GROUPS.find((item) => item === key);
              // A denied count would list nothing but the same denial.
              if (!group || counts[group] === null) return;
              setListed(group);
              setIsListOpen(true);
            }}
          />
          <BAIUnmountAfterClose>
            <BAIModal
              open={isListOpen}
              title={t('dashboard.card.RowsOfGroup', {
                title: t('dashboard.card.SchedulingFailures'),
                group: listed ?? '',
              })}
              width={1400}
              footer={null}
              onCancel={() => setIsListOpen(false)}
            >
              {listed ? (
                <Suspense fallback={<BAISkeleton />}>
                  <SchedulingFailures
                    range={range}
                    timeRange={timeRange}
                    fetchKey={fetchKey}
                    listedGroups={[listed]}
                  />
                </Suspense>
              ) : null}
            </BAIModal>
          </BAIUnmountAfterClose>
        </>
      )}
      {sessionIds.length > 0 ? (
        <Suspense fallback={<BAISkeleton />}>
          <SessionLookup sessionIds={sessionIds} fetchKey={fetchKey}>
            {table}
          </SessionLookup>
        </Suspense>
      ) : (
        table(new Map())
      )}
    </BAIFlex>
  );
};

/** Scheduling attempts that did not place a session in the card's range, by result, newest first. */
const SchedulingFailuresPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const heading = {
    title: t('dashboard.card.SchedulingFailures'),
    tooltip: t('dashboard.card.SchedulingFailuresTooltip'),
  };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(_cardScope, key) => (
        <SchedulingFailures
          range={vars.range}
          timeRange={vars.timeRange}
          fetchKey={key}
        />
      )}
    </ScopedCard>
  );
};

export default SchedulingFailuresPanel;
