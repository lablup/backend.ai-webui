/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  preloadOnLinkIntent,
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

describe('preloadOnLinkIntent', () => {
  const link = (href: string) => {
    document.body.innerHTML = `<a href="${href}"><span>open</span></a>`;
    const anchor = document.querySelector('a')!;
    const routerClick = vi.fn((event: Event) => event.preventDefault());
    anchor.addEventListener('click', routerClick);
    return { anchor, text: document.querySelector('span')!, routerClick };
  };
  const over = (target: Element) =>
    target.dispatchEvent(new Event('pointerover', { bubbles: true }));
  const click = (target: Element) =>
    target.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
  let stop = () => {};
  beforeEach(() => {
    stop = preloadOnLinkIntent();
  });
  afterEach(() => {
    stop();
    document.body.innerHTML = '';
  });

  it('loads the page once while the pointer moves inside its link', () => {
    const { anchor, text } = link('/project/default/data?tab=x');
    over(text);
    over(anchor);
    expect(loaded).toEqual(['data']);
  });

  it('loads the page when its link takes the focus', () => {
    link('/project/default/session').anchor.focus();
    expect(loaded).toEqual(['session']);
  });

  it('leaves a link to another site alone', () => {
    over(link('https://example.com/project/default/data').anchor);
    expect(loaded).toEqual([]);
  });

  it('lets the router open a page whose code loaded', async () => {
    const { anchor, routerClick } = link('/project/default/data');
    over(anchor);
    await vi.runAllTimersAsync();
    click(anchor);
    expect(routerClick).toHaveBeenCalledTimes(1);
  });

  it('opens a page whose code failed to load as a new document', async () => {
    const { anchor, routerClick } = link('/project/default/broken');
    over(anchor);
    await vi.runAllTimersAsync();
    click(anchor);
    expect(routerClick).not.toHaveBeenCalled();
  });

  it('keeps the app and starts no download while offline', async () => {
    const { anchor, routerClick } = link('/project/default/broken');
    over(anchor);
    await vi.runAllTimersAsync();
    vi.stubGlobal('navigator', { onLine: false });
    over(link('/project/default/data').anchor);
    expect(loaded).toEqual(['broken']);
    document.body.replaceChildren(anchor);
    click(anchor);
    expect(routerClick).toHaveBeenCalledTimes(1);
  });
});

describe('preloadRoutesWhenIdle', () => {
  const menu = ['chat', 'broken', 'data', 'session'].map(
    (key) => `/project/default/${key}`,
  );

  it('waits for the first page, then loads page by page', async () => {
    preloadRoutesWhenIdle(menu.filter((path) => !path.endsWith('broken')));
    await vi.advanceTimersByTimeAsync(1000);
    expect(loaded).toEqual([]);
    await vi.runAllTimersAsync();
    expect(loaded).toEqual(['data', 'session']);
  });

  it('stops at the first failure', async () => {
    preloadRoutesWhenIdle(menu);
    await vi.runAllTimersAsync();
    expect(loaded).toEqual(['broken']);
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
    ['the browser is offline', { effectiveType: '4g' }, false],
  ])('does nothing while %s', async (_, connection, onLine = true) => {
    vi.stubGlobal('navigator', { connection, onLine });
    preloadRoutesWhenIdle(menu);
    await vi.runAllTimersAsync();
    expect(loaded).toEqual([]);
  });

  it('loads nothing when the connection becomes slow while waiting for idle time', async () => {
    const connection = { effectiveType: '4g' };
    vi.stubGlobal('navigator', { connection });
    preloadRoutesWhenIdle(menu);
    await vi.advanceTimersByTimeAsync(3000);
    connection.effectiveType = '2g';
    await vi.runAllTimersAsync();
    expect(loaded).toEqual([]);
  });
});
