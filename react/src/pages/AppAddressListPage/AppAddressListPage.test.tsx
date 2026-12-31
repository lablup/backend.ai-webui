/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import AppAddressListPage from './AppAddressListPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  default: 'project-1',
  other: 'project-2',
};

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, values?: { port?: number }) =>
      values?.port ? `${key} ${values.port}` : key,
    i18n: { language: 'en' },
  }),
}));
// Its reads are covered by AppAddressInvitationAlert.test.tsx.
vi.mock('./components/AppAddressInvitationAlert', () => ({
  default: () => null,
}));
vi.mock('../../hooks/useUrlProjectValidity', () => ({
  useUrlProjectValidity: () => {
    const { projectName = '' } = useParams();
    return { resolvedId: PROJECT_IDS[projectName] };
  },
}));
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => {
    const { projectName } = useParams();
    return (path: string) => `/project/${projectName}/${path}`;
  },
}));

// Astryx keeps announced text in a live region that outlives a test.
const NOT_ANNOUNCED = { ignore: '[data-astryx-live-region]' };

interface Address {
  fieldId: string;
  entityType?: 'deployment' | 'session';
  entityId: string;
  url?: string | null;
  state?: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  appName?: string | null;
  targetPort?: number | null;
  failureReason?: string | null;
  previousAddress?: {
    ingressGatewayGroupName: string;
    ingressGatewayGroupPurpose: 'PUBLIC' | 'AUTHENTICATED';
  } | null;
}

const ADDRESSES: Address[] = [
  {
    fieldId: 'address-1',
    entityId: 'deployment-1',
    url: 'https://qwen3.apps.example.com',
    targetPort: 8000,
  },
  {
    fieldId: 'address-2',
    entityType: 'session',
    entityId: 'session-1',
    appName: 'jupyter',
    url: null,
    state: 'FAILED',
    failureReason: 'The group has no domain.',
  },
];

interface ServerState {
  addresses?: Address[];
  totalCount?: number;
  /** IDs the viewer cannot read. */
  hidden?: string[];
  namesFail?: boolean;
  /** Query names the server refuses or fails: `data: null` with `errors`. */
  refused?: string[];
  /** The list read answers an error. */
  listFails?: boolean;
  /** The project whose list read is never answered. */
  pendingProjectId?: string;
}

const DEPLOYMENT_NAMES = 'useAppTargetNamesDeploymentQuery';
const SESSION_NAMES = 'useAppTargetNamesSessionQuery';
const OWN_NAMES = 'useAppTargetNamesOwnQuery';

const renderPage = (
  server: ServerState = {},
  url = '/project/default/app-addresses',
) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  const operations: OperationDescriptor['request'][] = [];
  const { hidden = [] } = server;

  const resolve = (operation: OperationDescriptor) => {
    operations.push(operation.request);
    const { variables, node } = operation.request;
    const name = node.params.name;
    if (name === 'AppAddressTableQuery') {
      if (variables.projectId === server.pendingProjectId) return null;
      if (server.listFails) {
        return {
          data: { project: null },
          errors: [
            { message: 'failed', path: ['project', 'ingressFrontends'] },
          ],
        };
      }
      const addresses = server.addresses ?? ADDRESSES;
      // Another order than the first one, so a sort moves the rows.
      const ordered = variables.orderBy?.[0]?.subdomain
        ? [...addresses].reverse()
        : addresses;
      return {
        data: {
          project: {
            id: variables.projectId,
            ingressFrontends: {
              totalCount: server.totalCount ?? addresses.length,
              items: ordered.map((address) => ({
                entityType: 'deployment',
                appName: null,
                targetPort: null,
                ingressGatewayGroupName: 'default-auth',
                ingressGatewayGroupPurpose: 'AUTHENTICATED',
                url: `https://${address.fieldId}.example.com`,
                state: 'APPLIED',
                failureReason: null,
                previousAddress: null,
                ...address,
              })),
            },
            settling: {
              totalCount: addresses.filter(
                ({ state }) => state === 'PENDING' || state === 'RELEASING',
              ).length,
            },
          },
        },
      };
    }
    if (server.refused?.includes(name)) {
      // What the manager answers: a refused root field nulls the whole data.
      return {
        data: null,
        errors: [{ message: 'refused' }],
      } as unknown as GraphQLResponse;
    }
    const named = (ids: string[] = []) => ({
      items: ids
        .filter((id) => !hidden.includes(id))
        .map((id) => ({ id: `node-${id}`, entityId: id, name: `name-${id}` })),
    });
    if (name === DEPLOYMENT_NAMES) {
      return { data: { scopedDeployments: named(variables.ids) } };
    }
    if (name === SESSION_NAMES) {
      return { data: { scopedSessions: named(variables.ids) } };
    }
    return {
      data: {
        myDeployments: named(variables.deploymentIds),
        mySessions: named(variables.sessionIds),
      },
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
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <RouterProvider router={router} />
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  const listReads = () =>
    operations.filter(
      ({ node }) => node.params.name === 'AppAddressTableQuery',
    );
  const nameReads = () =>
    operations.filter(({ node }) =>
      node.params.name.startsWith('useAppTargetNames'),
    );
  return { router, listReads, nameReads, server };
};

describe('AppAddressListPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('lists the addresses with the names of their targets', async () => {
    renderPage();

    expect(await screen.findByText('name-deployment-1')).toBeInTheDocument();
    expect(screen.getByText('name-session-1')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'https://qwen3.apps.example.com' }),
    ).toHaveAttribute('href', '/project/default/app-addresses/address-1');
    expect(
      screen.getByRole('link', { name: 'ingressGatewayGroup.NoAddress' }),
    ).toHaveAttribute('href', '/project/default/app-addresses/address-2');
    expect(
      screen.getByText(
        'ingressGatewayGroup.Deployment, appAddress.PortNumber 8000',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.Session, jupyter'),
    ).toBeInTheDocument();
    expect(screen.getByText('The group has no domain.')).toBeInTheDocument();
  });

  it('names the group of an address that is still the previous one', async () => {
    renderPage({
      addresses: [
        {
          ...ADDRESSES[0],
          state: 'PENDING',
          previousAddress: {
            ingressGatewayGroupName: 'old-auth',
            ingressGatewayGroupPurpose: 'AUTHENTICATED',
          },
        },
        ADDRESSES[1],
      ],
    });

    await screen.findByText('name-deployment-1');
    expect(screen.getAllByText('appAddress.PreviousAddressOf')).toHaveLength(1);
  });

  it('names more than ten targets in one read of each search', async () => {
    const { nameReads } = renderPage(
      {
        addresses: Array.from({ length: 12 }, (_, i) => ({
          fieldId: `address-${i}`,
          entityId: `deployment-${i}`,
        })),
      },
      '/project/default/app-addresses?pageSize=20',
    );

    expect(await screen.findByText('name-deployment-11')).toBeInTheDocument();
    expect(nameReads().map(({ node }) => node.params.name)).toEqual([
      OWN_NAMES,
      DEPLOYMENT_NAMES,
    ]);
    expect(nameReads()[1].variables.limit).toBe(12);
  });

  it('shows the ID of a target that cannot be read', async () => {
    renderPage({ hidden: ['deployment-1'] });

    expect(await screen.findByText('name-session-1')).toBeInTheDocument();
    expect(screen.getByText('deployment-1')).toBeInTheDocument();
  });

  it('names own targets when both project searches are refused', async () => {
    renderPage({ refused: [DEPLOYMENT_NAMES, SESSION_NAMES] });

    expect(await screen.findByText('name-session-1')).toBeInTheDocument();
    expect(screen.getByText('name-deployment-1')).toBeInTheDocument();
  });

  it.each([
    ['deployment', DEPLOYMENT_NAMES, { skipSessions: true }],
    ['session', SESSION_NAMES, { skipDeployments: true }],
  ])(
    'searches only for %s targets on a page of them',
    async (entityType, projectSearch, skipped) => {
      const { nameReads } = renderPage({
        addresses: [
          {
            fieldId: 'address-1',
            entityType: entityType as Address['entityType'],
            entityId: `${entityType}-1`,
          },
        ],
      });

      expect(
        await screen.findByText(`name-${entityType}-1`),
      ).toBeInTheDocument();
      expect(nameReads().map(({ node }) => node.params.name)).toEqual([
        OWN_NAMES,
        projectSearch,
      ]);
      expect(nameReads()[0].variables).toMatchObject(skipped);
    },
  );

  it('keeps the addresses when no name can be read', async () => {
    renderPage({ refused: [OWN_NAMES, DEPLOYMENT_NAMES, SESSION_NAMES] });

    expect(await screen.findByText('deployment-1')).toBeInTheDocument();
    expect(screen.getByText('session-1')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'https://qwen3.apps.example.com' }),
    ).toBeInTheDocument();
  });

  it('keeps the names when only the order changes', async () => {
    const { listReads, nameReads } = renderPage({
      addresses: [
        { fieldId: 'address-1', entityId: 'deployment-2' },
        { fieldId: 'address-2', entityId: 'deployment-1' },
      ],
    });
    await screen.findByText('name-deployment-1');
    const before = nameReads().length;

    await userEvent.click(screen.getAllByText('Sort ascending')[0]);

    await waitFor(() =>
      expect(screen.getAllByRole('link')[0]).toHaveAccessibleName(
        'https://address-2.example.com',
      ),
    );
    expect(listReads()).toHaveLength(2);
    expect(screen.getByText('name-deployment-1')).toBeInTheDocument();
    expect(screen.getByText('name-deployment-2')).toBeInTheDocument();
    expect(nameReads()).toHaveLength(before);
  });

  it('shows an error when the first read fails', async () => {
    renderPage({ listFails: true });

    expect(
      await screen.findByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('leaves the error of the first read when the condition changes', async () => {
    const { server } = renderPage({ listFails: true });
    await screen.findByText('errorBoundary.Title', NOT_ANNOUNCED);

    server.listFails = false;
    await userEvent.click(
      screen.getByRole('radio', { name: 'ingressGatewayGroup.Session' }),
    );

    expect(await screen.findByText('name-session-1')).toBeInTheDocument();
    expect(
      screen.queryByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
  });

  it('shows the new answer for a condition changed after a failed read again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { server } = renderPage({
      addresses: [
        { fieldId: 'address-1', entityId: 'deployment-1', state: 'PENDING' },
      ],
    });
    await screen.findByText('name-deployment-1');
    server.listFails = true;
    await act(() => vi.advanceTimersByTimeAsync(5000));

    server.listFails = false;
    server.addresses = [{ fieldId: 'address-9', entityId: 'deployment-9' }];
    await userEvent.click(
      screen.getByRole('radio', { name: 'ingressGatewayGroup.Deployment' }),
    );

    expect(await screen.findByText('name-deployment-9')).toBeInTheDocument();
    expect(
      screen.queryByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
  });

  it('keeps the addresses when a read again fails, and reads again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { listReads, server } = renderPage({
      addresses: [
        { fieldId: 'address-1', entityId: 'deployment-1', state: 'PENDING' },
      ],
    });
    await screen.findByText('name-deployment-1');

    server.listFails = true;
    await act(() => vi.advanceTimersByTimeAsync(5000));
    const failed = listReads().length;
    expect(screen.getByText('name-deployment-1')).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(listReads().length).toBeGreaterThan(failed);
    expect(screen.getByText('name-deployment-1')).toBeInTheDocument();
  });

  it('asks for what the URL holds', async () => {
    const filter = encodeURIComponent(
      JSON.stringify({
        entityType: { equals: 'session' },
        subdomain: { iContains: 'qwen' },
      }),
    );
    const { listReads } = renderPage(
      { totalCount: 25 },
      `/project/default/app-addresses?current=2&order=subdomain&filter=${filter}`,
    );

    await screen.findByText('name-session-1');
    expect(listReads()[0].variables).toEqual({
      projectId: 'project-1',
      limit: 10,
      offset: 10,
      filter: {
        entityType: { equals: 'session' },
        subdomain: { iContains: 'qwen' },
      },
      orderBy: [{ subdomain: 'ASC' }],
    });
  });

  it('reads every kind for an unknown one', async () => {
    const filter = encodeURIComponent(
      JSON.stringify({ entityType: { equals: 'vfolder' } }),
    );
    const { listReads } = renderPage(
      {},
      `/project/default/app-addresses?filter=${filter}`,
    );

    await screen.findByText('name-session-1');
    expect(listReads()[0].variables.filter).toBeNull();
    expect(listReads()[0].variables.orderBy).toEqual([{ createdAt: 'DESC' }]);
  });

  it('goes to the first page when the kind changes', async () => {
    const { listReads } = renderPage(
      { totalCount: 25 },
      '/project/default/app-addresses?current=2',
    );
    await screen.findByText('name-session-1');

    await userEvent.click(
      screen.getByRole('radio', { name: 'ingressGatewayGroup.Deployment' }),
    );

    await waitFor(() =>
      expect(listReads().at(-1)?.variables).toMatchObject({
        offset: 0,
        filter: { entityType: { equals: 'deployment' } },
      }),
    );
  });

  it('reads the first page of the project switched to', async () => {
    const { router, listReads } = renderPage(
      { totalCount: 25 },
      '/project/default/app-addresses?current=2',
    );
    await screen.findByText('name-session-1');
    expect(listReads()[0].variables.offset).toBe(10);

    await act(() => router.navigate('/project/other/app-addresses?current=2'));

    await waitFor(() =>
      expect(listReads().at(-1)?.variables).toMatchObject({
        projectId: 'project-2',
        offset: 0,
      }),
    );
  });

  it('draws no row of the project left while the next one is read', async () => {
    const { router, listReads } = renderPage({
      pendingProjectId: 'project-2',
    });
    await screen.findByText('name-deployment-1');
    const before = listReads().length;

    await act(() => router.navigate('/project/other/app-addresses'));

    await waitFor(() => expect(listReads().length).toBeGreaterThan(before));
    expect(
      new Set(
        listReads()
          .slice(before)
          .map(({ variables }) => variables.projectId),
      ),
    ).toEqual(new Set(['project-2']));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText('name-deployment-1')).not.toBeInTheDocument();
  });

  it('reads again while an address is pending', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { listReads } = renderPage({
      addresses: [
        { fieldId: 'address-1', entityId: 'deployment-1', state: 'PENDING' },
      ],
    });
    await screen.findByText('name-deployment-1');
    const before = listReads().length;

    await act(() => vi.advanceTimersByTimeAsync(5000));

    expect(listReads().length).toBeGreaterThan(before);
  });

  it('does not read again once every address is settled', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { listReads } = renderPage();
    await screen.findByText('name-deployment-1');
    const before = listReads().length;

    await act(() => vi.advanceTimersByTimeAsync(15000));

    expect(listReads()).toHaveLength(before);
  });
});
