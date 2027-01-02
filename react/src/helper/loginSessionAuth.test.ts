/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RelayEnvironment } from '../RelayEnvironment';
import myUserQueryNode from '../__generated__/loginSessionAuthMyUserQuery.graphql';
import { ActAsRefusedError } from './actAsRefusal';
import {
  LoginBootstrapIncompleteError,
  probeLoginSession,
} from './loginBootstrap';
import { getDefaultLoginConfig } from './loginConfig';
import {
  LoginAttemptCancelledError,
  LoginProbeCancelledError,
  UnsupportedManagerVersionError,
  connectViaGQL,
  escapeLoginProbe,
  probeLoginSessionForLogin,
  probeManager,
  redirectToLoginProvider,
} from './loginSessionAuth';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./webuiConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./webuiConfig')>()),
  fetchAndParseConfig: vi.fn(),
}));
vi.mock('./loginBootstrap', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./loginBootstrap')>()),
  probeLoginSession: vi.fn(),
}));
vi.mock('../jotaiStore', async () => ({
  jotaiStore: (await import('jotai')).createStore(),
}));
vi.mock('../RelayEnvironment', async () => {
  const { createMockEnvironment } = await import('relay-test-utils');
  return { RelayEnvironment: createMockEnvironment() };
});

const environment = RelayEnvironment as unknown as RelayMockEnvironment;

// One real store per file: start every test from empty settings layers.
beforeEach(async () => {
  const { jotaiStore } = await import('../jotaiStore');
  const {
    baseLoginConfigState,
    domainWebUISettingsState,
    globalWebUISettingsState,
    publicWebUISettingsState,
  } = await import('./webuiConfig');
  jotaiStore.set(globalWebUISettingsState, undefined);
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

type Items = Array<{ id: string; entityId: string; name: string }>;

const items = (nodes: Array<[string, string]>): { items: Items } => ({
  items: nodes.map(([uuid, name]) => ({
    id: globalId('Project', uuid),
    entityId: uuid,
    name,
  })),
});

const meWith = (
  projects: {
    recent?: Array<[string, string]>;
    default?: Array<[string, string]>;
    fallback?: Array<[string, string]>;
  } = {},
  overrides: Partial<{
    role: string | null;
    domain: { entityId: string; name: string } | null;
    domainConfig: Record<string, unknown>;
    publicConfig: Record<string, unknown>;
  }> = {},
) => ({
  myUser: {
    id: globalId('User', USER_UUID),
    entityId: USER_UUID,
    email: 'me@example.com',
    fullName: 'Me',
    role: 'role' in overrides ? overrides.role : 'ADMIN',
    domain:
      'domain' in overrides
        ? overrides.domain
        : { entityId: DOMAIN_UUID, name: 'default' },
    recentProject: projects.recent ? items(projects.recent) : null,
    defaultProject: items(projects.default ?? []),
    fallbackProject: items(projects.fallback ?? projects.default ?? []),
  },
  myAppConfigs: {
    items: [
      ...(overrides.domainConfig
        ? [{ name: 'domainConfig', settings: overrides.domainConfig }]
        : []),
      ...(overrides.publicConfig
        ? [{ name: 'publicConfig', settings: overrides.publicConfig }]
        : []),
    ],
  },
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

  const ADMIN_UUID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const actingAs = (userId: string) => ({
    ...makeClient(),
    actAsUserId: userId,
  });

  test('opens an act-as tab whose myUser is the target, in any letter case', async () => {
    queueResponses([meWith({ default: [[PROJECT_A, 'alpha']] })]);
    const client = actingAs(USER_UUID.toUpperCase());

    await connectViaGQL(client, cfg, []);

    expect(g.backendaiclient).toBe(client);
    expect(g.backendaiclient.email).toBe('me@example.com');
  });

  test('refuses an act-as tab the server answered as the admin', async () => {
    queueResponses([meWith({ default: [[PROJECT_A, 'alpha']] })]);
    const previous = {};
    g.backendaiclient = previous;
    const client = actingAs(ADMIN_UUID) as Record<string, any>;

    const error = await connectViaGQL(client, cfg, []).catch((e) => e);

    expect(error).toBeInstanceOf(ActAsRefusedError);
    expect(error.reason).toBeNull();
    expect(g.backendaiclient).toBe(previous);
    expect(client.email).toBeUndefined();
    expect(client.ready).toBeUndefined();
    expect(client.is_superadmin).toBeUndefined();
    expect(client.logout).not.toHaveBeenCalled();
    expect(g.backendaioptions.set).not.toHaveBeenCalled();
  });

  test.each([
    [403, 'auth_act_as_forbidden', 'the user to act as may not log in'],
    [404, 'auth_act_as_not-found', 'the user to act as does not exist'],
  ])(
    'passes on the reason of a %i to the act-as header',
    async (statusCode, error_code, description) => {
      environment.mock.queueOperationResolver(() =>
        Object.assign(new Error(description), {
          statusCode,
          error_code,
          description,
        }),
      );
      const client = actingAs(ADMIN_UUID);

      const error = await connectViaGQL(client, cfg, []).catch((e) => e);

      expect(error).toBeInstanceOf(ActAsRefusedError);
      expect(error.reason).toBe(description);
      expect(g.backendaiclient).toBeUndefined();
      expect(client.logout).not.toHaveBeenCalled();
    },
  );

  test("layers the domain's settings document from the same read onto the config", async () => {
    const { jotaiStore } = await import('../jotaiStore');
    const { loginConfigState } = await import('./webuiConfig');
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

  // A server without the `publicConfig` definition answers `{}` for the name.
  test.each([
    ['the saved value', { settings: { maxDecimalPlaces: 3 } }, 3],
    ['no value', undefined, 2],
    ['an empty document', {}, 2],
    ['a value out of range', { settings: { maxDecimalPlaces: 7 } }, 2],
    ['a fraction', { settings: { maxDecimalPlaces: 1.5 } }, 2],
  ])(
    'formats numbers by %s of the shared decimal places',
    async (_name, publicConfig, expected) => {
      const { getMaxDecimalPlaces, setMaxDecimalPlaces } =
        await import('backend.ai-ui');
      // The previous sign-in's value must not survive.
      setMaxDecimalPlaces(5);
      queueResponses([
        meWith({ default: [[PROJECT_A, 'alpha']] }, { publicConfig }),
      ]);

      await connectViaGQL(makeClient(), cfg, []);
      expect(getMaxDecimalPlaces()).toBe(expected);
    },
  );

  test('stores the user, the default project, and the domain name + uuid from one myUser read', async () => {
    const variables = queueResponses([
      meWith({ default: [[PROJECT_A, 'alpha']] }),
    ]);

    await connectViaGQL(makeClient(), cfg, []);

    expect(variables).toEqual([
      { recentProjectName: '', hasRecentProject: false },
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
    expect(text.match(/orderBy: \[\{name: ASC\}\]/g)).toHaveLength(2);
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

  test('leaves the domain name and uuid empty when the user has no domain', async () => {
    queueResponses([meWith({}, { domain: null })]);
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
          data: { myUser: null },
          errors: [{ message: 'database is unavailable', path: ['myUser'] }],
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

describe('connectViaGQL — myUser query rejects (FR-3998)', () => {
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
      myUser: { email: 'stale@example.test' },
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
    queueResponses([{ myUser: null }]);
    const client = actAsClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toBeInstanceOf(
      LoginBootstrapIncompleteError,
    );
    expect(client.logout).not.toHaveBeenCalled();
  });
});

describe('redirectToLoginProvider', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('navigates to the address of a redirect_url answer', () => {
    const navigate = vi.fn();

    redirectToLoginProvider(
      {
        redirect_url: 'https://idp.example.com/authorize?state=s',
        post_form: null,
      },
      navigate,
    );

    expect(navigate).toHaveBeenCalledWith(
      'https://idp.example.com/authorize?state=s',
    );
  });

  it.each([
    { redirect_url: 'javascript:alert(1)', post_form: null },
    {
      redirect_url: null,
      post_form: { action: 'data:text/html,x', fields: {} },
    },
  ])('refuses an address that is not http(s): %j', (start) => {
    const navigate = vi.fn();
    const submit = vi
      .spyOn(HTMLFormElement.prototype, 'submit')
      .mockImplementation(() => {});

    expect(() => redirectToLoginProvider(start, navigate)).toThrow();
    expect(navigate).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    submit.mockRestore();
  });

  it('submits the post_form answer by POST with every field', () => {
    const submit = vi
      .spyOn(HTMLFormElement.prototype, 'submit')
      .mockImplementation(() => {});

    redirectToLoginProvider({
      redirect_url: null,
      post_form: {
        action: 'https://idp.example.com/sso',
        fields: { SAMLRequest: 'abc', RelayState: 'xyz' },
      },
    });

    const form = document.querySelector('form') as HTMLFormElement;
    expect(form.method).toBe('post');
    expect(form.getAttribute('action')).toBe('https://idp.example.com/sso');
    expect(
      Object.fromEntries(
        [...form.querySelectorAll('input')].map((input) => [
          input.name,
          input.value,
        ]),
      ),
    ).toEqual({ SAMLRequest: 'abc', RelayState: 'xyz' });
    expect(submit).toHaveBeenCalledTimes(1);
    submit.mockRestore();
  });
});

describe('connectViaGQL — monitor account', () => {
  const g = globalThis as any;
  const cfg = getDefaultLoginConfig();

  beforeEach(() => {
    g.backendaiutils = fakeUtils(null);
    g.backendaioptions = { get: vi.fn(() => null), set: vi.fn() };
  });

  afterEach(() => {
    delete g.backendaiclient;
    delete g.backendaiutils;
    delete g.backendaioptions;
  });

  it('ends the session and throws a login error', async () => {
    const previous = { ready: true };
    g.backendaiclient = previous;
    queueResponses([meWith({}, { role: 'MONITOR' })]);
    const client = makeClient();

    await expect(connectViaGQL(client, cfg, [])).rejects.toMatchObject({
      isLoginError: true,
      data: { type: 'monitor-role-login-forbidden' },
    });
    expect(client.logout).toHaveBeenCalledTimes(1);
    expect(g.backendaiclient).toBe(previous);
  });

  it('never logs out the session an act-as tab shares', async () => {
    queueResponses([meWith({}, { role: 'MONITOR' })]);
    const client = { ...makeClient(), actAsUserId: USER_UUID };

    await expect(connectViaGQL(client, cfg, [])).rejects.toMatchObject({
      data: { type: 'monitor-role-login-forbidden' },
    });
    expect(client.logout).not.toHaveBeenCalled();
  });
});
