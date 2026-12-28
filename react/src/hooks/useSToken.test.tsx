/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { persistPostLoginState } from '../helper/loginSessionAuth';
import {
  forgetSTokenLogin,
  readSTokenOnReload,
  recordSTokenLogin,
  useLauncherSToken,
} from './useSToken';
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

describe('useLauncherSToken and readSTokenOnReload', () => {
  const originalUrl = window.location.href;

  beforeEach(() => {
    jsdom.reconfigure({ url: 'https://webui.example/' });
    window.history.replaceState(null, '');
    setNavigationType('navigate');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    jsdom.reconfigure({ url: originalUrl });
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
      expect(readSTokenOnReload()).toBe('a/b=c+d');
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
    expect(readSTokenOnReload()).toBe('a/b');
    router.dispose();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    ['http://webui.example/', ['a/b']],
    ['https://webui.example/', []],
  ])(
    'on %s, holds %j in sessionStorage once the login has cleared the URL',
    async (url, stored) => {
      jsdom.reconfigure({ url });
      const writeCookie = vi.spyOn(document, 'cookie', 'set');
      const { result } = renderHook(() => useLauncherSToken(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <MemoryRouter>
            <NuqsTestingAdapter searchParams={{ sToken: 'a/b' }}>
              {children}
            </NuqsTestingAdapter>
          </MemoryRouter>
        ),
      });
      expect(sessionStorage).toHaveLength(0);

      await act(() => result.current[1](null));
      await waitFor(() => expect(window.history.state).not.toBeNull());
      expect(Object.values(sessionStorage)).toEqual(stored);
      expect(writeCookie).not.toHaveBeenCalled();
    },
  );

  it('stores no copy on an http page whose browser kept the login cookie', async () => {
    jsdom.reconfigure({ url: 'http://localhost/' });
    setCookie('a/b');
    await launchAndClearUrl('a/b');
    expect(sessionStorage).toHaveLength(0);
  });

  it('does not stop the login when an http page cannot write its storage', async () => {
    jsdom.reconfigure({ url: 'http://webui.example/' });
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError');
      });
    expect(() => recordSTokenLogin('a/b')).not.toThrow();
    await launchAndClearUrl('a/b');
    setItem.mockRestore();
    setNavigationType('reload');
    expect(readSTokenOnReload()).toBeNull();
  });

  it('does not stop the login or a reload when the browser blocks the storage', async () => {
    jsdom.reconfigure({ url: 'http://webui.example/' });
    const block = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    const local = vi.spyOn(window, 'localStorage', 'get');
    const session = vi.spyOn(window, 'sessionStorage', 'get');
    local.mockImplementation(block);
    session.mockImplementation(block);
    expect(() => localStorage).toThrow();
    expect(() => sessionStorage).toThrow();

    expect(() => recordSTokenLogin('a/b')).not.toThrow();
    await launchAndClearUrl('a/b');
    setNavigationType('reload');
    expect(readSTokenOnReload()).toBeNull();

    local.mockRestore();
    session.mockRestore();
  });

  describe('with the sessionStorage copy of an http page', () => {
    beforeEach(async () => {
      jsdom.reconfigure({ url: 'http://webui.example/' });
      persistPostLoginState(null, 'token-of-launch-a');
      await launchAndClearUrl('token-of-launch-a');
      setNavigationType('reload');
    });
    afterEach(() => localStorage.clear());

    it('reads it back on a reload', () => {
      expect(readSTokenOnReload()).toBe('token-of-launch-a');
    });

    it('keeps it after a login without a token in another tab', () => {
      persistPostLoginState(null, null);
      expect(readSTokenOnReload()).toBe('token-of-launch-a');
    });

    it('stores a launch that follows a login with a password', async () => {
      forgetSTokenLogin();
      persistPostLoginState(null, 'token-of-launch-b');
      await launchAndClearUrl('token-of-launch-b');
      expect(readSTokenOnReload()).toBe('token-of-launch-b');
    });

    it('removes the copy of the tab in which the login with a password happens', () => {
      forgetSTokenLogin();
      expect(Object.values(sessionStorage)).not.toContain('token-of-launch-a');
    });

    it.each<[string, () => void]>([
      ['on a first visit', () => setNavigationType('navigate')],
      [
        'on an entry without the mark',
        () => window.history.replaceState(null, ''),
      ],
      [
        'after another sToken login in any tab',
        () => persistPostLoginState(null, 'token-of-launch-b'),
      ],
      ['after a login with a password in any tab', forgetSTokenLogin],
      // clearLoginStorage() removes every `backendaiwebui.login.*` key.
      ['after a logout in another tab', () => localStorage.clear()],
    ])('ignores it %s', (_, arrange) => {
      arrange();
      expect(readSTokenOnReload()).toBeNull();
    });
  });

  it('ignores a cookie another launch overwrote', async () => {
    await launchAndClearUrl('token-of-user-a');
    setCookie('token-of-user-b');
    setNavigationType('reload');
    expect(readSTokenOnReload()).toBeNull();
  });

  it('ignores the cookie on a reload of an entry that never had a token', () => {
    setCookie('leftover');
    setNavigationType('reload');
    expect(readSTokenOnReload()).toBeNull();
  });

  it('ignores the cookie on a first visit from a link', async () => {
    await launchAndClearUrl('a/b=c+d');
    setCookie('a/b=c+d');
    setNavigationType('navigate');
    expect(readSTokenOnReload()).toBeNull();
  });
});
