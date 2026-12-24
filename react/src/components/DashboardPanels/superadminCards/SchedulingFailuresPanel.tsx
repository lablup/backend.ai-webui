/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  SchedulingFailuresPanelQuery,
  SessionSchedulingHistoryFilter,
} from '../../../__generated__/SchedulingFailuresPanelQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import ScopedCard from '../cards/ScopedCard';
import DonutChart from '../charts/DonutChart';
import { readCounts } from '../countAliases';
import { useRangeFetchPolicy } from '../lastRange';
import { toDonutRows } from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import { withinWindow, type DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import { useOpenSessionDetail } from '../useOpenSessionDetail';
import { useResetPageOn } from '../useResetPageOn';
import {
  SCHEDULING_FAILURE_RESULTS,
  type SchedulingFailureResult,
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
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const ALIAS: Record<
  SchedulingFailureResult,
  'failure' | 'giveUp' | 'expired' | 'needRetry'
> = {
  FAILURE: 'failure',
  GIVE_UP: 'giveUp',
  EXPIRED: 'expired',
  NEED_RETRY: 'needRetry',
};

const resultFilter = (
  window: DateTimeWindow,
  results: ReadonlyArray<SchedulingFailureResult>,
): SessionSchedulingHistoryFilter => ({
  ...withinWindow('createdAt', window),
  result: { in: [...results] },
});

const SchedulingFailures: React.FC<{
  /** The range setting; a new one starts the list on page 1. */
  range: string;
  timeRange: DateTimeWindow;
  fetchKey: string;
  /** Lists only these results, without the donut: the modal a donut row opens. */
  listedResults?: ReadonlyArray<SchedulingFailureResult>;
}> = ({ range, timeRange, fetchKey, listedResults }) => {
  const { t } = useTranslation();
  const [listed, setListed] = useState<SchedulingFailureResult | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const openSessionDetail = useOpenSessionDetail();
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({
    current: 1,
    pageSize: listedResults ? 10 : 5,
  });
  useResetPageOn(range, setTablePaginationOption);
  const variables: SchedulingFailuresPanelQuery['variables'] = {
    filter: resultFilter(
      timeRange,
      listedResults ?? SCHEDULING_FAILURE_RESULTS,
    ),
    failure: resultFilter(timeRange, ['FAILURE']),
    giveUp: resultFilter(timeRange, ['GIVE_UP']),
    expired: resultFilter(timeRange, ['EXPIRED']),
    needRetry: resultFilter(timeRange, ['NEED_RETRY']),
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  const deferredVariables = useDeferredValue(variables);
  const fetchPolicy = useRangeFetchPolicy();
  const data = useLazyLoadQuery<SchedulingFailuresPanelQuery>(
    graphql`
      query SchedulingFailuresPanelQuery(
        $filter: SessionSchedulingHistoryFilter!
        $failure: SessionSchedulingHistoryFilter!
        $giveUp: SessionSchedulingHistoryFilter!
        $expired: SessionSchedulingHistoryFilter!
        $needRetry: SessionSchedulingHistoryFilter!
        $limit: Int!
        $offset: Int!
      ) {
        failure: adminSessionSchedulingHistories(filter: $failure, limit: 1)
          @catch(to: RESULT) {
          count
        }
        giveUp: adminSessionSchedulingHistories(filter: $giveUp, limit: 1)
          @catch(to: RESULT) {
          count
        }
        expired: adminSessionSchedulingHistories(filter: $expired, limit: 1)
          @catch(to: RESULT) {
          count
        }
        needRetry: adminSessionSchedulingHistories(
          filter: $needRetry
          limit: 1
        ) @catch(to: RESULT) {
          count
        }
        histories: adminSessionSchedulingHistories(
          filter: $filter
          orderBy: [{ field: CREATED_AT, direction: DESC }]
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          count
          edges {
            node {
              id
              phase
              errorCode
              message
              ...BAISchedulingHistoryNodesFragment
              session {
                entityId
                metadata {
                  name
                }
                project {
                  basicInfo {
                    name
                  }
                }
              }
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy, fetchKey },
  );
  const histories = readPrimary(data.histories);
  const counts = readCounts(data, [
    'failure',
    'giveUp',
    'expired',
    'needRetry',
  ]);
  const rows = filterOutNullAndUndefined(
    histories?.edges.map((edge) => edge?.node),
  );
  const rowById = new Map(rows.map((row) => [row.id, row]));

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="md"
      style={{ flex: 1, minHeight: 0 }}
    >
      {listedResults ? null : (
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
              SCHEDULING_FAILURE_RESULTS.map((result) => ({
                key: result,
                label: result,
                count: counts[ALIAS[result]],
              })),
            )}
            onRowClick={(key) => {
              const result = SCHEDULING_FAILURE_RESULTS.find(
                (item) => item === key,
              );
              // A denied count would list nothing but the same denial.
              if (!result || counts[ALIAS[result]] === null) return;
              setListed(result);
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
                    listedResults={[listed]}
                  />
                </Suspense>
              ) : null}
            </BAIModal>
          </BAIUnmountAfterClose>
        </>
      )}
      <BAISchedulingHistoryNodes
        schedulingHistoryFrgmt={rows}
        disableSorter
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
                const session = rowById.get(history.id)?.session;
                if (!session) return '-';
                return openSessionDetail ? (
                  <BAILink
                    type="hover"
                    onClick={() => openSessionDetail(session.entityId)}
                  >
                    {session.metadata.name}
                  </BAILink>
                ) : (
                  session.metadata.name
                );
              },
            },
            {
              key: 'project',
              title: t('general.Project'),
              render: (_value: unknown, history: { id: string }) =>
                rowById.get(history.id)?.session?.project?.basicInfo.name ??
                '-',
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
                return (
                  <BAIText ellipsis={{ tooltip: reason }}>{reason}</BAIText>
                );
              },
            },
          ]);
        }}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: histories?.count ?? 0,
          onChange: (current, pageSize) =>
            setTablePaginationOption({ current, pageSize }),
        }}
      />
    </BAIFlex>
  );
};

/** Scheduling attempts that did not place a session in the card's range, by result, newest first. */
const SchedulingFailuresPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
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
