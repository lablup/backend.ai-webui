/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AppAddressDetailPage from './AppAddressDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const ADDRESS_ID = '00000000-0000-0000-0000-000000000001';
const DEPLOYMENT_ID = '00000000-0000-0000-0000-000000000002';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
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
  isGroupReadable?: boolean;
  isMissing?: boolean;
  httpsPorts?: number[];
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
  permissions?: string[];
}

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
  }: { tab?: string; isDetailPending?: boolean } = {},
) => {
  const environment = createMockEnvironment();
  const state = {
    entityType: 'deployment',
    state: 'APPLIED',
    url: 'https://qwen3-chat.apps.example.com',
    subdomain: 'qwen3-chat',
    isGroupReadable: true,
    isMissing: false,
    httpsPorts: [443, 10000, 10001],
    purpose: 'AUTHENTICATED',
    permissions: ['READ', 'UPDATE'],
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
            entityType: state.entityType,
            entityId: DEPLOYMENT_ID,
            appName: state.entityType === 'session' ? 'jupyter' : null,
            targetPort: null,
            ingressGatewayGroupId: ADDRESS_ID,
            ingressGatewayGroupName: 'default-auth',
            ingressGatewayGroupPurpose: state.purpose,
            ingressGatewayGroupNetwork: 'EXTERNAL',
            subdomain: state.subdomain,
            port: 443,
            url: state.url,
            state: state.state,
            failureReason: null,
          }),
        });
  const resolveDetail = (operation: OperationDescriptor) => {
    const payload = MockPayloadGenerator.generate(operation, {
      IngressGatewayGroup: () => ({
        wildcardDomain: 'apps.example.com',
        httpsPorts: state.httpsPorts,
        tcpPorts: [20000],
        allowedClientIps: [],
      }),
      Deployment: () => ({
        name: 'qwen3',
        state: 'READY',
        desiredState: 'ACTIVE',
      }),
      Session: () => ({ name: 'notebook' }),
      HeldPermission: () => ({ permissions: state.permissions }),
    });
    return state.isGroupReadable ||
      !('ingressGatewayGroup' in (payload.data ?? {}))
      ? payload
      : {
          data: { ...payload.data, ingressGatewayGroup: null },
          errors: [{ message: 'denied', path: ['ingressGatewayGroup'] }],
        };
  };
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter hasMemory>
        <MemoryRouter initialEntries={[`/${ADDRESS_ID}?tab=${tab}`]}>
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
      tab === 'overview'
        ? 'AppAddressOverviewQuery'
        : 'AppAddressIngressGatewayTabQuery',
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
  return { environment, state, resolvePage, resolveDetail };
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
  });

  it('keeps what the address carries when the group cannot be read', async () => {
    await renderPage({ isGroupReadable: false }, { tab: 'ingress-gateway' });

    expect(await screen.findByText('default-auth')).toBeInTheDocument();
    expect(
      screen.queryByText('ingressGatewayGroup.Domain'),
    ).not.toBeInTheDocument();
  });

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

    Object.assign(page.state, { state: 'PENDING', subdomain: 'qwen3-prod' });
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
    'mentions the access tokens when releasing an %s address: %s',
    async (purpose, isMentioned) => {
      const user = userEvent.setup();
      await renderPage({ purpose });
      const dialog = await openDialog(user, /appAddress.Release/);

      expect(
        dialog.getByText(/appAddress\.ReleaseDescription/),
      ).toBeInTheDocument();
      expect(!!dialog.queryByText(/appAddress\.ReleaseTokens/)).toBe(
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
});
