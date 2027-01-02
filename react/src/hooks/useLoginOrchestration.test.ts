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
 *   - Electron web-server config loading
 *   - Normal login flow (silent re-login)
 *   - Auto-logout flow (single tab, fresh navigation, auto_logout enabled)
 *     - Stale session (closed > 3s ago) → logout + open login panel
 *     - Recent session (closed < 3s ago) → silent re-login
 *     - Not logged in → open login panel
 *   - Error path → block with error message
 *   - Running only once even if configLoaded fires again
 *
 * Jotai atoms (configLoadedState, autoLogoutState) are driven by writing to
 * the atom store, simulating the config load that normally happens in
 * useInitializeConfig.
 */
import { backendaiOptions } from '../global-stores';
import { loadConfigFromWebServer } from '../helper/loginSessionAuth';
import {
  configLoadedState,
  autoLogoutState,
  fetchAppConfigOnce,
} from '../helper/webuiConfig';
import TabCount from '../lib/TabCounter';
import { useLoginOrchestration } from './useLoginOrchestration';
import {
  INTENTIONAL_LOGOUT_FLAG,
  SERVER_LOGOUT_FAILED_FLAG,
} from './useLogout';
import { renderHook, act, waitFor } from '@testing-library/react';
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

// Mock loadConfigFromWebServer so we don't make real network requests.
vi.mock('../helper/loginSessionAuth', () => ({
  loadConfigFromWebServer: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../helper/webuiConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/webuiConfig')>()),
  fetchAppConfigOnce: vi.fn(),
}));

const MockedTabCount = vi.mocked(TabCount, { partial: false });
const mockedFetchAppConfig = vi.mocked(fetchAppConfigOnce);
const mockedLoadConfig = vi.mocked(loadConfigFromWebServer);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Create a Jotai store with configLoadedState and autoLogoutState set to the
 * desired values, then build a wrapper provider for renderHook.
 */
function makeWrapper(
  configLoaded: boolean,
  autoLogout: boolean,
): React.ComponentType<{ children: React.ReactNode }> {
  const store = createStore();
  store.set(configLoadedState, configLoaded);
  store.set(autoLogoutState, autoLogout);

  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(Provider, { store }, children);
  return Wrapper;
}

/**
 * Build default options for useLoginOrchestration.
 */
function makeOptions(
  overrides: Partial<Parameters<typeof useLoginOrchestration>[0]> = {},
) {
  return {
    onLogin: vi.fn().mockResolvedValue(undefined),
    onOpen: vi.fn(),
    onBlock: vi.fn(),
    onCheckLogin: vi
      .fn<() => Promise<boolean | 'unreachable' | 'unsupported'>>()
      .mockResolvedValue(false),
    onServerUnreachable: vi.fn(),
    onLogoutSession: vi.fn().mockResolvedValue(undefined),
    apiEndpoint: 'https://api.example.com',
    connectionMode: 'SESSION' as const,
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

  mockedLoadConfig.mockResolvedValue({ status: 'loaded', domainName: null });
  mockedFetchAppConfig.mockResolvedValue({ config: null });
});

afterEach(() => {
  clearClient();
  // `vi.restoreAllMocks()` only affects `spyOn` spies. Factory-created mocks
  // (e.g. `mockedLoadConfig`, `MockedTabCount`) need `clearAllMocks` to wipe
  // their call history between tests.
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
  const options = makeOptions(opts);
  const wrapper = makeWrapper(configLoaded, autoLogout);
  const { result } = renderHook(() => useLoginOrchestration(options), {
    wrapper,
  });
  // Allow async effects to settle
  await act(async () => {
    await Promise.resolve();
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
  });
});

describe('useLoginOrchestration - config.toml parsed before the public config', () => {
  const fileConfig = { general: { apiEndpoint: 'https://api.example.com' } };

  afterEach(() => {
    sessionStorage.clear();
  });

  it('hands the parsed config.toml over before config is loaded', async () => {
    mockedFetchAppConfig.mockResolvedValue({ config: fileConfig });
    const onConfigFileLoaded = vi.fn();
    const { options } = await renderOrchestrationHook(false, false, {
      onConfigFileLoaded,
    });
    expect(onConfigFileLoaded).toHaveBeenCalledTimes(1);
    expect(onConfigFileLoaded).toHaveBeenCalledWith(fileConfig);
    expect(options.onLogin).not.toHaveBeenCalled();
  });

  it.each([
    [
      'after an intentional logout',
      () => sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1'),
    ],
    ['when the client is already connected', () => makeConnectedClient()],
    ['on the applauncher route', () => setWindowPathname('/applauncher')],
  ])('does not hand it over %s', async (_, arrange) => {
    arrange();
    mockedFetchAppConfig.mockResolvedValue({ config: fileConfig });
    const onConfigFileLoaded = vi.fn();
    await renderOrchestrationHook(false, false, { onConfigFileLoaded });
    expect(onConfigFileLoaded).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Tests: skipping when client is already connected
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - client already connected', () => {
  it('does nothing when backendaiclient is ready', async () => {
    makeConnectedClient();
    const { options } = await renderOrchestrationHook(true, false);
    expect(options.onLogin).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onCheckLogin).not.toHaveBeenCalled();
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
  });

  it('removes the INTENTIONAL_LOGOUT_FLAG from sessionStorage after reading it', async () => {
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');

    await renderOrchestrationHook(true, false);

    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBeNull();
  });

  it('warns once that the server session may be active when the server logout failed', async () => {
    sessionStorage.setItem(INTENTIONAL_LOGOUT_FLAG, '1');
    sessionStorage.setItem(SERVER_LOGOUT_FAILED_FLAG, '1');
    const events: CustomEvent[] = [];
    const onNotification = (e: Event) => events.push(e as CustomEvent);
    document.addEventListener('add-bai-notification', onNotification);

    const { options } = await renderOrchestrationHook(true, false);

    document.removeEventListener('add-bai-notification', onNotification);
    expect(options.onOpen).toHaveBeenCalledTimes(1);
    expect(events).toHaveLength(1);
    expect(events[0].detail.type).toBe('warning');
    expect(sessionStorage.getItem(SERVER_LOGOUT_FAILED_FLAG)).toBeNull();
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
// Tests: Electron config loading
// ---------------------------------------------------------------------------

describe('useLoginOrchestration - Electron', () => {
  it('loads config from web server in SESSION mode on Electron', async () => {
    (globalThis as any).isElectron = true;
    const { options } = await renderOrchestrationHook(true, false, {
      connectionMode: 'SESSION',
      apiEndpoint: 'https://api.example.com',
    });
    expect(mockedLoadConfig).toHaveBeenCalledWith('https://api.example.com');
    expect(options.onLogin).toHaveBeenCalled();
  });

  it('falls back to localStorage endpoint if apiEndpoint is empty on Electron', async () => {
    (globalThis as any).isElectron = true;
    localStorage.setItem(
      'backendaiwebui.api_endpoint',
      '"https://stored.example.com"',
    );
    await renderOrchestrationHook(true, false, {
      connectionMode: 'SESSION',
      apiEndpoint: '',
    });
    expect(mockedLoadConfig).toHaveBeenCalledWith('https://stored.example.com');
  });

  it('does not load config from web server in API mode on Electron', async () => {
    (globalThis as any).isElectron = true;
    await renderOrchestrationHook(true, false, {
      connectionMode: 'API',
      apiEndpoint: 'https://api.example.com',
    });
    expect(mockedLoadConfig).not.toHaveBeenCalled();
  });

  it('does not load config from web server when not Electron', async () => {
    (globalThis as any).isElectron = false;
    await renderOrchestrationHook(true, false, {
      connectionMode: 'SESSION',
      apiEndpoint: 'https://api.example.com',
    });
    expect(mockedLoadConfig).not.toHaveBeenCalled();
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

  it('reports an unreachable manager instead of opening the login panel, and retry re-runs the check', async () => {
    const now = Date.now() / 1000;
    backendaiOptions.set('last_window_close_time', now - 10);
    const onCheckLogin = vi
      .fn<() => Promise<boolean | 'unreachable' | 'unsupported'>>()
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
    expect(options.onLogoutSession).toHaveBeenCalled();
    expect(options.onOpen).toHaveBeenCalled();
  });

  it('leaves the unsupported-manager notice alone instead of logging out a stale session (#11879)', async () => {
    backendaiOptions.set('last_window_close_time', Date.now() / 1000 - 10);
    const { options } = await renderOrchestrationHook(true, true, {
      onCheckLogin: vi
        .fn<() => Promise<boolean | 'unreachable' | 'unsupported'>>()
        .mockResolvedValue('unsupported'),
    });

    expect(options.onCheckLogin).toHaveBeenCalledTimes(1);
    expect(options.onLogoutSession).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
    expect(options.onLogin).not.toHaveBeenCalled();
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
    const options = makeOptions();
    const wrapper = makeWrapper(true, false);

    const { rerender } = renderHook(() => useLoginOrchestration(options), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    // Trigger a re-render
    rerender();

    await act(async () => {
      await Promise.resolve();
    });

    // onLogin should have been called exactly once despite re-renders
    expect(options.onLogin).toHaveBeenCalledTimes(1);
  });
});

describe('useLoginOrchestration — auto-logout in an act-as tab', () => {
  afterEach(() => sessionStorage.clear());

  // Every auto-logout condition: single tab, fresh navigation, closed long ago.
  const renderStale = async () => {
    backendaiOptions.set('last_window_close_time', 1);
    return renderOrchestrationHook(true, true, {
      onCheckLogin: vi.fn().mockResolvedValue(true),
    });
  };

  it("never logs the super admin's session out", async () => {
    sessionStorage.setItem(
      'backendaiwebui.actAs',
      JSON.stringify({ userId: 'u', email: 'u@example.com', name: 'U' }),
    );

    const { options } = await renderStale();

    await waitFor(() => expect(options.onLogin).toHaveBeenCalledWith(false));
    expect(options.onCheckLogin).not.toHaveBeenCalled();
    expect(options.onLogoutSession).not.toHaveBeenCalled();
    expect(options.onOpen).not.toHaveBeenCalled();
  });

  it('logs a normal tab out as before', async () => {
    const { options } = await renderStale();

    await waitFor(() =>
      expect(options.onLogoutSession).toHaveBeenCalledTimes(1),
    );
    expect(options.onLogin).not.toHaveBeenCalled();
  });
});
