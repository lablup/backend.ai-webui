/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  preloadRoute,
  preloadRoutesWhenIdle,
  setPreloadableRoutes,
} from './routePreload';

const loaded: string[] = [];
const page = (name: string, extra: object = {}) => ({
  handle: {
    preload: () => {
      loaded.push(name);
      return Promise.resolve();
    },
    ...extra,
  },
});

beforeEach(() => {
  vi.useFakeTimers();
  // Run idle callbacks through the fallback timer, which fake timers drive.
  vi.stubGlobal('requestIdleCallback', undefined);
  loaded.length = 0;
  setPreloadableRoutes([
    {
      path: '/project/:projectName',
      children: [
        { path: 'data', ...page('data') },
        {
          path: 'session',
          children: [
            { index: true, ...page('session') },
            { path: 'start', ...page('launcher') },
          ],
        },
        { path: 'chat/:id?', ...page('chat', { skipIdlePreload: true }) },
        { path: 'plain' },
        {
          path: 'broken',
          handle: {
            preload: () => {
              loaded.push('broken');
              return Promise.reject(new Error('offline'));
            },
          },
        },
      ],
    },
  ]);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('preloadRoute', () => {
  it('loads the code of the matched page only', () => {
    expect(preloadRoute('/project/default/session?type=batch')).toBe(true);
    expect(loaded).toEqual(['session']);
  });

  it('accepts a location object', () => {
    preloadRoute({ pathname: '/project/a%20b/data', search: '?tab=x' });
    expect(loaded).toEqual(['data']);
  });

  it('reports a route without a preload and an unknown path', () => {
    expect(preloadRoute('/project/default/plain')).toBe(false);
    expect(preloadRoute('/nowhere')).toBe(false);
    expect(loaded).toEqual([]);
  });

  it('does not raise a failed download', async () => {
    expect(preloadRoute('/project/default/broken')).toBe(true);
    await vi.runAllTimersAsync();
  });
});

describe('preloadRoutesWhenIdle', () => {
  const menu = ['chat', 'broken', 'data', 'session'].map(
    (key) => `/project/default/${key}`,
  );

  it('waits for the first page, then loads page by page past a failure', async () => {
    preloadRoutesWhenIdle(menu);
    await vi.advanceTimersByTimeAsync(1000);
    expect(loaded).toEqual([]);
    await vi.runAllTimersAsync();
    expect(loaded).toEqual(['broken', 'data', 'session']);
  });

  it('stops when the menu changes', async () => {
    const stop = preloadRoutesWhenIdle(menu);
    stop();
    await vi.runAllTimersAsync();
    expect(loaded).toEqual([]);
  });

  it.each([
    ['the browser saves data', { saveData: true, effectiveType: '4g' }],
    ['the connection is slow', { effectiveType: '3g' }],
  ])('does nothing while %s', async (_, connection) => {
    vi.stubGlobal('navigator', { connection });
    preloadRoutesWhenIdle(menu);
    await vi.runAllTimersAsync();
    expect(loaded).toEqual([]);
  });

  it('stops before the next page when the connection becomes slow', async () => {
    const connection = { effectiveType: '4g' };
    vi.stubGlobal('navigator', { connection });
    preloadRoutesWhenIdle(menu);
    await vi.advanceTimersByTimeAsync(3000);
    connection.effectiveType = '2g';
    await vi.runAllTimersAsync();
    expect(loaded.length).toBeLessThan(2);
  });
});
