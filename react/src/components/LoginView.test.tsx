/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Session sign-in of LoginView against a stand-in for the webserver, which
 * refuses `/server/login` while the browser holds a session.
 */
import { Form, type FormInstance } from '../form-engine';
import { connectViaGQL } from '../helper/loginSessionAuth';
import { isLogoutUnconfirmed } from '../helper/unconfirmedLogout';
import LoginView from './LoginView';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

const ENDPOINT = 'https://manager.example.com';
const PASSWORDS: Record<string, string> = {
  'a@example.com': 'password-a',
  'b@example.com': 'password-b',
};

const { server, orchestration } = vi.hoisted(() => ({
  server: {
    session: null as string | null,
    isLogoutFailing: false,
    requests: [] as string[],
  },
  orchestration: { onLogin: (_showError?: boolean) => {} },
}));

vi.mock('../helper/loginSessionAuth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/loginSessionAuth')>()),
  createBackendAIClient: (userId: string, password: string) => ({
    client: {
      _config: { endpoint: ENDPOINT },
      probeServer: async () => {},
      check_login: async () => server.session !== null,
      logout: async () => {
        server.requests.push('logout');
        if (server.isLogoutFailing) throw new Error('logout failed');
        server.session = null;
      },
      login: async () => {
        server.requests.push(`login ${userId}`);
        if (server.session) {
          throw {
            isError: true,
            type: 'https://api.backend.ai/probs/generic-bad-request',
            title: 'You have already logged in.',
          };
        }
        if (PASSWORDS[userId] !== password) {
          throw {
            isLoginError: true,
            data: { type: 'https://api.backend.ai/probs/auth-failed' },
          };
        }
        server.session = userId;
        return true;
      },
    },
  }),
  connectViaGQL: vi.fn(),
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../hooks/useLoginOrchestration', () => ({
  useLoginOrchestration: (options: typeof orchestration) => {
    orchestration.onLogin = options.onLogin;
  },
}));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useInitializeConfig: () => ({
    isLoaded: true,
    loginConfig: null,
    loadConfig: () => {},
  }),
  useConfigRefreshPageEffect: () => {},
}));

// Loads the app's pages in the background after a sign-in.
vi.mock('../preload', () => ({ preloadPostLoginChunks: () => {} }));

vi.mock('./LoginFormPanel', () => ({
  default: (props: {
    isOpen: boolean;
    form: FormInstance;
    loginError: { message: string } | null;
    onLogin: () => void;
  }) => (
    <Form form={props.form}>
      <Form.Item name="user_id">
        <input aria-label="Email" />
      </Form.Item>
      <Form.Item name="password">
        <input aria-label="Password" />
      </Form.Item>
      <button onClick={props.onLogin}>Login</button>
      <p role="alert">{props.loginError?.message}</p>
      <p>{props.isOpen ? 'panel open' : 'panel closed'}</p>
    </Form>
  ),
}));

const onConnected = vi.fn();

const renderLoginView = () =>
  render(
    <NuqsTestingAdapter>
      <LoginView waitForMainLayout={false} />
    </NuqsTestingAdapter>,
  );

const signIn = async (email: string, password: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Login' }));
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('backendaiwebui.api_endpoint', ENDPOINT);
  Object.assign(server, {
    session: null,
    isLogoutFailing: false,
    requests: [],
  });
  vi.mocked(connectViaGQL).mockReset().mockResolvedValue([ENDPOINT]);
  onConnected.mockReset();
  document.addEventListener('backend-ai-connected', onConnected);
});

afterEach(() => {
  document.removeEventListener('backend-ai-connected', onConnected);
});

describe('LoginView session sign-in', () => {
  it.each(['a@example.com', 'b@example.com'])(
    'has the server check the password of %s before it opens the app',
    async (email) => {
      server.session = 'a@example.com';
      renderLoginView();
      await signIn(email, PASSWORDS[email]);

      await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
      expect(server.requests).toEqual(['logout', `login ${email}`]);
      expect(server.session).toBe(email);
    },
  );

  it('stays at the panel when the server refuses the password', async () => {
    server.session = 'a@example.com';
    renderLoginView();
    await signIn('a@example.com', 'mistyped');

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'error.LoginInformationMismatch',
      ),
    );
    expect(connectViaGQL).not.toHaveBeenCalled();
    expect(onConnected).not.toHaveBeenCalled();
  });

  it('opens the panel on the next page load until the session is confirmed ended', async () => {
    server.session = 'a@example.com';
    server.isLogoutFailing = true;
    const { unmount } = renderLoginView();
    await signIn('b@example.com', 'mistyped');
    await waitFor(() =>
      expect(server.requests).toEqual(['logout', 'login b@example.com']),
    );
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);

    unmount();
    const onNotification = vi.fn();
    document.addEventListener('add-bai-notification', onNotification);
    renderLoginView();
    await act(async () => orchestration.onLogin(false));
    document.removeEventListener('add-bai-notification', onNotification);

    expect(screen.getByText('panel open')).toBeInTheDocument();
    expect(onNotification.mock.calls[0]?.[0].detail).toMatchObject({
      type: 'warning',
      message: 'webui.ServerLogoutFailed',
    });
    expect(onConnected).not.toHaveBeenCalled();
  });

  it('leaves no record once the server confirms that the session ended', async () => {
    server.session = 'a@example.com';
    renderLoginView();
    await signIn('a@example.com', 'mistyped');

    await waitFor(() =>
      expect(server.requests).toEqual(['logout', 'login a@example.com']),
    );
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('stays at the panel when the current session cannot be ended', async () => {
    server.session = 'a@example.com';
    server.isLogoutFailing = true;
    renderLoginView();
    await signIn('a@example.com', PASSWORDS['a@example.com']);

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'You have already logged in.',
      ),
    );
    expect(connectViaGQL).not.toHaveBeenCalled();
  });

  it('continues the session on a page load without a sign-in', async () => {
    server.session = 'a@example.com';
    renderLoginView();
    await act(async () => orchestration.onLogin(false));

    await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
    expect(server.requests).toEqual([]);
  });
});
