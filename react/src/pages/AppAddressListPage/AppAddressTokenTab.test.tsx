/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AppAddressListPage from './AppAddressListPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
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
const MY_ID = 'user-me';
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, values?: { port?: number; num?: number }) =>
      [key, values?.port, values?.num]
        .filter((part) => part !== undefined)
        .join(' '),
    i18n: { language: 'en' },
  }),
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
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: MY_ID, email: 'myself@example.com' }],
}));
vi.mock('../../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({ maskUserInfo: false }),
}));

// Astryx keeps announced text in a live region that outlives a test.
const NOT_ANNOUNCED = { ignore: '[data-astryx-live-region]' };

interface Token {
  fieldId: string;
  ingressId?: string;
  userId?: string | null;
  expiresAt?: string | null;
  /** The addresses of the app, the newest first. */
  addresses?: Array<'APPLIED' | 'RELEASING'>;
  /** The viewer may not read the ingress. */
  hasNoIngress?: boolean;
}

interface ServerState {
  tokens?: Token[];
  totalCount?: number;
  /** Apps the viewer holds no UPDATE on. */
  readOnly?: string[];
  listFails?: boolean;
  permissionsFail?: boolean;
  /** The project whose token read is never answered. */
  pendingProjectId?: string;
}

const fromNow = (ms: number) => new Date(Date.now() + ms).toISOString();

const renderPage = (
  server: ServerState = {},
  url = '/project/default/app-addresses?tab=access-tokens',
) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  const operations: OperationDescriptor['request'][] = [];
  const state = {
    ...server,
    tokens: server.tokens ?? [{ fieldId: 'token-1' }],
  };

  const resolve = (operation: OperationDescriptor) => {
    operations.push(operation.request);
    const { variables, node } = operation.request;
    switch (node.params.name) {
      case 'AppAddressTokenTableQuery':
        if (variables.projectId === state.pendingProjectId) return null;
        if (state.listFails) {
          return {
            data: { project: null },
            errors: [
              { message: 'failed', path: ['project', 'ingressAccessTokens'] },
            ],
          };
        }
        return {
          data: {
            project: {
              id: variables.projectId,
              ingressAccessTokens: {
                totalCount: state.totalCount ?? state.tokens.length,
                items: state.tokens.map((token) => {
                  const ingressId = token.ingressId ?? 'app-1';
                  return {
                    fieldId: token.fieldId,
                    ingressId,
                    userId: token.userId ?? null,
                    expiresAt:
                      token.expiresAt === undefined
                        ? fromNow(30 * DAY)
                        : token.expiresAt,
                    createdAt: fromNow(-DAY),
                    ingress: token.hasNoIngress
                      ? null
                      : {
                          id: `node-${ingressId}`,
                          targetEntityType: 'deployment',
                          targetEntityId: `deployment-of-${ingressId}`,
                          appName: null,
                          targetPort: 8000,
                          frontends: (token.addresses ?? ['APPLIED']).map(
                            (addressState, index) => ({
                              fieldId: `${ingressId}-address-${index}`,
                              url: `https://${ingressId}-${index}.example.com`,
                              state: addressState,
                            }),
                          ),
                        },
                  };
                }),
              },
            },
          },
        };
      case 'useAppUpdatePermissionsQuery':
        if (state.permissionsFail) {
          return {
            data: null,
            errors: [{ message: 'failed' }],
          } as unknown as GraphQLResponse;
        }
        return {
          data: {
            myHeldPermissions: {
              items: variables.input.items.map(
                ({ scopeId }: { scopeId: string }) => ({
                  permissions: state.readOnly?.includes(scopeId)
                    ? ['READ']
                    : ['READ', 'UPDATE'],
                }),
              ),
            },
          },
        };
      case 'AppAddressTokenTableDeleteMutation':
        state.tokens = state.tokens.filter(
          ({ fieldId }) => fieldId !== variables.id,
        );
        return {
          data: { purgeIngressAccessToken: { fieldId: variables.id } },
        };
      case 'AppAddressTableQuery':
        return {
          data: {
            project: {
              id: variables.projectId,
              ingressFrontends: { totalCount: 25, items: [] },
              settling: { totalCount: 0 },
            },
          },
        };
      case 'useAppTargetNamesDeploymentQuery':
        return {
          data: {
            scopedDeployments: {
              items: variables.ids.map((id: string) => ({
                id: `node-${id}`,
                entityId: id,
                name: `name-${id}`,
              })),
            },
          },
        };
      default:
        return { data: { myDeployments: { items: [] } } };
    }
  };
  // Each resolver answers one operation; the queue drops equal functions together.
  for (let i = 0; i < 60; i += 1) {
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
        <BAIApp>
          <RouterProvider router={router} />
        </BAIApp>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  const reads = (name = 'AppAddressTokenTableQuery') =>
    operations.filter(({ node }) => node.params.name === name);
  return { router, reads, state };
};

const openTab = (name: 'addresses' | 'tokens') =>
  userEvent.click(
    screen.getByRole('button', {
      name:
        name === 'tokens'
          ? 'appAddress.AccessTokens'
          : 'ingressGatewayGroup.Addresses',
    }),
  );

const deleteButtonOf = async (token: string) =>
  (await rowOf(token)).findByRole('button', {
    name: 'appAddress.DeleteToken',
  });

const deleteToken = async (token: string) => {
  await userEvent.click(await deleteButtonOf(token));
  const dialog = within(await screen.findByRole('dialog'));
  await userEvent.type(
    dialog.getByRole('textbox'),
    'data.folders.DeleteForeverConfirmText',
  );
  await userEvent.click(dialog.getByRole('button', { name: /^Delete$/ }));
};

const tableText = (text: string) =>
  within(screen.getByRole('table')).queryByText(text);

const rowOf = async (text: string) =>
  within((await screen.findByText(text)).closest('tr') as HTMLElement);

describe('AppAddressListPage, access tokens tab', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('lists the shared tokens with their app and address', async () => {
    const { reads } = renderPage();

    expect(
      await screen.findByText('name-deployment-of-app-1'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'ingressGatewayGroup.Deployment, appAddress.PortNumber 8000',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'https://app-1-0.example.com' }),
    ).toHaveAttribute('href', '/project/default/app-addresses/app-1-address-0');
    expect(screen.queryByText('appAddress.TokenUser')).not.toBeInTheDocument();
    expect(reads()[0].variables).toEqual({
      projectId: 'project-1',
      limit: 10,
      offset: 0,
      filter: { hasUser: false },
      orderBy: [{ createdAt: 'DESC' }],
    });
    expect(reads('AppAddressTableQuery')).toHaveLength(0);
  });

  it('lists the personal tokens with their user from the first page', async () => {
    const { reads } = renderPage(
      { tokens: [{ fieldId: 'token-1', userId: MY_ID }], totalCount: 25 },
      '/project/default/app-addresses?tab=access-tokens&current=2',
    );
    await screen.findByText('token-1');

    await userEvent.click(
      screen.getByRole('radio', { name: 'appAddress.TokenUsePersonal' }),
    );

    expect(await screen.findByText('myself@example.com')).toBeInTheDocument();
    expect(reads().at(-1)?.variables).toMatchObject({
      offset: 0,
      filter: { hasUser: true },
    });
    expect(window.location.search).toContain('tokenUse=personal');
  });

  it('asks for the order and the page the URL holds', async () => {
    const { reads } = renderPage(
      { totalCount: 25 },
      '/project/default/app-addresses?tab=access-tokens&order=expiresAt&current=2',
    );

    await screen.findByText('token-1');
    expect(reads()[0].variables).toMatchObject({
      offset: 10,
      orderBy: [{ expiresAt: 'ASC' }],
    });
  });

  it('keeps the page of one tab out of the other', async () => {
    const { reads } = renderPage(
      { totalCount: 25 },
      '/project/default/app-addresses?tab=access-tokens&current=2&order=expiresAt',
    );
    await screen.findByText('token-1');

    await userEvent.click(
      screen.getByRole('button', { name: 'ingressGatewayGroup.Addresses' }),
    );

    await waitFor(() =>
      expect(reads('AppAddressTableQuery')[0]?.variables).toMatchObject({
        offset: 0,
        orderBy: [{ createdAt: 'DESC' }],
      }),
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'appAddress.AccessTokens' }),
    );

    await screen.findByText('token-1');
    expect(window.location.search).toContain('current=2');
    expect(window.location.search).toContain('order=expiresAt');
  });

  it('tells how close each token is to its expiry', async () => {
    renderPage({
      tokens: [
        { fieldId: 'token-soon', expiresAt: fromNow(5 * DAY + HOUR) },
        { fieldId: 'token-today', expiresAt: fromNow(12 * HOUR) },
        { fieldId: 'token-past', expiresAt: fromNow(-DAY) },
        { fieldId: 'token-none', expiresAt: null },
        { fieldId: 'token-later', expiresAt: fromNow(8 * DAY + HOUR) },
      ],
    });

    const soon = await rowOf('token-soon');
    expect(soon.getByText('appAddress.DaysLeft 5')).toBeInTheDocument();
    expect(
      (await rowOf('token-today')).getByText('appAddress.LessThanADayLeft'),
    ).toBeInTheDocument();
    const past = await rowOf('token-past');
    expect(past.getByText('appAddress.Expired')).toBeInTheDocument();
    expect(past.queryByText(/Left|DaysLeft/)).not.toBeInTheDocument();
    expect(
      (await rowOf('token-none')).getByText(
        'deployment.accessToken.NoExpiration',
      ),
    ).toBeInTheDocument();
    const later = await rowOf('token-later');
    expect(later.queryByText(/Left|DaysLeft/)).not.toBeInTheDocument();
    expect(later.queryByText('appAddress.Expired')).not.toBeInTheDocument();
  });

  it('shows the first address not being released, and how many more', async () => {
    renderPage({
      tokens: [
        { fieldId: 'token-zero', ingressId: 'zero', addresses: [] },
        { fieldId: 'token-one', ingressId: 'one' },
        {
          fieldId: 'token-three',
          ingressId: 'three',
          addresses: ['RELEASING', 'APPLIED', 'APPLIED', 'APPLIED'],
        },
      ],
    });

    const zero = await rowOf('token-zero');
    expect(zero.getByText('-')).toBeInTheDocument();
    expect(zero.queryByRole('link')).not.toBeInTheDocument();
    const one = await rowOf('token-one');
    expect(one.getByRole('link')).toHaveAccessibleName(
      'https://one-0.example.com',
    );
    expect(one.queryByText(/MoreAddresses/)).not.toBeInTheDocument();
    const three = await rowOf('token-three');
    expect(three.getByRole('link')).toHaveAccessibleName(
      'https://three-1.example.com',
    );
    expect(three.getByText('appAddress.MoreAddresses 2')).toBeInTheDocument();
    // An app whose addresses are all released can still have its token deleted.
    expect(
      await zero.findByRole('button', { name: 'appAddress.DeleteToken' }),
    ).toBeInTheDocument();
  });

  it('offers deletion only for the apps the viewer may update', async () => {
    renderPage({
      tokens: [
        { fieldId: 'token-mine', ingressId: 'app-1' },
        { fieldId: 'token-read', ingressId: 'app-2' },
        { fieldId: 'token-forever', ingressId: 'app-1', expiresAt: null },
      ],
      readOnly: ['app-2'],
    });

    expect(
      await (
        await rowOf('token-mine')
      ).findByRole('button', {
        name: 'appAddress.DeleteToken',
      }),
    ).not.toHaveAttribute('aria-disabled', 'true');
    expect(
      (await rowOf('token-read')).queryByRole('button', {
        name: 'appAddress.DeleteToken',
      }),
    ).not.toBeInTheDocument();
    expect(
      (await rowOf('token-forever')).getByRole('button', {
        name: 'appAddress.DeleteToken',
      }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('deletes a token and reads the list again', async () => {
    const user = userEvent.setup();
    const { reads } = renderPage({
      tokens: [{ fieldId: 'token-1' }, { fieldId: 'token-2' }],
    });

    await user.click(
      await (
        await rowOf('token-1')
      ).findByRole('button', {
        name: 'appAddress.DeleteToken',
      }),
    );
    const dialog = within(await screen.findByRole('dialog'));
    expect(
      dialog.getByText('appAddress.DeleteTokenWarning'),
    ).toBeInTheDocument();
    await user.type(
      dialog.getByRole('textbox'),
      'data.folders.DeleteForeverConfirmText',
    );
    await user.click(dialog.getByRole('button', { name: /^Delete$/ }));

    await waitFor(() => expect(tableText('token-1')).not.toBeInTheDocument());
    await waitFor(() => expect(reads()).toHaveLength(2));
    expect(reads('AppAddressTokenTableDeleteMutation')[0].variables).toEqual({
      id: 'token-1',
    });
    expect(screen.getByText('token-2')).toBeInTheDocument();
  });

  it('goes back a page when the page has no token left', async () => {
    const { reads } = renderPage(
      { tokens: [], totalCount: 10 },
      '/project/default/app-addresses?tab=access-tokens&current=2',
    );

    await waitFor(() =>
      expect(reads().at(-1)?.variables).toMatchObject({ offset: 0 }),
    );
  });

  it('shows an error when the first read fails', async () => {
    renderPage({ listFails: true });

    expect(
      await screen.findByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('keeps the tokens when a read again fails, and reads again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTimeAsync,
    });
    const { reads, state } = renderPage({
      tokens: [{ fieldId: 'token-1' }, { fieldId: 'token-2' }],
    });
    await user.click(
      await (
        await rowOf('token-1')
      ).findByRole('button', {
        name: 'appAddress.DeleteToken',
      }),
    );
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(
      dialog.getByRole('textbox'),
      'data.folders.DeleteForeverConfirmText',
    );
    state.listFails = true;
    await user.click(dialog.getByRole('button', { name: /^Delete$/ }));
    await waitFor(() => expect(reads()).toHaveLength(2));
    expect(screen.getByText('token-2')).toBeInTheDocument();

    state.listFails = false;
    await act(() => vi.advanceTimersByTimeAsync(5000));

    await waitFor(() =>
      expect(screen.queryByText('token-1', NOT_ANNOUNCED)).toBeNull(),
    );
    expect(screen.getByText('token-2')).toBeInTheDocument();
  });

  it('reads the first page of the project switched to', async () => {
    const { router, reads } = renderPage(
      { totalCount: 25 },
      '/project/default/app-addresses?tab=access-tokens&current=2',
    );
    await screen.findByText('token-1');

    await act(() =>
      router.navigate(
        '/project/other/app-addresses?tab=access-tokens&current=2',
      ),
    );

    await waitFor(() =>
      expect(reads().at(-1)?.variables).toMatchObject({
        projectId: 'project-2',
        offset: 0,
      }),
    );
  });

  it('shows a token of an app that cannot be read without its app', async () => {
    renderPage({ tokens: [{ fieldId: 'token-1', hasNoIngress: true }] });

    const row = await rowOf('token-1');
    expect(row.getAllByText('-')).toHaveLength(2);
    expect(row.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows an error when the first permission read fails, and reads it again on a revisit', async () => {
    const { state } = renderPage({ permissionsFail: true });
    expect(
      await screen.findByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).toBeInTheDocument();

    state.permissionsFail = false;
    await openTab('addresses');
    await openTab('tokens');

    expect(await deleteButtonOf('token-1')).toBeInTheDocument();
    expect(
      screen.queryByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
  });

  it('keeps the table when the permissions fail to be read on a revisit', async () => {
    const { reads, state } = renderPage();
    await deleteButtonOf('token-1');

    state.permissionsFail = true;
    await openTab('addresses');
    await openTab('tokens');

    await waitFor(() =>
      expect(reads('useAppUpdatePermissionsQuery')).toHaveLength(2),
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(await deleteButtonOf('token-1')).toBeInTheDocument();
    expect(
      screen.queryByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
  });

  it('keeps the table when the permissions of the apps left fail to be read', async () => {
    const { reads, state } = renderPage({
      tokens: [
        { fieldId: 'token-1', ingressId: 'app-1' },
        { fieldId: 'token-2', ingressId: 'app-2' },
      ],
    });
    await deleteButtonOf('token-2');

    state.permissionsFail = true;
    await deleteToken('token-1');

    await waitFor(() =>
      expect(reads('useAppUpdatePermissionsQuery')).toHaveLength(2),
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(tableText('token-1')).not.toBeInTheDocument();
    expect(await deleteButtonOf('token-2')).toBeInTheDocument();
    expect(
      screen.queryByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).not.toBeInTheDocument();
  });

  it('shows an error when the permissions of the apps of another page fail to be read', async () => {
    const { router, state } = renderPage({
      tokens: [{ fieldId: 'token-1', ingressId: 'app-1' }],
      totalCount: 20,
    });
    await deleteButtonOf('token-1');

    state.permissionsFail = true;
    state.tokens = [{ fieldId: 'token-11', ingressId: 'app-2' }];
    await act(() =>
      router.navigate(
        '/project/default/app-addresses?tab=access-tokens&current=2',
      ),
    );

    expect(
      await screen.findByText('errorBoundary.Title', NOT_ANNOUNCED),
    ).toBeInTheDocument();
  });

  it('draws no token of the project left while the next one is read', async () => {
    const { router, reads } = renderPage({ pendingProjectId: 'project-2' });
    await screen.findByText('token-1');

    await act(() =>
      router.navigate('/project/other/app-addresses?tab=access-tokens'),
    );

    await waitFor(() =>
      expect(reads().at(-1)?.variables.projectId).toBe('project-2'),
    );
    expect(screen.queryByText('token-1')).not.toBeInTheDocument();
  });

  it.each([
    ['tokens', 'addresses', 'access-tokens', 'AppAddressTokenTableQuery'],
    ['addresses', 'tokens', 'addresses', 'AppAddressTableQuery'],
  ] as const)(
    'opens the %s tab left on page 2 at the first page of another project',
    async (left, shown, tab, query) => {
      const { router, reads } = renderPage(
        { totalCount: 25 },
        `/project/default/app-addresses?tab=${tab}&current=2`,
      );
      await waitFor(() => expect(reads(query)[0]?.variables.offset).toBe(10));
      await openTab(shown);

      await act(() =>
        router.navigate(
          `/project/other/app-addresses${window.location.search}`,
        ),
      );
      await openTab(left);

      await waitFor(() =>
        expect(reads(query).at(-1)?.variables).toMatchObject({
          projectId: 'project-2',
          offset: 0,
        }),
      );
      expect(window.location.search).not.toContain('current=2');
      expect(
        reads(query).filter(
          ({ variables }) =>
            variables.projectId === 'project-2' && variables.offset !== 0,
        ),
      ).toHaveLength(0);
    },
  );
});
