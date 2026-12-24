/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PendingSessionsPanelReasonQuery } from '../../../__generated__/PendingSessionsPanelReasonQuery.graphql';
import type { SessionSchedulingHistoryModalQuery } from '../../../__generated__/SessionSchedulingHistoryModalQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import SessionSchedulingHistoryModal, {
  SessionSchedulingHistoryQuery,
} from '../../SessionSchedulingHistoryModal';
import type { CardScope } from '../cardScope';
import type { PanelComponentProps, PanelSettings } from '../types';
import { useResetPageOn } from '../useResetPageOn';
import ScopedCard from './ScopedCard';
import SessionList, {
  inResourceGroups,
  type SessionV2Filter,
} from './SessionList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAILink,
  BAIQuestionIconWithTooltip,
  BAISessionNodesV2,
  BAISkeleton,
  BAIText,
  BAIUnmountAfterClose,
  type BAIColumnType,
  type SessionV2InList,
} from 'backend.ai-ui';
import type { TFunction } from 'i18next';
import * as _ from 'lodash-es';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useQueryLoader } from 'react-relay';

// Rows that fit, with the header and the pager, in the card's default three board rows (96px each).
const PAGE_SIZE = 4;
const PENDING_FILTER: SessionV2Filter = { status: { in: ['PENDING'] } };
// Longest waiting first.
const ORDER_BY = [{ field: 'CREATED_AT' as const, direction: 'ASC' as const }];

/** The latest scheduling attempt that did not succeed, from the session's scheduling history. */
const PendingReason: React.FC<{ sessionId: string; fetchKey: string }> = ({
  sessionId,
  fetchKey,
}) => {
  'use memo';
  const data = useLazyLoadQuery<PendingSessionsPanelReasonQuery>(
    graphql`
      query PendingSessionsPanelReasonQuery($scope: SessionScope!) {
        sessionScopedSchedulingHistories(
          scope: $scope
          filter: { result: { notEquals: SUCCESS } }
          orderBy: [{ field: UPDATED_AT, direction: DESC }]
          limit: 1
        ) @catch(to: RESULT) {
          edges {
            node {
              message
              errorCode
            }
          }
        }
      }
    `,
    { scope: { sessionId } },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const histories = data.sessionScopedSchedulingHistories;
  // A failed lookup reads as unknown instead of failing the card.
  if (!histories.ok) return <PendingReasonCell reason={undefined} />;
  const latest = histories.value?.edges[0]?.node;
  return (
    <PendingReasonCell
      reason={latest ? (latest.message ?? latest.errorCode ?? null) : null}
    />
  );
};

/** The scheduler's latest message for one session, on one line, the full text on hover. */
export const PendingReasonCell: React.FC<{
  /** `undefined` when the history could not be read. */
  reason: string | null | undefined;
}> = ({ reason }) => {
  'use memo';
  const { t } = useTranslation();
  if (reason === undefined) return '-';
  return reason ? (
    <BAIText ellipsis={{ tooltip: reason }}>
      {reason.replace(/\s*\n\s*/g, ' ')}
    </BAIText>
  ) : (
    <Text type="supporting">{t('dashboard.card.NotTriedYet')}</Text>
  );
};

/** Shown on a new card; the other session columns start hidden in the column settings. */
export const PENDING_DEFAULT_COLUMNS = ['name', 'reason', 'elapsedTime'];

/**
 * Session name (a link to the scheduling history), the latest scheduling
 * reason and the time waited; every other session column is available from
 * the column settings.
 */
export const customizePendingColumns = (
  columns: Array<BAIColumnType<SessionV2InList>>,
  {
    renderReason,
    t,
    onOpenHistory,
  }: {
    renderReason: (session: SessionV2InList) => React.ReactNode;
    t: TFunction;
    onOpenHistory: (session: SessionV2InList) => void;
  },
): Array<BAIColumnType<SessionV2InList>> => {
  const reasonColumn: BAIColumnType<SessionV2InList> = {
    key: 'reason',
    title: (
      <BAIFlex gap="xxs" align="center">
        {t('dashboard.card.LatestSchedulingReason')}
        <BAIQuestionIconWithTooltip
          title={t('dashboard.card.LatestSchedulingReasonTooltip')}
        />
      </BAIFlex>
    ),
    // Takes the width left over, so a long message ellipsizes instead of widening the table.
    onCell: () => ({ style: { maxWidth: 0, width: '100%' } }),
    render: (_value: unknown, session: SessionV2InList) =>
      renderReason(session),
  };
  const customized = columns.map((column): BAIColumnType<SessionV2InList> => ({
    ...column,
    defaultHidden: !PENDING_DEFAULT_COLUMNS.includes(String(column.key)),
    ...(column.key === 'name'
      ? {
          title: (
            <BAIFlex gap="xxs" align="center">
              {column.title as React.ReactNode}
              <BAIQuestionIconWithTooltip
                title={t('dashboard.card.PendingSessionNameTooltip')}
              />
            </BAIFlex>
          ),
          render: (_value: unknown, session: SessionV2InList) => (
            <BAILink
              ellipsis
              onClick={(event) => {
                // The row opens the same history; one click, one modal.
                event.stopPropagation();
                onOpenHistory(session);
              }}
            >
              {session.metadata?.name ?? '-'}
            </BAILink>
          ),
        }
      : column.key === 'elapsedTime'
        ? { title: t('dashboard.card.Waiting') }
        : {}),
  }));
  const nameIndex = customized.findIndex((column) => column.key === 'name');
  return [
    ...customized.slice(0, nameIndex + 1),
    reasonColumn,
    ...customized.slice(nameIndex + 1),
  ];
};

const PendingSessionTable: React.FC<{
  scope: CardScope;
  resourceGroups: ReadonlyArray<string> | undefined;
  fetchKey: string;
  columnOverrides: PanelSettings['columnOverrides'];
  onChangeSettings?: PanelComponentProps['onChangeSettings'];
}> = ({
  scope,
  resourceGroups,
  fetchKey,
  columnOverrides,
  onChangeSettings,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [historyQueryRef, loadHistoryQuery, disposeHistoryQuery] =
    useQueryLoader<SessionSchedulingHistoryModalQuery>(
      SessionSchedulingHistoryQuery,
    );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: PAGE_SIZE });
  useResetPageOn([scope, resourceGroups], setTablePaginationOption);
  const page = {
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  // Deferred together, so a page change keeps the current rows until the next page arrives.
  const deferredPage = useDeferredValue(page);
  const openHistory = (session: SessionV2InList) => {
    loadHistoryQuery(
      {
        scope: { sessionId: session.entityId },
        orderBy: [{ field: 'UPDATED_AT', direction: 'DESC' }],
        limit: 10,
        offset: 0,
      },
      { fetchPolicy: 'network-only' },
    );
    setIsHistoryOpen(true);
  };

  return (
    <>
      <SessionList
        scope={scope}
        filter={inResourceGroups(PENDING_FILTER, resourceGroups)}
        orderBy={ORDER_BY}
        limit={deferredPage.limit}
        offset={deferredPage.offset}
        fetchKey={fetchKey}
      >
        {({ count, rows }) => (
          <BAISessionNodesV2
            sessionsFrgmt={rows}
            // No `x`: the columns share the card's width and truncate instead of scrolling sideways.
            scroll={{ x: undefined }}
            disableSorter
            loading={
              deferredPage.offset !== page.offset ||
              deferredPage.limit !== page.limit
            }
            onRow={(session) => ({
              onClick: () => openHistory(session),
              style: { cursor: 'pointer' },
            })}
            customizeColumns={(columns) =>
              customizePendingColumns(columns, {
                renderReason: (session) => (
                  <Suspense
                    fallback={<BAISkeleton rows={1} hasTitle={false} />}
                  >
                    <PendingReason
                      sessionId={session.entityId}
                      fetchKey={fetchKey}
                    />
                  </Suspense>
                ),
                t,
                onOpenHistory: openHistory,
              })
            }
            tableSettings={
              onChangeSettings
                ? {
                    columnOverrides: columnOverrides ?? {},
                    onColumnOverridesChange: (overrides) =>
                      onChangeSettings({
                        columnOverrides: _.isEmpty(overrides)
                          ? undefined
                          : overrides,
                      }),
                  }
                : undefined
            }
            pagination={{
              pageSize: tablePaginationOption.pageSize,
              showSizeChanger: false,
              current: tablePaginationOption.current,
              total: count,
              onChange: (current, pageSize) =>
                setTablePaginationOption({ current, pageSize }),
            }}
          />
        )}
      </SessionList>
      {historyQueryRef ? (
        // eslint-disable-next-line no-restricted-syntax -- a row click opens this modal, outside the preloaded scope (ADR 0053)
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            <SessionSchedulingHistoryModal
              // A dialog over the dashboard, not the full-screen page the session detail opens.
              variant="standard"
              width={1200}
              open={isHistoryOpen}
              queryRef={historyQueryRef}
              onReload={loadHistoryQuery}
              onCancel={() => setIsHistoryOpen(false)}
              afterClose={disposeHistoryQuery}
            />
          </BAIUnmountAfterClose>
        </Suspense>
      ) : null}
    </>
  );
};

/** Pending sessions in the page's scope, longest waiting first, with the scheduler's last message. */
const PendingSessionsPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
  panel,
  onChangeSettings,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        project: { title: t('dashboard.card.PendingSessions') },
        domain: {
          title: t('dashboard.card.PendingSessions'),
          tooltip: t('dashboard.card.DomainPendingSessionsTooltip'),
        },
      }}
    >
      {(cardScope, key) => (
        <PendingSessionTable
          scope={cardScope}
          resourceGroups={vars.resourceGroup ? [vars.resourceGroup] : undefined}
          fetchKey={key}
          columnOverrides={panel.settings?.columnOverrides}
          onChangeSettings={onChangeSettings}
        />
      )}
    </ScopedCard>
  );
};

export default PendingSessionsPanel;
