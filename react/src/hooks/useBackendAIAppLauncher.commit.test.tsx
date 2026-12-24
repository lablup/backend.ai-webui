/**
 * #11931: what the launch-failure notification says when no server answered,
 * during an image commit and outside one, at each step of the launch.
 */
import { gatewayErrors } from './__fixtures__/appLaunchBackendErrors';
import { useBackendAIAppLauncher } from './useBackendAIAppLauncher';
import { renderHook } from '@testing-library/react';

const { session, startService, upsertNotification } = vi.hoisted(() => ({
  session: {
    name: 'my-session',
    row_id: 'session-id',
    scaling_group: 'default',
    project_id: 'project-id',
    service_ports: JSON.stringify([
      { name: 'ttyd', protocol: 'http' },
      { name: 'sshd', protocol: 'tcp' },
    ]),
    commit_status: 'ready',
  },
  startService: vi.fn(),
  upsertNotification: vi.fn(),
}));

vi.mock('.', () => ({
  useSuspendedBackendaiClient: () => ({
    _config: { proxyURL: 'http://mock-appproxy', _session_id: 'login-id' },
    scalingGroup: {
      getWsproxyVersion: async () => ({ wsproxy_version: 'v2' }),
    },
    computeSession: { startService },
  }),
  useWebUINavigate: () => vi.fn(),
}));
vi.mock('./useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification }),
}));
vi.mock('./useRouteScope', () => ({ useProjectPath: () => vi.fn() }));
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: () => session,
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { status?: number }) =>
      options?.status === undefined ? key : `${key} ${options.status}`,
  }),
}));

const html504 = () =>
  new Response(gatewayErrors.gatewayTimeoutHtml.body, {
    status: 504,
    statusText: 'Gateway Time-out',
    headers: { 'Content-Type': 'text/html' },
  });
const timeout = () => {
  throw new DOMException('signal timed out', 'TimeoutError');
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/** Answers each app-proxy step in turn; the last answer repeats. */
const stubProxy = (...answers: Array<() => Response>) => {
  const queue = [...answers];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => (queue.length > 1 ? queue.shift()! : queue[0])()),
  );
};

/** What the failure notification ends up showing. */
const launchFailure = async (
  app = 'ttyd',
): Promise<{ description: string; extraDescription: string }> => {
  const { result } = renderHook(() => useBackendAIAppLauncher(null));
  const error = await result.current.launchAppWithNotification({ app }).then(
    () => {
      throw new Error('the launch was expected to fail');
    },
    (e: unknown) => e,
  );
  const task = upsertNotification.mock.calls
    .map(([notification]) => notification.backgroundTask)
    .find((backgroundTask) => backgroundTask?.onChange);
  return task.onChange.rejected(error);
};
const launchFailureDescription = async (app?: string) =>
  (await launchFailure(app)).description;

const added = () => json({ url: 'http://mock-appproxy/v2/proxy/auth' });
const redirect = () =>
  json({ redirect_url: 'http://mock-worker/setup', reuse: false });

const DURING_COMMIT = 'session.appLauncher.LaunchFailedDuringCommit';
const NO_ANSWER = 'session.appLauncher.ServerDidNotRespond 504';
const MAY_NOT_RESPOND = 'session.appLauncher.AppMayNotRespondDuringCommit';
const TIMED_OUT = 'session.appLauncher.ServerDidNotRespondInTime';

describe('launch failure without a server answer', () => {
  beforeEach(() => {
    // As index.html sets it in a browser.
    globalThis.isElectron = false;
    upsertNotification.mockReset();
    startService.mockReset();
    startService.mockResolvedValue({
      token: 'proxy-token',
      wsproxy_addr: 'http://mock-appproxy',
    });
  });
  afterEach(() => {
    session.commit_status = 'ready';
    vi.unstubAllGlobals();
  });

  const cases: Array<[string, () => void, string]> = [
    [
      'start-service: gateway 504 page',
      () =>
        startService.mockRejectedValue({
          statusCode: 504,
          message: 'server responded failure: 504 Gateway Time-out',
          response: gatewayErrors.gatewayTimeoutHtml.body,
        }),
      NO_ANSWER,
    ],
    [
      'start-service: client timeout',
      () =>
        startService.mockRejectedValue({
          statusCode: 408,
          message: 'No response returned within timeout',
        }),
      TIMED_OUT,
    ],
    ['/add: gateway 504 page', () => stubProxy(html504), NO_ANSWER],
    ['/add: timeout', () => stubProxy(timeout), TIMED_OUT],
    ['/auth: gateway 504 page', () => stubProxy(added, html504), NO_ANSWER],
    ['/auth: timeout', () => stubProxy(added, timeout), TIMED_OUT],
    [
      'worker redirect: timeout',
      () => stubProxy(added, redirect, timeout),
      TIMED_OUT,
    ],
  ];

  it.each(cases)(
    '%s names the commit while one runs',
    async (_name, arrange) => {
      arrange();
      session.commit_status = 'ongoing';
      expect(await launchFailureDescription()).toBe(DURING_COMMIT);
    },
  );

  it.each(cases)(
    '%s still mentions a commit when none is known',
    async (_name, arrange, expected) => {
      arrange();
      expect(await launchFailureDescription()).toBe(expected);
    },
  );

  // What the browser reports for a gateway page without CORS headers.
  const networkError = () => {
    throw new TypeError(
      'Failed to fetch http://mock-appproxy/v2/proxy/proxy-token/session-id/add?permit_key=secret-key',
    );
  };
  it.each<[string, string, Array<() => Response>, string]>([
    ['/add', 'ttyd', [networkError], 'Request failed: network error.'],
    ['/auth', 'ttyd', [added, networkError], 'Request failed: network error.'],
    [
      'worker redirect',
      'ttyd',
      [added, redirect, networkError],
      'Request failed: network error.',
    ],
    [
      'sshd connection info',
      'sshd',
      [added, redirect, networkError],
      'session.launcher.ProxyNotReady',
    ],
  ])(
    '%s: a network error mentions the commit only while one runs',
    async (_name, app, answers, withoutCommit) => {
      stubProxy(...answers);
      expect(await launchFailureDescription(app)).toBe(withoutCommit);

      upsertNotification.mockReset();
      session.commit_status = 'ongoing';
      stubProxy(...answers);
      const { description, extraDescription } = await launchFailure(app);
      expect(description).toBe(MAY_NOT_RESPOND);
      expect(extraDescription).toContain('Request failed: network error.');
      expect(extraDescription).not.toContain('proxy-token');
      expect(extraDescription).not.toContain('secret-key');
    },
  );

  // The browser asks the worker for the TCP gateway of an SSH-like app.
  it.each<[string, () => Response, string]>([
    ['gateway 504 page', html504, NO_ANSWER],
    ['timeout', timeout, TIMED_OUT],
  ])('sshd connection info: %s', async (_name, answer, expected) => {
    stubProxy(added, redirect, answer);
    expect(await launchFailureDescription('sshd')).toBe(expected);

    upsertNotification.mockReset();
    session.commit_status = 'ongoing';
    stubProxy(added, redirect, answer);
    expect(await launchFailureDescription('sshd')).toBe(DURING_COMMIT);
  });

  it('sshd: a JSON error from the worker still reads as proxy not ready', async () => {
    stubProxy(added, redirect, () => json({ title: 'Not found' }, 404));
    expect(await launchFailureDescription('sshd')).toBe(
      'session.launcher.ProxyNotReady',
    );
  });

  it('sshd: resolves the gateway the worker names', async () => {
    stubProxy(added, redirect, () =>
      json({
        redirectURI:
          'http://localhost/?directTCP=true&gateway=tcp%3A%2F%2Fgw.example%3A10022',
      }),
    );
    const { result } = renderHook(() => useBackendAIAppLauncher(null));
    expect(await result.current.launchApp({ app: 'sshd' })).toMatchObject({
      tcpHost: 'gw.example',
      tcpPort: '10022',
      directTCPSupported: true,
    });
  });

  it('keeps the message of a failure the commit did not cause', async () => {
    session.commit_status = 'ongoing';
    stubProxy(added, () => json({ title: 'Worker not available.' }, 503));
    expect(await launchFailureDescription()).toBe('Worker not available.');
  });
});
