/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RelayEnvironment } from '../RelayEnvironment';
import myUserQueryNode from '../__generated__/loginSessionAuthMyUserQuery.graphql';
import {
  LoginBootstrapIncompleteError,
  probeLoginSession,
  type LoginBootstrap,
} from './loginBootstrap';
import { getDefaultLoginConfig } from './loginConfig';
import {
  LoginAttemptCancelledError,
  LoginProbeCancelledError,
  MonitorRoleLoginForbiddenError,
  UnsupportedManagerVersionError,
  connectViaGQL,
  escapeLoginProbe,
  probeLoginSessionForLogin,
  probeManager,
  tokenLogin,
} from './loginSessionAuth';
import {
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from './unconfirmedLogout';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  fetchAndParseConfig: vi.fn(),
}));
vi.mock('./loginBootstrap', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./loginBootstrap')>()),
  probeLoginSession: vi.fn(),
}));
vi.mock('../components/DefaultProviders', async () => ({
  jotaiStore: (await import('jotai')).createStore(),
}));
vi.mock('../RelayEnvironment', async () => {
  const { createMockEnvironment } = await import('relay-test-utils');
  return { RelayEnvironment: createMockEnvironment() };
});

const environment = RelayEnvironment as unknown as RelayMockEnvironment;

// One real store per file: start every test from empty settings layers.
beforeEach(async () => {
  const { jotaiStore } = await import('../components/DefaultProviders');
  const {
    baseLoginConfigState,
    domainWebUISettingsState,
    publicWebUISettingsState,
  } = await import('../hooks/useWebUIConfig');
  jotaiStore.set(baseLoginConfigState, null);
  jotaiStore.set(publicWebUISettingsState, undefined);
  jotaiStore.set(domainWebUISettingsState, undefined);
});

const globalId = (typeName: string, uuid: string) =>
  btoa(`${typeName}:${uuid}`);

const USER_UUID = '11111111-1111-4111-8111-111111111111';
const DOMAIN_UUID = '22222222-2222-4222-8222-222222222222';
const PROJECT_A = '33333333-3333-4333-8333-333333333333';
const PROJECT_B = '44444444-4444-4444-8444-444444444444';

type Edges = Array<{
  node: { id: string; entityId: string; basicInfo: { name: string } };
}>;

const edges = (nodes: Array<[string, string]>): Edges =>
  nodes.map(([uuid, name]) => ({
    node: {
      id: globalId('ProjectV2', uuid),
      entityId: uuid,
      basicInfo: { name },
    },
  }));

const meWith = (
  projects: {
    recent?: Array<[string, string]>;
    default?: Array<[string, string]>;
    fallback?: Array<[string, string]>;
  } = {},
  overrides: Partial<{
    role: string | null;
    domainName: string | null;
    domain: { entityId: string; basicInfo: { name: string } } | null;
    domainConfig: Record<string, unknown>;
  }> = {},
) => ({
  myUserV2: {
    id: globalId('UserV2', USER_UUID),
    entityId: USER_UUID,
    basicInfo: { email: 'me@example.com', fullName: 'Me' },
    organization: {
      domainName: 'domainName' in overrides ? overrides.domainName : 'default',
      role: 'role' in overrides ? overrides.role : 'ADMIN',
    },
    domain:
      'domain' in overrides
        ? overrides.domain
        : { entityId: DOMAIN_UUID, basicInfo: { name: 'default' } },
    recentProject: projects.recent ? { edges: edges(projects.recent) } : null,
    defaultProject: { edges: edges(projects.default ?? []) },
    fallbackProject: {
      edges: edges(projects.fallback ?? projects.default ?? []),
    },
  },
  myAppConfigs: overrides.domainConfig
    ? [{ configName: 'domainConfig', config: overrides.domainConfig }]
    : [],
});

// Queues one Relay payload per page and records the variables each was asked for.
const queueResponses = (responses: Array<unknown>) => {
  const variables: Array<Record<string, unknown>> = [];
  responses.forEach((data) =>
    environment.mock.queueOperationResolver((operation) => {
      variables.push(operation.request.variables);
      return { data } as any;
    }),
  );
  return variables;
};

// Mirrors global-stores: the remembered name survives only if `groups` lists it.
const fakeUtils = (remembered: string | null) => ({
  _peekRecentProjectGroup: vi.fn(() => remembered),
  _readRecentProjectGroup: vi.fn(() => {
    const { groups, current_group } = (globalThis as any).backendaiclient;
    return remembered && groups.includes(remembered)
      ? remembered
      : current_group;
  }),
});

const makeClient = () => ({
  logout: vi.fn().mockResolvedValue(undefined),
  get_manager_version: vi.fn().mockResolvedValue('26.10.0'),
  _config: {
    endpoint: 'https://api.example.com',
    endpointHost: 'api',
    connectionMode: 'SESSION',
  },
});

describe('connectViaGQL', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaioptions = { get: vi.fn(() => null), set: vi.fn() };
    g.backendaiutils = fakeUtils(null);
    g.backendaiclient = undefined;
  });

  afterEach(() => {
    delete g.backendaioptions;
    delete g.backendaiutils;
    delete g.backendaiclient;
  });

  test("layers the domain's settings document from the same read onto the config", async () => {
    const { jotaiStore } = await import('../components/DefaultProviders');
    const { loginConfigState } = await import('../hooks/useWebUIConfig');
    queueResponses([
      meWith(
        { default: [[PROJECT_A, 'alpha']] },
        { domainConfig: { settings: { hideAgents: !cfg.hideAgents } } },
      ),
    ]);

    await connectViaGQL(makeClient(), cfg, []);
    expect(jotaiStore.get(loginConfigState)).toMatchObject({
      hideAgents: !cfg.hideAgents,
    });
  });

  test.each([
    ['clears', { authenticated: true }, false],
    ['keeps', { fail_reason: 'expired' }, true],
  ])(
    'tokenLogin %s an unconfirmed logout when the server answers %j',
    async (_, result, unconfirmed) => {
      markLogoutUnconfirmed('https://api.example.com');
      if (!unconfirmed) {
        queueResponses([meWith({ default: [[PROJECT_A, 'alpha']] })]);
      }
      const client = {
        ...makeClient(),
        token_login: vi.fn().mockResolvedValue(result),
      };
      await tokenLogin(client, 'token', cfg, []).catch(() => {});

      expect(isLogoutUnconfirmed('https://api.example.com')).toBe(unconfirmed);
      localStorage.clear();
    },
  );

  test('stores the user, the default project, and the domain name + uuid from one myUserV2 read', async () => {
    const variables = queueResponses([
      meWith({ default: [[PROJECT_A, 'alpha']] }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(variables).toEqual([
      { recentProjectName: '', hasRecentProject: false, needsAccessKey: false },
    ]);

    expect(g.backendaiclient.email).toBe('me@example.com');
    expect(g.backendaiclient.full_name).toBe('Me');
    expect(g.backendaiclient.user_uuid).toBe(USER_UUID);
    expect(g.backendaiclient.is_admin).toBe(true);
    expect(g.backendaiclient.is_superadmin).toBe(false);

    expect(g.backendaiclient.groups).toEqual(['alpha']);
    expect(g.backendaiclient.groupIds).toEqual({ alpha: PROJECT_A });
    expect(g.backendaiclient.current_group).toBe('alpha');
    expect(g.backendaiclient.current_group_id()).toBe(PROJECT_A);

    expect(g.backendaiclient._config.domainName).toBe('default');
    expect(g.backendaiclient._config.domainId).toBe(DOMAIN_UUID);
  });

  test('prefers a GENERAL default project and never picks the model store', () => {
    const text = (myUserQueryNode as any).params.text as string;
    expect(text.match(/type: \{equals: GENERAL\}/g)).toHaveLength(1);
    expect(text.match(/type: \{notEquals: MODEL_STORE\}/g)).toHaveLength(2);
    expect(
      text.match(/orderBy: \[\{field: NAME, direction: ASC\}\]/g),
    ).toHaveLength(2);
  });

  test('selects the personal project when the user has no GENERAL project', async () => {
    queueResponses([
      meWith({ default: [], fallback: [[PROJECT_B, 'my-personal']] }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(g.backendaiclient.groups).toEqual(['my-personal']);
    expect(g.backendaiclient.current_group).toBe('my-personal');
    expect(g.backendaiclient.current_group_id()).toBe(PROJECT_B);
  });

  test('keeps the GENERAL default ahead of a personal project that sorts first', async () => {
    queueResponses([
      meWith({
        default: [[PROJECT_B, 'zeta']],
        fallback: [[PROJECT_A, 'alpha-personal']],
      }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(g.backendaiclient.groups).toEqual(['zeta']);
    expect(g.backendaiclient.current_group).toBe('zeta');
  });

  test('selects nothing when the user has no project besides the model store', async () => {
    queueResponses([meWith({ default: [], fallback: [] })]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(g.backendaiclient.groups).toEqual([]);
    expect(g.backendaiclient.current_group).toBeUndefined();
  });

  test.each([
    ['SUPERADMIN', true, true],
    ['ADMIN', true, false],
    ['USER', false, false],
    [null, false, false],
  ])(
    'maps role %s to is_admin=%s / is_superadmin=%s',
    async (role, isAdmin, isSuperadmin) => {
      queueResponses([meWith({}, { role })]);

      await connectViaGQL(makeClient(), cfg, []);

      expect(g.backendaiclient.is_admin).toBe(isAdmin);
      expect(g.backendaiclient.is_superadmin).toBe(isSuperadmin);
    },
  );

  test('falls back to the domain node name and an empty uuid when the organization has none', async () => {
    queueResponses([
      meWith(
        {},
        {
          domainName: null,
          domain: { entityId: DOMAIN_UUID, basicInfo: { name: 'from-node' } },
        },
      ),
    ]);

    await connectViaGQL(makeClient(), cfg, []);
    expect(g.backendaiclient._config.domainName).toBe('from-node');
    expect(g.backendaiclient._config.domainId).toBe(DOMAIN_UUID);

    queueResponses([meWith({}, { domainName: null, domain: null })]);
    await connectViaGQL(makeClient(), cfg, []);
    expect(g.backendaiclient._config.domainName).toBe('');
    expect(g.backendaiclient._config.domainId).toBe('');
  });

  test('keeps the remembered project when it is still a non-model-store project of the user', async () => {
    g.backendaiutils = fakeUtils('zeta');
    const variables = queueResponses([
      meWith({
        recent: [[PROJECT_B, 'zeta']],
        default: [[PROJECT_A, 'alpha']],
      }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(variables).toEqual([
      {
        recentProjectName: 'zeta',
        hasRecentProject: true,
        needsAccessKey: false,
      },
    ]);
    expect(g.backendaiclient.current_group).toBe('zeta');
    expect(g.backendaiclient.current_group_id()).toBe(PROJECT_B);
  });

  test('falls back to the default project when the remembered one is gone', async () => {
    g.backendaiutils = fakeUtils('model-store');
    queueResponses([meWith({ recent: [], default: [[PROJECT_A, 'alpha']] })]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(g.backendaiclient.groups).toEqual(['alpha']);
    expect(g.backendaiclient.current_group).toBe('alpha');
    expect(g.backendaiclient.current_group_id()).toBe(PROJECT_A);
  });

  test('lists a remembered project that is also the default once', async () => {
    g.backendaiutils = fakeUtils('alpha');
    queueResponses([
      meWith({
        recent: [[PROJECT_A, 'alpha']],
        default: [[PROJECT_A, 'alpha']],
      }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(g.backendaiclient.groups).toEqual(['alpha']);
    expect(g.backendaiclient.current_group).toBe('alpha');
  });

  test('keeps the session when the manager fails to resolve the user', async () => {
    environment.mock.queueOperationResolver(
      () =>
        ({
          data: { myUserV2: null },
          errors: [{ message: 'database is unavailable', path: ['myUserV2'] }],
        }) as any,
    );
    const client = makeClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });

  test('records the endpoint in the history, keeping the five most recent', async () => {
    queueResponses([meWith()]);
    const history = ['e1', 'e2', 'e3', 'e4', 'e5'];

    const updated = await connectViaGQL(makeClient(), cfg, history);

    expect(updated).toEqual([
      'e2',
      'e3',
      'e4',
      'e5',
      'https://api.example.com',
    ]);
    expect(g.backendaioptions.set).toHaveBeenCalledWith('endpoints', updated);
  });

  test('reads the manager version before the user query, once signed in', async () => {
    const client = makeClient();
    environment.mock.queueOperationResolver(() => {
      expect(client.get_manager_version).toHaveBeenCalledTimes(1);
      return { data: meWith() } as any;
    });

    await connectViaGQL(client, cfg, []);
  });

  test('fails the connect when the manager refuses the version', async () => {
    const refusal = { isError: true, statusCode: 401 };
    const client = {
      ...makeClient(),
      get_manager_version: vi.fn().mockRejectedValue(refusal),
    };

    await expect(connectViaGQL(client, cfg, [])).rejects.toBe(refusal);
    expect(client.logout).toHaveBeenCalledTimes(1);
  });

  test('keeps the session when the version read fails with a 5xx', async () => {
    const client = {
      ...makeClient(),
      get_manager_version: vi
        .fn()
        .mockRejectedValue({ isError: true, statusCode: 502 }),
    };

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });
});

// A manager that never answers: the request settles only when its signal is
// aborted, the way `fetch` behaves against a black-holed endpoint.
function makeHangingClient() {
  return {
    requestTimeout: 30_000,
    probeServer: vi.fn(
      (signal: AbortSignal) =>
        new Promise((_, reject) => {
          signal.addEventListener('abort', () =>
            reject(new Error('sending request has failed: AbortError')),
          );
        }),
    ),
  };
}

describe('probeManager (dev build)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves when the server answers, without asking for the version', async () => {
    const client = {
      requestTimeout: 30_000,
      probeServer: vi.fn().mockResolvedValue(undefined),
      get_manager_version: vi.fn(),
    };
    await expect(probeManager(client)).resolves.toBeUndefined();
    expect(client.get_manager_version).not.toHaveBeenCalled();
    expect(escapeLoginProbe()).toBe(false);
  });

  it('keeps the client-wide deadline and rejects with the request error', async () => {
    const client = makeHangingClient();
    const settled = probeManager(client).then(
      () => 'resolved',
      (err: unknown) => err,
    );
    await vi.advanceTimersByTimeAsync(client.requestTimeout - 1);
    expect(escapeLoginProbe()).toBe(true); // still in flight — and abort it
    expect(await settled).toBeInstanceOf(LoginProbeCancelledError);
  });

  it('times out with the request error, not the escape error', async () => {
    const client = makeHangingClient();
    const settled = probeManager(client).then(
      () => 'resolved',
      (err: unknown) => err,
    );
    await vi.advanceTimersByTimeAsync(client.requestTimeout);
    const err = await settled;
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(LoginProbeCancelledError);
    expect(escapeLoginProbe()).toBe(false);
  });
});

describe('probeLoginSessionForLogin (dev build)', () => {
  const mockedProbeLoginSession = vi.mocked(probeLoginSession);

  afterEach(() => {
    mockedProbeLoginSession.mockReset();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('returns what the login check returns', async () => {
    mockedProbeLoginSession.mockResolvedValue(null);
    await expect(probeLoginSessionForLogin({})).resolves.toBeNull();
    expect(escapeLoginProbe()).toBe(false);
  });

  it('rejects with the escape error when Backspace abandons it', async () => {
    mockedProbeLoginSession.mockReturnValue(new Promise(() => {}));
    const settled = probeLoginSessionForLogin({}).then(
      () => 'resolved',
      (err: unknown) => err,
    );
    expect(escapeLoginProbe()).toBe(true);
    expect(await settled).toBeInstanceOf(LoginProbeCancelledError);
  });

  it('checks reachability through probeManager after an HTTP failure', async () => {
    const client = { probeServer: vi.fn().mockResolvedValue(undefined) };
    mockedProbeLoginSession.mockImplementation(async (_, checkReachable) => {
      await checkReachable?.();
      return null;
    });
    await expect(probeLoginSessionForLogin(client)).resolves.toBeNull();
    expect(client.probeServer).toHaveBeenCalledWith(expect.any(AbortSignal));
  });

  it.each([
    ['502', { statusCode: 502 }],
    ['504', { statusCode: 504 }],
    ['down', expect.any(TypeError)],
  ])(
    'fails as ?mockManager=%s with no answer, without sending the check',
    async (mode, expected) => {
      window.history.replaceState({}, '', `/?mockManager=${mode}`);
      const err = await probeLoginSessionForLogin({}).catch((e: unknown) => e);
      expect(err).not.toBeInstanceOf(LoginBootstrapIncompleteError);
      expect(err).toMatchObject(expected);
      expect(mockedProbeLoginSession).not.toHaveBeenCalled();
    },
  );
});

describe('connectViaGQL — myUserV2 query rejects (FR-3998)', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
  });

  // The Relay network layer rethrows a 401 as an `AuthorizationError`.
  const authError = () =>
    Object.assign(new Error('GraphQL Authorization Error'), {
      name: 'AuthorizationError',
    });
  const statusError = (statusCode: number) =>
    Object.assign(new Error(`status ${statusCode}`), {
      isError: true,
      statusCode,
    });
  const rejectWith = (error: Error) =>
    environment.mock.queueOperationResolver(() => error);

  it.each([
    ['a 401 refusal', authError()],
    ['a 403 refusal', statusError(403)],
  ])('logs out and rethrows %s unchanged', async (_, refusal) => {
    rejectWith(refusal);
    const client = makeClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toBe(refusal);
    expect(client.logout).toHaveBeenCalledTimes(1);
  });

  it('rethrows the refusal when the cleanup logout also rejects', async () => {
    const refusal = authError();
    rejectWith(refusal);
    const client = {
      ...makeClient(),
      logout: vi.fn().mockRejectedValue(new Error('401 Unauthorized')),
    };

    await expect(connectViaGQL(client, cfg, [])).rejects.toBe(refusal);
  });

  it('keeps the session when the query fails without a refusal', async () => {
    const timeout = statusError(408);
    rejectWith(timeout);
    const client = makeClient();

    const result = connectViaGQL(client, cfg, []);
    await expect(result).rejects.toBeInstanceOf(LoginBootstrapIncompleteError);
    await expect(result).rejects.toMatchObject({ cause: timeout });
    expect(client.logout).not.toHaveBeenCalled();
  });

  it('does not log out a newer session when its cancelled attempt is refused', async () => {
    let cancelled = false;
    environment.mock.queueOperationResolver(() => {
      cancelled = true;
      return authError();
    });
    const client = makeClient();

    await expect(
      connectViaGQL(client, cfg, [], undefined, () => cancelled),
    ).rejects.toBeInstanceOf(LoginAttemptCancelledError);
    expect(client.logout).not.toHaveBeenCalled();
  });
});

describe('connectViaGQL — manager below the supported line (#11879)', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();
  const clientOn = (version: string) => ({
    ...makeClient(),
    get_manager_version: vi.fn().mockResolvedValue(version),
  });

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
    g.backendaioptions = { get: vi.fn(() => null), set: vi.fn() };
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
    delete g.backendaioptions;
  });

  it('ends the session and never reads the user', async () => {
    const previous = { ready: true };
    g.backendaiclient = previous;
    const operationsBefore = environment.mock.getAllOperations().length;
    const client = clientOn('26.9.12');
    const onManagerSupported = vi.fn();

    const failure = await connectViaGQL(
      client,
      cfg,
      [],
      undefined,
      undefined,
      onManagerSupported,
    ).catch((err: unknown) => err);

    expect(failure).toBeInstanceOf(UnsupportedManagerVersionError);
    expect(failure).toMatchObject({
      managerVersion: '26.9.12',
      minManagerLine: '26.10',
    });
    expect(client.logout).toHaveBeenCalledTimes(1);
    expect(g.backendaiclient).toBe(previous);
    expect(environment.mock.getAllOperations()).toHaveLength(operationsBefore);
    expect(onManagerSupported).not.toHaveBeenCalled();
  });

  it('lets a pre-release of the floor line in', async () => {
    queueResponses([meWith({ default: [[PROJECT_A, 'default']] })]);
    const client = clientOn('26.10.0rc1');

    await connectViaGQL(client, cfg, []);

    expect(client.logout).not.toHaveBeenCalled();
    expect(g.backendaiclient).toBe(client);
  });

  it('reports a supported manager before the user query', async () => {
    const onManagerSupported = vi.fn();
    environment.mock.queueOperationResolver(() => {
      expect(onManagerSupported).toHaveBeenCalledTimes(1);
      return { data: meWith() } as any;
    });

    await connectViaGQL(
      clientOn('26.11.0'),
      cfg,
      [],
      undefined,
      undefined,
      onManagerSupported,
    );
    expect(onManagerSupported).toHaveBeenCalledTimes(1);
  });

  it('never logs out the session an act-as tab shares', async () => {
    const client = { ...clientOn('26.4.3'), actAsUserId: 'target-uuid' };

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      UnsupportedManagerVersionError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });

  it('sends no logout for an API keypair sign-in, which has no session', async () => {
    const client = clientOn('26.4.3');
    client._config.connectionMode = 'API';

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      UnsupportedManagerVersionError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });
});

describe('connectViaGQL — cancelled attempt', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
  });

  it('leaves the current client in place when the bootstrap arrives late', async () => {
    const current = { ready: true };
    (globalThis as Record<string, unknown>).backendaiclient = current;
    const bootstrap = {
      myKeypairs: { edges: [{ node: { accessKey: 'AKIA' } }] },
      myUserV2: { basicInfo: { email: 'stale@example.test' } },
      groups: [],
    } as unknown as Parameters<typeof connectViaGQL>[3];

    await expect(
      connectViaGQL(makeClient(), cfg, [], bootstrap, () => true),
    ).rejects.toBeInstanceOf(LoginAttemptCancelledError);
    expect((globalThis as Record<string, unknown>).backendaiclient).toBe(
      current,
    );
  });

  it('puts the current client back when cancelled during the query', async () => {
    const current = { ready: true };
    g.backendaiclient = current;
    let cancelled = false;
    environment.mock.queueOperationResolver(() => {
      cancelled = true;
      return new Error('aborted');
    });

    await expect(
      connectViaGQL(makeClient(), cfg, [], undefined, () => cancelled),
    ).rejects.toBeInstanceOf(LoginAttemptCancelledError);
    expect(g.backendaiclient).toBe(current);
  });
});

describe('connectViaGQL — act-as tab (FR-4111)', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
    g.backendaioptions = { set: vi.fn() };
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
    delete g.backendaioptions;
  });

  const refusal = Object.assign(new Error('GraphQL Authorization Error'), {
    name: 'AuthorizationError',
  });
  const actAsClient = (query = vi.fn()) => ({
    ...makeClient(),
    actAsUserId: 'target-uuid',
    query,
  });

  it('never logs out the shared session on a refusal', async () => {
    environment.mock.queueOperationResolver(() => refusal);
    const client = actAsClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toBe(refusal);
    expect(client.logout).not.toHaveBeenCalled();
  });

  it('never logs out the shared session when the user is missing', async () => {
    queueResponses([{ myUserV2: null }]);
    const client = actAsClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });

  it("adopts the target's access key over the webserver session's", async () => {
    const variables = queueResponses([
      {
        ...meWith({ default: [[PROJECT_A, 'alpha']] }),
        myKeypairs: {
          edges: [
            {
              node: { id: globalId('KeyPairV2', 'k'), accessKey: 'TARGET_KEY' },
            },
          ],
        },
      },
    ]);
    const client = actAsClient();
    (client._config as Record<string, unknown>)._accessKey = 'ADMIN_KEY';

    await connectViaGQL(client, cfg, []);
    expect(variables[0].needsAccessKey).toBe(true);
    expect(client.query).not.toHaveBeenCalled();
    expect((client._config as Record<string, unknown>)._accessKey).toBe(
      'TARGET_KEY',
    );
  });

  it("takes the target's access key from the probe's bootstrap without a keypair read", async () => {
    const variables = queueResponses([
      meWith({ default: [[PROJECT_A, 'alpha']] }),
    ]);
    const client = actAsClient();
    (client._config as Record<string, unknown>)._accessKey = 'ADMIN_KEY';
    const bootstrap = {
      myKeypairs: { edges: [{ node: { accessKey: 'TARGET_KEY' } }] },
    } as unknown as LoginBootstrap;

    await connectViaGQL(client, cfg, [], bootstrap);
    expect(variables[0].needsAccessKey).toBe(false);
    expect(client.query).not.toHaveBeenCalled();
    expect((client._config as Record<string, unknown>)._accessKey).toBe(
      'TARGET_KEY',
    );
  });

  it('keeps the session access key outside act-as', async () => {
    const variables = queueResponses([
      meWith({ default: [[PROJECT_A, 'alpha']] }),
    ]);
    const client = { ...makeClient(), query: vi.fn() };

    await connectViaGQL(client, cfg, []);
    expect(variables[0].needsAccessKey).toBe(false);
    expect(client.query).not.toHaveBeenCalled();
  });
});

describe('connectViaGQL — role check', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
    g.backendaioptions = { set: vi.fn() };
    g.backendaiclient = undefined;
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
    delete g.backendaioptions;
  });

  const signedInAs = (role: string) =>
    meWith({ default: [[PROJECT_A, 'alpha']] }, { role });

  it.each([
    ['confirmed', () => Promise.resolve()],
    ['not confirmed', () => Promise.reject(new Error('logout failed'))],
  ])('refuses a monitor session (logout %s)', async (_, logout) => {
    queueResponses([signedInAs('MONITOR')]);
    const client = { ...makeClient(), logout: vi.fn(logout) };

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      MonitorRoleLoginForbiddenError,
    );
    expect(client.logout).toHaveBeenCalledTimes(1);
    expect(g.backendaiclient).toBeUndefined();
  });

  it.each(['SUPERADMIN', 'ADMIN', 'USER'])(
    'lets a session with the %s role in',
    async (role) => {
      queueResponses([signedInAs(role)]);
      const client = makeClient();

      await expect(connectViaGQL(client, cfg, [])).resolves.toBeDefined();
      expect(client.logout).not.toHaveBeenCalled();
    },
  );

  it('lets a super admin act as a monitor account', async () => {
    queueResponses([{ ...signedInAs('MONITOR'), myKeypairs: { edges: [] } }]);
    const client = { ...makeClient(), actAsUserId: USER_UUID };

    await expect(connectViaGQL(client, cfg, [])).resolves.toBeDefined();
    expect(client.logout).not.toHaveBeenCalled();
  });

  it('leaves an API keypair sign-in as it is', async () => {
    queueResponses([signedInAs('MONITOR')]);
    const client = makeClient();
    client._config.connectionMode = 'API';

    await expect(connectViaGQL(client, cfg, [])).resolves.toBeDefined();
    expect(g.backendaiclient.is_admin).toBe(false);
    expect(g.backendaiclient.is_superadmin).toBe(false);
  });
});
