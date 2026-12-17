/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AgentSessionsQuery as AgentSessionsQueryType,
  SessionFilter,
  SessionOrderBy,
} from '../../__generated__/AgentSessionsQuery.graphql';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../helper';
import {
  DEFAULT_SESSION_GRID_VIEW,
  type SessionGridViewParams,
} from '../../helper/sessionResourceGridData';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import AutoUpdateFetchKeyButton from '../AutoUpdateFetchKeyButton';
import SessionDetailDrawer from '../SessionDetailDrawer';
import SessionResourceGrid from '../SessionResourceGrid';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAILink,
  BAIResourceUnitGridSkeleton,
  BAISessionNodesV2,
  BAIUnmountAfterClose,
  availableSessionV2SorterValues,
  mergeFilterValues,
  useFetchKey,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { LayoutGridIcon, TableIcon } from 'lucide-react';
import { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const FINISHED_STATES = ['TERMINATED', 'CANCELLED'] as const;

/** The session filter of the running and finished tabs. */
export const agentSessionFilter = (
  category: 'running' | 'finished',
): SessionFilter =>
  category === 'finished'
    ? { state: { in: [...FINISHED_STATES] } }
    : { state: { notIn: [...FINISHED_STATES] } };

export const AgentSessionsQuery = graphql`
  query AgentSessionsQuery(
    $id: UUID!
    $filter: SessionFilter
    $orderBy: [SessionOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    agent(id: $id) {
      id
      sessions(
        filter: $filter
        orderBy: $orderBy
        limit: $limit
        offset: $offset
      ) {
        totalCount
        items {
          id
          ...BAISessionNodesV2Fragment
        }
      }
    }
  }
`;

interface AgentSessionsProps {
  /**
   * The agent name (e.g. `i-node01`), the value stored in `sessions.agent_ids`,
   * used to scope the grid view's legacy query.
   */
  agentName: string;
  queryRef: PreloadedQuery<AgentSessionsQueryType>;
  onReload: (
    variables: AgentSessionsQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

/**
 * The drawer owns `useQueryLoader` and loads the query when the sessions tab
 * is activated; this view reads the *deferred* `queryRef` so previous rows
 * stay visible while the next result loads. Render inside a `Suspense`
 * boundary.
 */
const AgentSessions = ({
  agentName,
  queryRef,
  onReload,
}: AgentSessionsProps) => {
  'use memo';
  const { t } = useTranslation();
  const [sessionDetailId, setSessionDetailId] = useState<string | null>(null);

  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AgentSessions',
  );

  const [experimentalSessionResourceGrid] = useBAISettingUserState(
    'experimental_session_resource_grid',
  );
  // Grid view is gated behind the same experimental opt-in as the session list
  // pages (FR-3570). The flag is global state and can flip while the drawer is
  // open, so gate the rendered view too, not only the toggle.
  const [view, setView] = useState<'table' | 'grid'>('table');
  const effectiveView = experimentalSessionResourceGrid ? view : 'table';
  // Kept in local state, not the URL: the drawer holds no URL state today, and
  // `AgentList` is mounted on three pages whose URLs would outlive the drawer.
  const [gridViewParams, setGridViewParams] = useState<SessionGridViewParams>(
    DEFAULT_SESSION_GRID_VIEW,
  );

  const statusCategory = _.includes(
    queryRef.variables.filter?.state?.in,
    'TERMINATED',
  )
    ? 'finished'
    : 'running';

  // The grid reads the legacy `compute_session_list`, whose queryfilter maps
  // `agent_ids` onto an array column — any kernel on this agent matches.
  // Backslash before quote: the reverse order would re-escape what it just
  // wrote, and a lone trailing backslash breaks the minilang lexer outright.
  const quotedAgentId = agentName.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const gridFilter = mergeFilterValues([
    `agent_ids == "${quotedAgentId}"`,
    statusCategory === 'running'
      ? 'status != "TERMINATED" & status != "CANCELLED"'
      : 'status == "TERMINATED" | status == "CANCELLED"',
  ]);

  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy) as
    (typeof availableSessionV2SorterValues)[number] | null;

  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<AgentSessionsQueryType>(
    AgentSessionsQuery,
    deferredQueryRef,
  );

  const sessionPage = data.agent?.sessions;
  const sessionNodes = sessionPage?.items ?? [];
  const total = sessionPage?.totalCount ?? 0;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex direction="row" justify="between" wrap="wrap" gap="sm">
        <BAISegmentedControl
          value={statusCategory}
          onChange={(value) => {
            const next = value as 'running' | 'finished';
            onReload(
              {
                ...queryRef.variables,
                filter: agentSessionFilter(next),
                offset: 0,
              },
              { fetchPolicy: 'network-only' },
            );
          }}
        >
          <BAISegmentedControlItem
            value="running"
            label={t('session.Running')}
          />
          <BAISegmentedControlItem
            value="finished"
            label={t('session.Finished')}
          />
        </BAISegmentedControl>
        <BAIFlex gap="xs" align="center">
          {experimentalSessionResourceGrid && (
            <BAISegmentedControl
              aria-label={t('session.resourceGrid.ViewMode')}
              value={view}
              onChange={(value) => {
                const next = value as 'table' | 'grid';
                setView(next);
                // The table query does not poll while the grid is shown, so
                // refresh it on the way back instead of showing stale rows.
                if (next === 'table') {
                  onReload(queryRef.variables, { fetchPolicy: 'network-only' });
                }
              }}
            >
              <Tooltip content={t('session.resourceGrid.TableView')}>
                <BAISegmentedControlItem
                  value="table"
                  label={t('session.resourceGrid.TableView')}
                  isLabelHidden
                  icon={<TableIcon size="1em" />}
                />
              </Tooltip>
              <Tooltip content={t('session.resourceGrid.GridView')}>
                <BAISegmentedControlItem
                  value="grid"
                  label={t('session.resourceGrid.GridView')}
                  isLabelHidden
                  icon={<LayoutGridIcon size="1em" />}
                />
              </Tooltip>
            </BAISegmentedControl>
          )}
          <AutoUpdateFetchKeyButton
            settingId="agent-detail-sessions"
            defaultAutoUpdateDelay={15_000}
            loading={
              effectiveView === 'grid'
                ? deferredFetchKey !== fetchKey
                : isRefetching
            }
            value={fetchKey}
            onChange={(next) => {
              updateFetchKey(next);
              // Only one of the two queries is mounted; reloading the table's
              // preloaded query from grid view would poll it invisibly.
              if (effectiveView === 'table') {
                onReload(queryRef.variables, { fetchPolicy: 'network-only' });
              }
            }}
          />
        </BAIFlex>
      </BAIFlex>
      {effectiveView === 'grid' ? (
        // Keyed by the filter so a status-bucket change remounts the boundary
        // and shows the skeleton immediately; the deferred fetch key keeps
        // poll refreshes from flashing it.
        <Suspense
          key={gridFilter ?? ''}
          fallback={<BAIResourceUnitGridSkeleton />}
        >
          <SessionResourceGrid
            filter={gridFilter}
            order="-created_at"
            // An agent hosts sessions across arbitrary projects, and the grid's
            // `projectId` is the query's `group_id` scope.
            projectId={null}
            fetchKey={deferredFetchKey}
            // Controlled: an uncontrolled grid keeps its settings in app-global
            // URL query-state, which a drawer instance would share with (and
            // overwrite for) a session list page already in grid view.
            viewParams={gridViewParams}
            onChangeViewParams={setGridViewParams}
            onClickSession={setSessionDetailId}
          />
        </Suspense>
      ) : (
        <BAISessionNodesV2
          sessionsFrgmt={sessionNodes}
          loading={isRefetching}
          order={order}
          onChangeOrder={(nextOrder) => {
            onReload(
              {
                ...queryRef.variables,
                orderBy: convertToV2OrderBy<SessionOrderBy>(nextOrder) ?? [
                  { createdAt: 'DESC' },
                ],
              },
              { fetchPolicy: 'network-only' },
            );
          }}
          customizeColumns={(cols) =>
            cols.map((col) => {
              if (col.key !== 'name') return col;
              return {
                ...col,
                render: (_value, session) => (
                  <BAILink
                    type="hover"
                    onClick={() => setSessionDetailId(session.entityId)}
                  >
                    {session.name ?? '-'}
                  </BAILink>
                ),
              };
            })
          }
          pagination={{
            current,
            pageSize,
            total,
            onChange: (nextCurrent, nextPageSize) => {
              onReload(
                {
                  ...queryRef.variables,
                  limit: nextPageSize,
                  offset:
                    nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
                },
                { fetchPolicy: 'network-only' },
              );
            },
          }}
          tableSettings={{
            columnOverrides: columnOverrides,
            // `BAISessionNodesV2` hides `createdAt` by default; the linked
            // issue (FR-3252) lists created time as a key column, so make it
            // visible by default while keeping it user-hidable.
            defaultColumnOverrides: {
              createdAt: { hidden: false },
            },
            onColumnOverridesChange: setColumnOverrides,
          }}
        />
      )}
      {/* Super-admin surface (ADR-0001): no project context, and the drawer
          stacks over the agent panel so its tab / filter state survives. */}
      <BAIUnmountAfterClose>
        <SessionDetailDrawer
          open={!!sessionDetailId}
          sessionId={sessionDetailId ?? undefined}
          project={null}
          onClose={() => setSessionDetailId(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AgentSessions;
