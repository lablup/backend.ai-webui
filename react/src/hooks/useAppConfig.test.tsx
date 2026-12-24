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
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('./index', () => ({
  useCurrentDomain: () => ({ id: 'domain-1', name: 'default' }),
}));

const DOMAIN = { type: 'domain', id: 'domain-1' } as const;
const OTHER_DOMAIN = { type: 'domain', id: 'domain-2' } as const;
const PUBLIC = { type: 'public' } as const;

// A fresh module per test: the write queue and the atom are module state.
const loadHooks = async () => {
  vi.resetModules();
  return import('./useAppConfig');
};

type MockEnvironment = ReturnType<typeof createMockEnvironment>;
type JotaiStore = ReturnType<typeof createStore>;
type Doc = Record<string, unknown>;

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

const setup = async () => ({
  hooks: await loadHooks(),
  environment: createMockEnvironment(),
  store: createStore(),
});
type Setup = Awaited<ReturnType<typeof setup>>;

/** Mounts `useScopedAppConfig` and answers its read (`'denied'`: a field error). */
const mountScoped = async (
  { hooks, environment, store }: Setup,
  scope: AppConfigScope,
  answer: Record<string, Doc | null> | 'denied',
) => {
  const names = answer === 'denied' ? ['domainConfig'] : Object.keys(answer);
  const { result } = renderHook(
    () => hooks.useScopedAppConfig(scope, names as any),
    { wrapper: wrapperFor(environment, store) },
  );
  const read = await waitForOperation(environment, 'useAppConfigScopedQuery');
  const payload =
    answer === 'denied'
      ? {
          data: { scopedAppConfigFragmentsByNames: null },
          errors: [
            { message: 'denied', path: ['scopedAppConfigFragmentsByNames'] },
          ],
        }
      : {
          data: {
            scopedAppConfigFragmentsByNames: Object.entries(answer).map(
              ([configName, config], index) =>
                config ? { id: `read-${index}`, configName, config } : null,
            ),
          },
        };
  act(() => {
    environment.mock.resolve(read, payload as any);
  });
  await waitFor(() => expect(result.current).not.toBeNull());
  return { result, read };
};

/** Answers the next mutation named `name` with the documents it sent. */
const answerUpsert = async (
  environment: MockEnvironment,
  name: 'useAppConfigUpsertMutation' | 'useAppConfigMyUpsertMutation',
) => {
  const upsert = await waitForOperation(environment, name);
  const sent = upsert.request.variables.input;
  const field =
    name === 'useAppConfigUpsertMutation'
      ? 'scopedAtomicBulkUpsertAppConfigFragments'
      : 'myAtomicBulkUpsertAppConfigFragments';
  act(() => {
    environment.mock.resolve(upsert, {
      data: {
        [field]: {
          items: sent.items.map(
            (item: { configName: string }, index: number) => ({
              id: `written-${item.configName}-${index}`,
              ...item,
            }),
          ),
        },
      },
    });
  });
  return sent;
};

describe('useScopedAppConfig', () => {
  it('reads one scope and returns each requested document', async () => {
    const ctx = await setup();
    const { read, result } = await mountScoped(ctx, DOMAIN, {
      domainConfig: { settings: { a: 1 } },
    });
    expect(read.request.variables).toEqual({
      scope: { scopeType: 'DOMAIN', scopeId: 'domain-1' },
      configNames: ['domainConfig'],
    });
    expect(result.current.scopedAppConfig).toEqual({
      domainConfig: { settings: { a: 1 } },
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
      operationsNamed(ctx.environment, 'useAppConfigUpsertMutation'),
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
      const sent = await answerUpsert(
        ctx.environment,
        'useAppConfigUpsertMutation',
      );
      expect(sent).toEqual({
        scope: { scopeType: 'DOMAIN', scopeId: 'domain-2' },
        items: [
          {
            configName: 'domainConfig',
            config: { announcement: { title: 'x' }, settings: { a: 1, b: 0 } },
          },
        ],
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
      domainConfig: null,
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
      await answerUpsert(ctx.environment, 'useAppConfigUpsertMutation');
      await first;
      await waitFor(() =>
        expect(
          operationsNamed(ctx.environment, 'useAppConfigUpsertMutation'),
        ).toHaveLength(1),
      );
      const sent = await answerUpsert(
        ctx.environment,
        'useAppConfigUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({ a: 1, b: 2 });
      await second;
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
      await waitForOperation(ctx.environment, 'useAppConfigUpsertMutation');
      // Another reader fetches the same documents while the mutation is in flight.
      fetchQuery(ctx.environment, scopedQueryNode, {
        scope: { scopeType: 'DOMAIN', scopeId: 'domain-2' },
        configNames: ['domainConfig'],
      }).subscribe({});
      const lateRead = await waitForOperation(
        ctx.environment,
        'useAppConfigScopedQuery',
      );
      await answerUpsert(ctx.environment, 'useAppConfigUpsertMutation');
      ctx.environment.mock.resolve(lateRead, {
        data: {
          scopedAppConfigFragmentsByNames: [
            { id: 'read-0', configName: 'domainConfig', config: { a: 0 } },
          ],
        },
      });
      const again = await waitForOperation(
        ctx.environment,
        'useAppConfigScopedQuery',
      );
      ctx.environment.mock.resolve(again, {
        data: {
          scopedAppConfigFragmentsByNames: [
            { id: 'read-0', configName: 'domainConfig', config: { a: 1 } },
          ],
        },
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
        await answerUpsert(ctx.environment, 'useAppConfigUpsertMutation');
        await pending;
      });
      expect(
        operationsNamed(ctx.environment, 'useAppConfigLoadQuery'),
      ).toHaveLength(reloads);
    },
  );
});

describe('myAppConfigState', () => {
  const rows = (userConfig: Doc | null) => [
    { configName: 'publicConfigByDomain', config: { default: { t: 'p' } } },
    { configName: 'domainConfig', config: { settings: { s: 1 } } },
    { configName: 'userConfig', config: userConfig },
  ];

  it('reads userConfig, domainConfig and publicConfigByDomain from the stored answer', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ themeFamily: 'dark' }));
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

  it('writes the merged userConfig with the change to the USER scope', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ dashboard: { a: [1] }, x: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const pending = result.current[1]((current) => (current ?? 0) + 1);
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent).toEqual({
        items: [
          { configName: 'userConfig', config: { dashboard: { a: [1] }, x: 2 } },
        ],
      });
      await pending;
    });
    expect(result.current[0]).toBe(2);
  });

  it('shows the change at once and rolls it back when the write fails', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 1 }));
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
      const upsert = await waitForOperation(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      environment.mock.reject(upsert, new Error('boom'));
      await expect(pending).rejects.toThrow('boom');
    });
    expect(result.current[0]).toBe(1);
  });

  it('rolls back only what the failed write carried', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 1, y: 1 }));
    const userConfig = () =>
      store.get(hooks.myAppConfigState).configs.userConfig;
    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 5);
      const first = hooks.sendMyUserConfig(store, environment);
      const upsert = await waitForOperation(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      // Made while the first write is in flight: y is new, x is changed again.
      hooks.applyMyUserConfig(store, 'y', 7);
      const second = hooks.sendMyUserConfig(store, environment);
      environment.mock.reject(upsert, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
      expect(userConfig()).toEqual({ x: 1, y: 7 });
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({ x: 1, y: 7 });
      await second;
    });
  });

  it('keeps a later change to the key a failed write carried', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 1 }));
    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 5);
      const first = hooks.sendMyUserConfig(store, environment);
      const upsert = await waitForOperation(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      hooks.applyMyUserConfig(store, 'x', 6);
      const second = hooks.sendMyUserConfig(store, environment);
      environment.mock.reject(upsert, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({ x: 6 });
      await second;
    });
  });

  it('keeps a change not sent yet when it reloads', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 1 }));
    hooks.applyMyUserConfig(store, 'x', 2);
    const pending = hooks.loadMyAppConfig(store, environment);
    const read = await waitForOperation(environment, 'useAppConfigLoadQuery');
    environment.mock.resolve(read, {
      data: { myAppConfigs: rows({ x: 1, z: 3 }) },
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
  ] as const)('refuses to write %s', async (_label, answer) => {
    const { hooks, environment, store } = await setup();
    if (answer === null) hooks.setMyAppConfigs(store, null);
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
    hooks.setMyAppConfigs(store, rows({ x: 1 }));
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
      configNames: ['publicConfigByDomain', 'domainConfig', 'userConfig'],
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
    environment.mock.resolve(read, { data: { myAppConfigs: rows({ x: 1 }) } });
    await first;
    await waitFor(() =>
      expect(
        operationsNamed(environment, 'useAppConfigLoadQuery'),
      ).toHaveLength(1),
    );
    const again = operationsNamed(environment, 'useAppConfigLoadQuery')[0];
    environment.mock.resolve(again, { data: { myAppConfigs: rows({ x: 2 }) } });
    await second;
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      x: 2,
    });
  });

  it('reset removes the key from the USER document, then reloads the domain default', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 9, y: 1 }));
    const { result } = renderHook(
      () => hooks.useMyAppConfig<number>('userConfig', 'x'),
      {
        wrapper: wrapperFor(environment, store),
      },
    );
    await act(async () => {
      const pending = result.current[2]();
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({ y: 1 });
      const reload = await waitForOperation(
        environment,
        'useAppConfigLoadQuery',
      );
      environment.mock.resolve(reload, {
        data: { myAppConfigs: rows({ x: 3, y: 1 }) },
      });
      await pending;
    });
    expect(result.current[0]).toBe(3);
  });

  it('queues the reload after a scoped write behind a pending set', async () => {
    const ctx = await setup();
    ctx.hooks.setMyAppConfigs(ctx.store, rows({ x: 1 }));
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
      await answerUpsert(ctx.environment, 'useAppConfigMyUpsertMutation');
      await answerUpsert(ctx.environment, 'useAppConfigUpsertMutation');
      await Promise.all([set, write]);
      const reload = await waitForOperation(
        ctx.environment,
        'useAppConfigLoadQuery',
      );
      ctx.environment.mock.resolve(reload, {
        data: { myAppConfigs: rows({ x: 2 }) },
      });
    });
    await waitFor(() => expect(my.current[0]).toBe(2));
  });

  it('sends a change made during a reset after its reload', async () => {
    const { hooks, environment, store } = await setup();
    hooks.setMyAppConfigs(store, rows({ x: 9 }));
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
      const resetWrite = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      // The reset's write already carries y: the atom held it when the write was sent.
      expect(resetWrite.items[0].config).toEqual({ y: 5 });
      const reload = await waitForOperation(
        environment,
        'useAppConfigLoadQuery',
      );
      expect(
        operationsNamed(environment, 'useAppConfigMyUpsertMutation'),
      ).toHaveLength(0);
      environment.mock.resolve(reload, {
        data: { myAppConfigs: rows({ x: 3, y: 5 }) },
      });
      await reset;
      await set;
    });
    // y was confirmed by the reset's write, so nothing is sent again.
    expect(
      operationsNamed(environment, 'useAppConfigMyUpsertMutation'),
    ).toHaveLength(0);
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      x: 3,
      y: 5,
    });
  });
});

describe('app config migrations', () => {
  // Test-only: version 1 is `{ size }`, version 2 is `{ width }`.
  const setupWithMigration = async () => {
    const ctx = await setup();
    const { APP_CONFIG_MIGRATIONS } =
      await import('../helper/appConfigMigrations');
    const migration = ({ size, ...rest }: any) => {
      if (size === undefined) throw new Error('no size');
      return { ...rest, width: size };
    };
    APP_CONFIG_MIGRATIONS.userConfig = { board: [migration] };
    APP_CONFIG_MIGRATIONS.domainConfig = { settings: [migration] };
    return ctx;
  };
  const mountBoard = ({ hooks, environment, store }: Setup, stored: Doc) => {
    hooks.setMyAppConfigs(store, [
      { configName: 'userConfig', config: stored },
    ]);
    return renderHook(() => hooks.useMyAppConfig<any>('userConfig', 'board'), {
      wrapper: wrapperFor(environment, store),
    }).result;
  };

  it('shows the converted value and stores it only with the next save of that sub-key', async () => {
    const ctx = await setupWithMigration();
    const { hooks, environment, store } = ctx;
    const result = mountBoard(ctx, { board: { size: 4 } });
    expect(result.current[0]).toEqual({ schemaVersion: 2, width: 4 });
    expect(environment.mock.getAllOperations()).toHaveLength(0);

    await act(async () => {
      hooks.applyMyUserConfig(store, 'x', 1);
      const other = hooks.sendMyUserConfig(store, environment);
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({ board: { size: 4 }, x: 1 });
      await other;
    });
    await act(async () => {
      const write = result.current[1]((board: Doc) => ({
        ...board,
        height: 2,
      }));
      const sent = await answerUpsert(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      expect(sent.items[0].config).toEqual({
        board: { schemaVersion: 2, width: 4, height: 2 },
        x: 1,
      });
      await write;
    });
  });

  it('goes back to the stored shape when the converting write fails', async () => {
    const ctx = await setupWithMigration();
    const result = mountBoard(ctx, { board: { size: 4 } });
    await act(async () => {
      const write = result.current[1]({ width: 9 });
      const upsert = await waitForOperation(
        ctx.environment,
        'useAppConfigMyUpsertMutation',
      );
      ctx.environment.mock.reject(upsert, new Error('boom'));
      await expect(write).rejects.toThrow('boom');
    });
    expect(
      ctx.store.get(ctx.hooks.myAppConfigState).configs.userConfig,
    ).toEqual({ board: { size: 4 } });
  });

  it('keeps a change made while a converting write fails in one shape', async () => {
    const ctx = await setupWithMigration();
    const { hooks, environment, store } = ctx;
    const result = mountBoard(ctx, { board: { size: 4 } });
    await act(async () => {
      const first = result.current[1]((board: Doc) => ({ ...board, a: 1 }));
      const upsert = await waitForOperation(
        environment,
        'useAppConfigMyUpsertMutation',
      );
      hooks.applyMyUserConfig(store, ['board', 'width'], 5);
      environment.mock.reject(upsert, new Error('boom'));
      await expect(first).rejects.toThrow('boom');
    });
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      board: { schemaVersion: 2, width: 5, a: 1 },
    });
  });

  it('does not replay an unsent change on a sub-key a newer WebUI saved', async () => {
    const ctx = await setupWithMigration();
    const { hooks, store } = ctx;
    mountBoard(ctx, { board: { size: 4 } });
    hooks.applyMyUserConfig(store, ['board', 'width'], 5);
    hooks.applyMyUserConfig(store, 'x', 1);
    const newer = { schemaVersion: 3, area: 16 };
    act(() =>
      hooks.setMyAppConfigs(store, [
        { configName: 'userConfig', config: { board: newer } },
      ]),
    );
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
      board: newer,
      x: 1,
    });
  });

  // The unsent change is `width: 5`; `color` was not touched here.
  const V1 = { size: 4, color: 'red' };
  const V2 = { schemaVersion: 2, width: 4, color: 'red' };
  it.each([
    ['an older copy', V2, { size: 9, color: 'blue' }, 'blue'],
    [
      'an older copy, over an older base',
      V1,
      { size: 4, color: 'blue' },
      'blue',
    ],
    [
      'a converted copy, over an older base',
      V1,
      { ...V2, color: 'blue' },
      'blue',
    ],
    ['no copy', V2, undefined, undefined],
    ['no copy, over an older base', V1, undefined, undefined],
    ['a copy that cannot be converted', V2, { color: 'blue' }, 'red'],
  ])(
    'replays an unsent change when the server holds %s',
    async (_name, confirmed, server, color) => {
      const ctx = await setupWithMigration();
      const { hooks, store } = ctx;
      mountBoard(ctx, { board: confirmed });
      hooks.applyMyUserConfig(store, ['board', 'width'], 5);
      act(() =>
        hooks.setMyAppConfigs(store, [
          { configName: 'userConfig', config: { board: server, other: V1 } },
        ]),
      );
      expect(store.get(hooks.myAppConfigState).configs.userConfig).toEqual({
        board: { schemaVersion: 2, width: 5, color },
        other: V1,
      });
    },
  );

  it.each([
    ['converted', V1],
    ['not converted', { broken: true }],
  ])(
    'replays an unsent removal of a sub-key that was %s',
    async (_name, stored) => {
      const ctx = await setupWithMigration();
      const { hooks, store } = ctx;
      mountBoard(ctx, { board: stored });
      hooks.applyMyUserConfig(store, 'board', undefined);
      act(() =>
        hooks.setMyAppConfigs(store, [
          { configName: 'userConfig', config: { board: stored } },
        ]),
      );
      expect(
        store.get(hooks.myAppConfigState).configs.userConfig,
      ).toStrictEqual({});
    },
  );

  it('creates nothing when an unsent removal of one key meets a removed sub-key', async () => {
    const ctx = await setupWithMigration();
    const { hooks, store } = ctx;
    mountBoard(ctx, { board: V2 });
    hooks.applyMyUserConfig(store, ['board', 'color'], undefined);
    act(() =>
      hooks.setMyAppConfigs(store, [{ configName: 'userConfig', config: {} }]),
    );
    expect(store.get(hooks.myAppConfigState).configs.userConfig).toStrictEqual(
      {},
    );
  });

  it.each([
    ['set', 1],
    ['reset', 2],
  ] as const)(
    'rejects a queued %s that a reload dropped for a newer sub-key',
    async (_name, index) => {
      const ctx = await setupWithMigration();
      const { hooks, environment, store } = ctx;
      const result = mountBoard(ctx, { board: { size: 4 } });
      const newer = { schemaVersion: 3, area: 16 };
      await act(async () => {
        const write = result.current[index]({ width: 5 });
        hooks.applyMyUserConfig(store, 'x', 1);
        const other = hooks.sendMyUserConfig(store, environment, 'x');
        hooks.setMyAppConfigs(store, [
          { configName: 'userConfig', config: { board: newer } },
        ]);
        const rejected = expect(write).rejects.toThrow('newer');
        const sent = await answerUpsert(
          environment,
          'useAppConfigMyUpsertMutation',
        );
        // The other sub-key's change is still stored, and its write succeeds.
        expect(sent.items[0].config).toEqual({ board: newer, x: 1 });
        await rejected;
        await other;
      });
    },
  );

  it('reads a sub-key it cannot convert as absent and keeps it stored', async () => {
    const ctx = await setupWithMigration();
    const result = mountBoard(ctx, { board: { broken: true } });
    expect(result.current[0]).toBeUndefined();
    expect(
      ctx.store.get(ctx.hooks.myAppConfigState).configs.userConfig,
    ).toEqual({ board: { broken: true } });
    expect(ctx.environment.mock.getAllOperations()).toHaveLength(0);
  });

  it('refuses to write a sub-key a newer WebUI saved', async () => {
    const ctx = await setupWithMigration();
    const newer = { schemaVersion: 3, area: 16 };
    const result = mountBoard(ctx, { board: newer });
    expect(result.current[0]).toEqual(newer);
    await expect(result.current[1]({ width: 1 })).rejects.toThrow('newer');
    await expect(result.current[2]()).rejects.toThrow('newer');
    expect(ctx.environment.mock.getAllOperations()).toHaveLength(0);
  });

  it('converts a scope’s documents on read and on write', async () => {
    const ctx = await setupWithMigration();
    const { result } = await mountScoped(ctx, OTHER_DOMAIN, {
      domainConfig: { settings: { size: 4 }, analytics: { a: 1 } },
    });
    expect(result.current.scopedAppConfig).toEqual({
      domainConfig: {
        settings: { schemaVersion: 2, width: 4 },
        analytics: { a: 1 },
      },
    });
    await act(async () => {
      const write = result.current.upsertScopedAppConfig({
        configName: 'domainConfig',
        subKey: ['settings', 'height'],
        value: 2,
      });
      const sent = await answerUpsert(
        ctx.environment,
        'useAppConfigUpsertMutation',
      );
      expect(sent.items).toEqual([
        {
          configName: 'domainConfig',
          config: {
            settings: { schemaVersion: 2, width: 4, height: 2 },
            analytics: { a: 1 },
          },
        },
      ]);
      await write;
    });
  });
});
