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
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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

interface App {
  id: string;
  port?: number;
  appName?: string;
  addresses?: Array<'APPLIED' | 'RELEASING'>;
}

interface ServerState {
  /** The apps of the project. */
  apps?: App[];
  /** The reason the server refuses to issue with. */
  issueRefusal?: string;
  tokens?: Token[];
  totalCount?: number;
  /** Apps the viewer holds no UPDATE on. */
  readOnly?: string[];
  listFails?: boolean;
  permissionsFail?: boolean;
  /** The project whose token read is never answered. */
  pendingProjectId?: string;
  /** The issue is answered by the test. */
  holdIssue?: boolean;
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
      case 'AppAddressAppSelectQuery': {
        const apps = state.apps ?? [{ id: 'app-1', port: 8000 }];
        return {
          data: {
            project: {
              id: variables.projectId,
              ingresses: {
                totalCount: apps.length,
                items: apps
                  .slice(variables.offset, variables.offset + variables.limit)
                  .map((app) => ({
                    id: `node-${app.id}`,
                    entityId: app.id,
                    targetEntityType: app.appName ? 'session' : 'deployment',
                    targetEntityId: `target-of-${app.id}`,
                    appName: app.appName ?? null,
                    targetPort: app.port ?? null,
                    frontends: (app.addresses ?? ['APPLIED']).map(
                      (addressState, index) => ({
                        url: `https://${app.id}-${index}.example.com`,
                        state: addressState,
                      }),
                    ),
                  })),
              },
            },
          },
        };
      }
      case 'AppAddressAccessTokenCreateModalMutation':
      case 'AppAddressAccessTokenCreateModalMyMutation': {
        if (state.holdIssue) return null;
        if (state.issueRefusal) {
          return {
            data: null,
            errors: [{ message: state.issueRefusal }],
          } as unknown as GraphQLResponse;
        }
        const isPersonal = node.params.name.endsWith('MyMutation');
        state.tokens = [
          { fieldId: 'token-new', userId: isPersonal ? MY_ID : null },
        ];
        return {
          data: {
            [isPersonal
              ? 'createMyIngressAccessToken'
              : 'createIngressAccessToken']: {
              token: 'secret-token-text',
              accessToken: {
                fieldId: 'token-new',
                expiresAt: fromNow(90 * DAY),
              },
            },
          },
        };
      }
      case 'useAppTargetNamesSessionQuery':
        return { data: { scopedSessions: { items: [] } } };
      default:
        return { data: { myDeployments: { items: [] } } };
    }
  };
  // Each resolver answers one operation; the queue drops equal functions together.
  for (let i = 0; i < 80; i += 1) {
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
  return { router, reads, state, environment };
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

describe('AppAddressListPage, issuing an access token', () => {
  // jsdom has none, and the option list scrolls to the highlighted row.
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  const openIssueDialog = async () => {
    await userEvent.click(
      await screen.findByRole('button', { name: 'appAddress.CreateToken' }),
    );
    return within(await screen.findByRole('dialog'));
  };
  const openApps = async (dialog: ReturnType<typeof within>) => {
    await userEvent.click(
      await dialog.findByRole('combobox', { name: 'appAddress.App' }),
    );
    return screen.findByRole('listbox', { name: 'appAddress.App' });
  };
  const appOption = (name: RegExp) => screen.findByRole('option', { name });
  const chooseApp = async (dialog: ReturnType<typeof within>, name: RegExp) => {
    await openApps(dialog);
    const option = await appOption(name);
    await waitFor(() =>
      expect(option).not.toHaveAttribute('aria-disabled', 'true'),
    );
    await userEvent.click(option);
  };
  const create = (dialog: ReturnType<typeof within>) =>
    userEvent.click(dialog.getByRole('button', { name: 'button.Create' }));
  const issues = (reads: (name: string) => unknown[]) => [
    ...reads('AppAddressAccessTokenCreateModalMutation'),
    ...reads('AppAddressAccessTokenCreateModalMyMutation'),
  ];

  it('offers the button on the access tokens tab only', async () => {
    renderPage({}, '/project/default/app-addresses');

    expect(
      screen.queryByRole('button', { name: 'appAddress.CreateToken' }),
    ).not.toBeInTheDocument();
    await openTab('tokens');
    expect(
      await screen.findByRole('button', { name: 'appAddress.CreateToken' }),
    ).toBeInTheDocument();
  });

  it('issues nothing before an app is chosen', async () => {
    const { reads } = renderPage();
    const dialog = await openIssueDialog();
    await dialog.findByRole('combobox', { name: 'appAddress.App' });

    await create(dialog);

    expect(
      await dialog.findByText('appAddress.SelectAppRequired'),
    ).toBeInTheDocument();
    expect(issues(reads)).toHaveLength(0);
  });

  it.each([
    [
      'shared',
      'appAddress.TokenUseShared',
      'AppAddressAccessTokenCreateModalMutation',
    ],
    [
      'personal',
      'appAddress.TokenUsePersonal',
      'AppAddressAccessTokenCreateModalMyMutation',
    ],
  ])(
    'issues a %s token of the app chosen, shown once and kept out of the store',
    async (use, label, mutation) => {
      const { router, reads, environment, state } = renderPage(
        {
          apps: [
            { id: 'app-1', port: 8000 },
            { id: 'app-2', appName: 'jupyter' },
          ],
          totalCount: 25,
        },
        '/project/default/app-addresses?tab=access-tokens&current=2',
      );
      const dialog = await openIssueDialog();
      await chooseApp(dialog, /jupyter/);
      await userEvent.click(dialog.getByRole('radio', { name: label }));

      await create(dialog);

      expect(await screen.findByText('secret-token-text')).toBeInTheDocument();
      expect(issues(reads)).toHaveLength(1);
      expect(reads(mutation)[0].variables.ingressId).toBe('app-2');
      await waitFor(() =>
        expect(reads().at(-1)?.variables).toMatchObject({
          offset: 0,
          filter: { hasUser: use === 'personal' },
        }),
      );
      expect(await screen.findByText('token-new')).toBeInTheDocument();
      expect(screen.getByText('secret-token-text')).toBeInTheDocument();
      expect(
        JSON.stringify(environment.getStore().getSource().toJSON()),
      ).not.toContain('secret-token-text');
      expect(window.location.href).not.toContain('secret-token-text');
      expect(JSON.stringify({ ...window.localStorage })).not.toContain(
        'secret-token-text',
      );

      // Neither a tab switch nor a project switch closes the only view.
      state.tokens = [];
      await act(() =>
        router.navigate('/project/default/app-addresses?tab=addresses'),
      );
      await waitFor(() =>
        expect(reads('AppAddressTableQuery')).toHaveLength(1),
      );
      expect(screen.getByText('secret-token-text')).toBeInTheDocument();
      await act(() =>
        router.navigate('/project/other/app-addresses?tab=access-tokens'),
      );
      await waitFor(() =>
        expect(reads().at(-1)?.variables.projectId).toBe('project-2'),
      );
      expect(screen.getByText('secret-token-text')).toBeInTheDocument();
    },
  );

  it('reads the list again on the page already shown', async () => {
    const { reads } = renderPage();
    const dialog = await openIssueDialog();
    await chooseApp(dialog, /8000/);
    const before = reads().length;

    await create(dialog);

    expect(await screen.findByText('token-new')).toBeInTheDocument();
    expect(reads().length).toBe(before + 1);
  });

  it('lets an app of the next page be chosen, one with no address too', async () => {
    const { reads } = renderPage({
      apps: Array.from({ length: 12 }, (_, i) => ({
        id: `app-${i}`,
        port: 8000 + i,
        addresses: i === 11 ? [] : undefined,
      })),
    });
    const dialog = await openIssueDialog();
    const listbox = await openApps(dialog);
    await appOption(/PortNumber 8000/);
    expect(screen.queryByRole('option', { name: /8011/ })).toBeNull();

    fireEvent.scroll(listbox);

    const option = await appOption(/PortNumber 8011/);
    expect(option).toHaveTextContent('ingressGatewayGroup.NoAddress');
    await waitFor(() =>
      expect(option).not.toHaveAttribute('aria-disabled', 'true'),
    );
    await userEvent.click(option);
    await create(dialog);
    await waitFor(() => expect(issues(reads)).toHaveLength(1));
    expect(
      reads('AppAddressAccessTokenCreateModalMutation')[0].variables.ingressId,
    ).toBe('app-11');
  });

  it('asks the permissions of the apps of the next page only', async () => {
    const { reads } = renderPage({
      apps: Array.from({ length: 12 }, (_, i) => ({
        id: `app-${String(i).padStart(2, '0')}`,
        port: 8000 + i,
      })),
      readOnly: ['app-00'],
      tokens: [],
    });
    const asked = () =>
      reads('useAppUpdatePermissionsQuery').map((read) =>
        read.variables.input.items.map(
          (item: { scopeId: string }) => item.scopeId,
        ),
      );
    const dialog = await openIssueDialog();
    const listbox = await openApps(dialog);
    await waitFor(() => expect(asked()).toHaveLength(1));

    fireEvent.scroll(listbox);

    const next = await appOption(/PortNumber 8011/);
    await waitFor(() =>
      expect(next).not.toHaveAttribute('aria-disabled', 'true'),
    );
    expect(asked()[1]).toEqual(['app-10', 'app-11']);
    expect(asked()).toHaveLength(2);
    // The answer of the first page stands.
    expect(await appOption(/PortNumber 8000/)).toHaveTextContent(
      'appAddress.NoUpdateOnApp',
    );

    // A dialog opened again asks anew.
    await userEvent.click(
      dialog.getByRole('button', { name: 'general.button.Cancel' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    const again = await openIssueDialog();
    await openApps(again);
    await waitFor(() => expect(asked()).toHaveLength(3));
    expect(asked()[2]).toHaveLength(10);
  });

  it('shows the first address not being released under the app', async () => {
    renderPage({
      apps: [{ id: 'app-1', port: 8000, addresses: ['RELEASING', 'APPLIED'] }],
    });
    const dialog = await openIssueDialog();
    await openApps(dialog);

    const option = await appOption(/name-target-of-app-1, .*8000/);
    expect(option).toHaveTextContent('https://app-1-1.example.com');
    expect(option).not.toHaveTextContent('https://app-1-0.example.com');
  });

  it('disables an app the viewer may not update, with the reason', async () => {
    renderPage({ readOnly: ['app-1'] });
    const dialog = await openIssueDialog();
    await openApps(dialog);
    const option = await appOption(/8000/);

    expect(option).toHaveAttribute('aria-disabled', 'true');
    await waitFor(() =>
      expect(option).toHaveTextContent('appAddress.NoUpdateOnApp'),
    );
  });

  it('does not take a failed permission read for no permission', async () => {
    renderPage({ tokens: [], permissionsFail: true });
    await userEvent.click(
      await screen.findByRole('button', { name: 'appAddress.CreateToken' }),
    );

    // The error reaches the boundary around the page, the router's here.
    expect(
      await screen.findByText('Unexpected Application Error!'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.NoUpdateOnApp'),
    ).not.toBeInTheDocument();
  });

  it('keeps the app and the expiry when the server refuses', async () => {
    const { reads, state } = renderPage({
      issueRefusal: 'The app is being deleted.',
    });
    const dialog = await openIssueDialog();
    await chooseApp(dialog, /8000/);
    await userEvent.click(
      dialog.getByRole('combobox', {
        name: 'deployment.accessToken.Expiration',
      }),
    );
    // 7 days, the first preset; the default is 90.
    await userEvent.click((await screen.findAllByRole('option'))[0]);

    await create(dialog);

    expect(
      await dialog.findByText('The app is being deleted.'),
    ).toBeInTheDocument();
    expect(
      dialog.getByRole('combobox', { name: 'appAddress.App' }),
    ).toHaveTextContent(/8000/);
    state.issueRefusal = undefined;
    await create(dialog);
    await waitFor(() => expect(issues(reads)).toHaveLength(2));
    const [first, second] = reads('AppAddressAccessTokenCreateModalMutation');
    expect(second.variables.ingressId).toBe(first.variables.ingressId);
    expect(
      Date.parse(second.variables.input.expiresAt) -
        Date.parse(first.variables.input.expiresAt),
    ).toBeLessThan(HOUR);
    expect(
      (Date.parse(second.variables.input.expiresAt) - Date.now()) / DAY,
    ).toBeCloseTo(7, 1);
  });

  it('does not open the issue dialog again after the tab is left', async () => {
    const { router } = renderPage();
    const dialog = await openIssueDialog();
    await dialog.findByRole('combobox', { name: 'appAddress.App' });

    // As "back" does: the tab changes with no press on the tab list.
    await act(() =>
      router.navigate('/project/default/app-addresses?tab=addresses'),
    );
    await openTab('tokens');
    await screen.findByRole('button', { name: 'appAddress.CreateToken' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['the tab', '/project/default/app-addresses?tab=addresses&current=3'],
    ['the project', '/project/other/app-addresses?tab=access-tokens'],
  ])(
    'shows the token of an issue answered after %s changed',
    async (_changed, url) => {
      const { router, reads, environment } = renderPage({ holdIssue: true });
      const dialog = await openIssueDialog();
      await chooseApp(dialog, /8000/);
      await create(dialog);
      await waitFor(() => expect(issues(reads)).toHaveLength(1));

      await act(() => router.navigate(url));
      await act(async () =>
        environment.mock.resolveMostRecentOperation({
          data: {
            createIngressAccessToken: {
              token: 'late-token-text',
              accessToken: { fieldId: 'token-new', expiresAt: fromNow(DAY) },
            },
          },
        }),
      );

      expect(await screen.findByText('late-token-text')).toBeInTheDocument();
      // The list of the view left is not the one to move.
      await act(() => new Promise((r) => setTimeout(r, 300)));
      expect(`${window.location.pathname}${window.location.search}`).toBe(url);
    },
  );

  it('tells that the project has no app', async () => {
    renderPage({ apps: [] });
    const dialog = await openIssueDialog();

    expect(
      await dialog.findByText('appAddress.NoAppToIssueFor'),
    ).toBeInTheDocument();
  });

  it('closes the issue dialog on a project switch', async () => {
    const { router, reads } = renderPage();
    const dialog = await openIssueDialog();
    await dialog.findByRole('combobox', { name: 'appAddress.App' });

    await act(() =>
      router.navigate('/project/other/app-addresses?tab=access-tokens'),
    );

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await openIssueDialog();
    await waitFor(() =>
      expect(
        reads('AppAddressAppSelectQuery').at(-1)?.variables.projectId,
      ).toBe('project-2'),
    );
  });
});
