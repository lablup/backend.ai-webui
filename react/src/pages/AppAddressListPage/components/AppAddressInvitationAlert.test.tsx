/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import FolderInvitationResponseModalOpener from '../../../components/FolderInvitationResponseModalOpener';
import { acceptedAppShareCountAtom } from '../../../hooks/useVFolderInvitations';
import AppAddressInvitationAlert from './AppAddressInvitationAlert';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { useQueryState } from 'nuqs';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Component, type ReactNode, Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { GraphQLResponse, OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

const { header, urlProject, relay, message, upsertNotification } = vi.hoisted(
  () => ({
    header: { projectId: '' },
    urlProject: { id: '' },
    relay: { environment: null as unknown },
    message: { success: vi.fn(), error: vi.fn() },
    upsertNotification: vi.fn(),
  }),
);

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, values?: { port?: string; num?: number }) =>
      values ? `${key} ${values.port ?? values.num}` : key,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../../RelayEnvironment', () => ({
  get RelayEnvironment() {
    return relay.environment;
  },
}));
vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  backendaiClientPromise: Promise.resolve(),
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
}));
vi.mock('../../../hooks/useAccessibleProjects', () => ({
  useIsPersonalProject: (id?: string) => id === 'personal',
}));
vi.mock('../../../hooks/useRouteScope', () => ({
  useProjectPath: () => (key: string) => `/project/p/${key}`,
}));
vi.mock('../../../hooks/useUrlProjectValidity', () => ({
  useUrlProjectValidity: () => ({ resolvedId: urlProject.id }),
}));
vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: header.projectId, name: 'p' }),
}));
vi.mock('../../../hooks/useIsProjectAgnosticPage', () => ({
  useIsProjectAgnosticPage: () => false,
}));
vi.mock('../../../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification }),
}));
vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message }) },
}));

interface Share {
  entityId: string;
  targetEntityType: 'vfolder' | 'ingress';
  targetName: string | null;
  permissions: string[];
}

const appShare = (overrides: Partial<Share> = {}): Share => ({
  entityId: 'share-app',
  targetEntityType: 'ingress',
  targetName: 'qwen3-chat:8000',
  permissions: ['READ', 'UPDATE'],
  ...overrides,
});

const folderShare: Share = {
  entityId: 'share-folder',
  targetEntityType: 'vfolder',
  targetName: 'shared-data',
  permissions: ['READ'],
};

class Sentinel extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? 'page error' : this.props.children;
  }
}

/** The notice of the page's project, which the URL can switch or leave. */
const Notice = () => {
  const [projectId, setProjectId] = useState(urlProject.id);
  return (
    <>
      {['personal', 'team', 'away'].map((id) => (
        <button key={id} onClick={() => setProjectId(id)}>
          {`go ${id}`}
        </button>
      ))}
      {projectId === 'away' ? null : (
        <Suspense fallback={null}>
          <AppAddressInvitationAlert projectId={projectId} />
        </Suspense>
      )}
    </>
  );
};

/** Closes and opens the modal again, as the URL does. */
const ModalToggle = () => {
  const [value, setValue] = useQueryState('invitation');
  return <button onClick={() => setValue(value ? null : 'app')}>toggle</button>;
};

const renderInvitations = async (
  server: {
    shares?: Share[];
    /** Read while the test runs, so a later read can fail or succeed. */
    readFails?: boolean;
    refusal?: string;
  },
  searchParams = '',
) => {
  const environment = createMockEnvironment();
  relay.environment = environment;
  let shares = server.shares ?? [appShare(), folderShare];
  const operations: OperationDescriptor['request'][] = [];
  const answer = (operation: OperationDescriptor) => {
    operations.push(operation.request);
    const { variables, node } = operation.request;
    if (node.params.name === 'useVFolderInvitationsQuery') {
      if (server.readFails) return new Error('read refused');
      return {
        data: {
          myEntityShares: {
            items: shares
              .filter((s) => s.targetEntityType === variables.targetType)
              .map((s) => ({
                ...s,
                status: 'PENDING',
                targetEntityId: 'target-1',
                createdAt: '2026-10-19T00:00:00Z',
                sharer: { email: 'user01@example.com' },
                targetEntity: null,
              })),
          },
        },
      };
    }
    if (node.params.name === 'useVFolderInvitationsProjectAnswerersQuery') {
      return {
        data: {
          myHeldPermissions: {
            items: [{ scopeId: 'team', permissions: ['UPDATE'] }],
          },
        },
      };
    }
    if (node.params.name === 'useVFolderInvitationsProjectSharesQuery') {
      if (server.readFails) return new Error('read refused');
      return { data: { scopedEntityShares: { items: [] } } };
    }
    if (server.refusal) {
      return {
        data: null,
        errors: [{ message: server.refusal }],
      } as unknown as GraphQLResponse;
    }
    shares = shares.filter((s) => s.entityId !== variables.id);
    const field =
      node.params.name === 'useVFolderInvitationsAcceptMutation'
        ? 'acceptEntityShare'
        : 'rejectEntityShare';
    return {
      data: { [field]: { id: variables.id, status: 'DONE' } },
    };
  };
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) => answer(operation));
  }

  const store = createStore();
  // The reads suspend, so React has to be let to retry them.
  await act(async () => {
    render(
      <Provider store={store}>
        <QueryClientProvider client={new QueryClient()}>
          <RelayEnvironmentProvider environment={environment}>
            <NuqsTestingAdapter searchParams={searchParams} hasMemory>
              <Sentinel>
                <Notice />
                <Suspense fallback={null}>
                  <FolderInvitationResponseModalOpener />
                </Suspense>
                <ModalToggle />
              </Sentinel>
            </NuqsTestingAdapter>
          </RelayEnvironmentProvider>
        </QueryClientProvider>
      </Provider>,
    );
  });
  return { operations, store };
};

const openModal = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: 'appAddress.ViewInvitations' }),
  );
  await screen.findByText('appAddress.InvitedApps');
};

const CANNOT_OPEN = 'appAddress.InvitationCannotOpen';
// Astryx keeps announced text in a live region that outlives a test.
const NOT_ANNOUNCED = { ignore: '[data-astryx-live-region]' };

describe('app invitations of the app addresses page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The header still names the project left.
    header.projectId = 'previous';
    urlProject.id = 'personal';
  });

  it('tells of the app invitations only, asked by their target type', async () => {
    const { operations } = await renderInvitations({});
    expect(
      await screen.findByText('appAddress.PendingInvitations 1'),
    ).toBeInTheDocument();
    await openModal();

    expect(screen.getByText('qwen3-chat:8000')).toBeInTheDocument();
    expect(screen.getByText('user01@example.com')).toBeInTheDocument();
    expect(
      screen.getByText('appAddress.InvitationCanManage'),
    ).toBeInTheDocument();
    expect(screen.queryByText('shared-data')).not.toBeInTheDocument();
    expect(operations.map((o) => o.variables.targetType)).not.toContain(
      'vfolder',
    );
    expect(operations[0].node.params.text).toContain(
      'targetEntityType: {equals: $targetType}',
    );
  });

  it('keeps the app invitations out of the folder modal', async () => {
    header.projectId = 'personal';
    const { operations } = await renderInvitations({}, '?invitation=true');
    expect(await screen.findByText('shared-data')).toBeInTheDocument();
    expect(screen.queryByText(/qwen3-chat/)).not.toBeInTheDocument();
    expect(operations.some((o) => o.variables.targetType === 'vfolder')).toBe(
      true,
    );
  });

  it("asks a project's shares by their target type too", async () => {
    header.projectId = 'team';
    const { operations } = await renderInvitations({}, '?invitation=true');
    const projectRead = () =>
      operations.find(
        (o) => o.node.params.name === 'useVFolderInvitationsProjectSharesQuery',
      );

    await waitFor(() => expect(projectRead()).toBeDefined());
    expect(projectRead()?.variables).toEqual({
      projectIds: ['team'],
      targetType: 'vfolder',
    });
    expect(projectRead()?.node.params.text).toContain(
      'targetEntityType: {equals: $targetType}',
    );
  });

  it.each([
    ['summary.Accept', 'useVFolderInvitationsAcceptMutation'],
    ['summary.Decline', 'useVFolderInvitationsRejectMutation'],
  ])('answers with %s and reads the invitations again', async (label, name) => {
    const { operations, store } = await renderInvitations({});
    await openModal();
    await userEvent.click(screen.getByRole('button', { name: label }));

    expect(
      await screen.findByText('data.invitation.NoMoreInvitation'),
    ).toBeInTheDocument();
    expect(
      operations.find((o) => o.node.params.name === name)?.variables,
    ).toEqual({ id: 'share-app' });
    expect(
      screen.queryByText(/appAddress\.PendingInvitations/),
    ).not.toBeInTheDocument();
    // What the list of shared apps reads again on.
    expect(store.get(acceptedAppShareCountAtom)).toBe(
      label === 'summary.Accept' ? 1 : 0,
    );
    if (label === 'summary.Accept') {
      expect(upsertNotification).toHaveBeenCalledWith({
        key: 'app-invitation-success-share-app',
        message:
          'qwen3-chat:8000: data.invitation.SuccessfullyAcceptedInvitation',
        toText: 'appAddress.OpenSharedApps',
        to: '/project/p/app-addresses?tab=shared',
        open: true,
      });
    }
  });

  it('does not count an accepted folder invitation as an app one', async () => {
    header.projectId = 'personal';
    const { store } = await renderInvitations({}, '?invitation=true');
    await userEvent.click(
      await screen.findByRole('button', { name: 'summary.Accept' }),
    );

    await waitFor(() => expect(message.success).toHaveBeenCalled());
    expect(store.get(acceptedAppShareCountAtom)).toBe(0);
  });

  it.each(['summary.Accept', 'summary.Decline'])(
    'keeps the modal and shows why %s was refused',
    async (label) => {
      await renderInvitations({ refusal: 'entity share not found' });
      await openModal();
      await userEvent.click(screen.getByRole('button', { name: label }));

      await waitFor(() => expect(message.error).toHaveBeenCalled());
      expect(message.error.mock.calls[0][0]).toContain(
        'entity share not found',
      );
      expect(screen.getByText('appAddress.InvitedApps')).toBeInTheDocument();
      expect(screen.getByText('user01@example.com')).toBeInTheDocument();
    },
  );

  it('shows the app name as the server gives it', async () => {
    // A deployment `llama:8000` with no port, not `llama` on port 8000.
    await renderInvitations({
      shares: [appShare({ targetName: 'llama:8000' })],
    });
    await openModal();

    expect(screen.getByText('llama:8000')).toBeInTheDocument();
    expect(
      screen.queryByText(/appAddress\.PortNumber/),
    ).not.toBeInTheDocument();
  });

  it('keeps the invitations when reading them again on opening fails', async () => {
    const server = { readFails: false };
    const { operations } = await renderInvitations(server);
    await screen.findByText('appAddress.PendingInvitations 1');

    server.readFails = true;
    const reads = operations.length;
    await openModal();
    await waitFor(() => expect(operations.length).toBeGreaterThan(reads));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(screen.getByText('user01@example.com')).toBeInTheDocument();
    expect(
      screen.getByText('appAddress.PendingInvitations 1'),
    ).toBeInTheDocument();
  });

  it('keeps the invitations when reading them again after an answer fails', async () => {
    const server = {
      readFails: false,
      shares: [
        appShare(),
        appShare({ entityId: 'share-other', targetName: 'llama:9000' }),
      ],
    };
    const { operations } = await renderInvitations(server);
    await openModal();

    server.readFails = true;
    const reads = operations.length;
    await userEvent.click(
      screen.getAllByRole('button', { name: 'summary.Accept' })[0],
    );
    // The mutation and the read after it.
    await waitFor(() =>
      expect(operations.length).toBeGreaterThanOrEqual(reads + 2),
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(screen.getAllByText('user01@example.com')).toHaveLength(2);
    expect(
      screen.queryByText('data.invitation.NoMoreInvitation', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('appAddress.PendingInvitations 2'),
    ).toBeInTheDocument();
  });

  it.each(['personal', 'team'])(
    'says the invitations of the %s project could not be read, until a read succeeds',
    async (projectId) => {
      header.projectId = projectId;
      urlProject.id = projectId;
      const server = { readFails: true };
      await renderInvitations(server, '?invitation=app');

      expect(
        await screen.findByText('error.FailedToLoadTableData'),
      ).toBeInTheDocument();
      expect(
        screen.queryByText('data.invitation.NoMoreInvitation', NOT_ANNOUNCED),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/appAddress\.PendingInvitations/),
      ).not.toBeInTheDocument();

      server.readFails = false;
      await userEvent.click(screen.getByRole('button', { name: 'toggle' }));
      await userEvent.click(screen.getByRole('button', { name: 'toggle' }));
      await waitFor(() =>
        expect(
          screen.queryByText('error.FailedToLoadTableData'),
        ).not.toBeInTheDocument(),
      );
    },
  );

  it('names a deleted app and says a read-only share cannot open it', async () => {
    await renderInvitations({
      shares: [appShare({ targetName: null, permissions: ['READ'] })],
    });
    await openModal();

    expect(screen.getByText('data.Deleted')).toBeInTheDocument();
    expect(screen.getByText(CANNOT_OPEN)).toBeInTheDocument();
  });

  it('reads an empty permission list as every permission', async () => {
    await renderInvitations({ shares: [appShare({ permissions: [] })] });
    await openModal();

    expect(
      screen.getByText('appAddress.InvitationCanManage'),
    ).toBeInTheDocument();
    expect(screen.queryByText(CANNOT_OPEN)).not.toBeInTheDocument();
  });

  it('shows nothing, and no error, when the invitations cannot be read', async () => {
    const { operations } = await renderInvitations({ readFails: true });
    await waitFor(() => expect(operations.length).toBeGreaterThan(0));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.queryByText('page error')).not.toBeInTheDocument();
    expect(
      screen.queryByText(/appAddress\.PendingInvitations/),
    ).not.toBeInTheDocument();
  });

  it('asks once on the first visit of a project, and again on a return', async () => {
    const { operations } = await renderInvitations({});
    const reads = (name: string) =>
      operations.filter((o) => o.node.params.name === name).length;
    const personal = () => reads('useVFolderInvitationsQuery');
    const team = () => reads('useVFolderInvitationsProjectSharesQuery');
    // The reads suspend, so the whole switch is in one `act`.
    const go = (id: string) =>
      act(async () => {
        screen.getByRole('button', { name: `go ${id}` }).click();
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

    await screen.findByText('appAddress.PendingInvitations 1');
    expect([personal(), team()]).toEqual([1, 0]);

    await go('team');
    expect([personal(), team()]).toEqual([1, 1]);

    await go('personal');
    expect([personal(), team()]).toEqual([2, 1]);

    await go('away');
    await go('team');
    expect([personal(), team()]).toEqual([2, 2]);
  });
});
