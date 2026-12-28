/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Session sign-in of LoginView against a stand-in for the webserver, which
 * refuses `/server/login` while the browser holds a session.
 */
import { Form, type FormInstance } from '../form-engine';
import { checkEndpoint } from '../helper/electronEndpoint';
import { LoginBootstrapIncompleteError } from '../helper/loginBootstrap';
import { connectViaGQL } from '../helper/loginSessionAuth';
import {
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from '../helper/unconfirmedLogout';
import LoginView from './LoginView';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

const ENDPOINT = 'https://manager.example.com';
const PASSWORDS: Record<string, string> = {
  'a@example.com': 'password-a',
  'b@example.com': 'password-b',
};

const { server, orchestration, endpointStep } = vi.hoisted(() => ({
  endpointStep: { isReal: false },
  server: {
    session: null as string | null,
    isUnreachable: false,
    isLogoutFailing: false,
    isAccountInfoFailing: false,
    requests: [] as string[],
  },
  orchestration: { onLogin: (_showError?: boolean) => {} },
}));

vi.mock('../helper/loginSessionAuth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/loginSessionAuth')>()),
  createBackendAIClient: (userId: string, password: string) => ({
    client: {
      _config: { endpoint: ENDPOINT },
      get_manager_version: async () => '26.8.0',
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
  probeLoginSessionForLogin: async () => {
    if (server.isUnreachable) throw new TypeError('Failed to fetch');
    if (server.session && server.isAccountInfoFailing) {
      throw new LoginBootstrapIncompleteError(null);
    }
    return server.session
      ? { myUserV2: { basicInfo: { email: server.session } } }
      : null;
  },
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

vi.mock('../helper/electronEndpoint', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/electronEndpoint')>()),
  checkEndpoint: vi.fn(),
}));

vi.mock('../hooks/useElectronEndpointStep', async (importOriginal) => {
  const { useElectronEndpointStep } =
    await importOriginal<typeof import('../hooks/useElectronEndpointStep')>();
  return {
    useElectronEndpointStep: (
      options: Parameters<typeof useElectronEndpointStep>[0],
    ) => {
      const step = useElectronEndpointStep({
        ...options,
        isEnabled: options.isEnabled && endpointStep.isReal,
      });
      return endpointStep.isReal ? step : { isConfirmed: true };
    },
  };
});

vi.mock('./LoginFormPanel', () => ({
  default: (props: {
    isOpen: boolean;
    form: FormInstance;
    loginError: { message: string } | null;
    onLogin: () => void;
    endpointStep?: React.ReactNode;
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
      {props.isOpen ? props.endpointStep : null}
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
    isUnreachable: false,
    isLogoutFailing: false,
    isAccountInfoFailing: false,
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

  it('has the server check the password when the account info fails to load', async () => {
    server.session = 'a@example.com';
    server.isAccountInfoFailing = true;
    renderLoginView();
    await signIn('a@example.com', 'mistyped');

    await waitFor(() =>
      expect(server.requests).toEqual(['logout', 'login a@example.com']),
    );
    expect(connectViaGQL).not.toHaveBeenCalled();
  });

  it.each([PASSWORDS['a@example.com'], 'mistyped'])(
    'asks for a reload in an act-as tab whose session is live (password %s)',
    async (password) => {
      sessionStorage.setItem(
        'backendaiwebui.actAs',
        JSON.stringify({ userId: 'u', email: 'u@example.com', name: 'u' }),
      );
      server.session = 'a@example.com';
      renderLoginView();
      await signIn('a@example.com', password);

      await waitFor(() =>
        expect(screen.getByRole('alert')).toHaveTextContent(
          'login.ReloadToContinue',
        ),
      );
      expect(server.requests).toEqual([]);
      expect(server.session).toBe('a@example.com');
      expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
      expect(connectViaGQL).not.toHaveBeenCalled();
      expect(onConnected).not.toHaveBeenCalled();
    },
  );

  it('does not promise a reload in an act-as tab after an unconfirmed logout', async () => {
    sessionStorage.setItem(
      'backendaiwebui.actAs',
      JSON.stringify({ userId: 'u', email: 'u@example.com', name: 'u' }),
    );
    markLogoutUnconfirmed(ENDPOINT);
    server.session = 'a@example.com';
    renderLoginView();
    await signIn('a@example.com', PASSWORDS['a@example.com']);

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'webui.ServerLogoutFailed',
      ),
    );
    expect(server.requests).toEqual([]);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);
    expect(connectViaGQL).not.toHaveBeenCalled();
  });

  it('continues the session on a page load without a sign-in', async () => {
    server.session = 'a@example.com';
    renderLoginView();
    await act(async () => orchestration.onLogin(false));

    await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
    expect(server.requests).toEqual([]);
  });

  it('continues the session on Retry after the account info failed to load', async () => {
    server.session = 'a@example.com';
    server.isAccountInfoFailing = true;
    renderLoginView();
    await act(async () => orchestration.onLogin(false));

    const retry = await screen.findByRole('button', { name: 'button.Retry' });
    server.isAccountInfoFailing = false;
    await userEvent.click(retry);

    await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
    expect(server.requests).toEqual([]);
  });

  it('shows why Retry could not continue the session', async () => {
    server.session = 'a@example.com';
    server.isAccountInfoFailing = true;
    renderLoginView();
    await act(async () => orchestration.onLogin(false));

    const retry = await screen.findByRole('button', { name: 'button.Retry' });
    server.isAccountInfoFailing = false;
    vi.mocked(connectViaGQL).mockRejectedValue(new Error('refused'));
    await userEvent.click(retry);

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('error.LoginFailed'),
    );
  });

  it('continues the session on Retry after Log Out failed', async () => {
    server.session = 'a@example.com';
    server.isAccountInfoFailing = true;
    server.isLogoutFailing = true;
    renderLoginView();
    await act(async () => orchestration.onLogin(false));

    await userEvent.click(
      await screen.findByRole('button', { name: 'webui.menu.LogOut' }),
    );
    await waitFor(() => expect(server.requests).toEqual(['logout']));
    server.isAccountInfoFailing = false;
    await userEvent.click(screen.getByRole('button', { name: 'button.Retry' }));

    await waitFor(() => expect(onConnected).toHaveBeenCalledTimes(1));
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
    expect(server.requests).toEqual(['logout']);
  });
});

describe('LoginView with an unreachable stored endpoint', () => {
  beforeEach(() => {
    endpointStep.isReal = true;
    server.isUnreachable = true;
    vi.mocked(checkEndpoint)
      .mockReset()
      .mockResolvedValue({ ok: false, error: 'unreachable' });
  });
  afterEach(() => {
    endpointStep.isReal = false;
  });

  it('asks for the endpoint on Go to login without checking the failed one again', async () => {
    renderLoginView();
    await act(async () => orchestration.onLogin(false));
    await userEvent.click(
      await screen.findByRole('button', { name: 'login.GoToLogin' }),
    );

    expect(screen.getByText('panel open')).toBeInTheDocument();
    expect(screen.getByTestId('login-endpoint-step-input')).toHaveValue(
      ENDPOINT,
    );
    expect(screen.getByText('login.EndpointUnreachable')).toBeInTheDocument();
    expect(checkEndpoint).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('login-endpoint-step-continue'));
    expect(checkEndpoint).toHaveBeenCalledTimes(1);
    expect(checkEndpoint).toHaveBeenCalledWith(ENDPOINT);
  });

  it('still checks the webserver on Go to login when only the manager of an API-mode sign-in failed', async () => {
    const webserver = 'https://webserver.example.com';
    localStorage.setItem('backendaiwebui.electron_server_endpoint', webserver);
    vi.mocked(checkEndpoint).mockResolvedValue({
      ok: true,
      endpoint: webserver,
      hasDomain: true,
    });
    renderLoginView();
    await act(async () => orchestration.onLogin(false));
    await userEvent.click(
      await screen.findByRole('button', { name: 'login.GoToLogin' }),
    );

    await waitFor(() =>
      expect(
        screen.queryByTestId('login-endpoint-step-input'),
      ).not.toBeInTheDocument(),
    );
    expect(checkEndpoint).toHaveBeenCalledTimes(1);
    expect(checkEndpoint).toHaveBeenCalledWith(webserver);
  });
});
