/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ActAsRefusedError } from '../helper/actAsRefusal';
import { getDefaultLoginConfig } from '../helper/loginConfig';
import LoginView from './LoginView';
import { act, render, screen, waitFor } from '@testing-library/react';
import i18n from 'i18next';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ENDPOINT = 'https://api.example.com';

const connectViaGQL = vi.hoisted(() => vi.fn());
// The one client every `createBackendAIClient` of a test hands out.
const api = vi.hoisted(() => ({
  login: vi.fn(),
  resumeLogin: vi.fn(),
  continueLogin: vi.fn(),
  getLoginOptions: vi.fn(async () => []),
  startRedirectLogin: vi.fn(async () => ({})),
}));
const probeSession = vi.hoisted(() => vi.fn());
const panel = vi.hoisted(() => ({ props: null as any, wasOpen: false }));
const config = vi.hoisted(() => ({
  loginConfig: null as Record<string, unknown> | null,
}));

vi.mock('../helper/loginSessionAuth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/loginSessionAuth')>()),
  connectViaGQL,
  createBackendAIClient: (
    _userId: string,
    _password: string,
    endpoint: string,
    connectionMode: string,
  ) => ({ client: { ...api, _config: { endpoint, connectionMode } } }),
  probeLoginSessionForLogin: probeSession,
  probeManager: async () => {},
}));

// Starts the silent sign-in of a live session.
vi.mock('../hooks/useLoginOrchestration', () => ({
  useLoginOrchestration: ({
    onLogin,
  }: {
    onLogin: (showError: boolean) => void;
  }) => {
    useEffect(() => {
      onLogin(false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  },
}));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useInitializeConfig: () => ({
    isLoaded: config.loginConfig !== null,
    loginConfig: config.loginConfig,
    loadConfig: vi.fn(),
  }),
  useConfigRefreshPageEffect: () => {},
}));

vi.mock('./LoginFormPanel', () => ({
  default: (props: { isOpen: boolean }) => {
    panel.props = props;
    panel.wasOpen ||= props.isOpen;
    return null;
  },
}));
vi.mock('./LoginEndpointStep', () => ({ default: () => null }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderLoginView = (onManagerSupported?: () => void) =>
  render(
    <NuqsTestingAdapter>
      <LoginView onManagerSupported={onManagerSupported} />
    </NuqsTestingAdapter>,
  );

beforeEach(() => {
  localStorage.setItem('backendaiwebui.api_endpoint', ENDPOINT);
  (globalThis as any).backendaioptions = {
    get: (_key: string, fallback?: unknown) => fallback,
    set: vi.fn(),
  };
  vi.spyOn(i18n, 'changeLanguage').mockImplementation(vi.fn());
  probeSession.mockResolvedValue({});
  connectViaGQL.mockResolvedValue([]);
});

afterEach(() => {
  localStorage.clear();
  delete (globalThis as any).backendaioptions;
  panel.props = null;
  panel.wasOpen = false;
  config.loginConfig = null;
  vi.resetAllMocks();
  api.getLoginOptions.mockImplementation(async () => []);
  api.startRedirectLogin.mockImplementation(async () => ({}));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('LoginView preload after the manager version check (ADR 0073)', () => {
  beforeEach(() => {
    // `connectViaGQL` calls its sixth argument once the manager is supported.
    connectViaGQL.mockImplementation(async (...args: unknown[]) => {
      (args[5] as (() => void) | undefined)?.();
      return [];
    });
  });

  it('calls the passed callback once', async () => {
    const onManagerSupported = vi.fn();
    renderLoginView(onManagerSupported);

    await waitFor(() => expect(connectViaGQL).toHaveBeenCalledTimes(1));
    expect(onManagerSupported).toHaveBeenCalledTimes(1);
  });

  it('preloads nothing without the callback', async () => {
    renderLoginView();

    await waitFor(() => expect(connectViaGQL).toHaveBeenCalledTimes(1));
    expect(connectViaGQL.mock.calls[0][5]).toBeUndefined();
  });
});

describe('LoginView of an act-as tab the server refuses', () => {
  beforeEach(() => {
    sessionStorage.setItem(
      'backendaiwebui.actAs',
      JSON.stringify({ userId: 'u', email: 'u@example.com', name: 'U' }),
    );
  });

  afterEach(() => sessionStorage.clear());

  it.each([
    [
      'the reason of the server, refused at the session probe',
      () =>
        probeSession.mockRejectedValue(
          new ActAsRefusedError('the user to act as may not log in'),
        ),
      'the user to act as may not log in',
    ],
    [
      'that the server does not support it, answered as the admin',
      () => connectViaGQL.mockRejectedValue(new ActAsRefusedError(null)),
      'actAs.ServerNotSupported',
    ],
  ])('shows %s, with only a way out', async (_name, arrange, reason) => {
    arrange();

    renderLoginView();

    expect(await screen.findByText(reason)).toBeVisible();
    expect(screen.getByRole('button', { name: 'actAs.Exit' })).toBeVisible();
    expect(
      screen.queryByRole('button', { name: /LogOut|Retry/ }),
    ).not.toBeInTheDocument();
    expect(panel.wasOpen).toBe(false);
  });
});

const spyOnWindowListeners = () => vi.spyOn(window, 'addEventListener');

describe('LoginView going back to an app address', () => {
  const RETURN_TO = `${ENDPOINT}/api/v2/auth/app-login?host=app.example.com&state=s1&path=%2Flab%3Fa%3D1`;
  const connected = vi.fn();
  let reload = vi.fn();
  let addListener: ReturnType<typeof spyOnWindowListeners>;

  const enterAt = (path: string, redirectTo = RETURN_TO) => {
    const url = new URL(
      `https://webui.example.com${path}?redirect_to=${encodeURIComponent(redirectTo)}`,
    );
    const assign = vi.fn();
    reload = vi.fn();
    vi.stubGlobal('location', {
      reload,
      href: url.href,
      origin: url.origin,
      pathname: url.pathname,
      search: url.search,
      assign,
    });
    return assign;
  };

  const signedOut = () => probeSession.mockResolvedValue(null);

  const submit = async (values: Record<string, string>) => {
    await waitFor(() => expect(panel.props?.isOpen).toBe(true));
    await act(async () => {
      panel.props.form.setFieldsValue(values);
      await panel.props.onLogin();
    });
  };

  beforeEach(() => {
    document.addEventListener('backend-ai-connected', connected);
    addListener = spyOnWindowListeners();
    api.resumeLogin.mockRejectedValue({ statusCode: 404 });
    api.login.mockResolvedValue(true);
    api.continueLogin.mockResolvedValue(true);
  });

  afterEach(() => {
    document.removeEventListener('backend-ai-connected', connected);
    // The window outlives a test, and so would its `pageshow` listeners.
    addListener.mock.calls
      .filter(([type]) => type === 'pageshow')
      .forEach(([type, listener]) =>
        window.removeEventListener(type, listener),
      );
  });

  it('goes to the address as given after a password login', async () => {
    const assign = enterAt('/');
    signedOut();
    renderLoginView();

    await submit({ user_id: 'user@example.com', password: 'pw' });

    await waitFor(() => expect(assign).toHaveBeenCalledTimes(1));
    expect(assign).toHaveBeenCalledWith(RETURN_TO);
    expect(connected).not.toHaveBeenCalled();
    expect(panel.props.isOpen).toBe(true);
    expect(panel.props.isLoading).toBe(true);
  });

  it('goes at once with a live session, without the login screen', async () => {
    const assign = enterAt('/');
    const onManagerSupported = vi.fn();
    renderLoginView(onManagerSupported);

    await waitFor(() => expect(assign).toHaveBeenCalledWith(RETURN_TO));
    expect(assign).toHaveBeenCalledTimes(1);
    expect(panel.wasOpen).toBe(false);
    expect(connected).not.toHaveBeenCalled();
    // The shell is not downloaded for a page that leaves.
    expect(connectViaGQL.mock.calls[0][5]).toBeUndefined();
  });

  it('reloads once when the browser restores the page it left', async () => {
    const assign = enterAt('/');
    renderLoginView();
    await waitFor(() => expect(assign).toHaveBeenCalledTimes(1));

    const show = (persisted: boolean) =>
      window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted }));
    show(false);
    expect(reload).not.toHaveBeenCalled();
    show(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('shows a step left without bai_sso and goes once it is done', async () => {
    const assign = enterAt('/');
    signedOut();
    api.resumeLogin.mockRejectedValue({
      isLoginError: true,
      data: { type: 'require-totp-authentication', challenge: 'c1' },
    });
    renderLoginView();

    await waitFor(() => expect(panel.props?.otpRequired).toBe(true));
    await submit({ otp: '123456' });

    expect(api.continueLogin).toHaveBeenCalledWith({
      challenge: 'c1',
      code: '123456',
    });
    await waitFor(() => expect(assign).toHaveBeenCalledWith(RETURN_TO));
  });

  it('starts a redirect login with the address as given', async () => {
    enterAt('/');
    signedOut();
    renderLoginView();
    await waitFor(() => expect(panel.props?.isOpen).toBe(true));

    await act(() => panel.props.onRedirectLogin('oidc'));

    expect(api.startRedirectLogin).toHaveBeenCalledWith('oidc', RETURN_TO);
  });

  it('starts a redirect login as before for a refused address', async () => {
    const refused = RETURN_TO.replace(ENDPOINT, 'https://evil.example.com');
    enterAt('/', refused);
    signedOut();
    renderLoginView();
    await waitFor(() => expect(panel.props?.isOpen).toBe(true));

    await act(() => panel.props.onRedirectLogin('oidc'));

    const marked = new URL(window.location.href);
    marked.searchParams.set('bai_sso', '1');
    expect(api.startRedirectLogin).toHaveBeenCalledWith(
      'oidc',
      marked.toString(),
    );
    expect(api.resumeLogin).not.toHaveBeenCalled();
  });

  it.each([
    ['a refused address', '/', 'https://evil.example.com/'],
    ['/interactive-login', '/interactive-login', RETURN_TO],
  ])('opens the app for %s', async (_name, path, redirectTo) => {
    const assign = enterAt(path, redirectTo);
    renderLoginView();

    await waitFor(() => expect(connected).toHaveBeenCalledTimes(1));
    expect(assign).not.toHaveBeenCalled();
  });

  it('opens the app after an API key login', async () => {
    const assign = enterAt('/');
    config.loginConfig = {
      ...getDefaultLoginConfig(),
      api_endpoint: '',
      connection_mode: 'API',
      change_signin_support: true,
    };
    renderLoginView();

    await waitFor(() => expect(connected).toHaveBeenCalledTimes(1));
    expect(assign).not.toHaveBeenCalled();
  });
});
