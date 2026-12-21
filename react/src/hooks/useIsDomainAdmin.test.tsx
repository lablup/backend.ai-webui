/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  fetchIsDomainAdmin,
  holdsDomainAdmin,
  useEffectiveUserRole,
  useIsDomainAdmin,
  type DomainAdminPermissions,
} from './useIsDomainAdmin';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { Suspense, type ReactNode } from 'react';
import { createMockEnvironment } from 'relay-test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let mockClient: { is_superadmin: boolean; user_uuid: string } = {
  is_superadmin: false,
  user_uuid: 'user-1',
};
let mockDomainId = 'domain-1';
let mockRole: string | null = 'user';
let mockEnvironment = createMockEnvironment();

vi.mock('./index', () => ({
  useSuspendedBackendaiClient: () => mockClient,
  useCurrentDomain: () => ({ name: 'default', id: mockDomainId }),
}));
vi.mock('./backendai', () => ({ useCurrentUserRole: () => mockRole }));
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useRelayEnvironment: () => mockEnvironment,
}));

const granted = (
  permissions: ReadonlyArray<'UPDATE'>,
): DomainAdminPermissions => ({
  ok: true,
  value: { items: [{ permissions }] },
});

describe('holdsDomainAdmin', () => {
  it('is true when the domain scope answers a permission bit', () => {
    expect(holdsDomainAdmin(granted(['UPDATE']))).toBe(true);
  });

  it('is false when no bit is held', () => {
    expect(holdsDomainAdmin(granted([]))).toBe(false);
  });

  it('is false when the query failed or has no result', () => {
    expect(holdsDomainAdmin({ ok: false, errors: [new Error('x')] })).toBe(
      false,
    );
    expect(holdsDomainAdmin(undefined)).toBe(false);
  });
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    <Suspense fallback={null}>{children}</Suspense>
  </QueryClientProvider>
);

const answerOperation = (permissions: ReadonlyArray<string>) => {
  const operation = mockEnvironment.mock.getMostRecentOperation();
  mockEnvironment.mock.resolve(operation, {
    data: {
      domainAdminPermissions: { items: [{ permissions }] },
    },
  });
};

describe('useIsDomainAdmin', () => {
  beforeEach(() => {
    mockClient = { is_superadmin: false, user_uuid: 'user-1' };
    mockDomainId = 'domain-1';
    mockRole = 'user';
    mockEnvironment = createMockEnvironment();
  });

  it('is true when the domain scope answers a permission bit', async () => {
    const { result } = renderHook(() => useIsDomainAdmin(), { wrapper });
    await waitFor(() =>
      expect(mockEnvironment.mock.getAllOperations()).toHaveLength(1),
    );
    answerOperation(['UPDATE']);
    await waitFor(() => expect(result.current).toBe(true));
  });

  it('is false, without a query, for a superadmin', async () => {
    mockClient = { is_superadmin: true, user_uuid: 'user-1' };
    const { result } = renderHook(() => useIsDomainAdmin(), { wrapper });
    await waitFor(() => expect(result.current).toBe(false));
    expect(mockEnvironment.mock.getAllOperations()).toHaveLength(0);
  });

  it('is false, without a query, when the domain id is empty', async () => {
    mockDomainId = '';
    const { result } = renderHook(() => useIsDomainAdmin(), { wrapper });
    await waitFor(() => expect(result.current).toBe(false));
    expect(mockEnvironment.mock.getAllOperations()).toHaveLength(0);
  });

  it('is false, not an error, when the request fails', async () => {
    const { result } = renderHook(() => useIsDomainAdmin(), { wrapper });
    await waitFor(() =>
      expect(mockEnvironment.mock.getAllOperations()).toHaveLength(1),
    );
    mockEnvironment.mock.rejectMostRecentOperation(new Error('502'));
    await waitFor(() => expect(result.current).toBe(false));
  });
});

describe('useIsDomainAdmin failure', () => {
  it('does not keep a failed read: the next mount asks again', async () => {
    mockClient = { is_superadmin: false, user_uuid: 'user-1' };
    mockDomainId = 'domain-1';
    mockEnvironment = createMockEnvironment();
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const sharedWrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>
        <Suspense fallback={null}>{children}</Suspense>
      </QueryClientProvider>
    );
    const first = renderHook(() => useIsDomainAdmin(), {
      wrapper: sharedWrapper,
    });
    await waitFor(() =>
      expect(mockEnvironment.mock.getAllOperations()).toHaveLength(1),
    );
    mockEnvironment.mock.rejectMostRecentOperation(new Error('502'));
    await waitFor(() => expect(first.result.current).toBe(false));
    first.unmount();
    // react-query keeps a suspense query fresh for at least one second.
    await new Promise((resolve) => setTimeout(resolve, 1100));

    const second = renderHook(() => useIsDomainAdmin(), {
      wrapper: sharedWrapper,
    });
    await waitFor(() =>
      expect(mockEnvironment.mock.getAllOperations()).toHaveLength(1),
    );
    answerOperation(['UPDATE']);
    await waitFor(() => expect(second.result.current).toBe(true));
  });
});

describe('fetchIsDomainAdmin', () => {
  it('reads a failed request as not a domain admin', async () => {
    const environment = createMockEnvironment();
    const read = fetchIsDomainAdmin(environment, 'domain-1');
    environment.mock.rejectMostRecentOperation(new Error('500'));
    await expect(read).resolves.toBe(false);
  });
});

describe('useEffectiveUserRole', () => {
  beforeEach(() => {
    mockClient = { is_superadmin: false, user_uuid: 'user-1' };
    mockDomainId = 'domain-1';
    mockEnvironment = createMockEnvironment();
  });

  const roleOf = async (role: string | null, bit: boolean) => {
    mockRole = role;
    const { result } = renderHook(() => useEffectiveUserRole(), { wrapper });
    await waitFor(() =>
      expect(mockEnvironment.mock.getAllOperations()).toHaveLength(1),
    );
    answerOperation(bit ? ['UPDATE'] : []);
    await waitFor(() => expect(result.current).not.toBeNull());
    return result.current;
  };

  it('keeps superadmin and monitor as the account role', async () => {
    expect(await roleOf('superadmin', false)).toBe('superadmin');
    mockEnvironment = createMockEnvironment();
    expect(await roleOf('monitor', true)).toBe('monitor');
  });

  it('reads admin only for a holder of the domain scope_admin', async () => {
    expect(await roleOf('user', true)).toBe('admin');
  });

  it('reads an ADMIN account without the permission as user', async () => {
    expect(await roleOf('admin', false)).toBe('user');
  });
});
