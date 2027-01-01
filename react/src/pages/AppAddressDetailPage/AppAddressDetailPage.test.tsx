/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import { maskUserIdentity } from '../../helper';
import AppAddressDetailPage from './AppAddressDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { inspect } from 'node:util';
import { NuqsTestingAdapter, type UrlUpdateEvent } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import {
  type Location,
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const ADDRESS_ID = '00000000-0000-0000-0000-000000000001';
const DEPLOYMENT_ID = '00000000-0000-0000-0000-000000000002';
const INGRESS_ID = '00000000-0000-0000-0000-000000000003';
const PROJECT_ID = '00000000-0000-0000-0000-000000000006';
const MY_ID = '00000000-0000-0000-0000-000000000004';
const OTHER_ID = '00000000-0000-0000-0000-000000000005';
const TOKENS = [
  {
    fieldId: '00000000-0000-0000-0000-00000000000a',
    userId: null,
    expiresAt: '2099-01-01T00:00:00Z',
    createdAt: '2026-01-02T00:00:00Z',
  },
  {
    fieldId: '00000000-0000-0000-0000-00000000000b',
    userId: null,
    expiresAt: '2000-01-01T00:00:00Z',
    createdAt: '1999-01-01T00:00:00Z',
  },
];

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
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: MY_ID, email: 'myself@example.com' }],
}));
vi.mock('../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({ accessibleProjects: [] }),
}));
const loginConfig = { maskUserInfo: false };
vi.mock('../../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => loginConfig,
}));
// The real one reads the client for its version redirect.
vi.mock('../../components/WebUINavigate', async () => ({
  default: (await import('react-router-dom')).Navigate,
}));
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => (key: string) => `/project/default/${key}`,
}));

interface PageState {
  entityType?: 'deployment' | 'session';
  state?: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  url?: string | null;
  subdomain?: string;
  isGroupReadable?: boolean;
  isDeploymentReadable?: boolean;
  isMissing?: boolean;
  httpsPorts?: number[];
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
  failureReason?: string | null;
  deploymentState?: 'READY' | 'STOPPED';
  groupId?: string;
  groupDomain?: string;
  permissions?: string[];
  tokens?: Array<{
    fieldId: string;
    userId: string | null;
    expiresAt: string | null;
    createdAt: string;
  }>;
  tokenCount?: number;
  isTokenReadRefused?: boolean;
  isSessionReadable?: boolean;
  /** `entity_share` on the ingress; none by default. */
  sharePermissions?: string[];
  previousAddress?: {
    ingressGatewayGroupId: string;
    ingressGatewayGroupName: string;
    ingressGatewayGroupPurpose: 'PUBLIC' | 'AUTHENTICATED';
    subdomain: string;
    port: number;
  } | null;
}

const PREVIOUS = {
  ingressGatewayGroupId: 'group-public',
  ingressGatewayGroupName: 'partner-public',
  ingressGatewayGroupPurpose: 'PUBLIC' as const,
  subdomain: 'qwen3-chat',
  port: 443,
};

const resolvePending = async (
  environment: RelayMockEnvironment,
  name: string,
  resolver: (
    operation: OperationDescriptor,
  ) => ReturnType<typeof MockPayloadGenerator.generate>,
) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);
    expect(operation).toBeDefined();
  });
  await act(async () => {
    environment.mock.resolve(operation!, resolver(operation!));
  });
};

const renderPage = async (
  initial: PageState = {},
  {
    tab = 'overview',
    isDetailPending = false,
    search,
  }: { tab?: string; isDetailPending?: boolean; search?: string } = {},
) => {
  const environment = createMockEnvironment();
  const state = {
    entityType: 'deployment',
    state: 'APPLIED',
    url: 'https://qwen3-chat.apps.example.com',
    subdomain: 'qwen3-chat',
    isGroupReadable: true,
    isDeploymentReadable: true,
    isSessionReadable: true,
    isMissing: false,
    httpsPorts: [443, 10000, 10001],
    purpose: 'AUTHENTICATED',
    permissions: ['READ', 'UPDATE'],
    failureReason: null,
    deploymentState: 'READY',
    groupId: ADDRESS_ID,
    groupDomain: 'apps.example.com',
    tokens: TOKENS,
    tokenCount: undefined as number | undefined,
    isTokenReadRefused: false,
    sharePermissions: [] as string[],
    previousAddress: null as PageState['previousAddress'],
    ...initial,
  };
  const resolvePage = (operation: OperationDescriptor) =>
    state.isMissing
      ? {
          data: { ingressFrontend: null },
          errors: [
            {
              message: 'not found',
              path: ['ingressFrontend'],
              extensions: { code: 'ingress-frontend_read_bad-request' },
            },
          ],
        }
      : MockPayloadGenerator.generate(operation, {
          IngressFrontend: () => ({
            ingressId: INGRESS_ID,
            entityType: state.entityType,
            entityId: DEPLOYMENT_ID,
            appName: state.entityType === 'session' ? 'jupyter' : null,
            targetPort: null,
            ingressGatewayGroupId: state.groupId,
            ingressGatewayGroupName: 'default-auth',
            ingressGatewayGroupPurpose: state.purpose,
            ingressGatewayGroupNetwork: 'EXTERNAL',
            ingressGateway: { kind: 'kubernetes' },
            subdomain: state.subdomain,
            port: 443,
            url: state.url,
            state: state.state,
            failureReason: state.failureReason,
            previousAddress: state.previousAddress,
          }),
        });
  const resolveDetail = (operation: OperationDescriptor) => {
    const payload = MockPayloadGenerator.generate(operation, {
      IngressGatewayGroup: () => ({
        wildcardDomain: state.groupDomain,
        httpsPorts: state.httpsPorts,
        tcpPorts: [20000],
        allowedClientIps: [],
      }),
      Deployment: () => ({
        name: 'qwen3',
        projectId: PROJECT_ID,
        state: state.deploymentState,
        desiredState: 'ACTIVE',
      }),
      Session: () => ({ name: 'notebook' }),
      MyHeldPermissionsPayload: () => ({
        items: [
          { permissions: state.permissions },
          { permissions: state.sharePermissions },
        ],
      }),
      IngressAccessTokenPage: () => ({
        items: state.tokens,
        totalCount: state.tokenCount ?? state.tokens.length,
      }),
    });
    if (state.isTokenReadRefused && 'ingress' in (payload.data ?? {})) {
      return {
        data: { ...payload.data, ingress: null },
        errors: [
          {
            message: 'denied',
            path: ['ingress'],
            extensions: { code: 'ingress_read_forbidden' },
          },
        ],
      };
    }
    if (!state.isDeploymentReadable && 'deployment' in (payload.data ?? {})) {
      return {
        data: { ...payload.data, deployment: null },
        errors: [{ message: 'denied', path: ['deployment'] }],
      };
    }
    if (!state.isSessionReadable && 'session' in (payload.data ?? {})) {
      return {
        data: { ...payload.data, session: null },
        errors: [{ message: 'denied', path: ['session'] }],
      };
    }
    return state.isGroupReadable ||
      !('ingressGatewayGroup' in (payload.data ?? {}))
      ? payload
      : {
          data: { ...payload.data, ingressGatewayGroup: null },
          errors: [{ message: 'denied', path: ['ingressGatewayGroup'] }],
        };
  };
  let location: Location | undefined;
  const LocationProbe = () => {
    location = useLocation();
    return null;
  };
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter
        hasMemory
        searchParams={search && `tab=${tab}&${search}`}
        onUrlUpdate={onUrlUpdate}
      >
        <MemoryRouter
          initialEntries={[`/${ADDRESS_ID}?tab=${tab}&${search ?? ''}`]}
        >
          <LocationProbe />
          <BAIApp>
            <Suspense fallback={null}>
              <Routes>
                <Route path=":addressId" element={<AppAddressDetailPage />} />
                <Route path="/project/default/*" element="the deployment" />
              </Routes>
            </Suspense>
          </BAIApp>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await resolvePending(environment, 'AppAddressDetailPageQuery', resolvePage);
  if (!state.isMissing && !isDetailPending) {
    await resolvePending(
      environment,
      {
        overview: 'AppAddressOverviewQuery',
        'access-tokens': 'AppAddressAccessTokensTabQuery',
        'ingress-gateway': 'AppAddressIngressGatewayTabQuery',
      }[tab]!,
      resolveDetail,
    );
    if (state.entityType === 'deployment') {
      await resolvePending(
        environment,
        'AppAddressActionsQuery',
        resolveDetail,
      );
    }
  }
  return {
    environment,
    state,
    resolvePage,
    resolveDetail,
    location: () => location,
    onUrlUpdate,
  };
};

const findMutation = async (
  environment: RelayMockEnvironment,
  name: string,
) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);
    expect(operation).toBeDefined();
  });
  return operation!;
};

const openDialog = async (
  user: ReturnType<typeof userEvent.setup>,
  button: RegExp,
) => {
  await user.click(await screen.findByRole('button', { name: button }));
  return within(await screen.findByRole('dialog'));
};

const submitName = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  const dialog = await openDialog(user, /button.Edit/);
  const input = dialog.getByRole('textbox', { name: 'appAddress.AddressName' });
  await user.clear(input);
  await user.type(input, name);
  await user.click(dialog.getByRole('button', { name: 'button.Save' }));
  return dialog;
};

describe('AppAddressDetailPage', () => {
  beforeEach(() => {
    // jsdom has no scrollIntoView; the group select scrolls its highlighted row.
    Element.prototype.scrollIntoView = vi.fn();
    actAs.target = null;
  });

  it('shows the address and its target', async () => {
    await renderPage();

    expect(
      await screen.findByRole('link', {
        name: /https:\/\/qwen3-chat\.apps\.example\.com/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'qwen3' })).toHaveAttribute(
      'href',
      `/project/default/deployments/${DEPLOYMENT_ID}`,
    );
    expect(
      screen.getByText('appAddress.FirstPortOfRevision'),
    ).toBeInTheDocument();
    expect(screen.getByText('appAddress.AccessGuide')).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'appAddress.AppAddresses' }),
    ).toHaveAttribute('href', '/project/default/app-addresses');
  });

  it.each([
    ['an address with a sign-in', {}],
    [
      'an address with a sign-in still open while it is replaced',
      {
        purpose: 'PUBLIC' as const,
        previousAddress: {
          ...PREVIOUS,
          ingressGatewayGroupPurpose: 'AUTHENTICATED' as const,
        },
      },
    ],
  ])('does not link %s in an act-as tab, and says why', async (_, state) => {
    actAs.target = { userId: OTHER_ID };
    await renderPage(state);

    expect(
      await screen.findByText('actAs.AppSignsInAsAdmin'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('https://qwen3-chat.apps.example.com'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /qwen3-chat\.apps/ }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['a public address', { purpose: 'PUBLIC' as const }],
    [
      'a public address still open while it is replaced',
      { previousAddress: PREVIOUS },
    ],
  ])('links %s in an act-as tab', async (_, state) => {
    actAs.target = { userId: OTHER_ID };
    await renderPage(state);

    expect(
      await screen.findByRole('link', { name: /qwen3-chat\.apps/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('actAs.AppSignsInAsAdmin'),
    ).not.toBeInTheDocument();
  });

  it('links a session address to the session', async () => {
    await renderPage({ entityType: 'session' });

    expect(
      await screen.findByRole('link', { name: 'notebook' }),
    ).toHaveAttribute('href', `/project/default/session/${DEPLOYMENT_ID}`);
  });

  it('shows the group of the address', async () => {
    await renderPage({}, { tab: 'ingress-gateway' });

    expect(await screen.findByText('*.apps.example.com')).toBeInTheDocument();
    expect(screen.getByText('443, 10000-10001')).toBeInTheDocument();
    expect(screen.queryByText('Kubernetes')).not.toBeInTheDocument();
  });

  it('keeps what the address carries when the group cannot be read', async () => {
    await renderPage({ isGroupReadable: false }, { tab: 'ingress-gateway' });

    expect(await screen.findByText('default-auth')).toBeInTheDocument();
    expect(screen.getByText('Kubernetes')).toBeInTheDocument();
    expect(
      screen.queryByText('ingressGatewayGroup.Domain'),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['deployment' as const, { isDeploymentReadable: false }],
    ['session' as const, { isSessionReadable: false }],
  ])(
    'shows an unreadable %s as its ID with no link',
    async (entityType, state) => {
      await renderPage({ entityType, ...state });

      expect(
        await screen.findByText(DEPLOYMENT_ID, { exact: false }),
      ).toBeInTheDocument();
      expect(
        screen
          .getAllByRole('link')
          .filter((link) => link.getAttribute('href')?.includes(DEPLOYMENT_ID)),
      ).toHaveLength(0);
    },
  );

  it.each([
    [['READ', 'UPDATE'], true],
    [['READ'], false],
  ])(
    'offers a user the app alone is shared with %j the token actions: %s',
    async (permissions, canManage) => {
      await renderPage(
        { permissions, isDeploymentReadable: false, isGroupReadable: false },
        { tab: 'access-tokens' },
      );

      expect(await screen.findByText(TOKENS[0].fieldId)).toBeInTheDocument();
      expect(
        !!screen.queryByRole('button', { name: /appAddress.CreateToken/ }),
      ).toBe(canManage);
      expect(
        screen.queryAllByRole('button', { name: /appAddress.DeleteToken/ })
          .length > 0,
      ).toBe(canManage);
      for (const name of [/button.Edit/, /appAddress.Release/]) {
        expect(!!screen.queryByRole('button', { name })).toBe(canManage);
      }
    },
  );

  it('says so when the address has no URL', async () => {
    await renderPage({ url: null, state: 'PENDING' });

    expect(
      await screen.findByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
  });

  it('says so when there is no such address', async () => {
    await renderPage({ isMissing: true });

    expect(await screen.findByText('appAddress.NotFound')).toBeInTheDocument();
  });

  it('shows the previous address while a new name is applied', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await submitName(user, 'qwen3-prod');
    const mutation = await findMutation(
      page.environment,
      'AppAddressSettingModalMutation',
    );
    expect(mutation.request.variables).toEqual({
      id: expect.any(String),
      input: { subdomain: 'qwen3-prod' },
    });

    Object.assign(page.state, {
      state: 'PENDING',
      subdomain: 'qwen3-prod',
      previousAddress: { ...PREVIOUS, ingressGatewayGroupName: 'default-auth' },
    });
    await act(async () => {
      page.environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );
    expect(
      await screen.findByText('appAddress.PreviousAddressNotice'),
    ).toBeInTheDocument();

    // The worker writes the new address, and the next read shows it.
    Object.assign(page.state, {
      previousAddress: null,
      state: 'APPLIED',
      url: 'https://qwen3-prod.apps.example.com',
    });
    await waitFor(
      () =>
        expect(
          page.environment.mock
            .getAllOperations()
            .map((op) => op.request.node.params.name),
        ).toContain('AppAddressDetailPageQuery'),
      { timeout: 7000 },
    );
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );
    expect(
      await screen.findByRole('link', { name: /qwen3-prod\.apps/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
  }, 15000);

  it.each([
    ['subdomain', 'appAddress.NameInUse'],
    ['port', 'appAddress.PortInUse'],
  ])('keeps the dialog with the reason at %s', async (field, reason) => {
    const user = userEvent.setup();
    const { environment } = await renderPage();
    const dialog = await submitName(user, 'taken');
    const mutation = await findMutation(
      environment,
      'AppAddressSettingModalMutation',
    );
    await act(async () => {
      environment.mock.reject(
        mutation,
        Object.assign(new Error('relay'), {
          source: {
            errors: [
              {
                message: 'in use',
                extensions: { errors: [{ field, rule: 'in_use' }] },
              },
            ],
          },
        }),
      );
    });

    expect(await dialog.findByText(reason)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('releases after the name is typed, then returns to the deployment', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openDialog(user, /appAddress.Release/);
    await user.type(dialog.getByRole('textbox'), 'qwen3-chat');
    await user.click(
      dialog.getByRole('button', { name: 'appAddress.Release' }),
    );
    const mutation = await findMutation(
      page.environment,
      'AppAddressReleaseModalMutation',
    );
    page.state.state = 'RELEASING';
    await act(async () => {
      page.environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    // The read right after the release fails, and the next one still comes.
    let failed: OperationDescriptor | undefined;
    await waitFor(() => {
      failed = page.environment.mock
        .getAllOperations()
        .find(
          (op) => op.request.node.params.name === 'AppAddressDetailPageQuery',
        );
      expect(failed).toBeDefined();
    });
    await act(async () => {
      page.environment.mock.reject(failed!, new Error('network'));
    });
    await waitFor(
      () =>
        expect(
          page.environment.mock
            .getAllOperations()
            .map((op) => op.request.node.params.name),
        ).toContain('AppAddressDetailPageQuery'),
      { timeout: 7000 },
    );
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );
    expect(
      (await screen.findAllByText('ingressGatewayGroup.State_RELEASING'))
        .length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /button.Edit/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    page.state.isMissing = true;
    await waitFor(
      () =>
        expect(
          page.environment.mock
            .getAllOperations()
            .map((op) => op.request.node.params.name),
        ).toContain('AppAddressDetailPageQuery'),
      { timeout: 7000 },
    );
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );
    expect(await screen.findByText('the deployment')).toBeInTheDocument();
  }, 25000);

  it.each([
    ['AUTHENTICATED' as const, true],
    ['PUBLIC' as const, false],
  ])(
    'says the access tokens are kept when releasing an %s address: %s',
    async (purpose, isMentioned) => {
      const user = userEvent.setup();
      await renderPage({ purpose });
      const dialog = await openDialog(user, /appAddress.Release/);

      expect(
        dialog.getByText(/appAddress\.ReleaseDescription/),
      ).toBeInTheDocument();
      expect(!!dialog.queryByText(/appAddress\.ReleaseKeepsTokens/)).toBe(
        isMentioned,
      );
    },
  );

  it.each([
    ['without the update permission', { permissions: ['READ'] }],
    ['of a session', { entityType: 'session' as const }],
  ])('only shows an address %s', async (_case, state) => {
    await renderPage(state);

    expect(await screen.findByRole('heading')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /button.Edit/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /appAddress.Release/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /appAddress\.Move/ }),
    ).not.toBeInTheDocument();
  });

  it('goes to the address list after a release without the deployment', async () => {
    const user = userEvent.setup();
    const page = await renderPage({ isDeploymentReadable: false });
    const dialog = await openDialog(user, /appAddress.Release/);
    await user.type(dialog.getByRole('textbox'), 'qwen3-chat');
    await user.click(
      dialog.getByRole('button', { name: 'appAddress.Release' }),
    );
    const mutation = await findMutation(
      page.environment,
      'AppAddressReleaseModalMutation',
    );
    page.state.isMissing = true;
    await act(async () => {
      page.environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );

    await waitFor(() =>
      expect(page.location()?.pathname).toBe('/project/default/app-addresses'),
    );
  }, 15000);

  it('edits and releases by the permission on the ingress alone', async () => {
    const { environment } = await renderPage(
      { isDeploymentReadable: false },
      { isDetailPending: true },
    );
    const actions = await findMutation(environment, 'AppAddressActionsQuery');

    expect(actions.request.variables.ingressId).toBe(INGRESS_ID);
    expect((actions.request.node.params as { text: string }).text).toContain(
      'scopeType: "ingress", scopeId: $ingressId, entityType: "ingress"',
    );
  });

  it('asks for the share permission the server checks', async () => {
    const { environment } = await renderPage({}, { isDetailPending: true });
    const actions = await findMutation(environment, 'AppAddressActionsQuery');

    expect((actions.request.node.params as { text: string }).text).toContain(
      'scopeType: "ingress", scopeId: $ingressId, entityType: "entity_share"',
    );
  });

  it.each<PageState>([
    { sharePermissions: ['CREATE'], permissions: ['READ'] },
    { sharePermissions: ['CREATE'], state: 'RELEASING' },
  ])('offers the share to a caller who may create one (%o)', async (state) => {
    await renderPage(state);

    expect(
      await screen.findByRole('button', { name: /button.Share/ }),
    ).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('reads no share list without the read of the shares', async () => {
    const user = userEvent.setup();
    const { environment } = await renderPage({ sharePermissions: ['CREATE'] });
    const dialog = await openDialog(user, /button.Share/);

    expect(
      await dialog.findByText('appAddress.ShareListDenied'),
    ).toBeInTheDocument();
    expect(
      environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name),
    ).not.toContain('AppAddressShareListQuery');
  });

  it.each<PageState>([
    { sharePermissions: ['READ'] },
    { sharePermissions: ['CREATE'], entityType: 'session' },
  ])('has no share button otherwise (%o)', async (state) => {
    await renderPage(state);

    expect(
      screen.queryByRole('button', { name: /button.Share/ }),
    ).not.toBeInTheDocument();
  });

  it('shows enabled actions to a caller who cannot read the deployment', async () => {
    await renderPage({ isDeploymentReadable: false });

    expect(
      await screen.findByRole('button', { name: /button.Edit/ }),
    ).not.toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('button', { name: /appAddress.Release/ }),
    ).not.toHaveAttribute('aria-disabled', 'true');
  });

  it.each([
    ['deployment' as const, [], '443'],
    ['deployment' as const, [10000, 10001], '443, 10000-10001'],
    ['session' as const, [], '443, 20000'],
  ])(
    'always lists 443 for a %s with the HTTPS pool %j',
    async (entityType, httpsPorts, range) => {
      await renderPage({ entityType, httpsPorts }, { tab: 'ingress-gateway' });

      expect(await screen.findByText(range)).toBeInTheDocument();
    },
  );

  it('keeps the page when a later read fails, and reads again', async () => {
    const page = await renderPage({ state: 'PENDING' });
    const findRead = async () => {
      let operation: OperationDescriptor | undefined;
      await waitFor(
        () => {
          operation = page.environment.mock
            .getAllOperations()
            .find(
              (op) =>
                op.request.node.params.name === 'AppAddressDetailPageQuery',
            );
          expect(operation).toBeDefined();
        },
        { timeout: 7000 },
      );
      return operation!;
    };

    const failed = await findRead();
    await act(async () => {
      page.environment.mock.reject(failed, new Error('network'));
    });
    expect(screen.getByRole('heading')).toHaveTextContent('qwen3-chat');

    page.state.state = 'APPLIED';
    const next = await findRead();
    await act(async () => {
      page.environment.mock.resolve(next, page.resolvePage(next));
    });
    expect(
      (await screen.findAllByText('ingressGatewayGroup.State_APPLIED')).length,
    ).toBeGreaterThan(0);
  }, 20000);

  it('shows the title and the tabs while the tab reads', async () => {
    await renderPage({}, { isDetailPending: true });

    expect(await screen.findByRole('heading')).toHaveTextContent('qwen3-chat');
    expect(
      screen.getByText('ingressGatewayGroup.State_APPLIED'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'deployment.tab.Overview' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'ingressGatewayGroup.IngressGateways',
      }),
    ).toBeInTheDocument();
    // The body is still a skeleton, and the permission is not known yet.
    expect(
      screen.queryByText('ingressGatewayGroup.Target'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /button.Edit/ }),
    ).not.toBeInTheDocument();
  });

  it("names the app of a session's address as an app", async () => {
    await renderPage({ entityType: 'session' });

    expect(await screen.findByText('jupyter')).toBeInTheDocument();
    expect(screen.getByText('appAddress.App')).toBeInTheDocument();
    expect(screen.queryByText('appAddress.TargetPort')).not.toBeInTheDocument();
  });

  it('lists the tokens of the ingress of the address', async () => {
    await renderPage({}, { tab: 'access-tokens' });

    expect(await screen.findByText(TOKENS[0].fieldId)).toBeInTheDocument();
    expect(screen.getAllByText('appAddress.Expired')).toHaveLength(1);
    expect(screen.getByText('appAddress.TokenNotice')).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.TokenPublicNotice'),
    ).not.toBeInTheDocument();
  });

  it('has no user column in the shared list', async () => {
    await renderPage({}, { tab: 'access-tokens' });

    expect(await screen.findByText(TOKENS[0].fieldId)).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: 'appAddress.TokenUseShared' }),
    ).toBeChecked();
    expect(
      screen.queryByRole('columnheader', { name: 'appAddress.TokenUser' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.TokenNoticePersonal'),
    ).not.toBeInTheDocument();
  });

  it("tells own and other users' tokens apart in the per-user list", async () => {
    await renderPage(
      {
        tokens: [
          { ...TOKENS[1], userId: MY_ID },
          { ...TOKENS[0], userId: OTHER_ID },
        ],
      },
      { tab: 'access-tokens', search: 'tokenUse=personal' },
    );

    const rowOf = async (text: string) =>
      (await screen.findByText(text)).closest('tr')!;
    expect(
      within(await rowOf(TOKENS[1].fieldId)).getByText('myself@example.com'),
    ).toBeInTheDocument();
    expect(
      within(await rowOf(TOKENS[0].fieldId)).getByText(OTHER_ID),
    ).toBeInTheDocument();
    expect(
      screen.getByText('appAddress.TokenNoticePersonal'),
    ).toBeInTheDocument();
    // Another user's token is deleted with the same permission.
    expect(
      screen.getAllByRole('button', { name: 'appAddress.DeleteToken' }),
    ).toHaveLength(2);
  });

  it.each([
    ['tokenUse=personal', true],
    ['tokenUse=nobody', false],
  ])('reads the list of the URL (%s)', async (search, hasUser) => {
    const { environment } = await renderPage(
      {},
      { tab: 'access-tokens', search, isDetailPending: true },
    );

    const operation = await findMutation(
      environment,
      'AppAddressAccessTokensTabQuery',
    );
    expect(operation.request.variables).toMatchObject({ hasUser });
  });

  it('reads the other list from its first page, keeping the order', async () => {
    const user = userEvent.setup();
    const page = await renderPage(
      { tokenCount: 11 },
      { tab: 'access-tokens', search: 'current=2&order=expiresAt' },
    );

    await user.click(
      await screen.findByRole('radio', {
        name: 'appAddress.TokenUsePersonal',
      }),
    );

    const operation = await findMutation(
      page.environment,
      'AppAddressAccessTokensTabQuery',
    );
    expect(operation.request.variables).toMatchObject({
      hasUser: true,
      offset: 0,
      orderBy: [{ expiresAt: 'ASC' }],
    });
    await waitFor(() =>
      expect(
        page.onUrlUpdate.mock.lastCall?.[0].searchParams.get('tokenUse'),
      ).toBe('personal'),
    );
  });

  it.each([
    [false, 'myself@example.com'],
    [true, maskUserIdentity('myself@example.com')],
  ])(
    'shows my email in the user column, masked when set: %s',
    async (maskUserInfo, shown) => {
      loginConfig.maskUserInfo = maskUserInfo;
      try {
        await renderPage(
          { tokens: [{ ...TOKENS[0], userId: MY_ID }] },
          { tab: 'access-tokens', search: 'tokenUse=personal' },
        );

        expect(await screen.findByText(shown)).toBeInTheDocument();
        expect(!!screen.queryByText('myself@example.com')).toBe(!maskUserInfo);
      } finally {
        loginConfig.maskUserInfo = false;
      }
    },
  );

  it('asks for the tokens by the ingress, newest first', async () => {
    const { environment } = await renderPage(
      { entityType: 'session' },
      { tab: 'access-tokens', isDetailPending: true },
    );
    const operation = await findMutation(
      environment,
      'AppAddressAccessTokensTabQuery',
    );

    expect(operation.request.variables).toEqual({
      ingressId: INGRESS_ID,
      entityId: DEPLOYMENT_ID,
      isDeployment: false,
      hasUser: false,
      limit: 10,
      offset: 0,
      orderBy: [{ createdAt: 'DESC' }],
    });
  });

  it('says a public address needs no token and still lists them', async () => {
    await renderPage({ purpose: 'PUBLIC' }, { tab: 'access-tokens' });

    expect(
      await screen.findByText('appAddress.TokenPublicNotice'),
    ).toBeInTheDocument();
    expect(screen.getByText(TOKENS[0].fieldId)).toBeInTheDocument();
  });

  it('only lists the tokens with the read permission alone', async () => {
    await renderPage({ permissions: ['READ'] }, { tab: 'access-tokens' });

    expect(await screen.findByText(TOKENS[0].fieldId)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'appAddress.DeleteToken' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /appAddress.CreateToken/ }),
    ).not.toBeInTheDocument();
  });

  it('refuses the tokens inside their tab alone', async () => {
    await renderPage({ isTokenReadRefused: true }, { tab: 'access-tokens' });

    expect(
      await screen.findByText('appAddress.TokenReadDenied'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading')).toHaveTextContent('qwen3-chat');
    expect(
      screen.getByRole('button', { name: 'deployment.tab.Overview' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('does not delete a token with no expiry, and says why', async () => {
    await renderPage(
      { tokens: [{ ...TOKENS[0], expiresAt: null }] },
      { tab: 'access-tokens' },
    );

    const button = await screen.findByRole('button', {
      name: 'appAddress.DeleteToken',
    });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.hover(button);
    expect(
      (await screen.findAllByText('appAddress.TokenNotDeletable')).length,
    ).toBeGreaterThan(0);
  });

  it('deletes a token after the text is typed, then reads again', async () => {
    const user = userEvent.setup();
    const page = await renderPage(
      { tokens: [TOKENS[0]] },
      { tab: 'access-tokens' },
    );
    const dialog = await openDialog(user, /appAddress.DeleteToken/);
    expect(
      dialog.getByText('appAddress.DeleteTokenWarning'),
    ).toBeInTheDocument();
    await user.type(
      dialog.getByRole('textbox'),
      'data.folders.DeleteForeverConfirmText',
    );
    await user.click(dialog.getByRole('button', { name: /^Delete$/ }));
    const mutation = await findMutation(
      page.environment,
      'AppAddressAccessTokensTabDeleteMutation',
    );
    expect(mutation.request.variables).toEqual({ id: TOKENS[0].fieldId });

    page.state.tokens = [];
    await act(async () => {
      page.environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await resolvePending(
      page.environment,
      'AppAddressAccessTokensTabQuery',
      page.resolveDetail,
    );
    await waitFor(() =>
      expect(screen.queryByText(TOKENS[0].fieldId)).not.toBeInTheDocument(),
    );
  });

  it('goes back to the last page once the page is past the end', async () => {
    const { environment } = await renderPage(
      { tokens: [], tokenCount: 11 },
      { tab: 'access-tokens', search: 'current=3' },
    );

    const operation = await findMutation(
      environment,
      'AppAddressAccessTokensTabQuery',
    );
    expect(operation.request.variables).toMatchObject({ offset: 10 });
  });

  const openIssueDialog = async (state: PageState = {}) => {
    const user = userEvent.setup();
    const page = await renderPage(state, { tab: 'access-tokens' });
    const dialog = await openDialog(user, /appAddress.CreateToken/);
    return { user, page, dialog };
  };

  const issue = async (
    state: PageState = {},
    usage: 'shared' | 'personal' = 'shared',
  ) => {
    const opened = await openIssueDialog(state);
    if (usage === 'personal') {
      await opened.user.click(
        opened.dialog.getByRole('radio', {
          name: 'appAddress.TokenUsePersonal',
        }),
      );
    }
    await opened.user.click(
      opened.dialog.getByRole('button', { name: 'button.Create' }),
    );
    const mutation = await findMutation(
      opened.page.environment,
      usage === 'personal'
        ? 'AppAddressAccessTokenCreateModalMyMutation'
        : 'AppAddressAccessTokenCreateModalMutation',
    );
    return { ...opened, mutation };
  };

  const answerToken = async (
    environment: RelayMockEnvironment,
    mutation: OperationDescriptor,
  ) => {
    await act(async () => {
      environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation, {
          CreateIngressAccessTokenPayload: () => ({ token: 'secret-token' }),
        }),
      );
    });
  };

  const daysFromNow = (iso: string) =>
    (new Date(iso).getTime() - Date.now()) / 86_400_000;

  it.each([
    ['shared' as const, 'appAddress.TokenUseSharedHelp'],
    ['personal' as const, 'appAddress.TokenUsePersonalHelp'],
  ])('issues a %s token for 90 days, shown once', async (usage, help) => {
    const consoleSpies = (
      ['log', 'info', 'warn', 'error', 'debug'] as const
    ).map((level) => vi.spyOn(console, level));
    const { user, page, dialog, mutation } = await issue({}, usage);
    expect(dialog.getByText(help)).toBeInTheDocument();
    // Only the chosen mutation goes out.
    expect(
      page.environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name)
        .filter((name) => name.includes('CreateModal')),
    ).toEqual([mutation.request.node.params.name]);
    expect(
      dialog.getByText('qwen3, appAddress.FirstPortOfRevision'),
    ).toBeInTheDocument();
    expect(mutation.request.variables.ingressId).toBe(INGRESS_ID);
    expect(daysFromNow(mutation.request.variables.input.expiresAt)).toBeCloseTo(
      90,
      1,
    );

    page.state.tokens = [
      { ...TOKENS[0], fieldId: '00000000-0000-0000-0000-00000000000c' },
    ];
    await answerToken(page.environment, mutation);
    expect(await screen.findByText('secret-token')).toBeInTheDocument();
    // The list that holds the new token is read.
    expect(
      (await findMutation(page.environment, 'AppAddressAccessTokensTabQuery'))
        .request.variables,
    ).toMatchObject({ hasUser: usage === 'personal', offset: 0 });
    // The token text is in its dialog and nowhere else.
    const kept = () =>
      [
        window.location.href,
        JSON.stringify(page.location()),
        JSON.stringify({ ...localStorage }),
        JSON.stringify({ ...sessionStorage }),
        JSON.stringify(page.environment.getStore().getSource().toJSON()),
        inspect(
          consoleSpies.flatMap((spy) => spy.mock.calls),
          { depth: Infinity },
        ),
      ].join('\n');
    expect(kept()).not.toContain('secret-token');
    expect(document.body.innerHTML.split('secret-token')).toHaveLength(2);
    await resolvePending(
      page.environment,
      'AppAddressAccessTokensTabQuery',
      page.resolveDetail,
    );
    expect(
      await screen.findByText('00000000-0000-0000-0000-00000000000c'),
    ).toBeInTheDocument();

    const tokenDialog = screen
      .getByText('secret-token')
      .closest<HTMLElement>('dialog, [role="dialog"]')!;
    await user.click(
      within(tokenDialog).getByRole('button', { name: /close/i }),
    );
    await waitFor(() =>
      expect(screen.queryByText('secret-token')).not.toBeInTheDocument(),
    );
    expect(kept()).not.toContain('secret-token');
    consoleSpies.forEach((spy) => spy.mockRestore());
  });

  it('starts the dialog at the list on screen, and shows the list issued to', async () => {
    const user = userEvent.setup();
    const page = await renderPage(
      {},
      { tab: 'access-tokens', search: 'tokenUse=personal' },
    );
    const dialog = await openDialog(user, /appAddress.CreateToken/);
    expect(
      dialog.getByRole('radio', { name: 'appAddress.TokenUsePersonal' }),
    ).toBeChecked();

    await user.click(
      dialog.getByRole('radio', { name: 'appAddress.TokenUseShared' }),
    );
    await user.click(dialog.getByRole('button', { name: 'button.Create' }));
    await answerToken(
      page.environment,
      await findMutation(
        page.environment,
        'AppAddressAccessTokenCreateModalMutation',
      ),
    );

    expect(
      (await findMutation(page.environment, 'AppAddressAccessTokensTabQuery'))
        .request.variables,
    ).toMatchObject({ hasUser: false, offset: 0 });
  });

  it.each(['shared' as const, 'personal' as const])(
    'keeps the dialog with the reason when a %s token is refused',
    async (usage) => {
      const { page, dialog, mutation } = await issue({}, usage);

      await act(async () => {
        page.environment.mock.reject(
          mutation,
          new Error('the deployment is being terminated'),
        );
      });

      expect(
        await dialog.findByText(/the deployment is being terminated/),
      ).toBeInTheDocument();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    },
  );

  // HTTP 200 with `errors`: a null root field, or no data at all.
  it.each([
    ['shared' as const, 'createIngressAccessToken', true],
    ['shared' as const, 'createIngressAccessToken', false],
    ['personal' as const, 'createMyIngressAccessToken', true],
    ['personal' as const, 'createMyIngressAccessToken', false],
  ])(
    'keeps the dialog when a %s token answers errors (%s, null field: %s)',
    async (usage, field, hasData) => {
      const { page, dialog, mutation } = await issue({}, usage);

      await act(async () => {
        page.environment.mock.resolve(mutation, {
          data: hasData ? { [field]: null } : null,
          errors: [{ message: 'the deployment is being terminated' }],
        } as unknown as Parameters<typeof page.environment.mock.resolve>[1]);
      });

      expect(
        await dialog.findByText(/the deployment is being terminated/),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(
        screen.queryByText('appAddress.TokenCreated'),
      ).not.toBeInTheDocument();
    },
  );

  it.each(['2000-01-01', '2999-01-01'])(
    'does not issue with the custom expiry %s',
    async (date) => {
      const { user, page, dialog } = await openIssueDialog();
      await user.click(
        dialog.getByRole('combobox', {
          name: 'deployment.accessToken.Expiration',
        }),
      );
      await user.click(
        await screen.findByRole('option', {
          name: 'deployment.accessToken.CustomExpiration',
        }),
      );
      const [dateInput] = dialog.getAllByRole('combobox', {
        name: /CustomExpiration/,
      });
      await user.clear(dateInput);
      await user.type(dateInput, `${date}{Enter}`);
      await user.click(dialog.getByRole('button', { name: 'button.Create' }));

      expect(
        await dialog.findByText('appAddress.TokenExpiryOutOfRange'),
      ).toBeInTheDocument();
      expect(
        page.environment.mock
          .getAllOperations()
          .map((op) => op.request.node.params.name),
      ).not.toContain('AppAddressAccessTokenCreateModalMutation');
    },
  );

  const chooseExpiry = async (
    { user, dialog }: Awaited<ReturnType<typeof openIssueDialog>>,
    // 7, 30, 90 and 365 days, then the custom one.
    index: number,
  ) => {
    await user.click(
      dialog.getByRole('combobox', {
        name: 'deployment.accessToken.Expiration',
      }),
    );
    await user.click((await screen.findAllByRole('option'))[index]);
  };

  it.each([
    ['unreadable time', undefined, '99:99'],
    // The last day allowed, later than the limit on it.
    ['time past the limit', '2028-01-01', '23:00'],
  ])('does not issue with a custom %s', async (_case, date, time) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(2027, 0, 1, 12));
      const opened = await openIssueDialog();
      const { user, page, dialog } = opened;
      await chooseExpiry(opened, 4);
      if (date) {
        const dateInput = dialog.getByRole('combobox', {
          name: /CustomExpiration/,
        });
        await user.clear(dateInput);
        await user.type(dateInput, `${date}{Enter}`);
      }
      const timeInput = dialog.getByRole('textbox', {
        name: /TokenExpiryTime/,
      });
      await user.clear(timeInput);
      await user.type(timeInput, time);
      await user.click(dialog.getByRole('button', { name: 'button.Create' }));

      expect(
        await dialog.findByText('appAddress.TokenExpiryOutOfRange'),
      ).toBeInTheDocument();
      expect(
        page.environment.mock
          .getAllOperations()
          .map((op) => op.request.node.params.name),
      ).not.toContain('AppAddressAccessTokenCreateModalMutation');
    } finally {
      vi.useRealTimers();
    }
  });

  const refuseTime = async () => {
    const opened = await openIssueDialog();
    await chooseExpiry(opened, 4);
    const timeInput = opened.dialog.getByRole('textbox', {
      name: /TokenExpiryTime/,
    });
    await opened.user.clear(timeInput);
    await opened.user.type(timeInput, '99:99');
    return opened;
  };

  it('keeps refusing the time text when the custom expiry is chosen again', async () => {
    const opened = await refuseTime();
    await chooseExpiry(opened, 4);
    await opened.user.click(
      opened.dialog.getByRole('button', { name: 'button.Create' }),
    );

    expect(
      await opened.dialog.findByText('appAddress.TokenExpiryOutOfRange'),
    ).toBeInTheDocument();
    expect(
      opened.page.environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name),
    ).not.toContain('AppAddressAccessTokenCreateModalMutation');
  });

  it('issues for a preset after refused time text is left', async () => {
    const opened = await refuseTime();
    await chooseExpiry(opened, 2);
    await opened.user.click(
      opened.dialog.getByRole('button', { name: 'button.Create' }),
    );
    const mutation = await findMutation(
      opened.page.environment,
      'AppAddressAccessTokenCreateModalMutation',
    );

    expect(daysFromNow(mutation.request.variables.input.expiresAt)).toBeCloseTo(
      90,
      1,
    );
  });

  it('sends no more than 365 * 24 hours across a daylight saving change', async () => {
    vi.stubEnv('TZ', 'America/New_York');
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      // 365 calendar days from here are 365 * 24 + 1 hours.
      vi.setSystemTime(new Date('2027-11-06T12:00:00-04:00'));
      const opened = await openIssueDialog();
      await chooseExpiry(opened, 3);
      await opened.user.click(
        opened.dialog.getByRole('button', { name: 'button.Create' }),
      );
      const mutation = await findMutation(
        opened.page.environment,
        'AppAddressAccessTokenCreateModalMutation',
      );

      expect(
        Date.parse(mutation.request.variables.input.expiresAt) - Date.now(),
      ).toBeLessThanOrEqual(365 * 24 * 3_600_000);
    } finally {
      vi.useRealTimers();
      vi.unstubAllEnvs();
    }
  });

  it('sends a year a little short of the limit', async () => {
    const { user, page, dialog } = await openIssueDialog();
    await user.click(
      dialog.getByRole('combobox', {
        name: 'deployment.accessToken.Expiration',
      }),
    );
    // 7, 30, 90 and 365 days, then the custom one.
    await user.click((await screen.findAllByRole('option'))[3]);
    await user.click(dialog.getByRole('button', { name: 'button.Create' }));
    const mutation = await findMutation(
      page.environment,
      'AppAddressAccessTokenCreateModalMutation',
    );

    const days = daysFromNow(mutation.request.variables.input.expiresAt);
    expect(days).toBeLessThan(365);
    expect(days).toBeGreaterThan(364.9);
  });

  it.each(['missing', 'failed'])(
    'keeps the new token open when the address read is %s',
    async (outcome) => {
      const { page, mutation } = await issue({ state: 'PENDING' });
      await answerToken(page.environment, mutation);
      expect(await screen.findByText('secret-token')).toBeInTheDocument();

      let read: OperationDescriptor | undefined;
      await waitFor(
        () => {
          read = page.environment.mock
            .getAllOperations()
            .find(
              (op) =>
                op.request.node.params.name === 'AppAddressDetailPageQuery',
            );
          expect(read).toBeDefined();
        },
        { timeout: 7000 },
      );
      await act(async () => {
        if (outcome === 'missing') {
          page.state.isMissing = true;
          page.environment.mock.resolve(read!, page.resolvePage(read!));
        } else {
          page.environment.mock.reject(read!, new Error('network'));
        }
      });

      expect(screen.getByText('secret-token')).toBeInTheDocument();
    },
    15000,
  );

  const group = (entityId: string, name: string, purpose: string) => ({
    id: `node-${entityId}`,
    entityId,
    name,
    purpose,
    network: 'EXTERNAL',
    wildcardDomain: `${name}.example.com`,
    httpsPorts: [10000],
  });
  const GROUPS = {
    data: {
      project: {
        id: 'project-node-id',
        usableIngressGatewayGroups: {
          totalCount: 3,
          items: [
            group(ADDRESS_ID, 'default-auth', 'AUTHENTICATED'),
            group('group-new', 'partner-auth', 'AUTHENTICATED'),
            group('group-public', 'partner-public', 'PUBLIC'),
          ],
        },
      },
    },
  };

  const openMoveDialog = async (
    state: PageState = {},
    groups: object = GROUPS,
  ) => {
    const user = userEvent.setup();
    const page = await renderPage(state);
    const dialog = await openDialog(user, /appAddress\.Move/);
    await resolvePending(
      page.environment,
      'IngressGatewayGroupSelectQuery',
      (operation) => {
        expect(operation.request.variables.projectId).toBe(PROJECT_ID);
        return groups as ReturnType<typeof MockPayloadGenerator.generate>;
      },
    );
    const choose = async (name: RegExp) => {
      await user.click(
        await dialog.findByRole('combobox', {
          name: /ingressGatewayGroup\.IngressGatewayGroup/,
        }),
      );
      await user.click(await screen.findByRole('option', { name }));
    };
    const submit = () =>
      user.click(dialog.getByRole('button', { name: 'appAddress.Move' }));
    return { user, page, dialog, choose, submit };
  };

  const MOVE = 'AppAddressMoveModalMutation';

  it('moves the address to the chosen group and shows the new one', async () => {
    const { user, page, dialog, choose, submit } = await openMoveDialog();
    expect(
      dialog.getByText(
        'default-auth, ingressGatewayGroup.Authenticated, ingressGatewayGroup.External',
        // The list offers the current group too.
        { ignore: '[role="option"] *' },
      ),
    ).toBeInTheDocument();
    await choose(/partner-public/);
    expect(
      dialog.getByText('https://qwen3-chat.partner-public.example.com'),
    ).toBeInTheDocument();
    expect(
      dialog.queryByText(/appAddress\.SignInNeededAfterMove/),
    ).not.toBeInTheDocument();
    await submit();

    const mutation = await findMutation(page.environment, MOVE);
    expect(mutation.request.variables).toEqual({
      id: expect.any(String),
      input: {
        ingressGatewayGroupId: 'group-public',
        subdomain: 'qwen3-chat',
        port: 443,
      },
    });
    Object.assign(page.state, {
      groupId: '00000000-0000-0000-0000-000000000007',
      groupDomain: 'partner-public.example.com',
      purpose: 'PUBLIC',
      state: 'PENDING',
    });
    await act(async () => {
      page.environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await resolvePending(
      page.environment,
      'AppAddressDetailPageQuery',
      page.resolvePage,
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(
      await screen.findByText('ingressGatewayGroup.Public'),
    ).toBeInTheDocument();

    // The new group is not read yet: the buttons stay, and the edit dialog
    // shows nothing of the group before.
    const actions = await findMutation(
      page.environment,
      'AppAddressActionsQuery',
    );
    const edit = await openDialog(user, /button.Edit/);
    expect(edit.queryByText(/apps\.example\.com/)).not.toBeInTheDocument();
    expect(edit.queryByText('appAddress.PortHelp')).not.toBeInTheDocument();

    await act(async () => {
      page.environment.mock.resolve(actions, page.resolveDetail(actions));
    });
    expect(
      await edit.findByText('https://qwen3-chat.partner-public.example.com'),
    ).toBeInTheDocument();
    expect(edit.getByText('appAddress.PortHelp')).toBeInTheDocument();
  });

  it.each([
    ['AUTHENTICATED' as const, false],
    ['PUBLIC' as const, true],
  ])(
    'names no previous address for an %s one that has none',
    async (purpose, needsSignIn) => {
      const { dialog, choose } = await openMoveDialog({
        purpose,
        url: null,
        state: 'FAILED',
      });
      await choose(/partner-auth/);

      expect(
        dialog.queryByText('appAddress.MoveNotice'),
      ).not.toBeInTheDocument();
      expect(dialog.getByText('appAddress.TokensKept')).toBeInTheDocument();
      expect(!!dialog.queryByText('appAddress.SignInNeededAfterMove')).toBe(
        needsSignIn,
      );
    },
  );

  it.each([
    ['ingressGatewayGroupId', 'appAddress.GroupInUse'],
    ['subdomain', 'appAddress.NameInUse'],
    ['port', 'appAddress.PortInUse'],
    [null, 'refused by the server'],
  ])('keeps the move dialog when %s is refused', async (field, reason) => {
    const { page, dialog, choose, submit } = await openMoveDialog();
    await choose(/partner-auth/);
    await submit();
    const mutation = await findMutation(page.environment, MOVE);
    await act(async () => {
      page.environment.mock.resolve(mutation, {
        data: null,
        errors: [
          {
            message: 'refused by the server',
            extensions: field
              ? { errors: [{ field, rule: 'in_use' }] }
              : undefined,
          },
        ],
      } as never);
    });

    // A reason at no field is a message outside the dialog.
    expect(
      await (field ? dialog : screen).findByText(new RegExp(reason)),
    ).toBeInTheDocument();
    expect(
      dialog.getByRole('textbox', { name: 'appAddress.AddressName' }),
    ).toHaveValue('qwen3-chat');
  });

  it('does not send the group the address is in', async () => {
    const { page, dialog, choose, submit } = await openMoveDialog();
    await choose(/default-auth/);
    await submit();

    expect(await dialog.findByText('appAddress.SameGroup')).toBeInTheDocument();
    expect(
      page.environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name),
    ).not.toContain(MOVE);
  });

  it('says a public address will need a sign-in after the move', async () => {
    const { dialog, choose } = await openMoveDialog({ purpose: 'PUBLIC' });
    await choose(/partner-auth/);

    expect(
      dialog.getByText(/appAddress\.SignInNeededAfterMove/),
    ).toBeInTheDocument();
  });

  it.each([
    ['PENDING', 'appAddress.PreviousAddressNotice'],
    ['FAILED', 'appAddress.ChangeNotAppliedPreviousKept'],
  ] as const)(
    'describes the open previous address while %s, and guides by its group',
    async (state, notice) => {
      await renderPage({
        state,
        previousAddress: PREVIOUS,
        failureReason: 'no route',
      });

      expect(await screen.findByText(notice)).toBeInTheDocument();
      expect(
        screen.getByText(
          'appAddress.PreviousAddressOf appAddress.NewAddressValues',
        ),
      ).toBeInTheDocument();
      expect(!!screen.queryByText('no route')).toBe(state === 'FAILED');
      expect(
        screen.queryByText('appAddress.ChangeNotApplied'),
      ).not.toBeInTheDocument();
      // The open address is public, so nothing asks to sign in yet.
      expect(
        screen.queryByText('appAddress.AccessGuide'),
      ).not.toBeInTheDocument();
    },
  );

  it('says a sign-in will be needed when a public address is still open', async () => {
    const user = userEvent.setup();
    await renderPage({ state: 'FAILED', previousAddress: PREVIOUS });
    const edit = await openDialog(user, /button.Edit/);

    expect(
      edit.getByText(/appAddress\.SignInNeededAfterMove/),
    ).toBeInTheDocument();
  });

  it.each([
    ['PUBLIC' as const, true],
    ['AUTHENTICATED' as const, false],
  ])(
    'moves a failed address again by the %s group that is open',
    async (purpose, needsSignIn) => {
      const { dialog, choose } = await openMoveDialog({
        state: 'FAILED',
        previousAddress: {
          ...PREVIOUS,
          ingressGatewayGroupPurpose: purpose,
        },
      });
      await choose(/partner-auth/);

      expect(!!dialog.queryByText(/SignInNeededAfterMove/)).toBe(needsSignIn);
      expect(dialog.getByText('appAddress.MoveNotice')).toBeInTheDocument();
    },
  );

  it('says a move back keeps the address that is open', async () => {
    const { dialog, choose } = await openMoveDialog({
      state: 'PENDING',
      previousAddress: PREVIOUS,
    });
    await choose(/partner-public/);

    expect(dialog.getByText('appAddress.MoveBackNotice')).toBeInTheDocument();
    expect(dialog.queryByText('appAddress.MoveNotice')).not.toBeInTheDocument();
    expect(dialog.queryByText(/SignInNeededAfterMove/)).not.toBeInTheDocument();
  });

  it('says in the edit dialog that typing the open name back keeps the address', async () => {
    const user = userEvent.setup();
    await renderPage({
      state: 'PENDING',
      subdomain: 'qwen3-new',
      previousAddress: { ...PREVIOUS, ingressGatewayGroupId: ADDRESS_ID },
    });
    const edit = await openDialog(user, /button.Edit/);
    expect(
      edit.getByText('appAddress.PreviousAddressNotice'),
    ).toBeInTheDocument();

    const input = edit.getByRole('textbox', { name: 'appAddress.AddressName' });
    await user.clear(input);
    await user.type(input, PREVIOUS.subdomain);

    expect(
      await edit.findByText('appAddress.MoveBackNotice'),
    ).toBeInTheDocument();
    expect(
      edit.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
  });

  it('shows the open address, not a new one, while releasing', async () => {
    await renderPage({
      state: 'RELEASING',
      previousAddress: { ...PREVIOUS, port: 10001 },
    });

    expect(
      await screen.findByText('appAddress.PreviousAddressOf'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/appAddress\.NewAddressValues/),
    ).not.toBeInTheDocument();
    expect(screen.getByText('ingressGatewayGroup.Public')).toBeInTheDocument();
    expect(screen.getByText('10001')).toBeInTheDocument();
  });

  it.each([
    ['AUTHENTICATED' as const, false],
    ['PUBLIC' as const, true],
  ])(
    'says a public address needs no token only if the %s open one is public too',
    async (purpose, isShown) => {
      await renderPage(
        {
          purpose: 'PUBLIC',
          state: 'PENDING',
          previousAddress: {
            ...PREVIOUS,
            ingressGatewayGroupPurpose: purpose,
          },
        },
        { tab: 'access-tokens' },
      );

      expect(await screen.findByRole('table')).toBeInTheDocument();
      expect(!!screen.queryByText('appAddress.TokenPublicNotice')).toBe(
        isShown,
      );
    },
  );

  it('names the open group as the current one in the move dialog', async () => {
    const { dialog } = await openMoveDialog({
      state: 'PENDING',
      previousAddress: PREVIOUS,
    });

    expect(
      dialog.getByText('partner-public, ingressGatewayGroup.Public'),
    ).toBeInTheDocument();
  });

  it('keeps the page when the groups are refused', async () => {
    const { dialog } = await openMoveDialog(
      {},
      {
        data: { project: null },
        errors: [{ message: 'denied', path: ['project'] }],
      },
    );

    expect(
      await dialog.findByText('appAddress.GroupsUnreadable'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'qwen3-chat',
    );
  });

  it.each([
    ['of a releasing address', { state: 'RELEASING' as const }],
    ['of a stopped deployment', { deploymentState: 'STOPPED' as const }],
    ['without reading the deployment', { isDeploymentReadable: false }],
  ])('does not move the address %s', async (_case, state) => {
    await renderPage(state);

    expect(
      await screen.findByRole('button', { name: /appAddress\.Move/ }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it.each([
    ['https://qwen3-chat.apps.example.com', true],
    [null, false],
  ])(
    'says the change was not applied to a failed address with URL %s: %s',
    async (url, isShown) => {
      await renderPage({ state: 'FAILED', url, failureReason: 'no route' });

      expect(await screen.findByText('no route')).toBeInTheDocument();
      expect(!!screen.queryByText('appAddress.ChangeNotApplied')).toBe(isShown);
    },
  );
});
