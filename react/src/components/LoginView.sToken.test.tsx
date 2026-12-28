/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FormInstance } from '../form-engine';
import {
  probeLoginSession,
  UnsupportedManagerVersionError,
} from '../helper/loginBootstrap';
import { getDefaultLoginConfig } from '../helper/loginConfig';
import {
  connectViaGQL,
  createBackendAIClient,
  LoginAttemptCancelledError,
  probeManager,
} from '../helper/loginSessionAuth';
import { recordSTokenLogin } from '../hooks/useSToken';
import LoginView from './LoginView';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { MemoryRouter } from 'react-router-dom';

// Exposed by Vitest's jsdom environment.
declare const jsdom: { reconfigure: (settings: { url: string }) => void };

const orchestration = vi.hoisted(() => ({
  current: null as {
    onLogin: (showError?: boolean) => Promise<void>;
    onLogoutSession: () => Promise<void>;
  } | null,
}));

vi.mock('../hooks/useLoginOrchestration', () => ({
  useLoginOrchestration: (options: typeof orchestration.current) => {
    orchestration.current = options;
  },
}));
// i18next is not started here, so its language is undefined as well.
vi.mock('../helper/resolveInitialLanguage', () => ({
  resolveInitialLanguage: () => undefined,
}));
// The real module starts i18next with a backend, which suspends the view.
vi.mock('./DefaultProviders', async () => ({
  jotaiStore: (await import('jotai')).createStore(),
}));
// The panel only collects the input; its own queries are not part of this test.
vi.mock('./LoginFormPanel', () => ({
  default: (props: {
    form: FormInstance;
    onLogin: () => void;
    onConnectionModeChange: (mode: 'SESSION' | 'API') => void;
  }) => (
    <>
      <button onClick={() => props.onConnectionModeChange('API')}>
        Use API key
      </button>
      <button
        onClick={() => {
          props.form.setFieldsValue({
            user_id: 'b@example.com',
            password: 'password-of-b',
            api_endpoint: 'https://manager.example',
            api_key: 'access-key-of-b',
            secret_key: 'secret-key-of-b',
          });
          props.onLogin();
        }}
      >
        Login
      </button>
    </>
  ),
}));
vi.mock('../hooks/useWebUIConfig', async (importActual) => ({
  ...(await importActual<typeof import('../hooks/useWebUIConfig')>()),
  useInitializeConfig: () => ({
    isLoaded: true,
    rawConfig: null,
    loginConfig,
    loadConfig,
  }),
}));
vi.mock('../helper/loginSessionAuth', async (importActual) => ({
  ...(await importActual<typeof import('../helper/loginSessionAuth')>()),
  createBackendAIClient: vi.fn(),
  probeManager: vi.fn(),
  connectViaGQL: vi.fn(),
}));
vi.mock('../helper/loginBootstrap', async (importActual) => ({
  ...(await importActual<typeof import('../helper/loginBootstrap')>()),
  probeLoginSession: vi.fn(),
}));

const loadConfig = async () => {};
const pinnedServer = {
  api_endpoint: 'https://manager.example',
  change_signin_support: false,
};
const loginConfig = {
  ...getDefaultLoginConfig(),
  ...pinnedServer,
};

const openLoginView = () =>
  render(
    <MemoryRouter>
      <NuqsTestingAdapter>
        <LoginView waitForMainLayout={false} />
      </NuqsTestingAdapter>
    </MemoryRouter>,
  );

const FINGERPRINT_KEY = 'backendaiwebui.login.stoken_fingerprint';
// What the login keeps of `token-of-launch-a` for a launcher tab's reload.
const stored = {
  https: () => document.cookie.includes('sToken=token-of-launch-a'),
  http: () => localStorage.getItem(FINGERPRINT_KEY) !== null,
};

describe.each(['https', 'http'] as const)(
  'the last sToken login on %s',
  (protocol) => {
    const login = vi.fn();
    const logout = vi.fn();
    const onConnected = vi.fn();

    beforeEach(() => {
      jsdom.reconfigure({ url: `${protocol}://webui.example/` });
      vi.stubGlobal('backendaioptions', {
        get: (_key: string, fallback?: unknown) => fallback,
        set: vi.fn(),
      });
      vi.mocked(createBackendAIClient).mockReturnValue({
        client: {
          login,
          logout,
          _config: { endpoint: 'https://manager.example' },
        },
      } as unknown as ReturnType<typeof createBackendAIClient>);
      vi.mocked(probeManager).mockResolvedValue(undefined);
      vi.mocked(connectViaGQL).mockReset().mockResolvedValue([]);
      login.mockReset().mockResolvedValue(true);
      logout.mockReset();
      onConnected.mockReset();
      document.addEventListener('backend-ai-connected', onConnected);
      // As STokenLoginBoundary sets it.
      document.cookie =
        'sToken=token-of-launch-a; path=/; Secure; SameSite=Lax';
      recordSTokenLogin('token-of-launch-a');
      expect(stored[protocol]()).toBe(true);
      openLoginView();
    });
    afterEach(() => {
      document.removeEventListener('backend-ai-connected', onConnected);
      Object.assign(loginConfig, pinnedServer);
      localStorage.clear();
      vi.unstubAllGlobals();
    });

    const signInWithPassword = async () => {
      vi.mocked(probeLoginSession).mockResolvedValue(null);
      await userEvent.click(screen.getByRole('button', { name: 'Login' }));
      await waitFor(() => expect(login).toHaveBeenCalledTimes(1));
    };

    it('is forgotten after a login with a password', async () => {
      await signInWithPassword();
      await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
      expect(stored[protocol]()).toBe(false);
    });

    it('is kept when the password is refused', async () => {
      login.mockRejectedValue(new Error('refused'));
      await signInWithPassword();
      expect(stored[protocol]()).toBe(true);
    });

    it('is kept when a page opens with a live session', async () => {
      vi.mocked(probeLoginSession).mockResolvedValue(
        {} as Awaited<ReturnType<typeof probeLoginSession>>,
      );
      await act(async () => orchestration.current?.onLogin(false));
      await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
      expect(login).not.toHaveBeenCalled();
      expect(stored[protocol]()).toBe(true);
    });

    it.each([
      ['answers', () => logout.mockResolvedValue(undefined)],
      ['fails', () => logout.mockRejectedValue(new Error('unreachable'))],
    ])(
      'is forgotten after a logout from the login screen when the server %s',
      async (_, arrange) => {
        arrange();
        vi.mocked(probeLoginSession).mockResolvedValue(
          {} as Awaited<ReturnType<typeof probeLoginSession>>,
        );
        await act(async () => orchestration.current?.onLogin(false));
        await act(async () => {
          await orchestration.current?.onLogoutSession().catch(() => {});
        });
        expect(logout).toHaveBeenCalledTimes(1);
        expect(stored[protocol]()).toBe(false);
      },
    );

    it('is forgotten when another account ends the live session, even if its password is refused', async () => {
      vi.mocked(probeLoginSession).mockResolvedValue({
        myUserV2: { basicInfo: { email: 'a@example.com' } },
      } as Awaited<ReturnType<typeof probeLoginSession>>);
      logout.mockResolvedValue(undefined);
      login.mockRejectedValue(new Error('refused'));
      await userEvent.click(screen.getByRole('button', { name: 'Login' }));
      await waitFor(() => expect(login).toHaveBeenCalledTimes(1));
      expect(logout).toHaveBeenCalledTimes(1);
      expect(stored[protocol]()).toBe(false);
    });

    const signInWithAPIKey = async () => {
      // The API key form is offered only when the config names no server.
      cleanup();
      Object.assign(loginConfig, {
        api_endpoint: '',
        change_signin_support: true,
      });
      openLoginView();
      await userEvent.click(
        screen.getByRole('button', { name: 'Use API key' }),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Login' }));
      await waitFor(() => expect(connectViaGQL).toHaveBeenCalledTimes(1));
      expect(vi.mocked(createBackendAIClient).mock.lastCall).toEqual([
        'access-key-of-b',
        'secret-key-of-b',
        'https://manager.example',
        'API',
      ]);
    };

    it('is forgotten after a login with an API key', async () => {
      await signInWithAPIKey();
      await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
      expect(stored[protocol]()).toBe(false);
    });

    it.each([
      ['is refused', new Error('refused')],
      ['is cancelled', new LoginAttemptCancelledError()],
      [
        'finds an unsupported manager',
        new UnsupportedManagerVersionError('26.4.0', '26.10'),
      ],
    ])('is kept when the login with an API key %s', async (_, error) => {
      vi.mocked(connectViaGQL).mockRejectedValue(error);
      await signInWithAPIKey();
      await act(async () => {});
      expect(onConnected).not.toHaveBeenCalled();
      expect(stored[protocol]()).toBe(true);
    });
  },
);
