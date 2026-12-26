/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RefreshScheduler } from './refreshScheduler';
import { type QueryKey, useQueryClient } from '@tanstack/react-query';
import { INITIAL_FETCH_KEY } from 'backend.ai-ui';
import React, {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
  useTransition,
} from 'react';
import { useRelayEnvironment } from 'react-relay';
import type { IEnvironment } from 'relay-runtime';

let fetchKeySeq = 0;

/**
 * The requests each card last showed, and the time their ranges end at: only
 * the same time finds the card's last results in the store.
 */
type ShownRanges = Map<
  string,
  { id: string; at: number; requests: Set<string> }
>;
const shownRanges = new WeakMap<IEnvironment, ShownRanges>();

const shownRangesOf = (environment: IEnvironment): ShownRanges => {
  const ranges: ShownRanges = shownRanges.get(environment) ?? new Map();
  shownRanges.set(environment, ranges);
  return ranges;
};

/** Forgets what a card last showed, for a failure that unmounts the card. */
export const forgetShownRange = (environment: IEnvironment, id: string) => {
  const ranges = shownRangesOf(environment);
  ranges.forEach((shown, key) => {
    if (shown.id === id) ranges.delete(key);
  });
};

/** Lets a suspended query, which runs no effect, ask its card to move on. */
const createMoveOnRequest = () => {
  let isAsked = false;
  let listener: (() => void) | null = null;
  return {
    ask: () => {
      if (isAsked) return;
      isAsked = true;
      // Asked during render, where no other component's state may change.
      queueMicrotask(() => listener?.());
    },
    listen: (next: () => void) => {
      listener = next;
      if (isAsked) next();
      return () => {
        listener = null;
      };
    },
  };
};

const DashboardRefreshContext = createContext<RefreshScheduler | null>(null);

/** Owns a dashboard page's refresh fan-out; the dashboard's refresh control drives it. */
export const DashboardRefreshProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [scheduler] = useState(() => new RefreshScheduler());
  return (
    <DashboardRefreshContext value={scheduler}>
      {children}
    </DashboardRefreshContext>
  );
};

export const useDashboardRefreshScheduler = () => use(DashboardRefreshContext);

interface DashboardFetchState {
  fetchKey: string;
  /** Changes only on a manual refresh, for data that cannot change by itself. */
  manualFetchKey: string;
  /** When the key last changed; the stable `now` for range filters. */
  refreshedAt: number;
  /** The card was opened again and shows its last range until the new one loads. */
  isLastRange: boolean;
  /** Whether the card showed this request's result on its last visit. */
  wasShown: (request: string) => boolean;
  /** Remembers that the card shows this request's result. */
  markShown: (request: string) => void;
  /** Moves the card to the current range without waiting for the other cards. */
  moveOn: () => void;
  /** A refresh is still rendering, its queries in flight. */
  isPending: boolean;
}

/** The scheduler id of a board card, matched to its board item by {@link useBoardItemVisibility}. */
export const panelRefreshId = (panelId: string) => `panel:${panelId}`;

/**
 * A fetch key the scheduler bumps, in a transition, on every refresh of the
 * dashboard; `isPending` holds while that transition waits for its queries.
 * Outside a provider it stays at the initial key. A card opened again starts at
 * the time it last showed under `rememberAs`, then moves to now in a transition.
 */
export const useDashboardFetchKey = (
  id: string,
  rememberAs: string,
): DashboardFetchState => {
  const environment = useRelayEnvironment();
  const scheduler = useDashboardRefreshScheduler();
  const [isPending, startTransition] = useTransition();
  const [state, setState] = useState<
    Pick<
      DashboardFetchState,
      'fetchKey' | 'manualFetchKey' | 'refreshedAt' | 'isLastRange'
    >
  >(() => {
    const lastShownAt = shownRangesOf(environment).get(rememberAs)?.at;
    return {
      fetchKey: INITIAL_FETCH_KEY,
      manualFetchKey: INITIAL_FETCH_KEY,
      refreshedAt: lastShownAt ?? Date.now(),
      isLastRange: lastShownAt !== undefined,
    };
  });
  const [moveOnRequest] = useState(createMoveOnRequest);
  const { refreshedAt, isLastRange } = state;
  useEffect(() => {
    if (isLastRange) {
      // Read once: React runs the updater again on every retry of the transition.
      const now = Date.now();
      const moveToNow = () =>
        setState((previous) =>
          previous.isLastRange
            ? { ...previous, refreshedAt: now, isLastRange: false }
            : previous,
        );
      startTransition(moveToNow);
      return moveOnRequest.listen(moveToNow);
    }
    // A refresh that failed or was denied must not bring back the result before it.
    const ranges = shownRangesOf(environment);
    if (ranges.get(rememberAs)?.at !== refreshedAt) ranges.delete(rememberAs);
  }, [environment, rememberAs, refreshedAt, isLastRange, moveOnRequest]);
  useEffect(() => {
    if (!scheduler || !isLastRange) return;
    scheduler.setLastRange(id, refreshedAt);
    return () => scheduler.setLastRange(id, null);
  }, [scheduler, id, refreshedAt, isLastRange]);
  useEffect(() => {
    if (!scheduler) return;
    scheduler.setPending(id, isPending);
    return () => scheduler.setPending(id, false);
  }, [scheduler, id, isPending]);
  useEffect(() => {
    if (!scheduler) return;
    return scheduler.register(id, {
      refresh: (at, manual) =>
        startTransition(() => {
          fetchKeySeq += 1;
          const fetchKey = `${new Date(at).toISOString()}#${fetchKeySeq}`;
          setState((previous) => ({
            fetchKey,
            manualFetchKey: manual ? fetchKey : previous.manualFetchKey,
            refreshedAt: at,
            isLastRange: false,
          }));
        }),
    });
  }, [scheduler, id]);
  return {
    ...state,
    isPending,
    wasShown: (request) =>
      !!shownRangesOf(environment).get(rememberAs)?.requests.has(request),
    markShown: (request) => {
      const ranges = shownRangesOf(environment);
      const shown = ranges.get(rememberAs);
      if (shown?.at === refreshedAt) shown.requests.add(request);
      else
        ranges.set(rememberAs, {
          id,
          at: refreshedAt,
          requests: new Set([request]),
        });
    },
    moveOn: moveOnRequest.ask,
  };
};

/** Refetches a TanStack query on the dashboard timer, like a card's fetch key. */
export const useDashboardRefreshQuery = (queryKey: QueryKey) => {
  const scheduler = useDashboardRefreshScheduler();
  const queryClient = useQueryClient();
  const id = `query:${JSON.stringify(queryKey)}`;
  const refetch = useEffectEvent(() => {
    queryClient.refetchQueries({ queryKey });
  });
  useEffect(() => {
    if (!scheduler) return;
    return scheduler.register(id, {
      refresh: () => refetch(),
    });
  }, [scheduler, id]);
};

/**
 * Reports which board items inside `containerRef` are on screen, so an
 * automatic refresh skips the cards scrolled out of view. Items are observed
 * as they mount: the board renders none until it has measured its width.
 */
export const useBoardItemVisibility = (
  containerRef: React.RefObject<HTMLElement | null>,
) => {
  const scheduler = useDashboardRefreshScheduler();
  useEffect(() => {
    const container = containerRef.current;
    if (
      !scheduler ||
      !container ||
      typeof IntersectionObserver === 'undefined' ||
      typeof MutationObserver === 'undefined'
    )
      return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = (entry.target as HTMLElement).dataset.boardItemId;
        if (id) scheduler.setVisible(panelRefreshId(id), entry.isIntersecting);
      });
    });
    const observed = new WeakSet<Element>();
    const observeItems = () => {
      container
        .querySelectorAll<HTMLElement>('[data-board-item-id]')
        .forEach((element) => {
          if (observed.has(element)) return;
          observed.add(element);
          observer.observe(element);
        });
    };
    observeItems();
    const mutationObserver = new MutationObserver(observeItems);
    mutationObserver.observe(container, { childList: true, subtree: true });
    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [scheduler, containerRef]);
};

const noopSubscribe = () => () => {};

/** When the dashboard last refreshed, or the time of an earlier result it still shows. */
export const useDashboardLastRefreshAt = (): number | null => {
  const scheduler = useDashboardRefreshScheduler();
  return useSyncExternalStore(
    scheduler ? (listener) => scheduler.subscribe(listener) : noopSubscribe,
    () => scheduler?.getLastRefreshAt() ?? null,
  );
};

/** Whether any card's refresh is still in flight. */
export const useDashboardIsRefreshing = (): boolean => {
  const scheduler = useDashboardRefreshScheduler();
  return useSyncExternalStore(
    scheduler ? (listener) => scheduler.subscribe(listener) : noopSubscribe,
    () => scheduler?.isRefreshing() ?? false,
  );
};
