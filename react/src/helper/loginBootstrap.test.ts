/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BackendAIClient } from '../hooks';
import {
  LoginBootstrapIncompleteError,
  UnsupportedManagerVersionError,
  isSessionAuthFailure,
  refusalDetail,
  probeLoginSession,
} from './loginBootstrap';
import { describe, expect, it, vi } from 'vitest';

// A full response for the bootstrap document, as the manager returns it.
const bootstrap = {
  myKeypairs: {
    edges: [
      {
        node: {
          id: 'KeyPairV2:AKIATEST',
          accessKey: 'AKIATEST',
          userId: 'uuid-1',
          resourcePolicy: 'default',
        },
      },
    ],
  },
  myUserV2: {
    id: 'UserV2:uuid-1',
    entityId: 'uuid-1',
    basicInfo: {
      username: 'user',
      email: 'user@example.com',
      fullName: 'Test User',
    },
    status: { status: 'ACTIVE', needPasswordChange: false },
    organization: { role: 'USER', domainName: 'default' },
  },
  groups: [{ id: 'g-1', name: 'default', description: null, is_active: true }],
};

// The shape `_wrapWithPromise` throws for a webserver 401.
const authFailed = {
  isError: true,
  statusCode: 401,
  response: {
    type: 'https://api.backend.ai/probs/auth-failed',
    title: 'Unauthorized access',
  },
};

// The GraphQL router's shape for the same refusal: HTTP 200, the manager's
// 401 wrapped per subgraph field, every root field null.
const routerAuthFailed = {
  data: { myKeypairs: null, myUserV2: null, groups: null },
  errors: ['myKeypairs', 'myUserV2', 'groups'].map((field) => ({
    message: 'Unexpected empty "data" and "errors" fields in result: …',
    path: [field],
    extensions: {
      code: 'DOWNSTREAM_SERVICE_ERROR',
      serviceName: 'graphene',
      response: {
        status: 401,
        statusText: 'Unauthorized',
        body: { type: 'https://api.backend.ai/probs/auth-failed' },
      },
    },
  })),
};

function makeClient(overrides: Record<string, unknown> = {}) {
  const client = {
    newSignedRequest: vi.fn((method: string, path: string, body: unknown) => ({
      method,
      path,
      body,
    })),
    _wrapWithPromise: vi.fn().mockResolvedValue({ data: bootstrap }),
    // A real method that reads `this`, as the client's own does.
    _managerVersion: '26.9.0',
    isManagerVersionCompatibleWith(this: { _managerVersion: string }) {
      return this._managerVersion !== '';
    },
    adoptLoginSession: vi.fn().mockReturnValue(true),
    check_login: vi.fn().mockResolvedValue(true),
    probeServer: vi.fn().mockResolvedValue(undefined),
    get_manager_version: vi.fn().mockResolvedValue('26.10.0'),
    logout: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  return client as typeof client & BackendAIClient;
}

describe('isSessionAuthFailure', () => {
  it('recognises the webserver 401 by status and by problem type', () => {
    expect(isSessionAuthFailure(authFailed)).toBe(true);
    expect(isSessionAuthFailure({ statusCode: 401 })).toBe(true);
    expect(
      isSessionAuthFailure({
        statusCode: 500,
        response: { type: 'https://api.backend.ai/probs/auth-failed' },
      }),
    ).toBe(true);
  });

  it('recognises the router envelope that wraps the manager 401', () => {
    expect(isSessionAuthFailure(routerAuthFailed)).toBe(true);
  });

  it('does not mistake one refused subgraph on a live session for a refusal', () => {
    expect(
      isSessionAuthFailure({
        data: {
          myKeypairs: bootstrap.myKeypairs,
          myUserV2: bootstrap.myUserV2,
          groups: null,
        },
        errors: routerAuthFailed.errors.slice(2),
      }),
    ).toBe(false);
  });

  it('leaves every other failure alone', () => {
    expect(isSessionAuthFailure({ statusCode: 500 })).toBe(false);
    expect(
      isSessionAuthFailure({
        data: bootstrap,
        errors: [{ message: 'field error', extensions: { code: 'BAD' } }],
      }),
    ).toBe(false);
    expect(isSessionAuthFailure(new Error('network'))).toBe(false);
    expect(isSessionAuthFailure(null)).toBe(false);
  });
});

describe('probeLoginSession', () => {
  it('sends the compiled bootstrap document once and adopts the session', async () => {
    const client = makeClient();
    const data = await probeLoginSession(client);
    expect(data?.myKeypairs?.edges[0]?.node.accessKey).toBe('AKIATEST');
    expect(data?.myUserV2?.basicInfo?.email).toBe('user@example.com');
    expect(data?.groups?.[0]?.name).toBe('default');
    expect(client._wrapWithPromise).toHaveBeenCalledTimes(1);
    const [method, path, body] = client.newSignedRequest.mock.calls[0];
    expect(method).toBe('POST');
    expect(path).toBe('/admin/gql');
    expect((body as { query: string }).query).toMatch(
      /^query loginBootstrapQuery\b/,
    );
    expect(client.adoptLoginSession).toHaveBeenCalledWith('AKIATEST');
    expect(client.check_login).not.toHaveBeenCalled();
  });

  it('returns null for a session the webserver does not hold', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(authFailed),
    });
    await expect(probeLoginSession(client)).resolves.toBeNull();
    expect(client.adoptLoginSession).not.toHaveBeenCalled();
    expect(client.check_login).not.toHaveBeenCalled();
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('returns null when the router wraps the manager 401 in a 200', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue(routerAuthFailed),
    });
    await expect(probeLoginSession(client)).resolves.toBeNull();
    expect(client.adoptLoginSession).not.toHaveBeenCalled();
    expect(client.check_login).not.toHaveBeenCalled();
  });

  it('reports an HTTP failure as incomplete when the server is reachable', async () => {
    const boom = { isError: true, statusCode: 502, message: 'bad gateway' };
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(boom),
    });
    await expect(probeLoginSession(client)).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    await expect(probeLoginSession(client)).rejects.toThrow('bad gateway');
    expect(client.probeServer).toHaveBeenCalledTimes(2);
    expect(client.check_login).not.toHaveBeenCalled();
  });

  it('rethrows the reachability failure after an HTTP failure', async () => {
    const boom = { isError: true, statusCode: 502, message: 'bad gateway' };
    const down = new TypeError('Failed to fetch');
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(boom),
      probeServer: vi.fn().mockRejectedValue(down),
    });
    await expect(probeLoginSession(client)).rejects.toBe(down);
    expect(client.check_login).not.toHaveBeenCalled();
  });

  it('uses the given reachability check instead of probeServer', async () => {
    const boom = { isError: true, statusCode: 504, message: 'gateway timeout' };
    const down = new Error('unreachable');
    const checkReachable = vi.fn().mockRejectedValue(down);
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(boom),
    });
    await expect(probeLoginSession(client, checkReachable)).rejects.toBe(down);
    expect(checkReachable).toHaveBeenCalledTimes(1);
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('reports an unresolved identity as incomplete without a reachability check', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: { myKeypairs: null, myUserV2: null, groups: null },
        errors: [{ message: 'resolver failed', path: ['myUserV2'] }],
      }),
    });
    await expect(probeLoginSession(client)).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('ends the session of a manager below the supported line that fails the bootstrap (#11879)', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: null,
        errors: [{ message: 'Cannot query field "myUserV2"' }],
      }),
      get_manager_version: vi.fn().mockResolvedValue('25.15.2'),
    });
    const probe = probeLoginSession(client);
    await expect(probe).rejects.toBeInstanceOf(UnsupportedManagerVersionError);
    await expect(probe).rejects.toMatchObject({
      managerVersion: '25.15.2',
      minManagerLine: '26.10',
    });
    expect(client.logout).toHaveBeenCalledTimes(1);
  });

  it('keeps the shared login cookie of an act-as tab on a manager below the line', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: null,
        errors: [{ message: 'Cannot query field "myUserV2"' }],
      }),
      get_manager_version: vi.fn().mockResolvedValue('25.15.2'),
      actAsUserId: 'uuid-2',
    });
    await expect(probeLoginSession(client)).rejects.toBeInstanceOf(
      UnsupportedManagerVersionError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });

  it('reports a router-wrapped manager 5xx as incomplete', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: { myKeypairs: null, myUserV2: null, groups: null },
        errors: [
          {
            message: 'upstream failed',
            extensions: {
              response: { status: 500, body: { msg: 'manager exploded' } },
            },
          },
        ],
      }),
    });
    await expect(probeLoginSession(client)).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    await expect(probeLoginSession(client)).rejects.toThrow('manager exploded');
  });

  it('rethrows a network failure that carries no HTTP status', async () => {
    const network = {
      isError: true,
      type: 'https://api.backend.ai/probs/client-request-error',
      statusCode: undefined,
      message: 'sending request has failed',
    };
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(network),
    });
    await expect(probeLoginSession(client)).rejects.toBe(network);
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('rethrows a fetch TypeError', async () => {
    const network = new TypeError('Failed to fetch');
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(network),
    });
    await expect(probeLoginSession(client)).rejects.toBe(network);
  });

  it('returns null for a 403 refusal', async () => {
    const client = makeClient({
      _wrapWithPromise: vi
        .fn()
        .mockRejectedValue({ isError: true, statusCode: 403 }),
    });
    await expect(probeLoginSession(client)).resolves.toBeNull();
    expect(client.adoptLoginSession).not.toHaveBeenCalled();
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('returns null for a failure that is neither a refusal nor no answer', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(new Error('unexpected')),
    });
    await expect(probeLoginSession(client)).resolves.toBeNull();
  });

  it('rethrows a timeout as no answer, not as incomplete', async () => {
    const timeout = { isError: true, statusCode: 408, message: 'timeout' };
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockRejectedValue(timeout),
    });
    await expect(probeLoginSession(client)).rejects.toBe(timeout);
    expect(client.probeServer).not.toHaveBeenCalled();
  });

  it('rejects, without asking check_login, when the identity fails to resolve', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: {
          myKeypairs: bootstrap.myKeypairs,
          myUserV2: null,
          groups: null,
        },
        errors: [{ message: 'resolver failed', path: ['myUserV2'] }],
      }),
    });
    await expect(probeLoginSession(client)).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.check_login).not.toHaveBeenCalled();
  });

  it('accepts a bootstrap whose groups alone failed', async () => {
    const client = makeClient({
      _wrapWithPromise: vi.fn().mockResolvedValue({
        data: { ...bootstrap, groups: null },
        errors: [{ message: 'groups failed', path: ['groups'] }],
      }),
    });
    await expect(probeLoginSession(client)).resolves.toMatchObject({
      myKeypairs: bootstrap.myKeypairs,
      groups: null,
    });
  });

  it('falls back to check_login when the session id is not known locally', async () => {
    const client = makeClient({
      adoptLoginSession: vi.fn().mockReturnValue(false),
    });
    await expect(probeLoginSession(client)).resolves.toMatchObject({
      myKeypairs: bootstrap.myKeypairs,
    });
    expect(client.check_login).toHaveBeenCalledTimes(1);
  });

  it('reports no session when the check_login fallback refuses', async () => {
    const client = makeClient({
      adoptLoginSession: vi.fn().mockReturnValue(false),
      check_login: vi.fn().mockResolvedValue(false),
    });
    await expect(probeLoginSession(client)).resolves.toBeNull();
  });
});

describe('refusalDetail', () => {
  const authorizationError = (cause: unknown, description?: string) =>
    Object.assign(new Error('GraphQL Authorization Error'), {
      name: 'AuthorizationError',
      description,
      cause,
    });

  it("reads the manager's text through the AuthorizationError wrapper", () => {
    expect(
      refusalDetail(
        authorizationError({
          isError: true,
          statusCode: 401,
          message: 'not allowed',
        }),
      ),
    ).toBe('not allowed');
  });

  it('keeps the IP-block text the wrapper carries', () => {
    expect(
      refusalDetail(
        authorizationError(
          { isError: true, statusCode: 401 },
          '10.0.0.1 is not allowed IP address',
        ),
      ),
    ).toBe('10.0.0.1 is not allowed IP address');
  });

  it('is empty when no layer carries any text', () => {
    expect(refusalDetail(authorizationError(undefined))).toBe('');
  });
});
