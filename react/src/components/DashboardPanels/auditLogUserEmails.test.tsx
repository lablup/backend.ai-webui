/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { UserRole } from '../../helper/userRole';
import AuditLogNodesPanelContent from './AuditLogNodesPanel';
import AuditLogPanel from './cards/AuditLogPanel';
import { resolveDashboardScope } from './dashboardScope';
import type { PanelPage } from './types';
import { DashboardFilterContext } from './useDashboardFilters';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { VIEWER_ID, PROJECT_ID, DOMAIN } = vi.hoisted(() => ({
  VIEWER_ID: '22222222-2222-4222-8222-222222222222',
  PROJECT_ID: '33333333-3333-4333-8333-333333333333',
  DOMAIN: { id: '44444444-4444-4444-8444-444444444444', name: 'default' },
}));
const REQUESTER_ID = '11111111-1111-4111-8111-111111111111';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
// The role value of the account, and the role the screens branch on.
let accountRole: UserRole = 'user';
let effectiveRole: UserRole = 'user';
vi.mock('../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => effectiveRole,
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserRole: () => accountRole,
  useCurrentUserInfo: () => [{ uuid: VIEWER_ID, email: 'viewer@example.com' }],
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ user_uuid: VIEWER_ID }),
  useCurrentDomain: () => DOMAIN,
}));
vi.mock('./cards/ScopedCard', async () => {
  const { resolveCardScope } = await import('./cardScope');
  return {
    default: ({
      scope,
      fetchKey,
      children,
    }: {
      scope: Parameters<typeof resolveCardScope>[0];
      fetchKey: string;
      children: (scope: unknown, key: string) => React.ReactNode;
    }) => children(resolveCardScope(scope), fetchKey),
  };
});

const renderPanel = (
  kind: 'card' | 'custom panel',
  page: PanelPage,
  requesterId: string,
  { isSearchRejected = false as boolean | 'once' } = {},
) => {
  const environment = createMockEnvironment();
  const userQueries: Array<Record<string, unknown>> = [];
  _.times(20, () =>
    environment.mock.queueOperationResolver((operation) => {
      if (operation.request.node.params.name.includes('UserEmails')) {
        userQueries.push(operation.request.variables);
        // The server's answer to a refused search: the root field is non-null.
        if (
          isSearchRejected === true ||
          (isSearchRejected === 'once' && userQueries.length === 1)
        ) {
          return { data: null, errors: [{ message: 'Forbidden' }] } as any;
        }
      }
      return MockPayloadGenerator.generate(operation, {
        AuditLogPage: () => ({
          totalCount: 1,
          items: [{ id: 'log-1', triggeredBy: requesterId }],
        }),
        User: () => ({
          entityId: REQUESTER_ID,
          email: 'requester@example.com',
        }),
      });
    }),
  );
  const scope = resolveDashboardScope({
    page,
    urlProjectId: page === 'admin' ? null : PROJECT_ID,
    currentDomain: DOMAIN,
  });
  const queryClient = new QueryClient();
  const panel = (fetchKey: string) => (
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <DashboardFilterContext
          value={{
            scope,
            project: { id: PROJECT_ID, name: 'default' },
            currentProjectId: PROJECT_ID,
          }}
        >
          <Suspense fallback={null}>
            {kind === 'card' ? (
              <AuditLogPanel
                {...({
                  panel: {},
                  scope,
                  vars: { range: 'now-24h', refreshedAt: Date.now() },
                  fetchKey,
                  manualFetchKey: 'key',
                } as unknown as React.ComponentProps<typeof AuditLogPanel>)}
              />
            ) : (
              <AuditLogNodesPanelContent
                fetchKey={fetchKey}
                descriptor={
                  {} as React.ComponentProps<
                    typeof AuditLogNodesPanelContent
                  >['descriptor']
                }
              />
            )}
          </Suspense>
        </DashboardFilterContext>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  const { rerender } = render(panel('key'));
  const refresh = () => rerender(panel('next'));
  return { userQueries, refresh };
};

describe.each(['card', 'custom panel'] as const)(
  'the requester emails of the dashboard audit log %s',
  (kind) => {
    it.each(['superadmin', 'monitor'] as const)(
      'reads adminUsers for a %s',
      async (role) => {
        accountRole = effectiveRole = role;
        const { userQueries } = renderPanel(kind, 'admin', REQUESTER_ID);

        expect(
          await screen.findByText(/requester@example\.com/),
        ).toBeInTheDocument();
        expect(userQueries).toEqual([
          expect.objectContaining({ readAdminUsers: true }),
        ]);
        expect(userQueries[0].readScopedUsers).not.toBe(true);
      },
      30_000,
    );

    it.each([
      ['domain admin', 'admin'],
      // A project admin holds no domain permission, so the effective role is `user`.
      ['project admin', 'user'],
    ] as const)(
      'searches the project of the page for a %s',
      async (_name, role) => {
        accountRole = effectiveRole = role;
        const { userQueries } = renderPanel(kind, 'projectAdmin', REQUESTER_ID);

        expect(
          await screen.findByText(/requester@example\.com/),
        ).toBeInTheDocument();
        expect(userQueries).toEqual([
          expect.objectContaining({
            userScope: { projectIds: [PROJECT_ID] },
            readScopedUsers: true,
            readAdminUsers: false,
          }),
        ]);
      },
      30_000,
    );

    it('keeps the rows and the UUIDs when the search is refused', async () => {
      accountRole = effectiveRole = 'user';
      const { userQueries } = renderPanel(kind, 'projectAdmin', REQUESTER_ID, {
        isSearchRejected: true,
      });

      expect(await screen.findByText(REQUESTER_ID)).toBeInTheDocument();
      expect(userQueries).toHaveLength(1);
    }, 30_000);

    it('asks a refused search again on refresh', async () => {
      accountRole = effectiveRole = 'user';
      const { refresh } = renderPanel(kind, 'projectAdmin', REQUESTER_ID, {
        isSearchRejected: 'once',
      });
      expect(await screen.findByText(REQUESTER_ID)).toBeInTheDocument();

      act(refresh);

      expect(
        await screen.findByText(/requester@example\.com/),
      ).toBeInTheDocument();
    }, 30_000);

    it('shows a user the own email and searches no one', async () => {
      accountRole = effectiveRole = 'user';
      const { userQueries } = renderPanel(kind, 'project', VIEWER_ID);

      // The member card has no actor column: the viewer is every row's actor.
      expect(
        await screen.findByText(
          kind === 'card' ? /"actionName"/ : /viewer@example\.com/,
        ),
      ).toBeInTheDocument();
      expect(userQueries).toEqual([]);
    }, 30_000);
  },
);
