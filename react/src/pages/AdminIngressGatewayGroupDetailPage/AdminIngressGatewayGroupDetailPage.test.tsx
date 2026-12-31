/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AdminIngressGatewayGroupDetailPage from './AdminIngressGatewayGroupDetailPage';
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

const GROUP_ID = '00000000-0000-0000-0000-000000000001';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) =>
      options?.count === undefined ? key : `${key}:${options.count}`,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));

interface GroupState {
  isMoving?: boolean;
  isDefault?: boolean;
  addresses?: number;
  ingressGateways?: number;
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

const renderPage = async ({
  isDefault = false,
  addresses = 34,
  ingressGateways = 0,
  isMoving = false,
}: GroupState = {}) => {
  const environment = createMockEnvironment();
  const state = {
    isDefault,
    addresses,
    ingressGateways,
    isMoving,
    wildcardDomain: 'apps.example.com',
  };
  const resolveQuery = (operation: OperationDescriptor) =>
    MockPayloadGenerator.generate(operation, {
      IngressGatewayGroup: () => ({
        id: 'g1',
        entityId: GROUP_ID,
        name: 'partner-auth',
        purpose: 'AUTHENTICATED',
        network: 'EXTERNAL',
        wildcardDomain: state.wildcardDomain,
        httpsPorts: [443],
        tcpPorts: [10000, 10001],
        allowedClientIps: ['10.0.0.0/8'],
        isDefault: state.isDefault,
      }),
      IngressGatewayPage: () => ({ totalCount: state.ingressGateways }),
      // The counts are aliases of `ingressFrontends`; the list is not.
      IngressFrontendPage: ({ alias }) =>
        alias
          ? { totalCount: state.addresses }
          : {
              totalCount: 1,
              items: [
                {
                  fieldId: 'f1',
                  entityType: 'deployment',
                  appName: null,
                  targetPort: 9000,
                  url: null,
                  state: 'FAILED',
                  failureReason: 'no ingress gateway on the cluster',
                  previousAddress: state.isMoving
                    ? {
                        ingressGatewayGroupName: 'default-auth',
                        ingressGatewayGroupPurpose: 'AUTHENTICATED',
                      }
                    : null,
                },
              ],
            },
    });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter hasMemory>
        <MemoryRouter initialEntries={[`/${GROUP_ID}?tab=addresses`]}>
          <BAIApp>
            <Suspense fallback={null}>
              <Routes>
                <Route
                  path=":ingressGatewayGroupId"
                  element={<AdminIngressGatewayGroupDetailPage />}
                />
              </Routes>
            </Suspense>
          </BAIApp>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await resolvePending(
    environment,
    'AdminIngressGatewayGroupDetailPageQuery',
    resolveQuery,
  );
  await resolvePending(
    environment,
    'IngressGatewayGroupAddressListQuery',
    resolveQuery,
  );
  return { environment, state, resolveQuery };
};

const findMutation = (environment: RelayMockEnvironment, name: string) =>
  environment.mock
    .getAllOperations()
    .find((op) => op.request.node.params.name === name);

const openDialog = async (
  user: ReturnType<typeof userEvent.setup>,
  button: RegExp,
) => {
  await user.click(await screen.findByRole('button', { name: button }));
  return within(await screen.findByRole('dialog'));
};

// Delete reads the group again before its dialog opens.
const openDelete = async (
  user: ReturnType<typeof userEvent.setup>,
  { environment, resolveQuery }: Awaited<ReturnType<typeof renderPage>>,
) => {
  await user.click(
    await screen.findByRole('button', { name: /button.Delete/ }),
  );
  await resolvePending(
    environment,
    'AdminIngressGatewayGroupDetailPageDeleteCheckQuery',
    resolveQuery,
  );
  return within(await screen.findByRole('dialog'));
};

describe('AdminIngressGatewayGroupDetailPage', () => {
  it('shows the settings and the addresses', async () => {
    await renderPage();

    expect(await screen.findByText('*.apps.example.com')).toBeInTheDocument();
    expect(screen.getByText('10000-10001')).toBeInTheDocument();
    expect(screen.getByText('10.0.0.0/8')).toBeInTheDocument();
    expect(
      await screen.findByText('ingressGatewayGroup.NoAddress'),
    ).toBeVisible();
    expect(
      screen.getByText('no ingress gateway on the cluster'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'ingressGatewayGroup.Deployment, ingressGatewayGroup.PortNumber',
      ),
    ).toBeInTheDocument();
  });

  it('names the group of an address that is still the previous one', async () => {
    await renderPage({ isMoving: true });

    expect(
      await screen.findByText('appAddress.PreviousAddressOf'),
    ).toBeInTheDocument();
  });

  it('reads only the failed addresses from the server', async () => {
    const user = userEvent.setup();
    const { environment } = await renderPage();
    await user.click(
      await screen.findByRole('radio', {
        name: 'ingressGatewayGroup.State_FAILED',
      }),
    );

    await waitFor(() =>
      expect(
        findMutation(environment, 'IngressGatewayGroupAddressListQuery')
          ?.request.variables.filter,
      ).toEqual({ state: { equals: 'FAILED' } }),
    );
  });

  it('counts the addresses a changed domain moves, and sends only the domain', async () => {
    const user = userEvent.setup();
    const { environment } = await renderPage();
    const dialog = await openDialog(user, /button.Edit/);

    expect(
      dialog.queryByText('ingressGatewayGroup.DomainChangeTitle:34'),
    ).not.toBeInTheDocument();
    const domain = dialog.getByRole('textbox', {
      name: 'ingressGatewayGroup.Domain',
    });
    expect(domain).toHaveValue('*.apps.example.com');
    await user.clear(domain);
    await user.type(domain, 'ai.example.com');
    expect(
      await dialog.findByText('ingressGatewayGroup.DomainChangeTitle:34'),
    ).toBeInTheDocument();

    await user.click(dialog.getByRole('button', { name: 'button.Save' }));
    await waitFor(() =>
      expect(
        findMutation(
          environment,
          'IngressGatewayGroupSettingModalUpdateMutation',
        )?.request.variables,
      ).toEqual({
        id: GROUP_ID,
        input: { wildcardDomain: 'ai.example.com' },
      }),
    );
  });

  it('sends null for a cleared domain', async () => {
    const user = userEvent.setup();
    const { environment } = await renderPage();
    const dialog = await openDialog(user, /button.Edit/);
    await user.clear(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Domain' }),
    );
    expect(
      await dialog.findByText('ingressGatewayGroup.DomainClearTitle:34'),
    ).toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(
        findMutation(
          environment,
          'IngressGatewayGroupSettingModalUpdateMutation',
        )?.request.variables.input,
      ).toEqual({ wildcardDomain: null }),
    );
  });

  it('saves nothing when no field changed', async () => {
    const user = userEvent.setup();
    const { environment } = await renderPage();
    const dialog = await openDialog(user, /button.Edit/);
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(
      findMutation(
        environment,
        'IngressGatewayGroupSettingModalUpdateMutation',
      ),
    ).toBeUndefined();
  });

  it('keeps the default group marked', async () => {
    const user = userEvent.setup();
    await renderPage({ isDefault: true });
    const dialog = await openDialog(user, /button.Edit/);

    expect(dialog.getByRole('switch')).toBeChecked();
    expect(dialog.getByRole('switch')).toHaveAttribute('aria-disabled', 'true');
    await user.click(dialog.getByRole('switch'));
    expect(dialog.getByRole('switch')).toBeChecked();
  });

  it('does not delete a group with addresses, and says why', async () => {
    const user = userEvent.setup();
    // The page was read without addresses; one was made since.
    const page = await renderPage({ addresses: 0 });
    const { environment } = page;
    page.state.addresses = 3;
    const dialog = await openDelete(user, page);

    expect(
      dialog.getByText('ingressGatewayGroup.DeleteHasAddresses:3'),
    ).toBeInTheDocument();
    expect(
      dialog.queryByRole('button', { name: /button.Delete/ }),
    ).not.toBeInTheDocument();
    expect(
      findMutation(environment, 'IngressGatewayGroupDeleteModalMutation'),
    ).toBeUndefined();

    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    await user.click(
      dialog.getByRole('button', { name: 'ingressGatewayGroup.ViewAddresses' }),
    );
    expect(scrollIntoView.mock.contexts[0]).toHaveTextContent(
      'ingressGatewayGroup.NoAddress',
    );
  });

  it.each([
    [{ isDefault: true }, 'ingressGatewayGroup.DeleteDefault'],
    [{ ingressGateways: 1 }, 'ingressGatewayGroup.DeleteHasIngressGateway'],
  ])('tells the reason of %o', async (state, reason) => {
    const user = userEvent.setup();
    const page = await renderPage({ addresses: 0, ...state });
    const dialog = await openDelete(user, page);

    expect(dialog.getByText(reason)).toBeInTheDocument();
    expect(
      dialog.queryByRole('button', {
        name: 'ingressGatewayGroup.ViewAddresses',
      }),
    ).not.toBeInTheDocument();
  });

  // The server's messages (`ingressgatewaygroup/rules.go`).
  it.each([
    [
      'a frontend still has an address of the ingress gateway group',
      'ingressGatewayGroup.DeleteHasAddressesLater',
    ],
    [
      'a default ingress gateway group cannot be deleted',
      'ingressGatewayGroup.DeleteDefault',
    ],
    [
      'an ingress gateway of the ingress gateway group remains',
      'ingressGatewayGroup.DeleteHasIngressGateway',
    ],
    [
      'a deployment revision preset lists the ingress gateway group',
      'ingressGatewayGroup.DeleteListedByPreset',
    ],
  ])('shows the reason of the refusal "%s"', async (refusal, reason) => {
    const user = userEvent.setup();
    const page = await renderPage({ addresses: 0 });
    const { environment } = page;
    const dialog = await openDelete(user, page);
    await user.type(dialog.getByRole('textbox'), 'partner-auth');
    await user.click(dialog.getByRole('button', { name: /delete/i }));

    let mutation: OperationDescriptor | undefined;
    await waitFor(() => {
      mutation = findMutation(
        environment,
        'IngressGatewayGroupDeleteModalMutation',
      );
      expect(mutation).toBeDefined();
    });
    await act(async () => {
      environment.mock.reject(
        mutation!,
        Object.assign(new Error('relay'), {
          source: { errors: [{ message: refusal }] },
        }),
      );
    });

    expect(await screen.findByText(reason)).toBeInTheDocument();
  });

  it('reads the group again with the refresh button', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    page.state.isDefault = true;
    await user.click(
      screen.getByRole('button', { name: /BAIFetchKeyButton.Refresh/ }),
    );
    await resolvePending(
      page.environment,
      'AdminIngressGatewayGroupDetailPageQuery',
      page.resolveQuery,
    );

    expect(await screen.findByText('button.Yes')).toBeInTheDocument();
  });

  it('shows a saved change without reading the page again', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openDialog(user, /button.Edit/);
    const domain = dialog.getByRole('textbox', {
      name: 'ingressGatewayGroup.Domain',
    });
    await user.clear(domain);
    await user.type(domain, 'ai.example.com');
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));
    page.state.wildcardDomain = 'ai.example.com';
    await resolvePending(
      page.environment,
      'IngressGatewayGroupSettingModalUpdateMutation',
      page.resolveQuery,
    );

    expect(await screen.findByText('*.ai.example.com')).toBeInTheDocument();
    expect(
      page.environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name),
    ).not.toContain('AdminIngressGatewayGroupDetailPageQuery');
    // The states of the addresses change with the domain.
    await resolvePending(
      page.environment,
      'IngressGatewayGroupAddressListQuery',
      page.resolveQuery,
    );
  });

  it('asks for the name again when the delete dialog is reopened', async () => {
    const user = userEvent.setup();
    const page = await renderPage({ addresses: 0 });
    const first = await openDelete(user, page);
    await user.type(first.getByRole('textbox'), 'partner-auth');
    await user.click(first.getByRole('button', { name: /cancel/i }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );

    const second = await openDelete(user, page);
    expect(second.getByRole('textbox')).toHaveValue('');
  });
});
