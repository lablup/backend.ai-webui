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
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

let mockProject = { id: 'project-1', name: 'default' };

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, values?: { port?: number }) =>
      values?.port ? `${key} ${values.port}` : key,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => mockProject,
}));
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => (path: string) =>
    `/project/${mockProject.name}/${path}`,
}));

interface Address {
  fieldId: string;
  entityType?: 'deployment' | 'session';
  entityId: string;
  url?: string | null;
  state?: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  appName?: string | null;
  targetPort?: number | null;
  failureReason?: string | null;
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
  projectSessionsRefused?: boolean;
  /** The project search of deployments answers an empty page. */
  projectDeploymentsEmpty?: boolean;
}

const renderPage = (
  server: ServerState = {},
  url = '/project/default/app-addresses',
) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  const operations: OperationDescriptor['request'][] = [];
  const { addresses = ADDRESSES, hidden = [] } = server;

  const resolve = (operation: OperationDescriptor) => {
    operations.push(operation.request);
    const { variables } = operation.request;
    if (operation.request.node.params.name === 'AppAddressTableQuery') {
      return {
        data: {
          project: {
            id: variables.projectId,
            ingressFrontends: {
              totalCount: server.totalCount ?? addresses.length,
              items: addresses.map((address) => ({
                entityType: 'deployment',
                appName: null,
                targetPort: null,
                ingressGatewayGroupName: 'default-auth',
                ingressGatewayGroupPurpose: 'AUTHENTICATED',
                url: `https://${address.fieldId}.example.com`,
                state: 'APPLIED',
                failureReason: null,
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
    if (server.namesFail) return new Error('names failed');
    const named = (ids: string[]) =>
      ids
        .filter((id) => !hidden.includes(id))
        .map((id) => ({ id: `node-${id}`, entityId: id, name: `name-${id}` }));
    const refused = server.projectSessionsRefused;
    return {
      data: {
        project: {
          id: variables.projectId,
          deployments: {
            items: server.projectDeploymentsEmpty
              ? []
              : named(variables.deploymentIds),
          },
        },
        myDeployments: { items: named(variables.deploymentIds) },
        scopedSessions: refused ? null : { items: named(variables.sessionIds) },
        mySessions: { items: named(variables.sessionIds) },
      },
      ...(refused
        ? { errors: [{ message: 'refused', path: ['scopedSessions'] }] }
        : {}),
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
    operations.filter(
      ({ node }) => node.params.name === 'AppAddressTableTargetNamesQuery',
    );
  return { router, listReads, nameReads };
};

describe('AppAddressListPage', () => {
  beforeEach(() => {
    mockProject = { id: 'project-1', name: 'default' };
  });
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

  it('names more than ten targets in one read', async () => {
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
    expect(nameReads()).toHaveLength(1);
    expect(nameReads()[0].variables.deploymentLimit).toBe(12);
  });

  it('shows the ID of a target that cannot be read', async () => {
    renderPage({ hidden: ['deployment-1'] });

    expect(await screen.findByText('name-session-1')).toBeInTheDocument();
    expect(screen.getByText('deployment-1')).toBeInTheDocument();
  });

  it('names own sessions when the project search is refused', async () => {
    renderPage({ projectSessionsRefused: true });

    expect(await screen.findByText('name-session-1')).toBeInTheDocument();
    expect(screen.getByText('name-deployment-1')).toBeInTheDocument();
  });

  it('names own deployments when the project search is empty', async () => {
    renderPage({ projectDeploymentsEmpty: true });

    expect(await screen.findByText('name-deployment-1')).toBeInTheDocument();
  });

  it.each([
    ['deployment', { skipDeployments: false, skipSessions: true }],
    ['session', { skipDeployments: true, skipSessions: false }],
  ] as const)(
    'searches only for %s targets on a page of them',
    async (entityType, skipped) => {
      const { nameReads } = renderPage({
        addresses: [
          { fieldId: 'address-1', entityType, entityId: `${entityType}-1` },
        ],
      });

      expect(
        await screen.findByText(`name-${entityType}-1`),
      ).toBeInTheDocument();
      expect(nameReads()[0].variables).toMatchObject(skipped);
    },
  );

  it('keeps the addresses when the names cannot be read', async () => {
    renderPage({ namesFail: true });

    expect(await screen.findByText('deployment-1')).toBeInTheDocument();
    expect(screen.getByText('session-1')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'https://qwen3.apps.example.com' }),
    ).toBeInTheDocument();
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

    mockProject = { id: 'project-2', name: 'other' };
    await act(() => router.navigate('/project/other/app-addresses?current=2'));

    await waitFor(() =>
      expect(listReads().at(-1)?.variables).toMatchObject({
        projectId: 'project-2',
        offset: 0,
      }),
    );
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
