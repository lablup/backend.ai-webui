/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { readSTokenCookieOnReload, useLauncherSToken } from './useSToken';
import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';
import {
  createBrowserRouter,
  MemoryRouter,
  RouterProvider,
} from 'react-router-dom';

const setNavigationType = (type: NavigationTimingType) => {
  // jsdom has no getEntriesByType, so vi.spyOn cannot wrap it.
  Object.defineProperty(performance, 'getEntriesByType', {
    configurable: true,
    value: () => [{ type } as PerformanceNavigationTiming],
  });
};

const setCookie = (token: string) => {
  vi.spyOn(document, 'cookie', 'get').mockReturnValue(
    `other=1; sToken=${encodeURIComponent(token)}; last=2`,
  );
};

// Logs in with `token` in the URL, then clears it, as the launcher routes do.
const launchAndClearUrl = async (token: string) => {
  const { result } = renderHook(() => useLauncherSToken(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter>
        <NuqsTestingAdapter searchParams={{ sToken: token }}>
          {children}
        </NuqsTestingAdapter>
      </MemoryRouter>
    ),
  });
  expect(result.current[0]).toBe(token);
  await act(() => result.current[1](null));
  await waitFor(() => expect(window.history.state).not.toBeNull());
  expect(result.current[0]).toBe(token);
};

describe('useLauncherSToken and readSTokenCookieOnReload', () => {
  beforeEach(() => {
    window.history.replaceState(null, '');
    setNavigationType('navigate');
    // As on http://localhost; jsdom does not define it.
    vi.stubGlobal('isSecureContext', true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(performance, 'getEntriesByType');
  });

  it('marks the history entry without storing the token in it', async () => {
    await launchAndClearUrl('a/b=c+d');
    expect(JSON.stringify(window.history.state)).not.toContain('a/b=c+d');
  });

  it.each<NavigationTimingType>(['reload', 'back_forward'])(
    'reads the same token back from the cookie on a %s of the marked entry',
    async (type) => {
      await launchAndClearUrl('a/b=c+d');
      setCookie('a/b=c+d');
      setNavigationType(type);
      expect(readSTokenCookieOnReload()).toBe('a/b=c+d');
    },
  );

  it('keeps the mark after the router replaces history.state', async () => {
    window.history.replaceState(null, '', '/applauncher?sToken=a%2Fb&app=x');
    let clear: ReturnType<typeof useLauncherSToken>[1] | undefined;
    const Launcher = () => {
      clear = useLauncherSToken()[1];
      return null;
    };
    const router = createBrowserRouter([
      { path: '/applauncher', element: <Launcher /> },
    ]);
    render(
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <RouterProvider router={router} />
      </NuqsAdapter>,
    );
    // Not in act(): it would delay the effect until after the router's replace.
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', false);
    await clear?.(null);
    await new Promise((resolve) => setTimeout(resolve, 300));
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

    expect(window.location.search).toBe('?app=x');
    setCookie('a/b');
    setNavigationType('reload');
    expect(readSTokenCookieOnReload()).toBe('a/b');
    router.dispose();
    window.history.replaceState(null, '', '/');
  });

  it.each(['sToken', 'stoken'])(
    'continues the launch after a reload of an http page opened with %s',
    async (key) => {
      vi.stubGlobal('isSecureContext', false);
      const search = `?${key}=a%2Fb&app=x`;
      window.history.replaceState(null, '', `/applauncher${search}`);
      let clear: ReturnType<typeof useLauncherSToken>[1] | undefined;
      const Launcher = () => {
        const [sToken, clearSToken] = useLauncherSToken();
        clear = clearSToken;
        return <p>token: {sToken ?? 'none'}</p>;
      };
      const loadPage = () => {
        const router = createBrowserRouter([
          { path: '/applauncher', element: <Launcher /> },
        ]);
        render(
          <NuqsAdapter defaultOptions={{ shallow: false }}>
            <RouterProvider router={router} />
          </NuqsAdapter>,
        );
        return router;
      };

      const firstLoad = loadPage();
      await act(async () => {
        await clear?.(null);
        await new Promise((resolve) => setTimeout(resolve, 300));
      });
      expect(window.location.search).toBe(search);
      cleanup();
      firstLoad.dispose();

      setNavigationType('reload');
      const secondLoad = loadPage();
      expect(screen.getByText('token: a/b')).toBeInTheDocument();
      secondLoad.dispose();
      window.history.replaceState(null, '', '/');
    },
  );

  it('ignores a cookie another launch overwrote', async () => {
    await launchAndClearUrl('token-of-user-a');
    setCookie('token-of-user-b');
    setNavigationType('reload');
    expect(readSTokenCookieOnReload()).toBeNull();
  });

  it('ignores the cookie on a reload of an entry that never had a token', () => {
    setCookie('leftover');
    setNavigationType('reload');
    expect(readSTokenCookieOnReload()).toBeNull();
  });

  it('ignores the cookie on a first visit from a link', async () => {
    await launchAndClearUrl('a/b=c+d');
    setCookie('a/b=c+d');
    setNavigationType('navigate');
    expect(readSTokenCookieOnReload()).toBeNull();
  });
});
