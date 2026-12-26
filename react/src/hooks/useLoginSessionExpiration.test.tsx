/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import LoginSessionExtendButton from '../components/LoginSessionExtendButton';
import {
  LOGIN_SESSION_EXPIRY_STORAGE_KEY,
  forgetSharedLoginSessionExpiry,
  getLoginSessionFingerprint,
} from './useLoginSessionExpiration';
import { useLogout } from './useLogout';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { Provider, createStore } from 'jotai';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { MemoryRouter } from 'react-router-dom';

dayjs.extend(duration);

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const EXTENSION_SEC = 600;
const EXTEND = '/server/extend-login-session';
const CHECK = '/server/login-check';

/** A stand-in webserver: the live sessions, by id, with their expiry. */
const server = {
  sessions: new Map<string, number>(),
  /** How far the server clock is ahead of the browser clock. */
  clockOffsetMs: 0,
  hasExtendEndpoint: true,
  isReachable: true,
  /** A proxy that answers 200 with its own page. */
  isBehindOddProxy: false,
  extensionSec: EXTENSION_SEC,
  requests: [] as Array<{ tab: string; url: string }>,
  now: () => Date.now() + server.clockOffsetMs,
  isAlive: (id: string) => (server.sessions.get(id) ?? 0) > server.now(),
  signIn: (id: string) =>
    server.sessions.set(id, server.now() + server.extensionSec * 1000),
  async handle(tab: string, sessionId: string, url: string) {
    server.requests.push({ tab, url });
    if (!server.isReachable) throw { isError: true };
    if (server.isBehindOddProxy) return '<html></html>';
    if (url === CHECK) return { authenticated: server.isAlive(sessionId) };
    if (!server.hasExtendEndpoint) throw { isError: true, statusCode: 405 };
    if (!server.isAlive(sessionId)) throw { isError: true, statusCode: 401 };
    server.signIn(sessionId);
    return {
      expires: new Date(server.sessions.get(sessionId) as number).toISOString(),
    };
  },
};

const requestsOf = (tab: string, url: string) =>
  server.requests.filter((r) => r.tab === tab && r.url === url).length;

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

/** One browser tab: its own memory, and the storage every tab shares. */
const openTab = async (tab: string, sessionId: string) => {
  const client = {
    _config: { _session_id: sessionId },
    newSignedRequest: (_method: string, url: string) => url,
    _wrapWithPromise: (url: string) => server.handle(tab, sessionId, url),
  };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  // Where `useSuspendedBackendaiClient` reads the signed-in client.
  queryClient.setQueryData(['backendai-client-for-suspense'], client);
  const store = createStore();
  const page = (key: string) => (
    <div data-testid={tab}>
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <ErrorBoundary
            fallbackRender={({ error }) => <p>{(error as Error).name}</p>}
          >
            <Suspense fallback="loading">
              <LoginSessionExtendButton key={key} isCompact />
            </Suspense>
          </ErrorBoundary>
        </Provider>
      </QueryClientProvider>
    </div>
  );
  const { rerender } = await act(async () => render(page('first')));
  await advance(200);
  return { remount: () => act(async () => rerender(page('second'))) };
};

const inTab = (tab: string) => within(screen.getByTestId(tab));
const remaining = (tab: string) =>
  inTab(tab).getByRole('button').textContent ?? '';
const extendIn = async (tab: string) => {
  act(() => inTab(tab).getByRole('button').click());
  await advance(300);
};
const expectExpired = (tab: string) =>
  expect(inTab(tab).getByText('AuthorizationError')).toBeInTheDocument();

const stored = () =>
  JSON.parse(localStorage.getItem(LOGIN_SESSION_EXPIRY_STORAGE_KEY) ?? 'null');

describe('useLoginSessionExpiration', () => {
  const { setItem, removeItem, getItem } = Storage.prototype;
  const notify = (key: string, newValue: string | null) =>
    window.dispatchEvent(new StorageEvent('storage', { key, newValue }));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime('2026-12-24T09:00:00.000Z');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.clear();
    server.sessions.clear();
    server.requests = [];
    server.clockOffsetMs = 0;
    server.hasExtendEndpoint = true;
    server.isReachable = true;
    server.isBehindOddProxy = false;
    server.extensionSec = EXTENSION_SEC;
    // jsdom fires no `storage` event inside the window that wrote the value.
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      value,
    ) {
      setItem.call(this, key, value);
      notify(key, value);
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (
      this: Storage,
      key,
    ) {
      const isStored = getItem.call(this, key) !== null;
      removeItem.call(this, key);
      if (isStored) notify(key, null);
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('tabs of one login session', () => {
    beforeEach(() => server.signIn('session-a'));

    it('shows the sibling the time an extension in the other tab gave', async () => {
      await openTab('one', 'session-a');
      await openTab('two', 'session-a');
      await advance(300_000);
      expect(remaining('two')).toMatch(/^00:0[45]:/);

      await extendIn('one');

      expect(remaining('two')).toMatch(/^00:(09:5|10:0)/);
      expect(remaining('two')).toBe(remaining('one'));
      expect(requestsOf('two', EXTEND)).toBe(0);
    });

    it('starts a new tab from the shared expiry without extending the session', async () => {
      await openTab('one', 'session-a');
      await advance(300_000);
      await openTab('two', 'session-a');

      expect(remaining('two')).toBe(remaining('one'));
      expect(requestsOf('two', EXTEND)).toBe(0);
    });

    it('extends the session for a tab the user signed in from', async () => {
      await openTab('one', 'session-a');
      await advance(300_000);
      act(() => forgetSharedLoginSessionExpiry());
      await openTab('two', 'session-a');

      expect(requestsOf('two', EXTEND)).toBe(1);
      expect(remaining('two')).toMatch(/^00:(09:5|10:0)/);
      expect(remaining('one')).toBe(remaining('two'));
    });

    it('takes over a shorter time when the server grants less than before', async () => {
      await openTab('one', 'session-a');
      await openTab('two', 'session-a');
      server.extensionSec = 60;
      await extendIn('one');

      expect(remaining('one')).toMatch(/^00:00:5/);
      expect(remaining('two')).toBe(remaining('one'));
    });

    it('does not extend the session when the network comes back', async () => {
      await openTab('one', 'session-a');
      await extendIn('one');
      await advance(5_000);
      act(() => {
        window.dispatchEvent(new Event('offline'));
        window.dispatchEvent(new Event('online'));
      });
      await advance(200);

      expect(requestsOf('one', EXTEND)).toBe(2);
    });

    it('asks again when the check after a logout in another tab got no answer', async () => {
      await openTab('one', 'session-a');
      server.isReachable = false;
      server.sessions.delete('session-a');
      act(() => forgetSharedLoginSessionExpiry());
      await advance(30_000);
      expect(remaining('one')).toMatch(/^00:09:2/);

      server.isReachable = true;
      await advance(6_000);
      expectExpired('one');
    });

    it('ends both tabs once the server has ended the session', async () => {
      await openTab('one', 'session-a');
      await openTab('two', 'session-a');
      await advance(EXTENSION_SEC * 1000 + 3_000);

      expectExpired('one');
      expectExpired('two');
    });

    it('ends the sibling when the session is logged out in another tab', async () => {
      await openTab('one', 'session-a');
      server.sessions.delete('session-a');
      act(() => localStorage.removeItem(LOGIN_SESSION_EXPIRY_STORAGE_KEY));
      await advance(200);

      expectExpired('one');
    });

    it('keeps counting when storage is cleared but the session is alive', async () => {
      await openTab('one', 'session-a');
      localStorage.clear();
      act(() => {
        window.dispatchEvent(new StorageEvent('storage', { key: null }));
      });
      await advance(200);

      expect(requestsOf('one', CHECK)).toBe(1);
      expect(remaining('one')).toMatch(/^00:09:5/);
    });

    it('stores a fingerprint instead of the session id', async () => {
      await openTab('one', 'session-a');

      expect(stored()).toEqual({
        session: getLoginSessionFingerprint('session-a'),
        expiresAt: server.sessions.get('session-a'),
      });
      expect(JSON.stringify(stored())).not.toContain('session-a');
    });

    it('is dropped from storage by a logout', async () => {
      await openTab('one', 'session-a');
      expect(stored()).not.toBeNull();
      vi.stubGlobal('backendaiclient', {
        _config: { connectionMode: 'SESSION', endpoint: 'https://server' },
        logout: async () => server.sessions.delete('session-a'),
      });
      const { result } = renderHook(() => useLogout(), {
        wrapper: MemoryRouter,
      });
      await act(async () => {
        const loggedOut = result.current.logout(true);
        await vi.advanceTimersByTimeAsync(10_000);
        await loggedOut;
      });

      expect(stored()).toBeNull();
      expectExpired('one');
      vi.unstubAllGlobals();
    });
  });

  describe('tabs of different login sessions', () => {
    it("never takes over another session's expiry", async () => {
      server.signIn('session-a');
      server.signIn('session-b');
      await openTab('one', 'session-a');
      await advance(300_000);
      await openTab('two', 'session-b');
      const before = remaining('one');

      await extendIn('two');

      expect(requestsOf('two', EXTEND)).toBe(2);
      expect(before).toMatch(/^00:0[45]:/);
      expect(remaining('one')).toMatch(/^00:04:/);
      expect(remaining('two')).toMatch(/^00:(09:5|10:0)/);
    });

    it('stops counting the old expiry after a new sign-in replaced the session', async () => {
      server.signIn('session-a');
      await openTab('one', 'session-a');
      server.sessions.delete('session-a');
      server.signIn('session-b');
      await openTab('two', 'session-b');

      expectExpired('one');
      expect(remaining('two')).toMatch(/^00:(09:5|10:0)/);
    });
  });

  describe('localStorage that does not work', () => {
    beforeEach(() => server.signIn('session-a'));

    it('counts on its own when storage is blocked, and asks before it ends', async () => {
      const blocked = () => {
        throw new DOMException('blocked', 'SecurityError');
      };
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
      vi.mocked(Storage.prototype.setItem).mockImplementation(blocked);
      vi.mocked(Storage.prototype.removeItem).mockImplementation(blocked);
      await openTab('one', 'session-a');
      await advance(300_000);
      await openTab('two', 'session-a');
      await advance(EXTENSION_SEC * 1000 - 295_000);

      // Tab two extended the session at 5 minutes; tab one could not know.
      expect(remaining('one')).toBe('00:00:00');
      expect(requestsOf('one', CHECK)).toBeGreaterThan(0);

      await advance(300_000);
      expectExpired('one');
      expectExpired('two');
    });

    it('drops the older shared expiry when storage is full', async () => {
      await openTab('one', 'session-a');
      await advance(300_000);
      vi.mocked(Storage.prototype.setItem).mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError');
      });
      await extendIn('one');

      expect(stored()).toBeNull();
      expect(remaining('one')).toMatch(/^00:(09:5|10:0)/);
      await openTab('two', 'session-a');
      expect(requestsOf('two', EXTEND)).toBe(1);
    });

    it('does not extend the session when the button mounts again', async () => {
      vi.mocked(Storage.prototype.setItem).mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError');
      });
      const { remount } = await openTab('one', 'session-a');
      await advance(5_000);
      await remount();
      await advance(200);

      expect(requestsOf('one', EXTEND)).toBe(1);
      expect(remaining('one')).toMatch(/^00:09:5/);
    });

    it('ignores a shared value it cannot read', async () => {
      localStorage.setItem(LOGIN_SESSION_EXPIRY_STORAGE_KEY, '{"session":1');
      await openTab('one', 'session-a');

      expect(requestsOf('one', EXTEND)).toBe(1);
      expect(remaining('one')).toMatch(/^00:(09:5|10:0)/);
    });
  });

  describe('server answers', () => {
    beforeEach(() => server.signIn('session-a'));

    it('renders nothing on a server without the extend endpoint', async () => {
      server.hasExtendEndpoint = false;
      await openTab('one', 'session-a');

      expect(screen.getByTestId('one')).toBeEmptyDOMElement();
    });

    it.each([
      ['does not answer', () => (server.isReachable = false)],
      ['answers with something else', () => (server.isBehindOddProxy = true)],
      [
        'cannot be asked while offline',
        () => {
          server.isReachable = false;
          window.dispatchEvent(new Event('offline'));
        },
      ],
    ])(
      'ends the session by the local clock when the server %s',
      async (_, fail) => {
        await openTab('one', 'session-a');
        act(() => void fail());
        await advance(EXTENSION_SEC * 1000 - 5_000);
        expect(remaining('one')).toMatch(/^00:00:0/);

        // React renders at the end of each step, so the checks need several.
        for (let i = 0; i < 5; i++) await advance(5_000);
        window.dispatchEvent(new Event('online'));
        expectExpired('one');
      },
    );

    it('stays open when one check fails after the server said the session is alive', async () => {
      server.clockOffsetMs = -EXTENSION_SEC * 1000 - 60_000;
      server.signIn('session-a');
      await openTab('one', 'session-a');
      await advance(10_000);
      server.isReachable = false;
      await advance(5_000);
      server.isReachable = true;
      for (let i = 0; i < 5; i++) await advance(5_000);

      expect(remaining('one')).toBe('00:00:00');
    });

    it('keeps the tab open while a browser clock ahead of the server runs out early', async () => {
      server.clockOffsetMs = -EXTENSION_SEC * 1000 - 60_000;
      server.signIn('session-a');
      await openTab('one', 'session-a');
      await advance(3_000);
      expect(remaining('one')).toBe('00:00:00');

      await advance(EXTENSION_SEC * 1000 + 5_000);
      expectExpired('one');
    });

    it('shows the same time in every tab when the browser clock is behind', async () => {
      server.clockOffsetMs = 120_000;
      server.signIn('session-a');
      await openTab('one', 'session-a');
      await openTab('two', 'session-a');

      expect(remaining('two')).toBe(remaining('one'));
      expect(remaining('two')).toMatch(/^00:1[12]:/);
    });
  });
});
