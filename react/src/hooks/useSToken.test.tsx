/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { readSTokenCookieOnReload, useLauncherSToken } from './useSToken';
import { act, renderHook, waitFor } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';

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
      <NuqsTestingAdapter searchParams={{ sToken: token }}>
        {children}
      </NuqsTestingAdapter>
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
