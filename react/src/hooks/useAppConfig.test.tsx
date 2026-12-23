/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import scopedQueryNode from '../__generated__/useAppConfigScopedQuery.graphql';
import type { AppConfigScope } from './useAppConfig';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode, Suspense } from 'react';
import { fetchQuery, RelayEnvironmentProvider } from 'react-relay';
import type {
  GraphQLSingularResponse,
  OperationDescriptor,
} from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('./index', () => ({
  useCurrentDomain: () => ({ id: 'domain-1', name: 'default' }),
}));

const DOMAIN = { type: 'domain', id: 'domain-1' } as const;
const OTHER_DOMAIN = { type: 'domain', id: 'domain-2' } as const;
const PUBLIC = { type: 'public' } as const;

type MockEnvironment = ReturnType<typeof createMockEnvironment>;
type JotaiStore = ReturnType<typeof createStore>;
type Doc = Record<string, unknown>;

// What the server holds per fragment name, so an update response can echo the result of a `set` and `unset`.
let stored: Record<string, Doc> = {};
let userFragmentReads = 0;

const fragmentOf = (name: string, settings: Doc) => ({
  id: `fragid-${name}`,
  entityId: `frag-${name}`,
  name,
  settings,
});

/**
 * Answers what the USER write looks up before it writes: the signed-in user,
 * then the user's `userConfig` fragment (`'none'`: the user has none yet).
 */
const installUserLookup = (
  environment: MockEnvironment,
  userFragment: 'exists' | 'none',
) => {
  const makeResolver =
    () =>
    (operation: OperationDescriptor): GraphQLSingularResponse | null => {
      const { name } = operation.request.node.params;
      const { scope } = operation.request.variables as {
        scope?: { userId?: string };
      };
      if (name === 'useAppConfigMyUserQuery') {
        environment.mock.queueOperationResolver(makeResolver());
        return { data: { myUser: { id: 'user-node', entityId: 'user-1' } } };
      }
      if (name === 'useAppConfigScopedQuery' && scope?.userId === 'user-1') {
        userFragmentReads += 1;
        environment.mock.queueOperationResolver(makeResolver());
        return {
          data: {
            fragments: {
              items:
                userFragment === 'exists'
                  ? [fragmentOf('userConfig', { x: 1 })]
                  : [],
            },
          },
        };
      }
      return null;
    };
  environment.mock.queueOperationResolver(makeResolver());
};

// A fresh module per test: the write queue and the atom are module state.
const loadHooks = async () => {
  vi.resetModules();
  return import('./useAppConfig');
};

const operationsNamed = (environment: MockEnvironment, name: string) =>
  environment.mock
    .getAllOperations()
    .filter((op) => op.request.node.params.name === name);

const waitForOperation = async (environment: MockEnvironment, name: string) => {
  await waitFor(() =>
    expect(operationsNamed(environment, name).length).toBeGreaterThan(0),
  );
  return operationsNamed(environment, name)[0];
};

const wrapperFor = (environment: MockEnvironment, store: JotaiStore) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>{children}</Suspense>
      </RelayEnvironmentProvider>
    </Provider>
  );
  return Wrapper;
};

const setup = async (userFragment: 'exists' | 'none' = 'exists') => {
  stored = {};
  userFragmentReads = 0;
  const environment = createMockEnvironment();
  installUserLookup(environment, userFragment);
  return {
    hooks: await loadHooks(),
    environment,
    store: createStore(),
  };
};
type Setup = Awaited<ReturnType<typeof setup>>;

const readOperationName = (scope: AppConfigScope) =>
  scope.type === 'public'
    ? 'useAppConfigPublicQuery'
    : 'useAppConfigScopedQuery';

const fragmentsPayload = (answer: Record<string, Doc | null>) => ({
  fragments: {
    items: Object.entries(answer).flatMap(([name, settings]) =>
      settings ? [fragmentOf(name, settings)] : [],
    ),
  },
});

/** Mounts `useScopedAppConfig` and answers its read (`'denied'`: a field error). */
const mountScoped = async (
  { hooks, environment, store }: Setup,
  scope: AppConfigScope,
  answer: Record<string, Doc | null> | 'denied',
) => {
  const names = answer === 'denied' ? ['domainConfig'] : Object.keys(answer);
  if (answer !== 'denied') {
    for (const [name, doc] of Object.entries(answer))
      if (doc) stored[name] = doc;
  }
  const { result } = renderHook(
    () => hooks.useScopedAppConfig(scope, names as any),
    { wrapper: wrapperFor(environment, store) },
  );
  const read = await waitForOperation(environment, readOperationName(scope));
  const payload =
    answer === 'denied'
      ? {
          data: { fragments: null },
          errors: [{ message: 'denied', path: ['fragments'] }],
        }
      : { data: fragmentsPayload(answer) };
  act(() => {
    environment.mock.resolve(read, payload as any);
  });
  await waitFor(() => expect(result.current).not.toBeNull());
  return { result, read };
};

const WRITES = {
  update: {
    operation: 'useAppConfigUpdateMutation',
    field: 'updateAppConfigFragment',
  },
  create: {
    operation: 'useAppConfigCreateMutation',
    field: 'createAppConfigFragment',
  },
  publicCreate: {
    operation: 'useAppConfigPublicCreateMutation',
    field: 'adminCreateAppConfigFragment',
  },
} as const;

/** Answers the next fragment write of `kind` with the document it sent. */
const answerWrite = async (
  environment: MockEnvironment,
  kind: keyof typeof WRITES,
) => {
  const write = await waitForOperation(environment, WRITES[kind].operation);
  const variables = write.request.variables as {
    id?: string;
    input: {
      name?: string;
      settings?: Doc;
      set?: Doc;
      unset?: Array<string>;
    };
  };
  const name = variables.input.name ?? variables.id?.replace('frag-', '') ?? '';
  const next = variables.input.settings ?? {
    ...(stored[name] ?? {}),
    ...variables.input.set,
  };
  for (const key of variables.input.unset ?? []) delete next[key];
  stored[name] = next;
  act(() => {
    environment.mock.resolve(write, {
      data: { [WRITES[kind].field]: fragmentOf(name, next) },
    });
  });
  return variables;
};

describe('useScopedAppConfig', () => {
  it('reads one scope and returns each requested document', async () => {
    const ctx = await setup();
    const { read, result } = await mountScoped(ctx, DOMAIN, {
      domainConfig: { settings: { a: 1 } },
    });
    expect(read.request.variables).toEqual({
      scope: { domainId: 'domain-1' },
      limit: 100,
    });
    expect(result.current.scopedAppConfig).toEqual({
      domainConfig: { settings: { a: 1 } },
    });
  });

  it('reads the public scope through the admin fragment search', async () => {
    const ctx = await setup();
    const { read, result } = await mountScoped(ctx, PUBLIC, {
      publicConfigByDomain: { default: { a: 1 } },
    });
    expect(read.request.variables).toEqual({ limit: 100 });
    expect(result.current.scopedAppConfig).toEqual({
      publicConfigByDomain: { default: { a: 1 } },
    });
  });

  it('returns undefined for an unreadable scope and refuses to write it', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, DOMAIN, 'denied');
    expect(result.current.scopedAppConfig).toBeUndefined();
    await expect(
      result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'settings',
        value: {},
      }),
    ).rejects.toThrow('domain could not be read');
    expect(
      operationsNamed(ctx.environment, 'useAppConfigUpdateMutation'),
    ).toHaveLength(0);
    expect(
      operationsNamed(ctx.environment, 'useAppConfigCreateMutation'),
    ).toHaveLength(0);
  });

  it('writes on the read document, keeping the other keys', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, OTHER_DOMAIN, {
      domainConfig: { announcement: { title: 'x' }, settings: { a: 1 } },
    });
    let written: unknown;
    await act(async () => {
      const pending = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: ['settings', 'b'],
        value: (current: unknown) => (current ?? 0) as number,
      });
      const sent = await answerWrite(ctx.environment, 'update');
      expect(sent).toEqual({
        id: 'frag-domainConfig',
        input: { set: { settings: { a: 1, b: 0 } } },
      });
      written = await pending;
    });
    expect(written).toEqual({
      domainConfig: {
        announcement: { title: 'x' },
        settings: { a: 1, b: 0 },
      },
    });
    expect(result.current.scopedAppConfig?.domainConfig).toEqual({
      announcement: { title: 'x' },
      settings: { a: 1, b: 0 },
    });
  });

  it('builds a second write on the first one’s response', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, OTHER_DOMAIN, {
      domainConfig: {},
    });
    await act(async () => {
      const first = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'a',
        value: 1,
      });
      const second = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'b',
        value: 2,
      });
      await answerWrite(ctx.environment, 'update');
      await first;
      await waitFor(() =>
        expect(
          operationsNamed(ctx.environment, 'useAppConfigUpdateMutation'),
        ).toHaveLength(1),
      );
      const sent = await answerWrite(ctx.environment, 'update');
      expect(sent.input.set).toEqual({ b: 2 });
      await second;
    });
  });

  it('creates the fragment of a name the scope has none for, then reads again', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, OTHER_DOMAIN, {
      domainConfig: null,
    });
    await act(async () => {
      const pending = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'a',
        value: 1,
      });
      const sent = await answerWrite(ctx.environment, 'create');
      expect(sent).toEqual({
        input: {
          scope: { domainId: 'domain-2' },
          name: 'domainConfig',
          settings: { a: 1 },
        },
      });
      const again = await waitForOperation(
        ctx.environment,
        'useAppConfigScopedQuery',
      );
      ctx.environment.mock.resolve(again, {
        data: fragmentsPayload({ domainConfig: { a: 1 } }),
      });
      await pending;
    });
    expect(result.current.scopedAppConfig?.domainConfig).toEqual({ a: 1 });
  });

  it('creates a public fragment through the admin mutation', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, PUBLIC, {
      publicConfigByDomain: null,
    });
    await act(async () => {
      const pending = result.current.upsertScopedAppConfig({
        configName: 'publicConfigByDomain',
        subKey: ['default', 'a'],
        value: 1,
      });
      const sent = await answerWrite(ctx.environment, 'publicCreate');
      expect(sent).toEqual({
        input: {
          name: 'publicConfigByDomain',
          settings: { default: { a: 1 } },
        },
      });
      const again = await waitForOperation(
        ctx.environment,
        'useAppConfigPublicQuery',
      );
      ctx.environment.mock.resolve(again, {
        data: fragmentsPayload({
          publicConfigByDomain: { default: { a: 1 } },
        }),
      });
      await pending;
    });
  });

  it('reads again when a read that started during the write lands after it', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, OTHER_DOMAIN, {
      domainConfig: { a: 0 },
    });
    await act(async () => {
      const pending = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'a',
        value: 1,
      });
      await waitForOperation(ctx.environment, 'useAppConfigUpdateMutation');
      // Another reader fetches the same documents while the mutation is in flight.
      fetchQuery(ctx.environment, scopedQueryNode, {
        scope: { domainId: 'domain-2' },
        limit: 100,
      }).subscribe({});
      const lateRead = await waitForOperation(
        ctx.environment,
        'useAppConfigScopedQuery',
      );
      await answerWrite(ctx.environment, 'update');
      ctx.environment.mock.resolve(lateRead, {
        data: fragmentsPayload({ domainConfig: { a: 0 } }),
      });
      const again = await waitForOperation(
        ctx.environment,
        'useAppConfigScopedQuery',
      );
      ctx.environment.mock.resolve(again, {
        data: fragmentsPayload({ domainConfig: { a: 1 } }),
      });
      await pending;
    });
    expect(result.current.scopedAppConfig?.domainConfig).toEqual({ a: 1 });
  });

  it('rejects a name it was not called with', async () => {
    const ctx = await setup();
    const { result } = await mountScoped(ctx, PUBLIC, {
      publicConfigByDomain: {},
    });
    await expect(
      result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: 'a',
        value: 1,
      }),
    ).rejects.toThrow('domainConfig was not requested');
  });

  it.each([
    ['PUBLIC', PUBLIC, 'publicConfigByDomain', 1],
    ['the signed-in domain', DOMAIN, 'domainConfig', 1],
    ['another domain', OTHER_DOMAIN, 'domainConfig', 0],
  ] as const)(
    'reloads myAppConfigState after a write to %s only when it is the user’s own',
    async (_label, scope, configName, reloads) => {
      const ctx = await setup();
      const { result } = await mountScoped(ctx, scope, { [configName]: {} });
      await act(async () => {
        const pending = result.current.upsertScopedAppConfig({
          configName,
          subKey: 'a',
          value: 1,
        });
        await answerWrite(ctx.environment, 'update');
        await pending;
      });
      expect(
        operationsNamed(ctx.environment, 'useAppConfigLoadQuery'),
      ).toHaveLength(reloads);
    },
  );
});

describe('myAppConfigState', () => {
  const answer = (userConfig: Doc | null) => ({
    items: [
      { name: 'publicConfigByDomain', settings: { default: { t: 'p' } } },
      { name: 'domainConfig', settings: { settings: { s: 1 } } },
      { name: 'userConfig', settings: userConfig },
    ],
  });

  it('reads userConfig, domainConfig and publicConfigByDomain from the stored answer', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ themeFamily: 'dark' }));
    const wrapper = wrapperFor(environment, store);
    expect(
      renderHook(() => hooks.useMyAppConfig('userConfig', 'themeFamily'), {
        wrapper,
      }).result.current[0],
    ).toBe('dark');
    const domain = renderHook(
      () => hooks.useMyAppConfig('domainConfig', 'settings'),
      { wrapper },
    ).result.current;
    expect(domain[0]).toEqual({ s: 1 });
    expect(domain[1]).toBeUndefined();
    expect(domain[3]).toBe('loaded');
    expect(
      renderHook(
        () => hooks.useMyAppConfig('publicConfigByDomain', ['default', 't']),
        { wrapper },
      ).result.current[0],
    ).toBe('p');
  });

  it('writes the merged userConfig with the change to the fragment of the user', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ dashboard: { a: [1] }, x: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const pending = result.current[1]((current) => (current ?? 0) + 1);
      const sent = await answerWrite(environment, 'update');
      expect(sent).toEqual({
        id: 'frag-userConfig',
        input: { set: { x: 2 } },
      });
      await pending;
    });
    expect(result.current[0]).toBe(2);
  });

  it('creates the userConfig fragment on the first write of a user that has none', async () => {
    const { hooks, environment, store } = await setup('none');
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const first = result.current[1](2);
      const sent = await answerWrite(environment, 'create');
      expect(sent).toEqual({
        input: {
          scope: { userId: 'user-1' },
          name: 'userConfig',
          settings: { x: 2 },
        },
      });
      await first;
      // The next write updates the fragment the first one created.
      const second = result.current[1](3);
      const update = await answerWrite(environment, 'update');
      expect(update.id).toBe('frag-userConfig');
      await second;
    });
  });

  it('shows the change at once and rolls it back when the write fails', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current[1](5);
    });
    expect(result.current[0]).toBe(5);
    await act(async () => {
      const write = await waitForOperation(
        environment,
        'useAppConfigUpdateMutation',
      );
      environment.mock.reject(write, new Error('boom'));
      await expect(pending).rejects.toThrow('boom');
    });
    expect(result.current[0]).toBe(1);
  });

  it('rolls back only what the failed write carried', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1, y: 1 }));
    const userConfig = () =>
      store.get(hooks.myAppConfigState).configs.userConfig;
    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 5);
      const first = hooks.sendMyUserConfig(store, environment);
      const write = await waitForOperation(
        environment,
        'useAppConfigUpdateMutation',
      );
      // Made while the first write is in flight: y is new, x is changed again.
      hooks.applyMyUserConfig(store, 'y', 7);
      const second = hooks.sendMyUserConfig(store, environment);
      environment.mock.reject(write, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
      expect(userConfig()).toEqual({ x: 1, y: 7 });
      const sent = await answerWrite(environment, 'update');
      expect(sent.input).toEqual({ set: { y: 7 } });
      await second;
    });
  });

  it('creates the userConfig fragment with only the keys the write changed', async () => {
    const { hooks, environment, store } = await setup('none');
    hooks.setMyAppConfigs(store, answer({ x: 1, fromDomain: 7 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      { wrapper: wrapperFor(environment, store) },
    );
    await act(async () => {
      const pending = result.current[1](2);
      const sent = await answerWrite(environment, 'create');
      expect(sent.input.settings).toEqual({ x: 2 });
      await pending;
    });
  });

  it('replaces the whole fragment on its own settings when a value is null', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1, fromDomain: 7 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number | null>('userConfig', 'y'),
      { wrapper: wrapperFor(environment, store) },
    );
    await act(async () => {
      const pending = result.current[1](null as never);
      const sent = await answerWrite(environment, 'update');
      expect(sent.input).toEqual({ settings: { x: 1, y: null } });
      await pending;
    });
  });

  it('reads the fragment of the user again after a failed write', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 5);
      const first = hooks.sendMyUserConfig(store, environment);
      const write = await waitForOperation(
        environment,
        'useAppConfigUpdateMutation',
      );
      environment.mock.reject(write, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
      expect(userFragmentReads).toBe(1);
      hooks.applyMyUserConfig(store, 'x', 6);
      const second = hooks.sendMyUserConfig(store, environment);
      await answerWrite(environment, 'update');
      await second;
    });
    expect(userFragmentReads).toBe(2);
  });

  it('keeps a later change to the key a failed write carried', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 5);
      const first = hooks.sendMyUserConfig(store, environment);
      const write = await waitForOperation(
        environment,
        'useAppConfigUpdateMutation',
      );
      hooks.applyMyUserConfig(store, 'x', 6);
      const second = hooks.sendMyUserConfig(store, environment);
      environment.mock.reject(write, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
      const sent = await answerWrite(environment, 'update');
      expect(sent.input).toEqual({ set: { x: 6 } });
      await second;
    });
  });

  it('keeps a change not sent yet when it reloads', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    hooks.applyMyUserConfig(store, 'x', 2);
    const pending = hooks.loadMyAppConfig(store, environment);
    const read = await waitForOperation(environment, 'useAppConfigLoadQuery');
    environment.mock.resolve(read, {
      data: { myAppConfigs: answer({ x: 1, z: 3 }) },
    });
    await pending;
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      x: 2,
      z: 3,
    });
  });

  it.each([
    ['before sign-in', undefined],
    ['after a failed first read', null],
  ] as const)('refuses to write %s', async (_label, value) => {
    const { hooks, environment, store } = await setup();
    if (value === null) hooks.setMyAppConfigs(store, null);
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await expect(result.current[1](1)).rejects.toThrow('not written');
    await expect(result.current[2]()).rejects.toThrow('not written');
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });

  it('keeps an earlier answer as the base when a later read fails', async () => {
    const { hooks, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 1 }));
    hooks.setMyAppConfigs(store, null);
    expect(store.get(hooks.myAppConfigState)).toMatchObject({
      status: 'loaded',
      configs: { userConfig: { x: 1 } },
    });
  });

  it('marks a failed first load', async () => {
    const { hooks, environment, store } = await setup();
    const pending = hooks.loadMyAppConfig(store, environment);
    const read = await waitForOperation(environment, 'useAppConfigLoadQuery');
    expect(read.request.variables).toEqual({
      input: {
        names: [
          'publicConfig',
          'publicConfigByDomain',
          'domainConfig',
          'userConfig',
        ],
      },
    });
    environment.mock.reject(read, new Error('down'));
    await pending;
    expect(store.get(hooks.myAppConfigState).status).toBe('failed');
  });

  it('folds the loads asked for while one runs into one later load', async () => {
    const { hooks, environment, store } = await setup();
    const first = hooks.loadMyAppConfig(store, environment);
    const second = hooks.loadMyAppConfig(store, environment);
    const third = hooks.loadMyAppConfig(store, environment);
    expect(second).toBe(third);
    const read = await waitForOperation(environment, 'useAppConfigLoadQuery');
    environment.mock.resolve(read, {
      data: { myAppConfigs: answer({ x: 1 }) },
    });
    await first;
    await waitFor(() =>
      expect(
        operationsNamed(environment, 'useAppConfigLoadQuery'),
      ).toHaveLength(1),
    );
    const again = operationsNamed(environment, 'useAppConfigLoadQuery')[0];
    environment.mock.resolve(again, {
      data: { myAppConfigs: answer({ x: 2 }) },
    });
    await second;
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      x: 2,
    });
  });

  it('reset removes the key from the USER document, then reloads the domain default', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 9, y: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const pending = result.current[2]();
      const sent = await answerWrite(environment, 'update');
      expect(sent.input).toEqual({ unset: ['x'] });
      const reload = await waitForOperation(
        environment,
        'useAppConfigLoadQuery',
      );
      environment.mock.resolve(reload, {
        data: { myAppConfigs: answer({ x: 3, y: 1 }) },
      });
      await pending;
    });
    expect(result.current[0]).toBe(3);
  });

  it('queues the reload after a scoped write behind a pending set', async () => {
    const ctx = await setup();
    ctx.hooks.setMyAppConfigs(ctx.store, answer({ x: 1 }));
    const { result: scoped } = await mountScoped(ctx, PUBLIC, {
      publicConfigByDomain: {},
    });
    const { result: my } = renderHook(
      () => ctx.hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(ctx.environment, ctx.store),
      },
    );
    await act(async () => {
      const set = my.current[1](2);
      const write = scoped.current.upsertScopedAppConfig({
        configName: 'publicConfigByDomain',
        subKey: 'a',
        value: 1,
      });
      await answerWrite(ctx.environment, 'update');
      await answerWrite(ctx.environment, 'update');
      await Promise.all([set, write]);
      const reload = await waitForOperation(
        ctx.environment,
        'useAppConfigLoadQuery',
      );
      ctx.environment.mock.resolve(reload, {
        data: { myAppConfigs: answer({ x: 2 }) },
      });
    });
    await waitFor(() => expect(my.current[0]).toBe(2));
  });

  it('sends a change made during a reset after its reload', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, answer({ x: 9 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const reset = result.current[2]();
      hooks.applyMyUserConfig(store, 'y', 5);
      const set = hooks.sendMyUserConfig(store, environment);
      const resetWrite = await answerWrite(environment, 'update');
      // The reset's write already carries y: the atom held it when the write was sent.
      expect(resetWrite.input).toEqual({ set: { y: 5 }, unset: ['x'] });
      const reload = await waitForOperation(
        environment,
        'useAppConfigLoadQuery',
      );
      expect(
        operationsNamed(environment, 'useAppConfigUpdateMutation'),
      ).toHaveLength(0);
      environment.mock.resolve(reload, {
        data: { myAppConfigs: answer({ x: 3, y: 5 }) },
      });
      await reset;
      await set;
    });
    // y was confirmed by the reset's write, so nothing is sent again.
    expect(
      operationsNamed(environment, 'useAppConfigUpdateMutation'),
    ).toHaveLength(0);
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      x: 3,
      y: 5,
    });
  });
});
