/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for useLogout hook and related utilities.
 *
 * These tests cover:
 * - clearLoginStorage: removes BackendAIWebUI.login.* keys and clears sessionStorage
 * - logoutBackendAIClient: calls client.logout() in SESSION mode and nullifies global ref
 * - performLogoutCleanup: coordinates cleanup and returns true/false
 * - performAppCloseCleanup: respects preserve_login setting
 * - useLogoutEventListeners: registers and removes DOM event listeners
 * - LogoutEventHandler: renders null and registers listeners via the hook
 *
 * React-hook tests (useLogout, useLogoutEventListeners) use
 * renderHook with a MemoryRouter wrapper so that useNavigate works.
 */
import { backendaiOptions, backendaiUtils } from '../global-stores';
import {
  clearUnconfirmedLogout,
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from '../helper/unconfirmedLogout';
import {
  INTENTIONAL_LOGOUT_FLAG,
  LogoutEventHandler,
  useLogout,
  useLogoutEventListeners,
} from './useLogout';
import { render, renderHook, act } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

// ---------------------------------------------------------------------------
// Helpers / wrapper
// ---------------------------------------------------------------------------

/** Wrap in a MemoryRouter so hooks that call useNavigate succeed. */
const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(MemoryRouter, null, children);

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// Mock react-i18next so that t() returns the key as-is, making assertions
// independent of the actual translation strings. The rest of the module stays
// intact — BUI's locale bootstrap imports `initReactI18next` from here.
vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

// ---------------------------------------------------------------------------
// Helper: set up a fake backendaiclient on globalThis
// ---------------------------------------------------------------------------
const ENDPOINT = 'https://api.example.com';

function makeFakeClient(connectionMode: 'SESSION' | 'API' = 'SESSION') {
  const logoutFn = vi.fn().mockResolvedValue(undefined);
  (globalThis as any).backendaiclient = {
    _config: { connectionMode, endpoint: ENDPOINT },
    logout: logoutFn,
  };
  return { logoutFn };
}

function clearFakeClient() {
  (globalThis as any).backendaiclient = null;
}

// ---------------------------------------------------------------------------
// Tests: clearLoginStorage (tested indirectly via performLogoutCleanup/logout)
// ---------------------------------------------------------------------------

describe('clearLoginStorage (via useLogout)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    makeFakeClient();
  });

  afterEach(() => {
    clearFakeClient();
  });

  it('removes BackendAIWebUI.login.* keys from localStorage', async () => {
    localStorage.setItem('BackendAIWebUI.login.token', 'abc123');
    localStorage.setItem('BackendAIWebUI.login.user', 'alice');
    localStorage.setItem('other.key', 'keep-me');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(localStorage.getItem('BackendAIWebUI.login.token')).toBeNull();
    expect(localStorage.getItem('BackendAIWebUI.login.user')).toBeNull();
    // Non-login keys must be preserved
    expect(localStorage.getItem('other.key')).toBe('keep-me');
  });

  it('removes lowercase login keys and the app-proxy permit key, keeping settings', async () => {
    localStorage.setItem('backendaiwebui.login.password', 'secret');
    localStorage.setItem('backendaiwebui.appproxy-permit-key', 'permit');
    localStorage.setItem('backendaiwebui.settings.lang', 'en');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(localStorage.getItem('backendaiwebui.login.password')).toBeNull();
    expect(
      localStorage.getItem('backendaiwebui.appproxy-permit-key'),
    ).toBeNull();
    expect(localStorage.getItem('backendaiwebui.settings.lang')).toBe('en');
  });

  it('clears sessionStorage on logout', async () => {
    sessionStorage.setItem('session-data', 'value');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(sessionStorage.getItem('session-data')).toBeNull();
  });

  it('expires the sToken cookie on logout', async () => {
    document.cookie = 'sToken=abc; path=/';

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(document.cookie).not.toContain('sToken=');
  });
});

// ---------------------------------------------------------------------------
// Tests: logoutBackendAIClient (tested indirectly via useLogout)
// ---------------------------------------------------------------------------

describe('logoutBackendAIClient (via useLogout)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    clearFakeClient();
  });

  it('calls client.logout() when connectionMode is SESSION', async () => {
    const { logoutFn } = makeFakeClient('SESSION');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(logoutFn).toHaveBeenCalledTimes(1);
  });

  it('does NOT call client.logout() when connectionMode is API', async () => {
    const { logoutFn } = makeFakeClient('API');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(logoutFn).not.toHaveBeenCalled();
  });

  it('nullifies globalThis.backendaiclient after logout', async () => {
    makeFakeClient();

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect((globalThis as any).backendaiclient).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Tests: performLogoutCleanup (tested via useLogout)
// ---------------------------------------------------------------------------

describe('performLogoutCleanup (via useLogout)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    clearFakeClient();
  });

  it('dispatches add-bai-notification event with cleanup message when client exists', async () => {
    makeFakeClient();

    const events: CustomEvent[] = [];
    document.addEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    document.removeEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    expect(events.length).toBeGreaterThanOrEqual(1);
    const notifEvent = events[0];
    expect(notifEvent.detail.open).toBe(true);
    // The message is the i18n key (our mock returns the key as-is)
    expect(notifEvent.detail.message).toBe('webui.CleanUpNow');
  });

  it('does NOT dispatch notification when there is no client', async () => {
    (globalThis as any).backendaiclient = null;

    const events: CustomEvent[] = [];
    document.addEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    document.removeEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    expect(events).toHaveLength(0);
  });

  it('tolerates failure in _deleteRecentProjectGroupInfo gracefully', async () => {
    makeFakeClient();
    const originalFn = backendaiUtils._deleteRecentProjectGroupInfo;
    backendaiUtils._deleteRecentProjectGroupInfo = () => {
      throw new Error('utils not ready');
    };

    const { result } = renderHook(() => useLogout(), { wrapper });
    // Should not throw
    await act(async () => {
      await expect(result.current.logout()).resolves.toBeUndefined();
    });

    backendaiUtils._deleteRecentProjectGroupInfo = originalFn;
  });

  it('removes the chat tokens before it asks the server to log out', async () => {
    const key = 'backendaiwebui.cache.chat_tokens.a|b';
    const { logoutFn } = makeFakeClient();
    let tokensAtRequest: string | null | undefined;
    logoutFn.mockImplementation(async () => {
      tokensAtRequest = sessionStorage.getItem(key);
    });
    sessionStorage.setItem(key, '{}');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(tokensAtRequest).toBeNull();
  });

  it('sets INTENTIONAL_LOGOUT_FLAG in sessionStorage after logout', async () => {
    makeFakeClient();

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    // The flag must be set so that the next page load skips silent re-login
    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBe('1');
  });

  it('does NOT set INTENTIONAL_LOGOUT_FLAG when there is no client to clean up', async () => {
    (globalThis as any).backendaiclient = null;

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBeNull();
  });

  it('sets INTENTIONAL_LOGOUT_FLAG after sessionStorage.clear() so it survives the page reload', async () => {
    makeFakeClient();
    // Pre-populate sessionStorage to confirm it gets cleared first, then the
    // flag is re-set afterwards (so it is not wiped by clearLoginStorage).
    sessionStorage.setItem('some-existing-key', 'value');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    // The pre-existing key must have been cleared
    expect(sessionStorage.getItem('some-existing-key')).toBeNull();
    // The flag must still be present because it was set after the clear
    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBe('1');
  });

  it('leaves no unconfirmed logout when the server logout succeeds', async () => {
    makeFakeClient();
    markLogoutUnconfirmed(ENDPOINT);

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('finishes the logout locally when the server logout fails', async () => {
    const { logoutFn } = makeFakeClient();
    logoutFn.mockRejectedValue(new Error('manager unreachable'));
    localStorage.setItem('backendaiwebui.login.password', 'secret');
    localStorage.setItem('backendaiwebui.appproxy-permit-key', 'permit');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await expect(result.current.logout()).resolves.toBeUndefined();
    });

    expect(localStorage.getItem('backendaiwebui.login.password')).toBeNull();
    expect(
      localStorage.getItem('backendaiwebui.appproxy-permit-key'),
    ).toBeNull();
    expect((globalThis as any).backendaiclient).toBeNull();
    expect(sessionStorage.getItem(INTENTIONAL_LOGOUT_FLAG)).toBe('1');
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);
  });

  /** Makes writes to localStorage fail while `isFull` returns true. */
  const mockFullLocalStorage = (isFull: () => boolean) => {
    const original = Storage.prototype.setItem;
    return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      value,
    ) {
      if (this === localStorage && isFull()) {
        throw new DOMException('full', 'QuotaExceededError');
      }
      original.call(this, key, value);
    });
  };

  it('asks the server to log out and keeps the failure when localStorage is full', async () => {
    const { logoutFn } = makeFakeClient();
    logoutFn.mockRejectedValue(new Error('manager unreachable'));
    const setItem = mockFullLocalStorage(() => true);

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });
    setItem.mockRestore();

    expect(logoutFn).toHaveBeenCalledTimes(1);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);
  });

  it('records the failed logout for every tab once the cleanup has made room', async () => {
    const { logoutFn } = makeFakeClient();
    logoutFn.mockRejectedValue(new Error('manager unreachable'));
    localStorage.setItem('backendaiwebui.login.password', 'secret');
    const setItem = mockFullLocalStorage(
      () => localStorage.getItem('backendaiwebui.login.password') !== null,
    );

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });
    setItem.mockRestore();
    sessionStorage.clear();

    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);
  });

  it('leaves no record when another tab signs in before the request fails', async () => {
    const { logoutFn } = makeFakeClient();
    logoutFn.mockImplementation(async () => {
      clearUnconfirmedLogout(ENDPOINT);
      throw new Error('manager unreachable');
    });

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('keeps the unconfirmed logout of another server', async () => {
    makeFakeClient();
    markLogoutUnconfirmed('https://other.example.com/');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(isLogoutUnconfirmed('https://other.example.com')).toBe(true);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('leaves no record for an API-mode client', async () => {
    makeFakeClient('API');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('counts the logout as unconfirmed while the request is still running', async () => {
    const { logoutFn } = makeFakeClient();
    let unconfirmedDuringRequest = false;
    logoutFn.mockImplementation(async () => {
      unconfirmedDuringRequest = isLogoutUnconfirmed(ENDPOINT);
    });

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.logout();
    });

    expect(unconfirmedDuringRequest).toBe(true);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Tests: performAppCloseCleanup (via closeAppWindow)
// ---------------------------------------------------------------------------

describe('performAppCloseCleanup (via closeAppWindow)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    clearFakeClient();
    backendaiOptions.set('preserve_login', false);
  });

  it('cleans up storage and calls logout when preserve_login is false', async () => {
    makeFakeClient();
    backendaiOptions.set('preserve_login', false);
    localStorage.setItem('BackendAIWebUI.login.token', 'abc');
    sessionStorage.setItem('session', 'data');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.closeAppWindow();
    });

    expect(localStorage.getItem('BackendAIWebUI.login.token')).toBeNull();
    expect(sessionStorage.getItem('session')).toBeNull();
    expect((globalThis as any).backendaiclient).toBeNull();
  });

  it('does NOT clean up when preserve_login is true', async () => {
    makeFakeClient();
    backendaiOptions.set('preserve_login', true);
    localStorage.setItem('BackendAIWebUI.login.token', 'abc');
    sessionStorage.setItem('session', 'data');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.closeAppWindow();
    });

    expect(localStorage.getItem('BackendAIWebUI.login.token')).toBe('abc');
    expect(sessionStorage.getItem('session')).toBe('data');
    // Client must still be present (not nullified)
    expect((globalThis as any).backendaiclient).not.toBeNull();
  });

  it('dispatches cleanup notification when preserve_login is false', async () => {
    makeFakeClient();
    backendaiOptions.set('preserve_login', false);

    const events: CustomEvent[] = [];
    document.addEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.closeAppWindow();
    });

    document.removeEventListener('add-bai-notification', (e) =>
      events.push(e as CustomEvent),
    );

    expect(events.length).toBeGreaterThanOrEqual(1);
    expect(events[0].detail.open).toBe(true);
    expect(events[0].detail.message).toBe('webui.CleanUpLoginSession');
  });

  it('clears storage before the server logout request', async () => {
    const { logoutFn } = makeFakeClient();
    let passwordAtLogout: string | null = 'unset';
    logoutFn.mockImplementation(async () => {
      passwordAtLogout = localStorage.getItem('backendaiwebui.login.password');
    });
    backendaiOptions.set('preserve_login', false);
    localStorage.setItem('backendaiwebui.login.password', 'secret');

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await result.current.closeAppWindow();
    });

    expect(logoutFn).toHaveBeenCalled();
    expect(passwordAtLogout).toBeNull();
  });

  it('clears storage and warns when the server logout fails', async () => {
    const { logoutFn } = makeFakeClient();
    logoutFn.mockRejectedValue(new Error('manager unreachable'));
    backendaiOptions.set('preserve_login', false);
    localStorage.setItem('backendaiwebui.login.password', 'secret');

    const events: CustomEvent[] = [];
    const onNotification = (e: Event) => events.push(e as CustomEvent);
    document.addEventListener('add-bai-notification', onNotification);

    const { result } = renderHook(() => useLogout(), { wrapper });
    await act(async () => {
      await expect(result.current.closeAppWindow()).resolves.toBeUndefined();
    });

    document.removeEventListener('add-bai-notification', onNotification);

    expect(localStorage.getItem('backendaiwebui.login.password')).toBeNull();
    expect((globalThis as any).backendaiclient).toBeNull();
    expect(
      events.some(
        (e) =>
          e.detail.type === 'warning' &&
          e.detail.message === 'webui.ServerLogoutFailed',
      ),
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Tests: useLogoutEventListeners
// ---------------------------------------------------------------------------

describe('useLogoutEventListeners', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    makeFakeClient();
    // Ensure Electron flag is off by default
    (globalThis as any).isElectron = false;
  });

  afterEach(() => {
    clearFakeClient();
    (globalThis as any).isElectron = false;
  });

  it('registers backend-ai-logout listener on mount', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    const registeredEvents = addSpy.mock.calls.map(([event]) => event);
    expect(registeredEvents).toContain('backend-ai-logout');

    unmount();
    addSpy.mockRestore();
  });

  it('shows the message a backend-ai-logout event carries instead of the default', async () => {
    const messages: string[] = [];
    const onNotification = (e: Event) =>
      messages.push((e as CustomEvent).detail.message);
    document.addEventListener('add-bai-notification', onNotification);

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });
    await act(async () => {
      document.dispatchEvent(
        new CustomEvent('backend-ai-logout', {
          detail: { message: 'config could not be loaded' },
        }),
      );
    });

    unmount();
    document.removeEventListener('add-bai-notification', onNotification);
    expect(messages[0]).toBe('config could not be loaded');
  });

  it('removes backend-ai-logout listener on unmount', () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    unmount();

    const removedEvents = removeSpy.mock.calls.map(([event]) => event);
    expect(removedEvents).toContain('backend-ai-logout');

    removeSpy.mockRestore();
  });

  it('registers beforeunload listener on mount', () => {
    const addSpy = vi.spyOn(globalThis, 'addEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    const registeredEvents = addSpy.mock.calls.map(([event]) => event);
    expect(registeredEvents).toContain('beforeunload');

    unmount();
    addSpy.mockRestore();
  });

  it('removes beforeunload listener on unmount', () => {
    const removeSpy = vi.spyOn(globalThis, 'removeEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    unmount();

    const removedEvents = removeSpy.mock.calls.map(([event]) => event);
    expect(removedEvents).toContain('beforeunload');

    removeSpy.mockRestore();
  });

  it('registers backend-ai-app-close listener when isElectron is true', () => {
    (globalThis as any).isElectron = true;
    const addSpy = vi.spyOn(document, 'addEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    const registeredEvents = addSpy.mock.calls.map(([event]) => event);
    expect(registeredEvents).toContain('backend-ai-app-close');

    unmount();
    addSpy.mockRestore();
  });

  it('does NOT register backend-ai-app-close listener when isElectron is false', () => {
    (globalThis as any).isElectron = false;
    const addSpy = vi.spyOn(document, 'addEventListener');

    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    const registeredEvents = addSpy.mock.calls.map(([event]) => event);
    expect(registeredEvents).not.toContain('backend-ai-app-close');

    unmount();
    addSpy.mockRestore();
  });

  it('saves last_window_close_time on beforeunload', () => {
    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    const beforeUnloadEvent = new Event('beforeunload');
    act(() => {
      globalThis.dispatchEvent(beforeUnloadEvent);
    });

    const saved = backendaiOptions.get('last_window_close_time');
    expect(typeof saved).toBe('number');
    expect(saved).toBeGreaterThan(0);

    unmount();
  });

  it('triggers logout when backend-ai-logout event is dispatched', async () => {
    const { unmount } = renderHook(() => useLogoutEventListeners(), {
      wrapper,
    });

    await act(async () => {
      document.dispatchEvent(
        new CustomEvent('backend-ai-logout', {
          detail: { callbackURL: '/some-path' },
        }),
      );
      // Allow microtasks to settle
      await Promise.resolve();
    });

    // Storage should be cleared as part of logout
    expect((globalThis as any).backendaiclient).toBeNull();

    unmount();
  });
});

// ---------------------------------------------------------------------------
// Tests: LogoutEventHandler component
// ---------------------------------------------------------------------------

describe('LogoutEventHandler component', () => {
  it('is a React function component', () => {
    expect(typeof LogoutEventHandler).toBe('function');
  });

  it('renders nothing (returns null)', () => {
    const { container } = render(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(LogoutEventHandler),
      ),
    );
    expect(container.firstChild).toBeNull();
  });

  it('registers event listeners when mounted', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');

    const { unmount } = render(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(LogoutEventHandler),
      ),
    );

    const registeredEvents = addSpy.mock.calls.map(([event]) => event);
    expect(registeredEvents).toContain('backend-ai-logout');

    unmount();
    addSpy.mockRestore();
  });
});
