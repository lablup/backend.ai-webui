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
 * When each card last showed its data. A range ends at that time, so only the
 * same time finds the card's last result in the store.
 */
const shownRefreshTimes = new WeakMap<IEnvironment, Map<string, number>>();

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
  const [state, setState] = useState<Omit<DashboardFetchState, 'isPending'>>(
    () => {
      const lastShownAt = shownRefreshTimes.get(environment)?.get(rememberAs);
      return {
        fetchKey: INITIAL_FETCH_KEY,
        manualFetchKey: INITIAL_FETCH_KEY,
        refreshedAt: lastShownAt ?? Date.now(),
        isLastRange: lastShownAt !== undefined,
      };
    },
  );
  const { refreshedAt, isLastRange } = state;
  useEffect(() => {
    if (isLastRange) {
      // Read once: React runs the updater again on every retry of the transition.
      const now = Date.now();
      startTransition(() =>
        setState((previous) => ({
          ...previous,
          refreshedAt: now,
          isLastRange: false,
        })),
      );
      return;
    }
    const times = shownRefreshTimes.get(environment) ?? new Map();
    shownRefreshTimes.set(environment, times.set(rememberAs, refreshedAt));
  }, [environment, rememberAs, refreshedAt, isLastRange]);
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
  return { ...state, isPending };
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
