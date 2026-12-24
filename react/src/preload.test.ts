/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { setPreloadableRoutes } from './helper/routePreload';
import { preloadAfterSignIn } from './preload';
import { routes } from './routes';
import { matchRoutes, type RouteObject } from 'react-router-dom';

vi.mock('./components/MainLayout/lazyMainLayout', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  preloadMainLayout: () => Promise.resolve(),
}));
vi.mock('./components/FolderExplorerOpener', () => ({ default: () => null }));
vi.mock('./components/FolderInvitationResponseModalOpener', () => ({
  default: () => null,
}));
vi.mock('./components/FileUploadManager', () => ({ default: () => null }));

const preloadOf = (path: string) =>
  matchRoutes(routes, path)?.at(-1)?.route.handle?.preload;
const pageNames = new Map([
  [preloadOf('/project/default/dashboard'), 'dashboard'],
  [preloadOf('/project/default/data'), 'data'],
]);

const loaded: (string | undefined)[] = [];
/** The app's own route table, recording a preload instead of downloading. */
const recording = (table: RouteObject[]): RouteObject[] =>
  table.map((route) => {
    const preload = route.handle?.preload;
    return {
      ...route,
      handle: preload
        ? {
            ...route.handle,
            preload: async () => loaded.push(pageNames.get(preload)),
          }
        : route.handle,
      children: route.children && recording(route.children),
    } as RouteObject;
  });

beforeEach(() => {
  loaded.length = 0;
  setPreloadableRoutes(recording(routes));
});
afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const signInAt = (path: string) => {
  window.history.replaceState(null, '', path);
  preloadAfterSignIn();
};

describe('preloadAfterSignIn', () => {
  it.each([
    '/',
    '/app/index.html',
    '/dashboard',
    '/start',
    '/summary',
    '/import',
    '/github',
    '/project/default',
    '/project/default/start',
    '/project/default/dashboard',
  ])('loads the dashboard at %s, which leads to it', (path) => {
    signInAt(path);
    expect(loaded).toEqual(['dashboard']);
  });

  it('loads the page the URL asks for', () => {
    signInAt('/project/default/data');
    expect(loaded).toEqual(['data']);
  });

  it.each(['/session', '/data', '/admin', '/no-such-page'])(
    'does not load the dashboard at %s, which leads elsewhere',
    (path) => {
      signInAt(path);
      expect(loaded).toEqual([]);
    },
  );
});
