/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { ScopedAuditLogQuery as ScopedAuditLogQueryType } from '../__generated__/ScopedAuditLogQuery.graphql';
import type { UserRole } from '../helper/userRole';
import ScopedAuditLog, {
  ScopedAuditLogProps,
  ScopedAuditLogQuery,
} from './ScopedAuditLog';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { loadQuery, RelayEnvironmentProvider } from 'react-relay';
import type { GraphQLSingularResponse } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { VIEWER_ID } = vi.hoisted(() => ({
  VIEWER_ID: '22222222-2222-4222-8222-222222222222',
}));

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

let mockRole: UserRole = 'user';
vi.mock('../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => mockRole,
}));
// The role value of the account, which must not decide the domain scope.
vi.mock('../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/backendai')>()),
  useCurrentUserRole: () => 'admin',
  useCurrentUserInfo: () => [{ uuid: VIEWER_ID, email: 'viewer@example.com' }],
}));
vi.mock('./AutoUpdateFetchKeyButton', () => ({
  default: ({ onChange }: { onChange: (key: string) => void }) => (
    <button type="button" onClick={() => onChange('next')}>
      refresh
    </button>
  ),
}));

const REQUESTER_ID = '11111111-1111-4111-8111-111111111111';

const renderAuditLog = (
  targetScope: ScopedAuditLogProps['targetScope'],
  {
    requesterIds = [REQUESTER_ID],
    isSearchRejected = false,
    isSessionExpired = false,
    email = 'requester@example.com',
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    }),
  }: {
    requesterIds?: string[];
    isSearchRejected?: boolean | 'once';
    isSessionExpired?: boolean;
    email?: string;
    queryClient?: QueryClient;
  } = {},
) => {
  const environment = createMockEnvironment();
  const userQueries: any[] = [];
  const resolve = (operation: any) => {
    if (
      operation.request.node.params.name === 'useScopedAuditLogUserEmailsQuery'
    ) {
      userQueries.push(operation.request.variables);
      // What the network layer throws for a 401.
      if (isSessionExpired) {
        return Object.assign(new Error('expired'), {
          name: 'AuthorizationError',
        });
      }
      if (
        isSearchRejected === true ||
        (isSearchRejected === 'once' && userQueries.length === 1)
      ) {
        return {
          data: null,
          errors: [{ message: 'Forbidden', path: ['scopedUsers'] }],
          extensions: {},
        };
      }
    }
    return MockPayloadGenerator.generate(operation, {
      AuditLogPage: () => ({
        items: requesterIds.map((triggeredBy) => ({
          id: `log-${triggeredBy}`,
          triggeredBy,
        })),
      }),
      User: () => ({
        entityId: REQUESTER_ID,
        email,
      }),
    });
  };
  const queryRef = loadQuery<ScopedAuditLogQueryType>(
    environment,
    ScopedAuditLogQuery,
    // Every declared variable: the mock matches the request by its variables.
    {
      target: { entity: { type: 'session', id: 'session-id' } },
      filter: null,
      limit: 10,
      offset: 0,
    },
  );
  // `loadQuery` starts before the resolver queue can see the operation, so the
  // page is resolved explicitly and the queue serves the user search.
  environment.mock.resolveMostRecentOperation(
    (operation) => resolve(operation) as GraphQLSingularResponse,
  );
  // One function each: the mock drops every queued copy of the one it used.
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  const { unmount } = render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <ErrorBoundary
          fallbackRender={({ error }) => <span>{(error as Error).name}</span>}
        >
          <Suspense fallback={null}>
            <ScopedAuditLog
              queryRef={queryRef}
              onReload={vi.fn()}
              targetScope={targetScope}
            />
          </Suspense>
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { userQueries, unmount };
};

const TARGET = { projectId: 'target-project', domainId: 'target-domain' };

describe('ScopedAuditLog requester search', () => {
  it.each([
    ['a domain admin', 'admin', TARGET, { domainIds: ['target-domain'] }],
    [
      'a domain admin without a domain',
      'admin',
      { projectId: 'target-project' },
      { projectIds: ['target-project'] },
    ],
    // The account role is `admin` here; the effective role is not.
    ['any other user', 'user', TARGET, { projectIds: ['target-project'] }],
  ] as const)('%s', async (_name, role, targetScope, userScope) => {
    mockRole = role;
    const { userQueries } = renderAuditLog(targetScope);

    expect(
      await screen.findByText(/requester@example\.com/),
    ).toBeInTheDocument();
    expect(userQueries).toEqual([
      expect.objectContaining({
        userScope,
        readScopedUsers: true,
        readAdminUsers: false,
      }),
    ]);
  });

  it.each(['superadmin', 'monitor'] as const)(
    'a %s reads adminUsers',
    async (role) => {
      mockRole = role;
      const { userQueries } = renderAuditLog(TARGET);

      expect(
        await screen.findByText(/requester@example\.com/),
      ).toBeInTheDocument();
      expect(userQueries).toEqual([
        expect.objectContaining({
          readAdminUsers: true,
          readScopedUsers: false,
        }),
      ]);
    },
  );

  it('shows a changed email when the log is opened again', async () => {
    mockRole = 'user';
    const queryClient = new QueryClient();
    const first = renderAuditLog(TARGET, { queryClient });
    expect(
      await screen.findByText(/requester@example\.com/),
    ).toBeInTheDocument();
    first.unmount();
    // A suspense query is fresh for a second at least.
    await new Promise((resolve) => setTimeout(resolve, 1100));

    renderAuditLog(TARGET, { queryClient, email: 'renamed@example.com' });

    // The cached email stays on screen while the new one is read.
    expect(
      await screen.findByText(/requester@example\.com/),
    ).toBeInTheDocument();
    expect(await screen.findByText(/renamed@example\.com/)).toBeInTheDocument();
  });

  it('asks a refused search again on refresh', async () => {
    mockRole = 'user';
    renderAuditLog(TARGET, { isSearchRejected: 'once' });
    expect(await screen.findByText(REQUESTER_ID)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));

    expect(
      await screen.findByText(/requester@example\.com/),
    ).toBeInTheDocument();
  });

  it('leaves an expired session to the error boundary', async () => {
    mockRole = 'user';
    renderAuditLog(TARGET, { isSessionExpired: true });

    expect(await screen.findByText('AuthorizationError')).toBeInTheDocument();
  });

  it.each([
    ['the target has no scope', {}, false, 0],
    ['the search is rejected', TARGET, true, 1],
  ])(
    'shows only the own email when %s',
    async (_name, targetScope, isSearchRejected, searchCount) => {
      mockRole = 'user';
      const { userQueries } = renderAuditLog(targetScope, {
        requesterIds: [VIEWER_ID, REQUESTER_ID],
        isSearchRejected,
      });

      expect(
        await screen.findByText(/viewer@example\.com/),
      ).toBeInTheDocument();
      expect(screen.getByText(REQUESTER_ID)).toBeInTheDocument();
      expect(
        screen.queryByText(/requester@example\.com/),
      ).not.toBeInTheDocument();
      expect(userQueries).toHaveLength(searchCount);
    },
  );
});
