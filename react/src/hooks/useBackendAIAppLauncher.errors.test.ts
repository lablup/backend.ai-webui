/**
 * FR-3478 regression tests: every backend failure on the app-launch path must
 * surface its real cause to the user, never the blanket
 * "Proxy configurator is not responding." text (which describes only the v1
 * `/conf` path).
 *
 * The error catalog in `__fixtures__/appLaunchBackendErrors.ts` was extracted
 * from the backend.ai sources; these environments are hard to reproduce live
 * (they need a broken agent, a mis-configured resource group, an exhausted
 * appproxy worker, …), so the catalog + these tests stand in for them.
 *
 * The manager stage deliberately runs through the REAL Backend.AI client
 * (`Client._wrapWithPromise`) with only `fetch` stubbed, because the client's
 * error transformation — rejecting with a plain object instead of an `Error` —
 * is the root cause of FR-3478. Re-implementing that transformation in the
 * test would let the two drift apart.
 *
 * On the frontend side the tests call the same exported helpers the hook
 * uses in production (`resolveStartServiceErrorMessage`,
 * `buildAppLaunchFailureExtraDescription`) rather than re-composing their
 * logic here, so a regression in those paths fails these tests.
 */
import {
  coordinatorErrors,
  gatewayErrors,
  managerErrors,
  networkLevelFailures,
  workerErrors,
  type MockedErrorResponse,
  type MockedTextErrorResponse,
} from './__fixtures__/appLaunchBackendErrors';
import {
  AppLaunchError,
  buildAppLaunchFailureExtraDescription,
  getAppProxyErrorMessage,
  getNonJsonServerFailureStatus,
  isSendRequestErrorResponse,
  isServerUnresponsiveFailure,
  isSessionNotFoundError,
  resolveStartServiceErrorMessage,
  sendRequest,
} from './useBackendAIAppLauncher';
import { renderHook } from '@testing-library/react';
import { Client, ClientConfig } from 'backend.ai-client';
import { useErrorMessageResolver } from 'backend.ai-ui';

const LEGACY_PROXY_TEXT = 'Proxy configurator is not responding.';
const FALLBACK = 'Failed to start the app service.';

const STATUS_TEXT: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
};

const stubFetchWith = (mock: MockedErrorResponse) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(JSON.stringify(mock.body), {
          status: mock.status,
          statusText: STATUS_TEXT[mock.status],
          headers: mock.headers,
        }),
    ),
  );
};

const getErrorMessage = () => {
  const { result } = renderHook(() => useErrorMessageResolver());
  return result.current.getErrorMessage;
};

/**
 * Drive the real client's start-service call against the stubbed fetch and
 * capture the rejection — the exact value `_resolveV2ProxyUri`'s catch sees.
 */
const startServiceRejection = async (
  mock: MockedErrorResponse,
): Promise<unknown> => {
  stubFetchWith(mock);
  const client = new Client(
    new ClientConfig(
      'AKIADUMMYACCESSKEY',
      'dummy-secret',
      'http://mock-manager',
    ),
    'test-agent',
  );
  try {
    await client.computeSession.startService(
      'login-session-token',
      'e961a85c-29b3-429e-b140-b01dcd80b689',
      'jupyter',
    );
  } catch (err) {
    return err;
  }
  throw new Error('expected startService to reject');
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stage 1 — manager start-service rejections through the real client', () => {
  it.each(Object.entries<MockedErrorResponse>(managerErrors))(
    '%s: rejects with a plain object carrying statusCode/error_code',
    async (_name, mock) => {
      const err = await startServiceRejection(mock);

      // Root cause of FR-3478: the client never rejects with an Error, so an
      // `err instanceof Error` branch always falls through to its fallback.
      expect(err).not.toBeInstanceOf(Error);
      expect(err).toMatchObject({
        statusCode: mock.status,
        error_code: mock.body.error_code,
      });
    },
  );

  it.each(Object.entries<MockedErrorResponse>(managerErrors))(
    '%s: resolves to exactly the manager message + error_code',
    async (_name, mock) => {
      const err = await startServiceRejection(mock);
      // The production resolver used by `_resolveV2ProxyUri`'s catch. Equality
      // (not toContain) so the client's debug prefix ("server responded
      // failure: 503 Service Unavailable - …") can never leak back in.
      const resolved = resolveStartServiceErrorMessage(
        err,
        getErrorMessage(),
        FALLBACK,
      );

      expect(resolved).toBe(
        `${mock.body.msg ?? mock.body.title} (${mock.body.error_code})`,
      );
    },
  );

  it.each(Object.entries<MockedErrorResponse>(managerErrors))(
    '%s: AppLaunchError preserves the payload for the notification',
    async (_name, mock) => {
      const err = await startServiceRejection(mock);
      const wrapped = new AppLaunchError(
        resolveStartServiceErrorMessage(err, getErrorMessage(), FALLBACK),
        'configuring',
        err,
      );

      // The original payload (incl. traceback/response) must survive for the
      // notification's extraDescription.
      expect(wrapped.originalError).toBe(err);
    },
  );

  it.each(Object.entries<MockedErrorResponse>(managerErrors))(
    '%s: notification details keep diagnostics but never the request body',
    async (_name, mock) => {
      const err = await startServiceRejection(mock);

      // Sanity: the raw rejection DOES echo the start-service request body
      // (incl. the credential) via `requestParameters` — that is what the
      // builder must strip.
      expect(JSON.stringify(err)).toContain('login_session_token');

      const wrapped = new AppLaunchError('m', 'configuring', err);
      const extra = buildAppLaunchFailureExtraDescription(wrapped);

      expect(extra).toBeDefined();
      expect(extra).not.toContain('login_session_token');
      expect(extra).not.toContain('requestParameters');
      expect(extra).toContain(mock.body.error_code);
      expect(extra).toContain(String(mock.status));
    },
  );

  it('notification details fall back to the wrapper when nothing was preserved', () => {
    const fromError = buildAppLaunchFailureExtraDescription(
      new AppLaunchError('m', 'requesting', new Error('boom')),
    );
    expect(fromError).toContain('boom');

    const bare = new AppLaunchError('m', 'connecting');
    expect(buildAppLaunchFailureExtraDescription(bare)).toBe(bare.stack);
  });

  it('treats 404s as "session not accessible" unless the app-not-found code says otherwise', async () => {
    // 404 with error_code "session_read_not-found" → the session itself is
    // gone (or created under another access key): show SessionNotAccessible.
    expect(
      isSessionNotFoundError(
        await startServiceRejection(managerErrors.sessionNotFound),
      ),
    ).toBe(true);

    // 404 with error_code "backendai_read_not-found" → the *app* was not
    // found in service_ports; the session is fine. Masking this as "session
    // not accessible" would misdirect the user.
    expect(
      isSessionNotFoundError(
        await startServiceRejection(managerErrors.appNotFound),
      ),
    ).toBe(false);

    // Pre-24.09 managers send no error_code — keep the FR-2586 heuristic.
    expect(isSessionNotFoundError({ statusCode: 404 })).toBe(true);
    expect(isSessionNotFoundError({ statusCode: 500 })).toBe(false);

    // Fail-safe direction: an error_code we do not recognize (e.g. the manager
    // renames its domain prefix) must NOT strip the localized guidance. These
    // literals are intentionally not sourced from the fixture — reading them
    // from the same catalog the production code is matched against would make
    // the assertion self-fulfilling.
    expect(
      isSessionNotFoundError({
        statusCode: 404,
        error_code: 'compute-session_read_not-found',
      }),
    ).toBe(true);
  });

  it('distinguishes same-title 503 causes only via msg, never via title', async () => {
    // noScalingGroup and noCoordinator share status, type, the (typo'd)
    // title "Serivce unavailable." and even error_code — msg is the only
    // discriminator, and it must reach the user verbatim.
    const scalingGroupMsg = resolveStartServiceErrorMessage(
      await startServiceRejection(managerErrors.noScalingGroup),
      getErrorMessage(),
      FALLBACK,
    );
    const coordinatorMsg = resolveStartServiceErrorMessage(
      await startServiceRejection(managerErrors.noCoordinator),
      getErrorMessage(),
      FALLBACK,
    );

    expect(scalingGroupMsg).toBe(
      'Session has no scaling group assigned (backendai_generic_unavailable)',
    );
    expect(coordinatorMsg).toBe(
      'No coordinator configured for this resource group (backendai_generic_unavailable)',
    );
  });
});

describe('stage 2/3 — appproxy coordinator & worker errors through sendRequest', () => {
  const appproxyCatalog: Array<[string, MockedErrorResponse]> = [
    ...Object.entries<MockedErrorResponse>(coordinatorErrors),
    ...Object.entries<MockedErrorResponse>(workerErrors),
  ];

  it.each(appproxyCatalog)(
    '%s: sendRequest returns a detectable error shape with the real message',
    async (_name, mock) => {
      stubFetchWith(mock);
      const result = await sendRequest({
        uri: 'http://mock-appproxy/v2/proxy/token/session-id/add',
        method: 'GET',
      });

      expect(isSendRequestErrorResponse(result)).toBe(true);
      if (!isSendRequestErrorResponse(result)) return; // type narrowing

      expect(result.status).toBe(mock.status);
      const message = getAppProxyErrorMessage(result, FALLBACK);
      expect(message).toBe(mock.body.msg ?? mock.body.title);
      expect(message).not.toBe(LEGACY_PROXY_TEXT);
    },
  );

  it('coordinator 404 (token not found) follows the fail-safe direction', () => {
    // Under the denylist an out-of-domain code like "agent_read_not-found"
    // keeps the session-not-found guidance (fail-safe). This never surfaces:
    // isSessionNotFoundError is called exclusively on the manager's
    // start-service rejection — coordinator failures are routed through
    // sendRequest/getAppProxyErrorMessage and never reach it.
    expect(
      isSessionNotFoundError({
        statusCode: coordinatorErrors.tokenNotFound.status,
        error_code: coordinatorErrors.tokenNotFound.body.error_code,
      }),
    ).toBe(true);
  });
});

describe('stage 0 — network-level failures (no HTTP response at all)', () => {
  it('client path: an unreachable manager still surfaces the fetch failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw networkLevelFailures.unreachableAppProxy();
      }),
    );
    const client = new Client(
      new ClientConfig(
        'AKIADUMMYACCESSKEY',
        'dummy-secret',
        'http://mock-manager',
      ),
      'test-agent',
    );

    let rejection: unknown;
    try {
      await client.computeSession.startService(
        'token',
        'session-id',
        'jupyter',
      );
    } catch (err) {
      rejection = err;
    }

    expect(rejection).toBeDefined();
    expect(rejection).not.toBeInstanceOf(Error);
    expect(isSessionNotFoundError(rejection)).toBe(false);
    const resolved = resolveStartServiceErrorMessage(
      rejection,
      getErrorMessage(),
      FALLBACK,
    );
    expect(resolved).not.toBe(LEGACY_PROXY_TEXT);
    expect(resolved).toContain('Failed to fetch');
  });

  it('sendRequest path: an unreachable appproxy throws a descriptive Error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw networkLevelFailures.unreachableAppProxy();
      }),
    );

    await expect(
      sendRequest({
        uri: 'http://mock-appproxy/v2/proxy/token/session-id/add',
        method: 'GET',
      }),
    ).rejects.toThrow('Request failed: network error.');
  });

  it('sendRequest path: a fetch error quoting the request URL does not expose it', async () => {
    const uri =
      'http://mock-appproxy/v2/proxy/secret-token/session-id/add?app=jupyter&permit_key=secret-key';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError(
          `Failed to execute 'fetch' on 'Window': Failed to parse URL from ${uri}`,
        );
      }),
    );

    const rejection = await sendRequest({ uri, method: 'GET' }).catch(
      (e: unknown) => e,
    );
    expect(rejection).toBeInstanceOf(Error);
    const error = rejection as Error;
    expect(error.message).toBe('Request failed: network error.');
    expect(error.stack ?? '').not.toContain('secret-token');
    expect(error.stack ?? '').not.toContain('secret-key');
  });

  it('sendRequest path: a malformed JSON body keeps its parse error in the message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('<html>', {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    );

    const rejection = await sendRequest({
      uri: 'http://mock-appproxy/v2/proxy/token/session-id/add',
      method: 'GET',
    }).catch((e: unknown) => e);
    expect(rejection).toBeInstanceOf(Error);
    const { message, cause } = rejection as Error;
    expect(cause).toBeInstanceOf(SyntaxError);
    expect(message).toBe(`Request failed: ${(cause as SyntaxError).message}`);
  });

  it('sendRequest path: a timed-out request does not expose the request URL', async () => {
    const uri =
      'http://mock-appproxy/v2/proxy/secret-token/session-id/add?app=jupyter&permit_key=secret-key';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('signal timed out', 'TimeoutError');
      }),
    );

    const rejection = await sendRequest({ uri, method: 'GET' }).catch(
      (e: unknown) => e,
    );
    expect(rejection).toBeInstanceOf(Error);
    const error = rejection as Error;
    expect(error.message).toBe('Request timed out after 30 seconds.');
    // What the failure notification renders as its copyable details.
    const details = buildAppLaunchFailureExtraDescription(
      new AppLaunchError(error.message, 'requesting', error),
    );
    expect(details).toContain('Request timed out after 30 seconds.');
    expect(details).not.toContain('secret-token');
    expect(details).not.toContain('secret-key');
  });
});

describe('gateway — a non-JSON 5xx (504 text/html) in front of the manager or appproxy', () => {
  const html504 = gatewayErrors.gatewayTimeoutHtml;
  const stubFetchWithText = (mock: MockedTextErrorResponse) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(mock.body, {
            status: mock.status,
            statusText: mock.statusText,
            headers: mock.headers,
          }),
      ),
    );
  };

  it('client path: the rejection names the status without "undefined" or the HTML', async () => {
    stubFetchWithText(html504);
    const client = new Client(
      new ClientConfig(
        'AKIADUMMYACCESSKEY',
        'dummy-secret',
        'http://mock-manager',
      ),
      'test-agent',
    );
    let rejection: unknown;
    try {
      await client.computeSession.startService('token', 'session-id', 'ttyd');
    } catch (err) {
      rejection = err;
    }

    expect(rejection).toMatchObject({
      statusCode: 504,
      title: '504 Gateway Time-out',
      message: 'server responded failure: 504 Gateway Time-out',
      description: '',
    });
    expect(getNonJsonServerFailureStatus(rejection)).toBe(504);
    const resolved = resolveStartServiceErrorMessage(
      rejection,
      getErrorMessage(),
      FALLBACK,
    );
    expect(resolved).not.toContain('undefined');
    expect(resolved).not.toContain('<html');
    const details = buildAppLaunchFailureExtraDescription(
      new AppLaunchError(resolved, 'configuring', rejection),
    );
    expect(details).toContain('504');
    expect(details).not.toContain('<html');
  });

  it('sendRequest path: the HTML body is never the message', async () => {
    stubFetchWithText(html504);
    const result = await sendRequest({
      uri: 'http://mock-appproxy/v2/proxy/auth',
      method: 'GET',
    });

    expect(isSendRequestErrorResponse(result)).toBe(true);
    if (!isSendRequestErrorResponse(result)) return;
    expect(getNonJsonServerFailureStatus(result)).toBe(504);
    expect(getAppProxyErrorMessage(result, FALLBACK)).toBe('Gateway Time-out');
  });

  it.each(Object.entries<MockedErrorResponse>(managerErrors))(
    'manager %s: a Backend.AI body keeps its own message',
    async (_name, mock) => {
      expect(
        getNonJsonServerFailureStatus(await startServiceRejection(mock)),
      ).toBeUndefined();
    },
  );

  it.each([
    ...Object.entries<MockedErrorResponse>(coordinatorErrors),
    ...Object.entries<MockedErrorResponse>(workerErrors),
  ])(
    'appproxy %s: a Backend.AI body keeps its own message',
    async (_name, mock) => {
      stubFetchWith(mock);
      const result = await sendRequest({
        uri: 'http://mock-appproxy/v2/proxy/auth',
        method: 'GET',
      });
      expect(getNonJsonServerFailureStatus(result)).toBeUndefined();
    },
  );

  it.each([
    ['HTML 504', 504, 'text/html', '<html><a href="URL">GET URL</a></html>'],
    ['plain-text 404', 404, 'text/plain', 'Cannot GET URL'],
  ])(
    'sendRequest path: a %s page quoting the request URL does not expose it',
    async (_name, status, contentType, page) => {
      const uri =
        'http://mock-appproxy/v2/proxy/secret-token/session-id/add?permit_key=secret-key';
      stubFetchWithText({
        status,
        statusText: 'Gateway page',
        headers: { 'Content-Type': contentType },
        body: page.replaceAll('URL', uri),
      });
      const result = await sendRequest({ uri, method: 'GET' });
      if (!isSendRequestErrorResponse(result)) {
        throw new Error('expected an error response');
      }

      const message = getAppProxyErrorMessage(result, FALLBACK);
      expect(message).toBe('Gateway page');
      const details = buildAppLaunchFailureExtraDescription(
        new AppLaunchError(message, 'connecting', result),
      );
      expect(details).toContain(String(status));
      expect(details).not.toContain('secret');
    },
  );

  it('keeps the JSON answer of a client rejection in the copyable details', () => {
    const details = buildAppLaunchFailureExtraDescription(
      new AppLaunchError('Session not found.', 'configuring', {
        statusCode: 404,
        response: { title: 'Session not found.', agent: 'agent-in-response' },
      }),
    );
    expect(details).toContain('agent-in-response');
  });

  it('keeps a JSON error body in the copyable details', () => {
    const details = buildAppLaunchFailureExtraDescription(
      new AppLaunchError('Worker not available.', 'connecting', {
        status: 503,
        body: { title: 'Worker not available.', error_code: 'some_code' },
      }),
    );
    expect(details).toContain('some_code');
  });

  it('treats a plain-text gateway 5xx (e.g. Envoy) as no reply', () => {
    const envoy = {
      status: 504,
      statusText: 'Gateway Timeout',
      body: 'upstream request timeout',
    };
    expect(getNonJsonServerFailureStatus(envoy)).toBe(504);
    expect(isServerUnresponsiveFailure(envoy)).toBe(true);
  });

  it('counts timeouts as the commit-lock symptom, other failures not', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('timed out', 'TimeoutError');
      }),
    );
    let timeout: unknown;
    try {
      await sendRequest({ uri: 'http://mock-appproxy/add', method: 'GET' });
    } catch (err) {
      timeout = err;
    }
    expect(isServerUnresponsiveFailure(timeout)).toBe(true);
    expect(isServerUnresponsiveFailure({ statusCode: 408 })).toBe(true);
    expect(
      isServerUnresponsiveFailure(
        await startServiceRejection(managerErrors.sessionNotFound),
      ),
    ).toBe(false);
    expect(isServerUnresponsiveFailure(new Error('boom'))).toBe(false);
  });

  it('ignores network errors and non-5xx statuses', () => {
    expect(getNonJsonServerFailureStatus(new Error('boom'))).toBeUndefined();
    expect(
      getNonJsonServerFailureStatus({
        status: 404,
        statusText: 'Not Found',
        body: '<html>',
      }),
    ).toBeUndefined();
  });
});
