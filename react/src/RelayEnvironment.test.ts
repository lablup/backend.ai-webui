/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  createRelayEnvironment,
  RelayEnvironment,
  subscribeRelayEnvironment,
} from './RelayEnvironment';
import MyUserQuery, {
  type loginSessionAuthMyUserQuery,
} from './__generated__/loginSessionAuthMyUserQuery.graphql';
import {
  createOperationDescriptor,
  fetchQuery,
  getRequest,
  type FetchFunction,
} from 'relay-runtime';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const operationOf = (recentProjectName: string) =>
  createOperationDescriptor(getRequest(MyUserQuery), {
    recentProjectName,
    hasRecentProject: true,
    needsAccessKey: false,
  });

const responseOf = (email: string) => ({
  data: {
    myUserV2: {
      id: `user-${email}`,
      entityId: email,
      basicInfo: { email, fullName: email },
      organization: { domainName: 'default', role: 'USER' },
      domain: null,
      recentProject: { edges: [] },
      defaultProject: { edges: [] },
      fallbackProject: { edges: [] },
    },
    myAppConfigs: [],
  },
});

const MINUTE = 60 * 1000;

describe('released query results', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Runs a query as a page does: retained while mounted, released after. */
  const visit = async (
    environment: ReturnType<typeof createRelayEnvironment>,
    name: string,
  ) => {
    const operation = operationOf(name);
    const retained = environment.retain(operation);
    const done = environment.execute({ operation }).toPromise();
    await vi.runAllTimersAsync();
    await done;
    retained.dispose();
    await vi.runAllTimersAsync();
  };
  const statusOf = (
    environment: ReturnType<typeof createRelayEnvironment>,
    name: string,
  ) => environment.check(operationOf(name)).status;

  const newEnvironment = () =>
    createRelayEnvironment(
      (async () => responseOf('a@example.com')) as unknown as FetchFunction,
      null,
    );

  it('are still available after a page with many queries', async () => {
    const environment = newEnvironment();
    await visit(environment, 'users');
    for (let i = 0; i < 60; i++) await visit(environment, `panel-${i}`);
    expect(statusOf(environment, 'users')).toBe('available');
  });

  it('are still available after their page stayed open for a long time', async () => {
    const environment = newEnvironment();
    const operation = operationOf('users');
    const mounted = environment.retain(operation);
    const done = environment.execute({ operation }).toPromise();
    await vi.runAllTimersAsync();
    await done;
    vi.advanceTimersByTime(30 * MINUTE);
    mounted.dispose();
    await visit(environment, 'sessions');
    expect(statusOf(environment, 'users')).toBe('available');
  });
});

describe('RelayEnvironment at a sign-in', () => {
  const clientOf = (email: string) =>
    ({
      newSignedRequest: () => ({}),
      _wrapWithPromise: async () => responseOf(email),
      isManagerVersionCompatibleWith: () => true,
    }) as unknown as NonNullable<typeof globalThis.backendaiclient>;

  const requestAs = async (client: ReturnType<typeof clientOf>) => {
    globalThis.backendaiclient = client;
    await fetchQuery<loginSessionAuthMyUserQuery>(
      RelayEnvironment,
      MyUserQuery,
      {
        recentProjectName: 'default',
        hasRecentProject: true,
        needsAccessKey: false,
      },
    ).toPromise();
  };
  const connect = () =>
    document.dispatchEvent(new CustomEvent('backend-ai-connected'));
  const storedText = () =>
    JSON.stringify(RelayEnvironment.getStore().getSource().toJSON());

  // Leaves no client of an earlier test in the module's environment.
  afterEach(() => {
    globalThis.backendaiclient = undefined;
    connect();
  });

  it('keeps the store of the first sign-in', async () => {
    const before = RelayEnvironment;
    await requestAs(clientOf('a@example.com'));
    connect();
    expect(RelayEnvironment).toBe(before);
    expect(storedText()).toContain('a@example.com');
  });

  it('drops the results of the account that was signed in before', async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeRelayEnvironment(listener);
    await requestAs(clientOf('a@example.com'));
    connect();
    await requestAs(clientOf('b@example.com'));
    connect();
    unsubscribe();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(storedText()).not.toContain('a@example.com');
  });

  it('drops the results of a sign-in that failed half way', async () => {
    await requestAs(clientOf('failed@example.com'));
    await requestAs(clientOf('b@example.com'));
    connect();
    expect(storedText()).not.toContain('failed@example.com');
  });
});
