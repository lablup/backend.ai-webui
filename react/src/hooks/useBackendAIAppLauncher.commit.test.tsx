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
    service_ports: JSON.stringify([{ name: 'ttyd', protocol: 'http' }]),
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

/** The description the failure notification ends up with. */
const launchFailureDescription = async () => {
  const { result } = renderHook(() => useBackendAIAppLauncher(null));
  const error = await result.current
    .launchAppWithNotification({ app: 'ttyd' })
    .then(
      () => {
        throw new Error('the launch was expected to fail');
      },
      (e: unknown) => e,
    );
  const task = upsertNotification.mock.calls
    .map(([notification]) => notification.backgroundTask)
    .find((backgroundTask) => backgroundTask?.onChange);
  return task.onChange.rejected(error).description;
};

const added = () => json({ url: 'http://mock-appproxy/v2/proxy/auth' });
const redirect = () =>
  json({ redirect_url: 'http://mock-worker/setup', reuse: false });

const DURING_COMMIT = 'session.appLauncher.LaunchFailedDuringCommit';
const NO_ANSWER = 'session.appLauncher.ServerDidNotRespond 504';
const TIMED_OUT = 'session.appLauncher.ServerDidNotRespondInTime';

describe('launch failure without a server answer', () => {
  beforeEach(() => {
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

  it('keeps the message of a failure the commit did not cause', async () => {
    session.commit_status = 'ongoing';
    stubProxy(added, () => json({ title: 'Worker not available.' }, 503));
    expect(await launchFailureDescription()).toBe('Worker not available.');
  });
});
