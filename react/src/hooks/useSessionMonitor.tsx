/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '.';
import type { useSessionMonitorQuery } from '../__generated__/useSessionMonitorQuery.graphql';
import {
  buildSessionMonitorDefaultCondition,
  isOwnerCondition,
  isReadableSessionMonitorCondition,
  joinSessionMonitorFilters,
  parseSessionMonitorCondition,
  SESSION_MONITOR_ERROR_FILTER,
  SESSION_MONITOR_FETCH_LIMIT,
  SESSION_MONITOR_RUNNING_FILTER,
  SESSION_MONITOR_STARTING_FILTER,
  sumOccupiedSlots,
  toSessionMonitorEntry,
  type SessionMonitorEntry,
  type SessionMonitorSummary,
} from '../helper/sessionMonitor';
import { useCurrentUserInfo } from './backendai';
import {
  useBAISettingUserState,
  useHasStoredUserSetting,
} from './useBAISetting';
import { useCurrentUserProjectRoles } from './useCurrentUserProjectRoles';
import { INITIAL_FETCH_KEY, type V2GraphQLFilter } from 'backend.ai-ui';
import { atom } from 'jotai';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** Bumping this refetches every mounted session-monitor query. */
export const sessionMonitorFetchKeyAtom = atom<string>(INITIAL_FETCH_KEY);
/** Written by `SessionMonitorWatcher`, read by the header button. */
export const sessionMonitorSummaryAtom = atom<SessionMonitorSummary | null>(
  null,
);

/**
 * What the monitor watches, the same on every page: `scopeId` is the widest
 * scope the viewer may read (the domain for domain admins, else the user) and
 * `filter` narrows it to the user's condition.
 */
export type SessionMonitorScope = {
  /** Identifies the scope; changes when the scope changes. */
  scopeId: string;
  /** `SessionScope` of the session queries. */
  sessionScope: { domainIds: string[] } | { userIds: string[] };
  /** The condition: what the chip counts and the list shows. */
  filter: V2GraphQLFilter;
  /** The condition as stored, for the settings pane. */
  condition: string;
  /** Only the viewer's own sessions: the default, and what alerts need. */
  onlyMine: boolean;
  /** The viewer may read other users' sessions (superadmin only). */
  isDomainAdmin: boolean;
};
/** Written by `SessionMonitorWatcher`; null hides the chip. */
export const sessionMonitorScopeAtom = atom<SessionMonitorScope | null>(null);

/**
 * The watched condition: the stored one, or the role's default while never
 * set. Cleared reads back as null from the store, so stored-ness tells it apart.
 */
export const useSessionMonitorCondition = () => {
  'use memo';
  const { isSuperAdmin } = useCurrentUserProjectRoles();
  const [currentUser] = useCurrentUserInfo();
  const [condition] = useBAISettingUserState('session_monitor_condition');
  const hasStoredCondition = useHasStoredUserSetting(
    'session_monitor_condition',
  );
  const isDomainAdmin = isSuperAdmin;
  const userId = currentUser.uuid ?? '';
  return {
    condition:
      hasStoredCondition && isReadableSessionMonitorCondition(condition)
        ? (condition ?? '')
        : buildSessionMonitorDefaultCondition({ userId, isDomainAdmin }),
    isDomainAdmin,
    userId,
  };
};

/**
 * Resolves the scope from the viewer's permission and monitor settings, never
 * from the page or the current project.
 */
export const useSessionMonitorScope = (): SessionMonitorScope => {
  'use memo';
  const { id: domainId } = useCurrentDomain();
  const { condition, isDomainAdmin, userId } = useSessionMonitorCondition();
  return {
    scopeId: isDomainAdmin ? `domain:${domainId}` : `user:${userId}`,
    sessionScope: isDomainAdmin
      ? { domainIds: [domainId] }
      : { userIds: [userId] },
    filter: parseSessionMonitorCondition(condition),
    condition,
    // Below superadmin the user scope already holds only their sessions.
    onlyMine: !isDomainAdmin || isOwnerCondition(condition, userId),
    isDomainAdmin,
  };
};

export type SessionMonitorNode = NonNullable<
  useSessionMonitorQuery['response']['sessions']
>['items'][number];

type SessionMonitorDataOptions = {
  /** The session page: needed for the idle countdown, alerts and rows. */
  withEntries?: boolean;
  /** Used slots on the page, for the allocated-resources segment. */
  withSlots?: boolean;
  /** The row fragment with per-kernel live stats: the open popover only. */
  withRows?: boolean;
  /** Running and starting counts for the popover header. */
  withBreakdown?: boolean;
  /** The starting count alone, for the chip. */
  withStarting?: boolean;
  /** The count of sessions in ERROR, for the chip. */
  withErrors?: boolean;
};

/**
 * The watched sessions of `scope`. Without options this is one `count`, which
 * is all the default chip needs; each option adds only what it reads.
 */
export const useSessionMonitorData = (
  fetchKey: string,
  scope: SessionMonitorScope,
  {
    withEntries = false,
    withSlots = false,
    withRows = false,
    withBreakdown = false,
    withStarting = false,
    withErrors = false,
  }: SessionMonitorDataOptions = {},
) => {
  'use memo';

  const data = useLazyLoadQuery<useSessionMonitorQuery>(
    graphql`
      query useSessionMonitorQuery(
        $scope: SessionScope!
        $filter: ScopedSessionFilter
        $runningFilter: ScopedSessionFilter
        $startingFilter: ScopedSessionFilter
        $errorFilter: ScopedSessionFilter
        $limit: Int
        $withEntries: Boolean!
        $withSlots: Boolean!
        $withRows: Boolean!
        $withBreakdown: Boolean!
        $withStarting: Boolean!
        $withErrors: Boolean!
      ) {
        matching: scopedSessions(scope: $scope, filter: $filter, limit: 1) {
          totalCount
        }
        runningCount: scopedSessions(
          scope: $scope
          filter: $runningFilter
          limit: 1
        ) @include(if: $withBreakdown) {
          totalCount
        }
        startingCount: scopedSessions(
          scope: $scope
          filter: $startingFilter
          limit: 1
        ) @include(if: $withStarting) {
          totalCount
        }
        errorCount: scopedSessions(
          scope: $scope
          filter: $errorFilter
          limit: 1
        ) @include(if: $withErrors) {
          totalCount
        }
        sessions: scopedSessions(
          scope: $scope
          filter: $filter
          orderBy: [{ createdAt: DESC }]
          limit: $limit
        ) @include(if: $withEntries) {
          items {
            id
            entityId
            name
            state
            createdAt
            user {
              entityId
            }
            idleChecks(limit: 20) {
              items {
                expireAt
                idleChecker {
                  name
                  type
                }
              }
            }
            resourceAllocation @include(if: $withSlots) {
              used {
                slotName
                quantity
              }
            }
            ...SessionMonitorItemFragment
              @include(if: $withRows)
              @alias(as: "row")
          }
        }
      }
    `,
    {
      scope: scope.sessionScope,
      filter: scope.filter,
      runningFilter: joinSessionMonitorFilters([
        scope.filter,
        SESSION_MONITOR_RUNNING_FILTER,
      ]),
      startingFilter: joinSessionMonitorFilters([
        scope.filter,
        SESSION_MONITOR_STARTING_FILTER,
      ]),
      errorFilter: joinSessionMonitorFilters([
        scope.filter,
        SESSION_MONITOR_ERROR_FILTER,
      ]),
      limit: SESSION_MONITOR_FETCH_LIMIT,
      withEntries: withEntries || withSlots || withRows,
      withSlots,
      withRows,
      withBreakdown,
      withStarting: withBreakdown || withStarting,
      withErrors,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );

  const { entries, nodesById, fetchedAt } = buildEntries(data.sessions?.items);

  return {
    entries,
    nodesById,
    total: data.matching.totalCount,
    counts: {
      running: data.runningCount?.totalCount ?? 0,
      starting: data.startingCount?.totalCount ?? 0,
      errors: data.errorCount?.totalCount ?? 0,
    },
    allocated: withSlots
      ? sumOccupiedSlots(
          Array.from(
            nodesById.values(),
            (node) => node.resourceAllocation?.used,
          ),
        )
      : null,
    fetchedAt,
  };
};

// The deadline is anchored once per response (the call is memoized on `items`).
const buildEntries = (nodes: ReadonlyArray<SessionMonitorNode> = []) => {
  const fetchedAt = Date.now();
  const entries: SessionMonitorEntry[] = nodes.map((node) =>
    toSessionMonitorEntry(node, node.idleChecks.items, fetchedAt),
  );
  return {
    entries,
    nodesById: new Map(nodes.map((node) => [node.entityId, node])),
    fetchedAt,
  };
};
