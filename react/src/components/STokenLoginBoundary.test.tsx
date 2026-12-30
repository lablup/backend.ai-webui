/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for STokenLoginBoundary (Epic FR-2616).
 *
 * Focus areas, mapped to the contract in ADR 0022:
 * - Children only render after the authentication sequence succeeds.
 * - `backend-ai-connected` fires exactly once per successful login, even
 *   across a retry-then-success sequence.
 * - Error classification surfaced via `onError` for each branch the test
 *   can provoke without network (missing-token, endpoint-unresolved,
 *   server-unreachable, token-invalid).
 * - `errorFallback` prop replaces the built-in card for every kind.
 * - Source file does not reference forbidden URL APIs — the CI-enforced
 *   gate for ADR 0022's no-URL-API rule.
 *
 * The helper module is mocked entirely because the real
 * `createBackendAIClient` instantiates a global `BackendAIClient` that is
 * only available at runtime in the browser bundle.
 */
import '../../__test__/matchMedia.mock.js';
import {
  LoginBootstrapIncompleteError,
  probeLoginSession,
} from '../helper/loginBootstrap';
import {
  UnsupportedManagerVersionError,
  connectViaGQL,
  createBackendAIClient,
  tokenLogin,
} from '../helper/loginSessionAuth';
import {
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from '../helper/unconfirmedLogout';
import * as endpointModule from '../hooks/useResolvedApiEndpoint';
import { initializeConfigOnce } from '../hooks/useWebUIConfig';
import {
  STokenLoginBoundary,
  type STokenLoginError,
} from './STokenLoginBoundary';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'fs';
import { Provider as JotaiProvider, createStore } from 'jotai';
import path from 'path';
import React from 'react';
import { vi, type Mock, type MockedFunction } from 'vitest';

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock('./DefaultProviders', () => ({
  __esModule: true,
  jotaiStore: { get: () => null, set: () => {} },
}));

const messageMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../app-shim')>()),
  App: { useApp: () => ({ message: messageMock }) },
}));

vi.mock('../hooks/useWebUIConfig', async () => {
  // A real (empty) atom: the component reads it through the provider store
  // (`store.get(loginConfigState)`), so the mock must be a genuine Jotai atom.
  const { atom } = await vi.importActual<typeof import('jotai')>('jotai');
  return {
    __esModule: true,
    loginConfigState: atom(null),
    initializeConfigOnce: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock('../hooks/useResolvedApiEndpoint', () => {
  const state: { endpoint: string } = { endpoint: 'https://api.example.com' };
  return {
    __esModule: true,
    useResolvedApiEndpoint: vi.fn(() => state.endpoint),
    __endpointState: state,
  };
});

vi.mock('../helper/loginSessionAuth', () => ({
  __esModule: true,
  createBackendAIClient: vi.fn(),
  tokenLogin: vi.fn(),
  connectViaGQL: vi.fn(),
  UnsupportedManagerVersionError: class UnsupportedManagerVersionError extends Error {
    constructor(
      readonly managerVersion: string,
      readonly minManagerLine: string,
    ) {
      super();
    }
  },
}));
vi.mock('../helper/loginBootstrap', () => ({
  __esModule: true,
  probeLoginSession: vi.fn().mockResolvedValue(null),
  LoginBootstrapIncompleteError: class LoginBootstrapIncompleteError extends Error {},
}));

vi.mock('backend.ai-ui', async () => {
  const actual =
    await vi.importActual<typeof import('backend.ai-ui')>('backend.ai-ui');
  return {
    ...actual,
    useBAILogger: () => ({
      logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
    }),
  };
});

// Mock Jotai's useAtomValue to return null (no config in test env).
vi.mock('jotai', async () => {
  const actual = await vi.importActual<typeof import('jotai')>('jotai');
  return {
    ...actual,
    useAtomValue: () => null,
  };
});

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

const mockedCreateBackendAIClient = createBackendAIClient as MockedFunction<
  typeof createBackendAIClient
>;
const mockedTokenLogin = tokenLogin as MockedFunction<typeof tokenLogin>;
const mockedConnectViaGQL = connectViaGQL as MockedFunction<
  typeof connectViaGQL
>;
const mockedProbeLoginSession = probeLoginSession as MockedFunction<
  typeof probeLoginSession
>;
const endpointState = (
  endpointModule as unknown as { __endpointState: { endpoint: string } }
).__endpointState;
const setEndpoint = (next: string) => {
  endpointState.endpoint = next;
};

type FakeClient = {
  probeServer: Mock;
  get_manager_version: Mock;
  token_login: Mock;
};

const buildFakeClient = (overrides: Partial<FakeClient> = {}): FakeClient => ({
  probeServer: vi.fn().mockResolvedValue(undefined),
  get_manager_version: vi.fn().mockResolvedValue('1.0'),
  token_login: vi.fn().mockResolvedValue(true),
  ...overrides,
});

const renderBoundary = (
  overrides: Partial<{
    sToken: string;
    onSuccess: (client: unknown) => void;
    onError: (error: STokenLoginError) => void;
    onManagerSupported: () => void;
    errorFallback: (
      error: STokenLoginError,
      retry: () => void,
    ) => React.ReactNode;
  }>,
  children: React.ReactNode = <div>children-rendered</div>,
) => {
  const store = createStore();
  return render(
    <JotaiProvider store={store}>
      <STokenLoginBoundary
        sToken={overrides.sToken ?? 'fake-token'}
        onSuccess={overrides.onSuccess}
        onError={overrides.onError}
        errorFallback={overrides.errorFallback}
        onManagerSupported={overrides.onManagerSupported}
      >
        {children}
      </STokenLoginBoundary>
    </JotaiProvider>,
  );
};

// Exposed by Vitest's jsdom environment.
declare const jsdom: { reconfigure: (settings: { url: string }) => void };

// ---------------------------------------------------------------------------
// Event spy
// ---------------------------------------------------------------------------

let connectedEventCount = 0;
const connectedEventHandler = () => {
  connectedEventCount += 1;
};

beforeEach(() => {
  connectedEventCount = 0;
  localStorage.clear();
  document.addEventListener('backend-ai-connected', connectedEventHandler);
  setEndpoint('https://api.example.com');
  mockedCreateBackendAIClient.mockImplementation(() => ({
    client: buildFakeClient(),
    clientConfig: {},
  }));
  mockedTokenLogin.mockResolvedValue([]);
  mockedConnectViaGQL.mockResolvedValue([]);
});

afterEach(() => {
  document.removeEventListener('backend-ai-connected', connectedEventHandler);
  vi.clearAllMocks();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('STokenLoginBoundary', () => {
  test('renders children after the login sequence succeeds', async () => {
    const onSuccess = vi.fn();
    renderBoundary({ onSuccess });

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(tokenLogin).toHaveBeenCalledTimes(1);
  });

  test('leaves the sToken cookie in place after the login succeeds', async () => {
    jsdom.reconfigure({ url: 'https://webui.example/' });
    renderBoundary({ sToken: 'a/b=c+d' });

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(document.cookie).toContain('sToken=a%2Fb%3Dc%2Bd');
  });

  test('dispatches backend-ai-connected exactly once on success', async () => {
    renderBoundary({});

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(connectedEventCount).toBe(1);
  });

  test('reports missing-token when sToken prop is empty', async () => {
    const onError = vi.fn();
    renderBoundary({ sToken: '', onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({ kind: 'missing-token' });
    });
    expect(tokenLogin).not.toHaveBeenCalled();
    expect(connectedEventCount).toBe(0);
  });

  test('reports endpoint-unresolved when the resolver returns empty', async () => {
    const onError = vi.fn();
    setEndpoint('');
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({ kind: 'endpoint-unresolved' });
    });
    expect(tokenLogin).not.toHaveBeenCalled();
    expect(connectedEventCount).toBe(0);
  });

  test('checks the login without a health probe or the manager version before login', async () => {
    const client = buildFakeClient();
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client,
      clientConfig: {},
    }));
    renderBoundary({});

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(mockedProbeLoginSession).toHaveBeenCalledTimes(1);
    expect(client.probeServer).not.toHaveBeenCalled();
    expect(client.get_manager_version).not.toHaveBeenCalled();
  });

  test('reports server-unreachable when the login check gets no answer', async () => {
    const serverErr = new Error('network down');
    mockedProbeLoginSession.mockRejectedValueOnce(serverErr);
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: buildFakeClient({ token_login: vi.fn() }),
      clientConfig: {},
    }));
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'server-unreachable',
        cause: serverErr,
      });
    });
    expect(tokenLogin).not.toHaveBeenCalled();
    expect(connectedEventCount).toBe(0);
  });

  test('proceeds to token_login when the login check is refused with 403', async () => {
    const actual = await vi.importActual<
      typeof import('../helper/loginBootstrap')
    >('../helper/loginBootstrap');
    mockedProbeLoginSession.mockImplementationOnce(actual.probeLoginSession);
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: {
        ...buildFakeClient(),
        newSignedRequest: vi.fn(() => ({})),
        _wrapWithPromise: vi
          .fn()
          .mockRejectedValue({ isError: true, statusCode: 403 }),
        isManagerVersionCompatibleWith: () => true,
        adoptLoginSession: vi.fn(),
        check_login: vi.fn(),
      },
      clientConfig: {},
    }));
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(tokenLogin).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  test('reports server-unreachable when the login check gets a 502 and the server probe fails', async () => {
    const actual = await vi.importActual<
      typeof import('../helper/loginBootstrap')
    >('../helper/loginBootstrap');
    mockedProbeLoginSession.mockImplementationOnce(actual.probeLoginSession);
    const serverErr = new TypeError('Failed to fetch');
    const client = {
      ...buildFakeClient({ probeServer: vi.fn().mockRejectedValue(serverErr) }),
      newSignedRequest: vi.fn(() => ({})),
      _wrapWithPromise: vi
        .fn()
        .mockRejectedValue({ isError: true, statusCode: 502 }),
      isManagerVersionCompatibleWith: () => true,
      adoptLoginSession: vi.fn(),
      check_login: vi.fn(),
    };
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client,
      clientConfig: {},
    }));
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'server-unreachable',
        cause: serverErr,
      });
    });
    expect(client.probeServer).toHaveBeenCalledTimes(1);
    expect(tokenLogin).not.toHaveBeenCalled();
  });

  test('reports token-invalid when tokenLogin throws', async () => {
    const tokenErr = new Error('bad token');
    mockedTokenLogin.mockRejectedValue(tokenErr);
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'token-invalid',
        cause: tokenErr,
      });
    });
    expect(connectedEventCount).toBe(0);
  });

  test('skips token_login when the browser already holds a valid session', async () => {
    // Reuse the existing session: the bootstrap probe resolves with data.
    const client = buildFakeClient();
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client,
      clientConfig: {},
    }));
    const bootstrap = { myKeypairs: null, myUserV2: null, groups: null };
    mockedProbeLoginSession.mockResolvedValueOnce(bootstrap);
    const onSuccess = vi.fn();
    renderBoundary({ onSuccess });

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    // Fast-path assertions: no re-authentication was attempted, but the
    // GQL wiring still ran and the connected event fired exactly once so
    // Relay and plugin subscribers unblock.
    expect(mockedTokenLogin).not.toHaveBeenCalled();
    expect(mockedConnectViaGQL).toHaveBeenCalledTimes(1);
    expect(mockedConnectViaGQL.mock.calls[0][3]).toBe(bootstrap);
    expect(connectedEventCount).toBe(1);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  test('ends a session whose logout was not confirmed before the login check', async () => {
    markLogoutUnconfirmed('https://api.example.com');
    const logout = vi.fn().mockResolvedValue(undefined);
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: { ...buildFakeClient(), logout },
      clientConfig: {},
    }));
    renderBoundary({});

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(logout).toHaveBeenCalledTimes(1);
    expect(logout.mock.invocationCallOrder[0]).toBeLessThan(
      mockedProbeLoginSession.mock.invocationCallOrder[0],
    );
    expect(mockedTokenLogin).toHaveBeenCalledTimes(1);
    expect(isLogoutUnconfirmed('https://api.example.com')).toBe(false);
  });

  test('offers a retry while that logout still fails', async () => {
    markLogoutUnconfirmed('https://api.example.com');
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: {
        ...buildFakeClient(),
        logout: vi.fn().mockRejectedValue(new Error('unreachable')),
      },
      clientConfig: {},
    }));
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({ kind: 'server-unreachable' }),
      );
    });
    expect(mockedProbeLoginSession).not.toHaveBeenCalled();
    expect(mockedTokenLogin).not.toHaveBeenCalled();
    expect(isLogoutUnconfirmed('https://api.example.com')).toBe(true);
  });

  test('offers a retry instead of token_login when the live session has no user', async () => {
    const incomplete = new LoginBootstrapIncompleteError('resolver failed');
    mockedProbeLoginSession.mockRejectedValueOnce(incomplete);
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'account-unavailable',
        cause: incomplete,
      });
    });
    expect(mockedTokenLogin).not.toHaveBeenCalled();
    expect(mockedConnectViaGQL).not.toHaveBeenCalled();
    expect(connectedEventCount).toBe(0);
  });

  test('stops a live session on a manager below the supported line before token_login', async () => {
    mockedProbeLoginSession.mockRejectedValueOnce(
      new UnsupportedManagerVersionError('25.15.2', '26.10'),
    );
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'unsupported-manager',
        managerVersion: '25.15.2',
        minManagerLine: '26.10',
      });
    });
    expect(mockedTokenLogin).not.toHaveBeenCalled();
    expect(mockedConnectViaGQL).not.toHaveBeenCalled();
    expect(connectedEventCount).toBe(0);
  });

  test('stops on a manager below the supported line, with no retry', async () => {
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: buildFakeClient(),
      clientConfig: {},
    }));
    mockedTokenLogin.mockRejectedValueOnce(
      new UnsupportedManagerVersionError('26.9.3', '26.10'),
    );
    const onError = vi.fn();
    const onSuccess = vi.fn();
    renderBoundary({ onError, onSuccess });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'unsupported-manager',
        managerVersion: '26.9.3',
        minManagerLine: '26.10',
      });
    });
    expect(connectedEventCount).toBe(0);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(screen.queryByText('children-rendered')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /retry/i })).toBeNull();
    expect(await screen.findByText('26.9.3')).toBeInTheDocument();
    expect(screen.getByText('26.10')).toBeInTheDocument();
  });

  test('hands the after-version-check callback to the token login', async () => {
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client: buildFakeClient(),
      clientConfig: {},
    }));
    mockedTokenLogin.mockResolvedValueOnce([]);
    const onManagerSupported = vi.fn();
    renderBoundary({ onManagerSupported });

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });
    expect(mockedTokenLogin.mock.calls[0][5]).toBe(onManagerSupported);
  });

  test('reports a manager failure after sign-in as account-unavailable, not token-invalid', async () => {
    const client = buildFakeClient();
    mockedCreateBackendAIClient.mockImplementation(() => ({
      client,
      clientConfig: {},
    }));
    mockedProbeLoginSession.mockResolvedValueOnce({
      myKeypairs: null,
      myUserV2: null,
      groups: null,
    });
    const incomplete = new LoginBootstrapIncompleteError('version read 502');
    mockedConnectViaGQL.mockRejectedValueOnce(incomplete);
    const onError = vi.fn();
    renderBoundary({ onError });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith({
        kind: 'account-unavailable',
        cause: incomplete,
      });
    });
    expect(connectedEventCount).toBe(0);
  });

  test('awaits the config.toml bootstrap before authenticating (FR-3128)', async () => {
    renderBoundary({});

    await waitFor(() => {
      expect(screen.getByText('children-rendered')).toBeInTheDocument();
    });

    const mockedInitializeConfigOnce = initializeConfigOnce as MockedFunction<
      typeof initializeConfigOnce
    >;
    // The bootstrap config load must run, and must run BEFORE the token
    // exchange — otherwise `applyConfigToClient` inside `tokenLogin` writes
    // `getDefaultLoginConfig()` values (e.g. `allowNonAuthTCP: false`) into
    // `backendaiclient._config`, hiding the SSH/SFTP app after SSO login.
    expect(mockedInitializeConfigOnce).toHaveBeenCalledTimes(1);
    expect(mockedInitializeConfigOnce.mock.invocationCallOrder[0]).toBeLessThan(
      mockedTokenLogin.mock.invocationCallOrder[0],
    );
  });

  test('errorFallback replaces the built-in card for every kind', async () => {
    const tokenErr = new Error('bad token');
    mockedTokenLogin.mockRejectedValue(tokenErr);
    const errorFallback = vi.fn((error: STokenLoginError) => (
      <div>custom-{error.kind}</div>
    ));
    renderBoundary({ errorFallback });

    await waitFor(() => {
      expect(screen.getByText('custom-token-invalid')).toBeInTheDocument();
    });
    expect(errorFallback).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// URL-API prohibition invariant
// ---------------------------------------------------------------------------

describe('STokenLoginBoundary source', () => {
  test('does not reference any URL-state APIs', () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'STokenLoginBoundary.tsx'),
      'utf8',
    );
    // Strip block comments and line comments so the rule documentation in
    // the file header (which intentionally names the forbidden APIs) is
    // not flagged.
    const stripped = source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .join('\n');
    expect(stripped).not.toMatch(/window\.location/);
    expect(stripped).not.toMatch(/window\.history/);
    expect(stripped).not.toMatch(/document\.location/);
    expect(stripped).not.toMatch(/\bURLSearchParams\b/);
  });
});

describe('Copy error details over plain HTTP', () => {
  const copied: [type: string, text: string][] = [];
  const execCommand = vi.fn();

  beforeEach(() => {
    copied.length = 0;
    execCommand.mockImplementation(() => {
      // The browser fires `copy` on the selection; record what is written to it.
      const event = Object.assign(new Event('copy'), {
        clipboardData: {
          clearData: () => {},
          setData: (type: string, text: string) => copied.push([type, text]),
        },
      });
      document.getSelection()?.anchorNode?.dispatchEvent(event);
      return true;
    });
    // Plain HTTP: the browser offers no `navigator.clipboard`.
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
    vi.stubGlobal('prompt', vi.fn());
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'execCommand');
  });

  const clickCopy = async () => {
    renderBoundary({ sToken: '' });
    await userEvent.click(
      await screen.findByRole('button', {
        name: 'sTokenLoginBoundary.CopyErrorDetails',
      }),
    );
  };

  test('copies the details and says so', async () => {
    await clickCopy();

    expect(copied).toHaveLength(1);
    expect(copied[0][0]).toBe('text/plain');
    expect(JSON.parse(copied[0][1])).toEqual({
      kind: 'missing-token',
      cause: null,
    });
    expect(messageMock.success).toHaveBeenCalledWith(
      'sTokenLoginBoundary.ErrorDetailsCopied',
    );
    expect(messageMock.error).not.toHaveBeenCalled();
  });

  test('says the copy failed when the browser refuses it', async () => {
    execCommand.mockReturnValue(false);
    await clickCopy();

    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(messageMock.error).toHaveBeenCalledWith(
      'sTokenLoginBoundary.ErrorDetailsCopyFailed',
    );
    expect(messageMock.success).not.toHaveBeenCalled();
  });
});
