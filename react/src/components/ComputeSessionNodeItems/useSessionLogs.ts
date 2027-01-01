/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { fetchSessionLogsQuery$variables } from '../../__generated__/fetchSessionLogsQuery.graphql';
import { getErrorCode } from '../../helper/forbiddenError';
import { fetchSessionLogs, type SessionLogLine } from './fetchSessionLogs';
import dayjs from 'dayjs';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useRelayEnvironment } from 'react-relay';

/** What is read. A change of it starts over. */
export type SessionLogSource = Pick<
  fetchSessionLogsQuery$variables,
  'scope' | 'kernelIds'
>;

export const SESSION_LOG_PAGE_SIZE = 500;
/** Pages of new lines one refresh reads; the next refresh reads the rest. */
export const SESSION_LOG_PAGES_PER_REFRESH = 5;
// The server reads an ended session up to 5 minutes after its end, and holds
// every line back for 10 seconds.
const LINES_AFTER_END_MS = 5 * 60_000 + 10_000;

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
  /** A stored output of a v1 session: no line has a time. */
  isStored: boolean;
  /** When the latest read that reached the newest line started. */
  caughtUpAt: number | null;
  isRefreshing: boolean;
  isLoadingOlder: boolean;
  error: unknown;
}

const emptyState = (key: string | null): SessionLogState => ({
  key,
  lines: null,
  olderCursor: null,
  olderCount: 0,
  since: null,
  newerCursor: null,
  shownAtSince: {},
  addedCount: null,
  isStored: false,
  caughtUpAt: null,
  isRefreshing: false,
  isLoadingOlder: false,
  error: null,
});

const lineKey = ({ time, sessionId, kernelId, stream, body }: SessionLogLine) =>
  JSON.stringify([time, sessionId, kernelId, stream, body]);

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

  const readNewest = async () => {
    if (!source) return;
    const generation = generationRef.current;
    const startedAt = dayjs().valueOf();
    commit({ isRefreshing: true });
    try {
      const page = await fetchSessionLogs(environment, {
        ...source,
        order: 'NEWEST_FIRST',
        first: SESSION_LOG_PAGE_SIZE,
      });
      if (generation !== generationRef.current) return;
      const since = page.lines.find((line) => line.time)?.time ?? null;
      commit({
        ...emptyState(stateRef.current.key),
        lines: page.lines.toReversed(),
        olderCursor: page.hasNextPage
          ? (page.lines.at(-1)?.cursor ?? null)
          : null,
        since,
        shownAtSince: countAt({}, page.lines, since),
        isStored: page.lines.length > 0 && !since,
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
    const { since } = stateRef.current;
    let cursor = stateRef.current.newerCursor;
    const shown = { ...stateRef.current.shownAtSince };
    const added: Array<SessionLogLine> = [];
    let hasNextPage = true;
    commit({ isRefreshing: true });
    try {
      for (let i = 0; hasNextPage && i < SESSION_LOG_PAGES_PER_REFRESH; i++) {
        const page = await fetchSessionLogs(environment, {
          ...source,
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
        ...source,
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
    stateRef.current = emptyState(key);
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
  const current = state.key === key ? state : emptyState(key);

  return {
    lines: current.lines,
    olderCount: current.olderCount,
    addedCount: current.addedCount,
    hasOlder: !!current.olderCursor,
    isRefreshing: current.isRefreshing,
    error: current.error,
    /** No line can be added any more. */
    isComplete:
      current.isStored ||
      (!!endedAt &&
        current.caughtUpAt !== null &&
        current.caughtUpAt >= new Date(endedAt).getTime() + LINES_AFTER_END_MS),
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
