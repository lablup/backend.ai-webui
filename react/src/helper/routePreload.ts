/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  matchRoutes,
  resolvePath,
  type RouteObject,
  type To,
} from 'react-router-dom';

/** What a route's `handle` declares about loading its code early (ADR 0062). */
interface PreloadRouteHandle {
  /** Downloads the page's code. It never requests data. */
  preload?: () => Promise<unknown>;
  /** Too large to fetch for a user who may never open it: hover and focus only. */
  skipIdlePreload?: boolean;
}

let routeTable: RouteObject[] = [];

/** `App` hands over the route table; importing it here would be a cycle. */
export const setPreloadableRoutes = (routes: RouteObject[]) => {
  routeTable = routes;
};

const preloadHandlesOf = (to: To) =>
  (matchRoutes(routeTable, resolvePath(to)) ?? [])
    .map(({ route }) => route.handle as PreloadRouteHandle | undefined)
    .filter((handle) => handle?.preload);

/**
 * Starts downloading the code of the page at `to`. A failure is ignored here:
 * opening the page imports it again and reports the error. Returns whether the
 * route declares a preload.
 */
export const preloadRoute = (to: To): boolean => {
  const handles = preloadHandlesOf(to);
  handles.forEach((handle) => handle?.preload?.().catch(() => {}));
  return handles.length > 0;
};

// An idle callback does not wait for the network, so the first page's own
// requests get a head start.
const IDLE_PRELOAD_DELAY_MS = 3000;

const whenIdle = (callback: () => void) => {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(callback);
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 200);
  return () => clearTimeout(id);
};

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

// Only Chromium reports the connection; other browsers count as fast.
const isConnectionLimited = () => {
  const { connection } = navigator as Navigator & {
    connection?: NetworkInformation;
  };
  return (
    !!connection?.saveData ||
    (!!connection?.effectiveType && connection.effectiveType !== '4g')
  );
};

/**
 * Downloads the code of `paths` one page at a time while the browser is idle.
 * Returns a function that stops before the next page.
 */
export const preloadRoutesWhenIdle = (paths: string[]): (() => void) => {
  const queue = paths
    .flatMap(preloadHandlesOf)
    .filter((handle) => !handle?.skipIdlePreload);
  let isStopped = false;
  let cancelIdle = () => {};
  const next = () => {
    const handle = queue.shift();
    if (!handle || isStopped || isConnectionLimited()) return;
    cancelIdle = whenIdle(() => {
      handle
        .preload?.()
        .catch(() => {})
        .then(next);
    });
  };
  const timer = setTimeout(next, IDLE_PRELOAD_DELAY_MS);
  return () => {
    isStopped = true;
    clearTimeout(timer);
    cancelIdle();
  };
};
