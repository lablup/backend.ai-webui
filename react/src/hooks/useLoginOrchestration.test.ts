/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for useLoginOrchestration hook.
 *
 * The hook orchestrates the initial login flow once config is loaded.
 * It handles:
 *   - Skipping when the client is already connected
 *   - Skipping for edu-applauncher / applauncher pages
 *   - Order: session check, then the public app config, then the decision
 *   - Normal login flow (silent re-login)
 *   - Auto-logout flow (single tab, fresh navigation, auto_logout enabled)
 *     - Stale session (closed > 3s ago) → logout + open login panel
 *     - Recent session (closed < 3s ago) → silent re-login
 *     - Not logged in → open login panel
 *   - Error path → block with error message
 *   - Running only once even if configLoaded fires again
 *
 * `baseLoginConfigState` stands for config.toml being read; `onLoadPublicConfig`
 * writes `autoLogoutState`, as the public app config does.
 */
import { backendaiOptions } from '../global-stores';
import { getDefaultLoginConfig } from '../helper/loginConfig';
import TabCount from '../lib/TabCounter';
import { useLoginOrchestration } from './useLoginOrchestration';
import { INTENTIONAL_LOGOUT_FLAG } from './useLogout';
import { autoLogoutState, baseLoginConfigState } from './useWebUIConfig';
import { renderHook, act } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import React from 'react';

// ---------------------------------------------------------------------------
// jsdom window.location helper
// ---------------------------------------------------------------------------

/**
 * Change window.location.pathname without triggering a real navigation.
 * jsdom supports window.history.pushState() for URL manipulation.
 */
function setWindowPathname(pathname: string): void {
  window.history.pushState({}, '', pathname);
}

// ---------------------------------------------------------------------------
// Jest module mocks
// ---------------------------------------------------------------------------

// Prevent TabCount from starting real setInterval timers in jsdom.
// The real implementation is assigned per-test via `MockedTabCount.mockImplementation(function() {...})`
// so that `new TabCount()` (arrow functions can't be constructors in Vitest 4).
vi.mock('../lib/TabCounter', () => {
  return {
    __esModule: true,
    default: vi.fn(),
  };
});

const MockedTabCount = vi.mocked(TabCount, { partial: false });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type JotaiStore = ReturnType<typeof createStore>;

function makeStore(configLoaded: boolean): JotaiStore {
  const store = createStore();
  if (configLoaded) store.set(baseLoginConfigState, getDefaultLoginConfig());
  return store;
}

function makeWrapper(
  store: JotaiStore,
): React.ComponentType<{ children: React.ReactNode }> {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(Provider, { store }, children);
  return Wrapper;
}

/**
 * Build default options for useLoginOrchestration. The public app config
 * carries `autoLogout`.
 */
function makeOptions(
  store: JotaiStore,
  autoLogout: boolean,
  overrides: Partial<Parameters<typeof useLoginOrchestration>[0]> = {},
) {
  return {
    onLogin: vi.fn().mockResolvedValue(undefined),
    onOpen: vi.fn(),
    onBlock: vi.fn(),
    onCheckLogin: vi
      .fn<() => Promise<boolean | 'unreachable' | 'cancelled'>>()
      .mockResolvedValue(false),
    onLoadPublicConfig: vi.fn(async () => {
      store.set(autoLogoutState, autoLogout);
    }),
    onServerUnreachable: vi.fn(),
    onLogoutSession: vi.fn().mockResolvedValue(undefined),
    apiEndpoint: 'https://api.example.com',
    ...overrides,
  };
}

/**
 * Ensure globalThis.backendaiclient is cleared between tests.
 */
function clearClient() {
  (globalThis as any).backendaiclient = null;
}

/**
 * Set up a fake, already-connected client.
 */
function makeConnectedClient() {
  (globalThis as any).backendaiclient = { ready: true };
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

/**
 * Set window.performance.getEntriesByType to return a specific navigation type.
 * jsdom does not implement the full Performance API, so we replace it on the
 * prototype (or the instance) before each test.
 */
function mockNavigationType(
  type: 'navigate' | 'reload' | 'back_forward',
): void {
  (window.performance as any).getEntriesByType = vi
    .fn()
    .mockImplementation((entryType: string) => {
      if (entryType === 'navigation') {
        return [{ type } as PerformanceNavigationTiming];
      }
      return [];
    });
}

beforeEach(() => {
  clearClient();
  localStorage.clear();
  (globalThis as any).isElectron = false;

  // Reset pathname to root
  setWindowPathname('/');

  // Default: non-reload navigation
  mockNavigationType('navigate');

  // Reset TabCount mock: single tab, not reloaded.
  // Use a regular `function` so `new TabCount()` works as a constructor in Vitest 4.
  MockedTabCount.mockImplementation(function (this: any) {
    this.tabsCounter = 1;
    this.tabsCount = vi.fn().mockReturnValue(1);
    this.pause = vi.fn();
  } as unknown as () => TabCount);
});

afterEach(() => {
  clearClient();
  // `vi.restoreAllMocks()` only affects `spyOn` spies; factory mocks need `clearAllMocks`.
  vi.clearAllMocks();
  vi.restoreAllMocks();
  backendaiOptions.set('last_window_close_time', 0);
});

// ---------------------------------------------------------------------------
// Utility: run the hook to completion (let async effects settle)
// ---------------------------------------------------------------------------

async function renderOrchestrationHook(
  configLoaded: boolean,
  autoLogout: boolean,
  opts?: Partial<Parameters<typeof useLoginOrchestration>[0]>,
) {
  const store = makeStore(configLoaded);
  const options = makeOptions(store, autoLogout, opts);
  const wrapper = makeWrapper(store);
  const { result } = renderHook(() => useLoginOrchestration(options), {
    wrapper,
  });
  // Allow async effects to settle
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return { options, result };
}

// ---------------------------------------------------------------------------
// Tests: skipping before config is loaded
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - not yet loaded', () => {
  it('does not call any callbacks before config is loaded', async () => {
    const { options } = await renderOrchestrationHook(false, false);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onBlock).not.toHaveBeenCalled();
    expect(options.onCheckLogin).not.toHaveBeenCalled();
    expect(options.onLoadPublicConfig).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Tests: skipping when client is already connected
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - client already connected', () => {
  it('only loads the public app config when backendaiclient is ready', async () => {
    makeConnectedClient();
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onCheckLogin).not.toHaveBeenCalled();
    expect(options.onLoadPublicConfig).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// Tests: skipping for applauncher pages
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - applauncher pages', () => {
  it('does nothing on the edu-applauncher route', async () => {
    setWindowPathname('/edu-applauncher/some-app');
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onLoadPublicConfig).not.toHaveBeenCalled();
  });

  it('does nothing on the applauncher route', async () => {
    setWindowPathname('/applauncher/something');
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('still consumes INTENTIONAL_LOGOUT_FLAG on an applauncher route', async () => {
    setWindowPathname('/edu-applauncher/some-app');
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Tests: intentional logout flag
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - intentional logout flag', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('calls onOpen() and skips silent login when INTENTIONAL_LOGOUT_FLAG is set', async () => {
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');

    const { options } = await renderOrchestrationHook(true, false);

    expect(options.onOpen).toHaveBeenCalledTimes(1);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onCheckLogin).not.toHaveBeenCalled();
    expect(options.onLoadPublicConfig).toHaveBeenCalledTimes(1);
  });

  it('removes the INTENTIONAL_LOGOUT_FLAG from sessionStorage after reading it', async () => {
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');

    await renderOrchestrationHook(true, false);

    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBeNull();
  });

  it('proceeds with normal login flow when INTENTIONAL_LOGOUT_FLAG is absent', async () => {
    // No flag set
    const { options } = await renderOrchestrationHook(true, false);

    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('ignores INTENTIONAL_LOGOUT_FLAG when value is not "1"', async () => {
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, 'true');

    const { options } = await renderOrchestrationHook(true, false);

    // Flag value is not exactly '1', so normal flow proceeds
    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onOpen).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Tests: normal login flow
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - normal flow', () => {
  it('calls onLogin(false) in the normal case (auto_logout off)', async () => {
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('calls onLogin(false) when there are multiple tabs even with auto_logout on', async () => {
    // Multiple tabs: tabsCounter > 1
    MockedTabCount.mockImplementation(function (this: any) {
      this.tabsCounter = 2;
      this.tabsCount = vi.fn().mockReturnValue(2);
      this.pause = vi.fn();
    } as unknown as () => TabCount);
    const { options } = await renderOrchestrationHook(true, true);
    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('calls onLogin(false) when page is reloaded even with auto_logout on', async () => {
    // Simulate a reload navigation entry
    mockNavigationType('reload');
    const { options } = await renderOrchestrationHook(true, true);
    expect(options.onLogin).toHaveBeenCalledWith(false);
  });
});

// ---------------------------------------------------------------------------
// Tests: request order
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - request order', () => {
  it('checks the session before loading the public app config in SESSION mode', async () => {
    const { options } = await renderOrchestrationHook(true, false, {
      onCheckLogin: vi.fn().mockResolvedValue(true),
    });
    expect(
      vi.mocked(options.onCheckLogin).mock.invocationCallOrder[0],
    ).toBeLessThan(
      vi.mocked(options.onLoadPublicConfig).mock.invocationCallOrder[0],
    );
    expect(
      vi.mocked(options.onLoadPublicConfig).mock.invocationCallOrder[0],
    ).toBeLessThan(vi.mocked(options.onLogin).mock.invocationCallOrder[0]);
  });

  it('decides only after the public app config arrives', async () => {
    let finishPublicConfig!: () => void;
    const { options } = await renderOrchestrationHook(true, false, {
      onLoadPublicConfig: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            finishPublicConfig = resolve;
          }),
      ),
    });
    expect(options.onCheckLogin).toHaveBeenCalledTimes(1);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    await act(async () => {
      finishPublicConfig();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(options.onLogin).toHaveBeenCalledWith(false);
  });

  it('loads no public app config while the webserver is unreachable', async () => {
    const { options } = await renderOrchestrationHook(true, false, {
      onCheckLogin: vi.fn().mockResolvedValue('unreachable'),
    });
    expect(options.onServerUnreachable).toHaveBeenCalledTimes(1);
    expect(options.onLoadPublicConfig).not.toHaveBeenCalled();
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('opens the login panel after a cancelled check', async () => {
    const { options } = await renderOrchestrationHook(true, false, {
      onCheckLogin: vi.fn().mockResolvedValue('cancelled'),
    });
    expect(options.onLoadPublicConfig).toHaveBeenCalledTimes(1);
    expect(options.onOpen).toHaveBeenCalledTimes(1);
    expect(options.onLogin).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Tests: auto-logout flow
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - auto-logout (single tab, fresh navigation)', () => {
  beforeEach(() => {
    // Single tab, fresh navigation (not a reload)
    MockedTabCount.mockImplementation(function (this: any) {
      this.tabsCounter = 1;
      this.tabsCount = vi.fn().mockReturnValue(1);
      this.pause = vi.fn();
    } as unknown as () => TabCount);
    mockNavigationType('navigate');
  });

  it('shows login panel when session is stale (closed > 3s ago)', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 10); // 10 seconds ago

    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockResolvedValue(true), // logged in but stale
    });

    expect(options.onLogoutSession).toHaveBeenCalled();
    expect(options.onOpen).toHaveBeenCalled();
    expect(options.onLogin).not.toHaveBeenCalled();
  });

  it('silently re-logs in when window was closed recently (< 3s ago)', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 1); // 1 second ago

    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockResolvedValue(true), // logged in, recent
    });

    expect(options.onLogoutSession).not.toHaveBeenCalled();
    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('shows login panel when session does not exist', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 1);

    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockResolvedValue(false), // not logged in
    });

    expect(options.onOpen).toHaveBeenCalled();
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onLogoutSession).not.toHaveBeenCalled();
  });

  it('defaults last_window_close_time to current time when key is absent', async () => {
    // Remove any stored close time so the hook uses currentTime as the default.
    // When lastCloseTime defaults to currentTime, (currentTime - currentTime) = 0 < 3,
    // so the hook should silently re-login rather than triggering auto-logout.
    backendaiOptions.delete('last_window_close_time');

    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockResolvedValue(true),
    });

    // currentTime - currentTime === 0 which is NOT > 3, so silent re-login
    expect(options.onLogin).toHaveBeenCalledWith(false);
    expect(options.onLogoutSession).not.toHaveBeenCalled();
  });

  it('reports an unreachable webserver instead of opening the login panel, and retry re-runs the check', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 10);
    const onCheckLogin = vi
      .fn<() => Promise<boolean | 'unreachable' | 'cancelled'>>()
      .mockResolvedValueOnce('unreachable')
      .mockResolvedValueOnce(true);

    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin,
    });

    expect(options.onServerUnreachable).toHaveBeenCalledTimes(1);
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onLogoutSession).not.toHaveBeenCalled();

    const retry = vi.mocked(options.onServerUnreachable).mock.calls[0][0];
    await act(async () => {
      await retry();
    });

    expect(onCheckLogin).toHaveBeenCalledTimes(2);
    expect(options.onLoadPublicConfig).toHaveBeenCalledTimes(1);
    expect(options.onLogoutSession).toHaveBeenCalled();
    expect(options.onOpen).toHaveBeenCalled();
  });

  it('reads autoLogout from the public app config, not the initial state', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 10);
    const { options } = await renderOrchestrationHook(true, false, {
      onCheckLogin: vi.fn().mockResolvedValue(true),
    });
    expect(options.onLogoutSession).not.toHaveBeenCalled();
    expect(options.onLogin).toHaveBeenCalledWith(false);
  });
});

// ---------------------------------------------------------------------------
// Tests: error handling
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - error handling', () => {
  it('calls onBlock when orchestration throws', async () => {
    // Force an error by making onCheckLogin throw
    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockRejectedValue(new Error('network failure')),
    });

    expect(options.onBlock).toHaveBeenCalledWith(
      'Configuration is not loaded.',
      'Error',
    );
  });
});

// ---------------------------------------------------------------------------
// Tests: idempotency (runs only once)
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - runs only once', () => {
  it('does not re-run orchestration if the hook re-renders while configLoaded stays true', async () => {
    const store = makeStore(true);
    const options = makeOptions(store, false);
    const wrapper = makeWrapper(store);

    const { rerender } = renderHook(() => useLoginOrchestration(options), {
      wrapper,
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Trigger a re-render
    rerender();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // onLogin should have been called exactly once despite re-renders
    expect(options.onLogin).toHaveBeenCalledTimes(1);
  });
});
