/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminUserManagementQuery as QueryType } from '../../../__generated__/AdminUserManagementQuery.graphql';
import AdminUserManagement from './AdminUserManagement';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider, type PreloadedQuery } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const viewer = vi.hoisted(() => ({
  isSuperAdmin: false,
  isDomainAdmin: false,
}));

// The mock environment answers a lazy query, not a preloaded one.
vi.mock('react-relay', async (importOriginal) => {
  const relay = await importOriginal<typeof import('react-relay')>();
  return {
    ...relay,
    usePreloadedQuery: (
      query: Parameters<typeof relay.useLazyLoadQuery>[0],
      ref: { variables: object },
    ) => relay.useLazyLoadQuery(query, ref.variables),
  };
});
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../hooks', () => ({
  useCurrentDomainValue: () => 'default',
  useSuspendedBackendaiClient: () => ({
    is_superadmin: viewer.isSuperAdmin,
    user_uuid: 'self',
  }),
}));
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useIsDomainAdmin: () => viewer.isDomainAdmin,
}));
vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [{}, vi.fn()],
}));
vi.mock('../../../hooks/useUnblockUserLogin', () => ({
  useUnblockUserLogin: () => vi.fn(),
}));
// Draws the name cell only, which holds the row actions. The role is not in the
// page query, so it comes from the fixture.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIAdminUserV2Table: ({
    usersFrgmt,
    customizeColumns,
  }: {
    usersFrgmt: ReadonlyArray<{ id: string }>;
    customizeColumns: (columns: object[]) => Array<{
      render: (value: unknown, record: object) => React.ReactNode;
    }>;
  }) => {
    const [nameColumn] = customizeColumns([{}]);
    return (
      <table>
        <tbody>
          {usersFrgmt.map((item) => (
            <tr key={item.id}>
              <td>
                {nameColumn.render(null, {
                  ...item,
                  role: users.find((user) => user.entityId === item.id)?.role,
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
}));
vi.mock('./WebMCPAdminUserTools', () => ({
  WebMCPAdminUserTools: () => null,
}));
vi.mock('./ActAsConfirmModal', () => ({ default: () => null }));
vi.mock('./BulkCreateUserFromCSVModal', () => ({ default: () => null }));
vi.mock('./PurgeUsersModal', () => ({ default: () => null }));
vi.mock('./UpdateUsersModal', () => ({ default: () => null }));
vi.mock('./UserInfoModal', () => ({ default: () => null }));
vi.mock('./UserSettingModal', () => ({ default: () => null }));

const users = vi.hoisted(() => [
  { entityId: 'member', email: 'member@example.com', role: 'USER' },
  { entityId: 'self', email: 'self@example.com', role: 'USER' },
  { entityId: 'root', email: 'root@example.com', role: 'SUPERADMIN' },
  { entityId: 'watcher', email: 'watcher@example.com', role: 'MONITOR' },
]);

const renderList = async ({
  purging = [] as string[],
  onReload = vi.fn(),
} = {}) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      UserPage: () => ({
        totalCount: users.length,
        items: users.map((user) => ({
          ...user,
          id: user.entityId,
          isActive: true,
          state: purging.includes(user.entityId) ? 'DELETED' : 'READY',
          desiredState: purging.includes(user.entityId) ? 'PURGED' : null,
        })),
      }),
    }),
  );
  const queryRef = {
    variables: { scope: { domainIds: ['domain-id'] }, limit: 10, offset: 0 },
  } as unknown as PreloadedQuery<QueryType>;
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <AdminUserManagement
          queryRef={queryRef}
          listState={{
            status: 'ACTIVE',
            filter: null,
            order: null,
            current: 1,
            pageSize: 10,
          }}
          onReload={onReload}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await screen.findAllByText('member@example.com');
  return environment;
};

const actionsOf = (email: string) => {
  const row = screen.getAllByText(email)[0].closest('tr') as HTMLElement;
  return ['edit', 'toggle-status'].filter((key) =>
    row.querySelector(`[data-testid="bai-name-action-${key}"]`),
  );
};

const createButton = () =>
  screen.queryByRole('button', { name: 'credential.CreateUser' });
const moreButton = () => screen.queryByRole('button', { name: 'button.More' });

describe('AdminUserManagement', () => {
  // jsdom measures 0 wide, which folds every row action into the More menu.
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  });

  it('lets a domain admin create one user and change the users it may change', async () => {
    viewer.isSuperAdmin = false;
    viewer.isDomainAdmin = true;
    await renderList();

    expect(createButton()).toBeInTheDocument();
    expect(moreButton()).not.toBeInTheDocument();
    expect(actionsOf('member@example.com')).toEqual(['edit', 'toggle-status']);
    expect(actionsOf('self@example.com')).toEqual([]);
    expect(actionsOf('root@example.com')).toEqual([]);
    expect(actionsOf('watcher@example.com')).toEqual([]);
  });

  it('keeps every action for a superadmin', async () => {
    viewer.isSuperAdmin = true;
    viewer.isDomainAdmin = false;
    await renderList();

    expect(createButton()).toBeInTheDocument();
    users.forEach(({ email }) =>
      expect(actionsOf(email)).toEqual(
        expect.arrayContaining(['edit', 'toggle-status']),
      ),
    );
  });

  it('shows no write to anyone else', async () => {
    viewer.isSuperAdmin = false;
    viewer.isDomainAdmin = false;
    await renderList();

    expect(createButton()).not.toBeInTheDocument();
    users.forEach(({ email }) => expect(actionsOf(email)).toEqual([]));
  });

  it('marks a user being purged and hides its write actions', async () => {
    viewer.isSuperAdmin = true;
    viewer.isDomainAdmin = false;
    await renderList({ purging: ['member'] });

    const row = screen.getByText('member@example.com').closest('tr')!;
    expect(row).toHaveTextContent('general.Deleting');
    expect(actionsOf('member@example.com')).toEqual([]);
    expect(
      row.querySelector('[data-testid="bai-name-action-purge"]'),
    ).toBeNull();
    expect(screen.getAllByText('general.Deleting')).toHaveLength(1);
  });

  it('reads the purging users again and reloads once they are gone', async () => {
    const onReload = vi.fn();
    const environment = await renderList({ purging: ['member'], onReload });

    await waitFor(
      () => expect(environment.mock.getAllOperations()).toHaveLength(1),
      { timeout: 3000 },
    );
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables).toEqual({ ids: ['member'] });
    act(() => {
      environment.mock.resolve(operation, { data: { nodes: [null] } });
    });

    await waitFor(() =>
      expect(onReload).toHaveBeenCalledWith(
        expect.objectContaining({ current: 1 }),
        { fetchPolicy: 'network-only' },
      ),
    );
  });

  it('asks for nothing while no user is being purged', async () => {
    const environment = await renderList();

    await new Promise((resolve) => setTimeout(resolve, 2500));

    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
