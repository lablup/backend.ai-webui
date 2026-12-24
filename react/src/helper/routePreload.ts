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

/** What a route's `handle` declares about loading its code early (ADR 0069). */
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
    .filter((handle): handle is PreloadRouteHandle => !!handle?.preload);

const runPreload = async (handle: PreloadRouteHandle): Promise<boolean> => {
  try {
    await handle.preload?.();
    return true;
  } catch {
    return false;
  }
};

/**
 * Starts downloading the code of the page at `to`. Returns whether the route
 * declares a preload.
 */
export const preloadRoute = (to: To): boolean => {
  const handles = preloadHandlesOf(to);
  handles.forEach(runPreload);
  return handles.length > 0;
};

const isOffline = () => navigator.onLine === false;

/**
 * Preloads the target of any in-app link the pointer enters or the focus
 * reaches. Listens on the document, so every link component is covered.
 */
export const preloadOnLinkIntent = (): (() => void) => {
  let lastLink: HTMLAnchorElement | null = null;
  const handleIntent = (event: Event) => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('a[href]')
        : null;
    if (
      link &&
      link !== lastLink &&
      link.origin === globalThis.location.origin &&
      !isOffline()
    ) {
      preloadRoute(link.pathname);
    }
    lastLink = link;
  };
  document.addEventListener('pointerover', handleIntent);
  document.addEventListener('focusin', handleIntent);
  return () => {
    document.removeEventListener('pointerover', handleIntent);
    document.removeEventListener('focusin', handleIntent);
  };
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

// Only Chromium reports the connection's speed; other browsers count as fast.
const isConnectionLimited = () => {
  if (isOffline()) return true;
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
 * Stops at the first failure: the browser keeps it until a reload (ADR 0048).
 * Returns a function that stops before the next page.
 */
export const preloadRoutesWhenIdle = (paths: string[]): (() => void) => {
  const queue = paths
    .flatMap(preloadHandlesOf)
    .filter((handle) => !handle.skipIdlePreload);
  let isStopped = false;
  let cancelIdle = () => {};
  const next = () => {
    const handle = queue.shift();
    if (!handle || isStopped) return;
    cancelIdle = whenIdle(async () => {
      if (!isConnectionLimited() && (await runPreload(handle))) next();
    });
  };
  const timer = setTimeout(next, IDLE_PRELOAD_DELAY_MS);
  return () => {
    isStopped = true;
    clearTimeout(timer);
    cancelIdle();
  };
};
