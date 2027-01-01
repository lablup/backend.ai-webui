/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminUserManagementQuery as QueryType } from '../../../__generated__/AdminUserManagementQuery.graphql';
import AdminUserManagement from './AdminUserManagement';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider, type PreloadedQuery } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const viewer = vi.hoisted(() => ({
  isSuperAdmin: false,
  isDomainAdmin: false,
}));
const actAs = vi.hoisted(() => ({ forceSupport: false }));
vi.mock('../../../helper/actAsSupport', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../helper/actAsSupport')>();
  return {
    isActAsSupported: () => actAs.forceSupport || actual.isActAsSupported(),
  };
});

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
    rowSelection,
  }: {
    rowSelection: { onChange: (keys: string[]) => void };
    usersFrgmt: ReadonlyArray<{ id: string }>;
    customizeColumns: (columns: object[]) => Array<{
      render: (value: unknown, record: object) => React.ReactNode;
    }>;
  }) => {
    const [nameColumn] = customizeColumns([{}]);
    return (
      <table>
        <caption>
          <button
            type="button"
            onClick={() => rowSelection.onChange(['member'])}
          >
            select member
          </button>
        </caption>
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
  userState = {} as { state?: string; desiredState?: string | null },
  current = 1,
  // What the query on screen was loaded with.
  queryVariables = {} as { offset?: number; filter?: object },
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
          ...(user.entityId === 'member' ? userState : {}),
        })),
      }),
    }),
  );
  const queryRef = {
    variables: {
      scope: { domainIds: ['domain-id'] },
      limit: 10,
      offset: (current - 1) * 10,
      filter: { isActive: true },
      ...queryVariables,
    },
  } as unknown as PreloadedQuery<QueryType>;
  const listOf = (page: number) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <AdminUserManagement
          queryRef={queryRef}
          listState={{
            status: 'ACTIVE',
            filter: null,
            order: null,
            current: page,
            pageSize: 10,
          }}
          onReload={onReload}
        />
      </Suspense>
    </RelayEnvironmentProvider>
  );
  const { rerender } = render(listOf(current));
  await screen.findAllByText('member@example.com');
  return Object.assign(environment, {
    goToPage: (page: number) => rerender(listOf(page)),
  });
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

  it.each([
    ['offers no', false],
    ['offers', true],
  ])(
    '%s "use as this user" to a superadmin (forced support: %s)',
    async (_name, forceSupport) => {
      viewer.isSuperAdmin = true;
      viewer.isDomainAdmin = false;
      actAs.forceSupport = forceSupport;
      try {
        await renderList();

        const row = screen
          .getAllByText('member@example.com')[0]
          .closest('tr') as HTMLElement;
        await userEvent.click(
          within(row).getByRole('button', { name: /more/i }),
        );
        await screen.findByRole('menuitem', { name: /DeleteUser|Delete/i });

        expect(
          screen.queryAllByRole('menuitem', { name: 'actAs.UseAsThisUser' }),
        ).toHaveLength(forceSupport ? 1 : 0);
      } finally {
        actAs.forceSupport = false;
      }
    },
  );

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

  it('hides the writes of a ready user whose purge is requested', async () => {
    viewer.isSuperAdmin = true;
    viewer.isDomainAdmin = false;
    await renderList({ userState: { desiredState: 'PURGED' } });

    const row = screen.getByText('member@example.com').closest('tr')!;
    ['edit', 'toggle-status', 'delete', 'act-as', 'unblock-login'].forEach(
      (key) =>
        expect(
          row.querySelector(`[data-testid="bai-name-action-${key}"]`),
        ).toBeNull(),
    );
  });

  it('reloads the page the user is on when the answer arrives', async () => {
    const onReload = vi.fn();
    const environment = await renderList({
      purging: ['member'],
      onReload,
    });
    await waitFor(
      () => expect(environment.mock.getAllOperations()).toHaveLength(1),
      { timeout: 3000 },
    );
    const operation = environment.mock.getMostRecentOperation();
    environment.goToPage(2);
    onReload.mockClear();
    act(() => {
      environment.mock.resolve(operation, { data: { nodes: [null] } });
    });

    await waitFor(() => expect(onReload).toHaveBeenCalled());
    expect(onReload).not.toHaveBeenCalledWith(
      expect.objectContaining({ current: 1 }),
      expect.anything(),
    );
  });

  it('goes back to the last page from a page past the end', async () => {
    const onReload = vi.fn();
    await renderList({ current: 3, onReload });

    await waitFor(() =>
      expect(onReload).toHaveBeenCalledWith(
        expect.objectContaining({ current: 1 }),
        { fetchPolicy: 'network-only' },
      ),
    );
  });

  it('drops a user that is gone from the selection', async () => {
    viewer.isSuperAdmin = true;
    const environment = await renderList({ purging: ['member'] });
    await userEvent.click(screen.getByText('select member'));
    expect(
      screen.getByText(/general\.NSelected|selected/i),
    ).toBeInTheDocument();

    await waitFor(
      () => expect(environment.mock.getAllOperations()).toHaveLength(1),
      { timeout: 3000 },
    );
    act(() => {
      environment.mock.resolve(environment.mock.getMostRecentOperation(), {
        data: { nodes: [null] },
      });
    });

    await waitFor(() =>
      expect(
        screen.queryByText(/general\.NSelected|selected/i),
      ).not.toBeInTheDocument(),
    );
  });

  it.each([
    ['another page', { offset: 0 }],
    ['another filter', { filter: { email: { contains: 'member' } } }],
  ])(
    'does not move the page by the total of a query of %s',
    async (_name, queryVariables) => {
      const onReload = vi.fn();
      await renderList({ current: 3, onReload, queryVariables });

      await act(() => new Promise((resolve) => setTimeout(resolve, 100)));

      expect(onReload).not.toHaveBeenCalled();
    },
  );
});
