/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { acceptedAppShareCountAtom } from '../../hooks/useVFolderInvitations';
import AppAddressListPage from './AppAddressListPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import {
  createBrowserRouter,
  RouterProvider,
  useParams,
} from 'react-router-dom';
import type { GraphQLResponse, OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

const PROJECT_IDS: Record<string, string> = {
  mine: 'personal',
  team: 'team',
};

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));
const actAs = vi.hoisted(() => ({ target: null as object | null }));
vi.mock('../../helper/actAs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../helper/actAs')>()),
  getActAsTarget: () => actAs.target,
}));
// Its reads are covered by AppAddressInvitationAlert.test.tsx.
vi.mock('./components/AppAddressInvitationAlert', () => ({
  default: () => null,
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (key: string) => `/project/current/${key}`,
}));
vi.mock('../../hooks/useAccessibleProjects', () => ({
  useIsPersonalProject: (id?: string) => id === 'personal',
}));
vi.mock('../../hooks/useUrlProjectValidity', () => ({
  useUrlProjectValidity: () => {
    const { projectName = '' } = useParams();
    return { resolvedId: PROJECT_IDS[projectName] };
  },
}));

const share = (entityId: string, overrides: object = {}) => ({
  __typename: 'EntityShare',
  id: `node-${entityId}`,
  entityId,
  targetName: `${entityId}:8000`,
  permissions: ['READ', 'UPDATE'],
  sharer: { id: 'node-sharer', email: 'user01@example.com' },
  targetEntity: {
    __typename: 'Ingress',
    id: `ingress-${entityId}`,
    frontends: [
      {
        fieldId: `${entityId}-1`,
        url: `https://${entityId}.example.com`,
        state: 'APPLIED',
        ingressGatewayGroupPurpose: 'AUTHENTICATED',
        previousAddress: null,
      },
    ],
  },
  ...overrides,
});

interface ServerState {
  own?: object[];
  project?: object[];
  /** The caller's permissions on the project's shares. */
  permissions?: string[];
  /** The list read is refused: `data: null`. */
  listFails?: boolean;
  /** The list reads are left unanswered. */
  listPends?: boolean;
}

const renderTab = async (server: ServerState = {}, projectName = 'mine') => {
  window.history.replaceState(
    null,
    '',
    `/project/${projectName}/app-addresses?tab=shared`,
  );
  const environment = createMockEnvironment();
  const operations: OperationDescriptor['request'][] = [];
  const resolve = (operation: OperationDescriptor) => {
    operations.push(operation.request);
    const { variables, node } = operation.request;
    if (node.params.name === 'AppAddressSharedReadGateQuery') {
      return {
        data: {
          myHeldPermissions: {
            items: [{ permissions: server.permissions ?? ['READ'] }],
          },
        },
      };
    }
    if (server.listPends) return null;
    if (server.listFails) {
      return {
        data: null,
        errors: [{ message: 'refused' }],
      } as unknown as GraphQLResponse;
    }
    const items = variables.isPersonal
      ? (server.own ?? [share('own')])
      : (server.project ?? [share('team-app')]);
    const list = { totalCount: items.length, items };
    return {
      data: variables.isPersonal
        ? { myEntityShares: list }
        : { scopedEntityShares: list },
    };
  };
  // Each resolver answers one operation; the queue drops equal functions together.
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) => resolve(operation));
  }

  const router = createBrowserRouter([
    {
      path: '/project/:projectName/app-addresses',
      element: (
        <NuqsAdapter>
          <Suspense fallback="loading">
            <AppAddressListPage />
          </Suspense>
        </NuqsAdapter>
      ),
    },
  ]);
  const store = createStore();
  // The reads suspend, so React has to be let to retry them.
  await act(async () => {
    render(
      <Provider store={store}>
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} />
        </RelayEnvironmentProvider>
      </Provider>,
    );
  });
  const reads = (name: string) =>
    operations.filter(({ node }) => node.params.name === name);
  const listReads = () => reads('AppAddressSharedTableQuery');
  return { router, store, reads, listReads, environment };
};

describe('AppAddressListPage, apps shared to you', () => {
  beforeEach(() => {
    actAs.target = null;
  });

  it('links only the public addresses in an act-as tab, and says why', async () => {
    actAs.target = { userId: 'user' };
    const address = (
      name: string,
      ingressGatewayGroupPurpose: string,
      previousPurpose?: string,
    ) => ({
      fieldId: name,
      url: `https://${name}.example.com`,
      state: 'APPLIED',
      ingressGatewayGroupPurpose,
      previousAddress: previousPurpose
        ? { ingressGatewayGroupPurpose: previousPurpose }
        : null,
    });
    await renderTab({
      own: [
        share('many', {
          targetEntity: {
            __typename: 'Ingress',
            id: 'ingress-many',
            frontends: [
              address('signin', 'AUTHENTICATED'),
              address('open', 'PUBLIC'),
              address('replacing-signin', 'PUBLIC', 'AUTHENTICATED'),
              address('replacing-open', 'AUTHENTICATED', 'PUBLIC'),
              address('unknown', 'SOMETHING_NEW'),
            ],
          },
        }),
      ],
    });

    expect(
      await screen.findByRole('link', { name: /\/\/open\.example/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /\/\/replacing-open\./ }),
    ).toBeInTheDocument();
    for (const name of ['signin', 'replacing-signin', 'unknown']) {
      const url = `https://${name}.example.com`;
      expect(screen.getByText(url)).toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: new RegExp(url) }),
      ).not.toBeInTheDocument();
    }
    expect(screen.getAllByText('actAs.AppSignsInAsAdmin')).toHaveLength(3);
  });

  it("lists the viewer's own accepted app shares on the personal project", async () => {
    const { listReads, reads } = await renderTab();

    expect(await screen.findByText('own:8000')).toBeInTheDocument();
    expect(screen.getByText('user01@example.com')).toBeInTheDocument();
    expect(
      screen.getByText('appAddress.InvitationCanManage'),
    ).toBeInTheDocument();
    expect(listReads()[0].variables).toMatchObject({
      isPersonal: true,
      limit: 10,
      offset: 0,
    });
    const { text } = listReads()[0].node.params;
    expect(text).toContain('targetEntityType: {equals: "ingress"}');
    expect(text).toContain('status: {equals: ACCEPTED}');
    expect(reads('AppAddressSharedReadGateQuery')).toHaveLength(0);
  });

  it("lists the project's accepted app shares on another project", async () => {
    const { listReads, reads } = await renderTab({}, 'team');

    expect(await screen.findByText('team-app:8000')).toBeInTheDocument();
    expect(reads('AppAddressSharedReadGateQuery')[0].variables).toEqual({
      input: {
        items: [
          {
            scopeType: 'project',
            scopeId: 'team',
            entityType: 'entity_share',
          },
        ],
      },
    });
    expect(listReads()[0].variables).toMatchObject({
      isPersonal: false,
      scope: { recipientProjectIds: ['team'] },
    });
  });

  it('opens every address of an app in a new window', async () => {
    await renderTab({
      own: [
        share('many', {
          targetEntity: {
            __typename: 'Ingress',
            id: 'ingress-many',
            frontends: [
              {
                fieldId: 'many-1',
                url: 'https://a.example.com',
                state: 'APPLIED',
              },
              {
                fieldId: 'many-2',
                url: 'https://b.example.com',
                state: 'RELEASING',
              },
              { fieldId: 'many-3', url: null, state: 'PENDING' },
            ],
          },
        }),
      ],
    });

    for (const url of ['https://a.example.com', 'https://b.example.com']) {
      const link = await screen.findByRole('link', {
        name: new RegExp(url),
      });
      expect(link).toHaveAttribute('href', url);
      expect(link).toHaveAttribute('target', '_blank');
    }
    // Each address, one with no URL too, has its page.
    expect(
      screen
        .getAllByRole('link', { name: 'appAddress.Details' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(
      ['many-1', 'many-2', 'many-3'].map(
        (id) => `/project/current/app-addresses/${id}`,
      ),
    );
    expect(
      screen.getByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();
  });

  it('tells an app with no address, an unreadable one and a nameless one apart', async () => {
    await renderTab({
      own: [
        share('bare', {
          targetEntity: {
            __typename: 'Ingress',
            id: 'ingress-bare',
            frontends: [],
          },
          permissions: ['READ'],
        }),
        share('hidden', { targetEntity: null, sharer: null }),
        share('gone', { targetName: null }),
      ],
    });

    expect(
      await screen.findByText('appAddress.AppHasNoAddress'),
    ).toBeInTheDocument();
    expect(screen.getByText('appAddress.AppUnreadable')).toBeInTheDocument();
    expect(screen.getByText('data.Deleted')).toBeInTheDocument();
    expect(
      screen.getByText('appAddress.InvitationCannotOpen'),
    ).toBeInTheDocument();
    expect(screen.getByText('data.invitation.UnknownUser')).toBeInTheDocument();
  });

  it("says the project's shares cannot be read, and asks for none", async () => {
    const { store, listReads } = await renderTab({ permissions: [] }, 'team');

    expect(
      await screen.findByText('appAddress.ShareListDenied'),
    ).toBeInTheDocument();
    await act(async () => store.set(acceptedAppShareCountAtom, 1));
    expect(listReads()).toHaveLength(0);
  });

  it('leaves no row of the project left', async () => {
    const { router } = await renderTab({});
    expect(await screen.findByText('own:8000')).toBeInTheDocument();

    await act(() => router.navigate('/project/team/app-addresses?tab=shared'));

    expect(await screen.findByText('team-app:8000')).toBeInTheDocument();
    expect(screen.queryByText('own:8000')).not.toBeInTheDocument();
  });

  it('reads the list again after an invitation is accepted, keeping it on failure', async () => {
    const server: ServerState = { own: [share('own')] };
    const { store, listReads } = await renderTab(server);
    expect(await screen.findByText('own:8000')).toBeInTheDocument();
    expect(listReads()).toHaveLength(1);

    server.own = [share('own'), share('new')];
    await act(async () => store.set(acceptedAppShareCountAtom, 1));
    expect(await screen.findByText('new:8000')).toBeInTheDocument();

    server.listFails = true;
    await act(async () => store.set(acceptedAppShareCountAtom, 2));
    await waitFor(() => expect(listReads()).toHaveLength(3));
    expect(screen.getByText('new:8000')).toBeInTheDocument();
  });

  it('reads again after the first read when an invitation is accepted during it', async () => {
    const server: ServerState = { listPends: true };
    const { store, listReads, environment } = await renderTab(server);
    expect(listReads()).toHaveLength(1);

    await act(async () => store.set(acceptedAppShareCountAtom, 1));
    // No second request yet, so the first answer cannot arrive after it.
    expect(listReads()).toHaveLength(1);

    server.listPends = false;
    server.own = [share('own'), share('new')];
    // The first read answers with the list from before the accept.
    const items = [share('own')];
    await act(async () => {
      environment.mock.resolve(environment.mock.getMostRecentOperation(), {
        data: { myEntityShares: { totalCount: 1, items } },
      });
    });

    expect(await screen.findByText('new:8000')).toBeInTheDocument();
    expect(listReads()).toHaveLength(2);
  });
});
