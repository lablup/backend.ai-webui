/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { fetchSessionLogsQuery$variables } from '../../__generated__/fetchSessionLogsQuery.graphql';
import { getErrorCode } from '../../helper/forbiddenError';
import { fetchSessionLogs, type SessionLogLine } from './fetchSessionLogs';
import type { BAIDateTimeRangeInputValue } from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useRelayEnvironment } from 'react-relay';

/** What is read. A change of it starts over. */
export type SessionLogSource = Pick<
  fetchSessionLogsQuery$variables,
  | 'scope'
  | 'kernelIds'
  | 'replicaIds'
  | 'since'
  | 'until'
  | 'stream'
  | 'contains'
>;

/** What the user asks the server to filter by, as the inputs hold it. */
export interface SessionLogConditions {
  /** Local `YYYY-MM-DDTHH:mm`, both minutes included. */
  period: BAIDateTimeRangeInputValue | null;
  stream: 'STDOUT' | 'STDERR' | null;
  contains: string;
}

export const EMPTY_SESSION_LOG_CONDITIONS: SessionLogConditions = {
  period: null,
  stream: null,
  contains: '',
};

/** The query variables of the conditions; an empty one is left out. */
export const sessionLogConditionVariables = ({
  period,
  stream,
  contains,
}: SessionLogConditions): Pick<
  SessionLogSource,
  'since' | 'until' | 'stream' | 'contains'
> => ({
  ...(period && {
    since: dayjs(period.start).toISOString(),
    until: dayjs(period.end).endOf('minute').toISOString(),
  }),
  ...(stream && { stream }),
  ...(contains && { contains }),
});

export const SESSION_LOG_PAGE_SIZE = 500;
/** Pages of new lines one refresh reads; the next refresh reads the rest. */
export const SESSION_LOG_PAGES_PER_REFRESH = 5;
// The server holds every line back for 10 seconds.
const LINE_DELAY_MS = 10_000;
// The server reads an ended session up to 5 minutes after its end.
const LINES_AFTER_END_MS = 5 * 60_000 + LINE_DELAY_MS;

interface SessionLogState {
  key: string | null;
  /** Oldest first. `null` until the first page arrives. */
  lines: ReadonlyArray<SessionLogLine> | null;
  /** Of the newest first query; `null` when no older line is left. */
  olderCursor: string | null;
  /** How many lines `loadOlder` put in front. */
  olderCount: number;
  /** `since` of the oldest first query; its cursor is only good with it. */
  since: string | null;
  newerCursor: string | null;
  /** Lines at `since` already shown that the oldest first query gives again. */
  shownAtSince: Readonly<Record<string, number>>;
  /** Lines the latest refresh added; `null` before the first refresh. */
  addedCount: number | null;
  /** Scope, kernels and replicas `isStored` was judged for. */
  target: string | null;
  /**
   * A stored output of a v1 session: no line has a time. Judged by a read with
   * no condition; `null` until then.
   */
  isStored: boolean | null;
  /** When the latest read that reached the newest line started. */
  caughtUpAt: number | null;
  isRefreshing: boolean;
  isLoadingOlder: boolean;
  error: unknown;
}

const emptyState = (
  key: string | null,
  target: string | null = null,
  isStored: boolean | null = null,
): SessionLogState => ({
  key,
  target,
  isStored,
  lines: null,
  olderCursor: null,
  olderCount: 0,
  since: null,
  newerCursor: null,
  shownAtSince: {},
  addedCount: null,
  caughtUpAt: null,
  isRefreshing: false,
  isLoadingOlder: false,
  error: null,
});

const lineKey = ({
  time,
  sessionId,
  kernelId,
  replicaId,
  stream,
  body,
}: SessionLogLine) =>
  JSON.stringify([time, sessionId, kernelId, replicaId, stream, body]);

const countAt = (
  counts: Readonly<Record<string, number>>,
  lines: ReadonlyArray<SessionLogLine>,
  since: string | null,
) => {
  const next = { ...counts };
  for (const line of lines) {
    if (since && line.time === since) {
      next[lineKey(line)] = (next[lineKey(line)] ?? 0) + 1;
    }
  }
  return next;
};

/**
 * The lines of a session log: the newest page, older pages on `loadOlder`, and
 * the lines written since on `refresh`.
 */
export const useSessionLogs = (
  source: SessionLogSource | null,
  endedAt?: string | null,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const key = source ? JSON.stringify(source) : null;
  const target = source
    ? JSON.stringify([source.scope, source.kernelIds, source.replicaIds])
    : null;
  const [state, setState] = useState(() => emptyState(key));
  // The reads decide on the latest state, not on the one of their render.
  const stateRef = useRef(state);
  // A response of an earlier generation is dropped.
  const generationRef = useRef(0);
  const hasRestartedRef = useRef(false);

  const commit = (patch: Partial<SessionLogState>) => {
    stateRef.current = { ...stateRef.current, ...patch };
    setState(stateRef.current);
  };

  // A stored output takes no time range (ignored) or stream (bad request).
  const variablesOf = (from: SessionLogSource): SessionLogSource =>
    stateRef.current.isStored
      ? _.omit(from, ['since', 'until', 'stream'])
      : from;

  const readNewest = async () => {
    if (!source) return;
    const generation = generationRef.current;
    const startedAt = dayjs().valueOf();
    commit({ isRefreshing: true });
    try {
      const { scope, kernelIds, replicaIds, ...conditions } = source;
      const hasConditions = Object.values(conditions).some(Boolean);
      if (hasConditions && stateRef.current.isStored === null) {
        const probe = await fetchSessionLogs(environment, {
          scope,
          kernelIds,
          replicaIds,
          order: 'NEWEST_FIRST',
          first: 1,
        });
        if (generation !== generationRef.current) return;
        commit({ isStored: probe.lines.some((line) => !line.time) });
      }
      const page = await fetchSessionLogs(environment, {
        ...variablesOf(source),
        order: 'NEWEST_FIRST',
        first: SESSION_LOG_PAGE_SIZE,
      });
      if (generation !== generationRef.current) return;
      const since = page.lines.find((line) => line.time)?.time ?? null;
      commit({
        ...emptyState(
          stateRef.current.key,
          stateRef.current.target,
          stateRef.current.isStored ?? (page.lines.length > 0 && !since),
        ),
        lines: page.lines.toReversed(),
        olderCursor: page.hasNextPage
          ? (page.lines.at(-1)?.cursor ?? null)
          : null,
        since,
        shownAtSince: countAt({}, page.lines, since),
        caughtUpAt: startedAt,
      });
    } catch (error) {
      if (generation !== generationRef.current) return;
      await fail(error, { isRefreshing: false });
    }
  };

  // The store instance that gave a cursor is gone: read again from the start.
  const fail = async (error: unknown, patch: Partial<SessionLogState>) => {
    if (
      getErrorCode(error) === 'log-store_read_conflict' &&
      !hasRestartedRef.current
    ) {
      hasRestartedRef.current = true;
      generationRef.current += 1;
      commit({ isLoadingOlder: false });
      await readNewest();
      return;
    }
    commit({ ...patch, error });
  };

  const readNewer = async () => {
    if (!source) return;
    const generation = generationRef.current;
    const startedAt = dayjs().valueOf();
    // Without a line to read on from, the start the user chose.
    const since = stateRef.current.since ?? source.since ?? null;
    let cursor = stateRef.current.newerCursor;
    const shown = { ...stateRef.current.shownAtSince };
    const added: Array<SessionLogLine> = [];
    let hasNextPage = true;
    commit({ isRefreshing: true });
    try {
      for (let i = 0; hasNextPage && i < SESSION_LOG_PAGES_PER_REFRESH; i++) {
        const page = await fetchSessionLogs(environment, {
          ...variablesOf(source),
          since,
          order: 'OLDEST_FIRST',
          first: SESSION_LOG_PAGE_SIZE,
          after: cursor,
        });
        if (generation !== generationRef.current) return;
        if (cursor) hasRestartedRef.current = false;
        for (const line of page.lines) {
          const id = lineKey(line);
          if (shown[id]) shown[id] -= 1;
          else added.push(line);
        }
        cursor = page.lines.at(-1)?.cursor ?? cursor;
        hasNextPage = page.hasNextPage;
      }
      commit({
        lines: [...(stateRef.current.lines ?? []), ...added],
        newerCursor: cursor,
        shownAtSince: shown,
        addedCount: added.length,
        caughtUpAt: hasNextPage ? stateRef.current.caughtUpAt : startedAt,
        isRefreshing: false,
        error: null,
      });
    } catch (error) {
      if (generation !== generationRef.current) return;
      await fail(error, { isRefreshing: false });
    }
  };

  const loadOlder = async () => {
    const { olderCursor, isLoadingOlder } = stateRef.current;
    if (!source || !olderCursor || isLoadingOlder) return;
    const generation = generationRef.current;
    commit({ isLoadingOlder: true });
    try {
      const page = await fetchSessionLogs(environment, {
        ...variablesOf(source),
        order: 'NEWEST_FIRST',
        first: SESSION_LOG_PAGE_SIZE,
        after: olderCursor,
      });
      if (generation !== generationRef.current) return;
      hasRestartedRef.current = false;
      const { lines, olderCount, shownAtSince, since } = stateRef.current;
      commit({
        lines: [...page.lines.toReversed(), ...(lines ?? [])],
        olderCursor: page.hasNextPage
          ? (page.lines.at(-1)?.cursor ?? null)
          : null,
        olderCount: olderCount + page.lines.length,
        shownAtSince: countAt(shownAtSince, page.lines, since),
        isLoadingOlder: false,
        error: null,
      });
    } catch (error) {
      if (generation !== generationRef.current) return;
      await fail(error, { isLoadingOlder: false });
    }
  };

  const start = useEffectEvent(() => {
    generationRef.current += 1;
    hasRestartedRef.current = false;
    const { target: judged, isStored } = stateRef.current;
    stateRef.current = emptyState(
      key,
      target,
      judged === target ? isStored : null,
    );
    setState(stateRef.current);
    void readNewest();
  });
  useEffect(() => {
    start();
    return () => {
      generationRef.current += 1;
    };
  }, [key]);

  // Until the effect runs, the state is of the previous source.
  const current =
    state.key === key
      ? state
      : emptyState(
          key,
          target,
          state.target === target ? state.isStored : null,
        );
  const isPast = (time: string | null | undefined, delay: number) =>
    !!time &&
    current.caughtUpAt !== null &&
    current.caughtUpAt >= new Date(time).getTime() + delay;

  return {
    lines: current.lines,
    olderCount: current.olderCount,
    addedCount: current.addedCount,
    hasOlder: !!current.olderCursor,
    isRefreshing: current.isRefreshing,
    error: current.error,
    isStored: current.isStored,
    /** No line can be added any more. */
    isComplete:
      !!current.isStored ||
      isPast(endedAt, LINES_AFTER_END_MS) ||
      isPast(source?.until, LINE_DELAY_MS),
    loadOlder,
    refresh: async ({ isAuto }: { isAuto: boolean }) => {
      const { lines, isRefreshing, isStored } = stateRef.current;
      // A click allows one more restart after a repeated conflict.
      if (!isAuto) hasRestartedRef.current = false;
      if (isRefreshing || isStored) return;
      await (lines ? readNewer() : readNewest());
    },
  };
};
