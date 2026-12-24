/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { readSTokenCookieOnReload, useLauncherSToken } from './useSToken';
import { act, render, renderHook, waitFor } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';
import {
  createBrowserRouter,
  MemoryRouter,
  RouterProvider,
} from 'react-router-dom';

// Exposed by Vitest's jsdom environment.
declare const jsdom: { reconfigure: (settings: { url: string }) => void };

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
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
    vi.unstubAllGlobals();

    expect(window.location.search).toBe('?app=x');
    setCookie('a/b');
    setNavigationType('reload');
    expect(readSTokenCookieOnReload()).toBe('a/b');
    router.dispose();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    ['http://webui.example/', ['sToken=a%2Fb; path=/; SameSite=Lax']],
    ['https://webui.example/', []],
  ])(
    'after the login on %s, writes the cookies %j',
    async (url, expectedWrites) => {
      const originalUrl = window.location.href;
      jsdom.reconfigure({ url });
      const write = vi.spyOn(document, 'cookie', 'set');

      const { result } = renderHook(() => useLauncherSToken(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <MemoryRouter>
            <NuqsTestingAdapter searchParams={{ sToken: 'a/b' }}>
              {children}
            </NuqsTestingAdapter>
          </MemoryRouter>
        ),
      });
      expect(write).not.toHaveBeenCalled();
      await act(() => result.current[1](null));
      await waitFor(() => expect(window.history.state).not.toBeNull());

      expect(write.mock.calls.map(([cookie]) => cookie)).toEqual(
        expectedWrites,
      );
      document.cookie = 'sToken=; path=/; max-age=0';
      jsdom.reconfigure({ url: originalUrl });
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
