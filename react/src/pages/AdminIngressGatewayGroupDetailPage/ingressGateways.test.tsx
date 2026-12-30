/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import { FormConfigProvider } from '../../form-engine';
import AdminIngressGatewayGroupDetailPage from './AdminIngressGatewayGroupDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const GROUP_ID = '00000000-0000-0000-0000-000000000001';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { group?: string }) =>
      options?.group === undefined ? key : `${key}:${options.group}`,
    i18n: { language: 'en' },
  }),
}));

const ingressGateway = (
  n: number,
  cluster: string | null,
  authState: string | null,
  authFailureReason: string | null = null,
) => ({
  id: `ingress-gateway-${n}`,
  entityId: `ingress-gateway-uuid-${n}`,
  executionEnvironmentId: `env-${n}`,
  kind: 'kubernetes',
  gateway: { namespace: 'backend-ai', name: `apps-${n}` },
  authState,
  authFailureReason,
  executionEnvironment: cluster
    ? { name: cluster, namespace: 'backend-ai' }
    : null,
});

const CLUSTERS = [
  { id: 'c1', entityId: 'env-1', name: 'seoul-k8s', namespace: 'backend-ai' },
  { id: 'c9', entityId: 'env-9', name: 'busan-k8s', namespace: 'bai' },
  { id: 'c8', entityId: 'env-8', name: 'jeju-k8s', namespace: null },
];

const names = (environment: RelayMockEnvironment) =>
  environment.mock.getAllOperations().map((op) => op.request.node.params.name);

const find = async (environment: RelayMockEnvironment, name: string) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);
    expect(operation).toBeDefined();
  });
  return operation!;
};

const renderPage = async ({
  search = '',
  items = [ingressGateway(1, 'seoul-k8s', 'APPLIED')],
}: { search?: string; items?: ReturnType<typeof ingressGateway>[] } = {}) => {
  const environment = createMockEnvironment();
  const state = { items, total: items.length };
  const resolve = async (
    name: string,
    resolvers: Parameters<typeof MockPayloadGenerator.generate>[1] = {},
  ) => {
    const operation = await find(environment, name);
    await act(async () => {
      environment.mock.resolve(
        operation,
        MockPayloadGenerator.generate(operation, {
          IngressGatewayGroup: () => ({
            id: 'g1',
            entityId: GROUP_ID,
            name: 'partner-auth',
            purpose: 'AUTHENTICATED',
            network: 'EXTERNAL',
            wildcardDomain: null,
            httpsPorts: [],
            tcpPorts: [],
            allowedClientIps: [],
            isDefault: false,
          }),
          IngressGatewayPage: () => ({
            totalCount: state.total,
            items: state.items,
          }),
          IngressFrontendPage: () => ({ totalCount: 0, items: [] }),
          ...resolvers,
        }),
      );
    });
    return operation;
  };
  const reject = async (name: string, message: string, code?: string) => {
    const operation = await find(environment, name);
    await act(async () => {
      environment.mock.reject(
        operation,
        Object.assign(new Error('relay'), {
          source: { errors: [{ message, extensions: { code } }] },
        }),
      );
    });
  };
  // nuqs reads the address bar, so the router has to write it.
  window.history.replaceState(null, '', `/${GROUP_ID}${search}`);
  const router = createBrowserRouter([
    {
      path: ':ingressGatewayGroupId',
      element: <AdminIngressGatewayGroupDetailPage />,
    },
  ]);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <FormConfigProvider
          requiredMark={(label, { required }) => (
            <>
              {label}
              {!required && ' (optional)'}
            </>
          )}
        >
          <BAIApp>
            <Suspense fallback={null}>
              <RouterProvider router={router} useTransitions={false} />
            </Suspense>
          </BAIApp>
        </FormConfigProvider>
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  await resolve('AdminIngressGatewayGroupDetailPageQuery');
  return { environment, state, resolve, reject };
};

const resolveClusters = (page: Awaited<ReturnType<typeof renderPage>>) =>
  page.resolve('IngressGatewayClusterSelectQuery', {
    ExecutionEnvironmentPage: () => ({
      totalCount: CLUSTERS.length,
      items: CLUSTERS,
    }),
  });

const openRegister = async (
  user: ReturnType<typeof userEvent.setup>,
  page: Awaited<ReturnType<typeof renderPage>>,
) => {
  await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
  await user.click(
    await screen.findByRole('button', {
      name: /ingressGatewayGroup.RegisterIngressGateway/,
    }),
  );
  const dialog = within(await screen.findByRole('dialog'));
  await resolveClusters(page);
  return dialog;
};

const fillRegister = async (
  user: ReturnType<typeof userEvent.setup>,
  dialog: ReturnType<typeof within>,
  gatewayName: string,
) => {
  await user.click(
    dialog.getByRole('combobox', { name: /ingressGatewayGroup.Cluster/ }),
  );
  await user.click(await screen.findByRole('option', { name: /busan-k8s/ }));
  await user.type(
    dialog.getByRole('textbox', { name: 'ingressGatewayGroup.GatewayName' }),
    gatewayName,
  );
  await user.click(
    dialog.getByRole('button', { name: 'ingressGatewayGroup.Register' }),
  );
};

const tab = (name: string) =>
  screen.getByRole('button', {
    name: new RegExp(`ingressGatewayGroup.${name}`),
  });

describe('AdminIngressGatewayGroupDetailPage ingress gateways', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('lists each ingress gateway with its cluster, Gateway and request check', async () => {
    const page = await renderPage({
      items: [
        ingressGateway(1, 'seoul-k8s', 'APPLIED'),
        ingressGateway(2, null, 'FAILED', 'no permission'),
        ingressGateway(3, 'jeju-k8s', null),
      ],
    });
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');

    const [, seoul, unnamed, open] = await screen.findAllByRole('row');
    expect(seoul).toHaveTextContent('seoul-k8s');
    expect(seoul).toHaveTextContent('Kubernetes');
    expect(seoul).toHaveTextContent('apps-1');
    expect(seoul).toHaveTextContent('backend-ai');
    expect(seoul).toHaveTextContent('ingressGatewayGroup.AuthState_APPLIED');
    expect(unnamed).toHaveTextContent('env-2');
    expect(unnamed).toHaveTextContent('ingressGatewayGroup.AuthState_FAILED');
    expect(unnamed).toHaveTextContent('no permission');
    expect(unnamed).toHaveTextContent(
      'ingressGatewayGroup.AddressesStayClosed',
    );
    expect(within(open).getByRole('cell', { name: '-' })).toBeInTheDocument();
  });

  it('cannot register while the cluster list is read', async () => {
    const page = await renderPage();
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await userEvent.click(
      await screen.findByRole('button', {
        name: /ingressGatewayGroup.RegisterIngressGateway/,
      }),
    );
    const register = within(await screen.findByRole('dialog')).getByRole(
      'button',
      { name: 'ingressGatewayGroup.Register' },
    );
    expect(register).toHaveAttribute('aria-disabled', 'true');

    await resolveClusters(page);
    await waitFor(() =>
      expect(register).not.toHaveAttribute('aria-disabled', 'true'),
    );
  });

  it.each([
    [
      'ingress gateway',
      '?current=2',
      'IngressGatewayGroupIngressGatewayListQuery',
      'IngressGatewayPage',
    ],
    [
      'address',
      '?tab=addresses&current=2',
      'IngressGatewayGroupAddressListQuery',
      'IngressFrontendPage',
    ],
  ])(
    'goes to the last page when the %s rows of its page are gone',
    async (_table, search, query, type) => {
      const page = await renderPage({ search });
      const past = await page.resolve(query, {
        [type]: () => ({ totalCount: 10, items: [] }),
      });
      expect(past.request.variables.offset).toBe(10);

      const last = await page.resolve(query);
      expect(last.request.variables.offset).toBe(0);
      await waitFor(() =>
        expect(window.location.search).not.toContain('current=2'),
      );
    },
  );

  it('registers an ingress gateway, then reads the table and the count again', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'apps-9');

    const mutation = await find(
      page.environment,
      'IngressGatewaySettingModalCreateMutation',
    );
    expect(mutation.request.variables.input).toEqual({
      ingressGatewayGroupId: GROUP_ID,
      executionEnvironmentId: 'env-9',
      kind: 'kubernetes',
      gateway: { namespace: 'bai', name: 'apps-9' },
    });
    expect(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Namespace' }),
    ).toHaveValue('bai');
    page.state.items = [
      ...page.state.items,
      ingressGateway(9, 'busan-k8s', 'PENDING'),
    ];
    page.state.total = 2;
    await page.resolve('IngressGatewaySettingModalCreateMutation');
    await page.resolve('AdminIngressGatewayGroupDetailPageQuery');
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');

    expect(await screen.findByText('apps-9')).toBeInTheDocument();
    expect(screen.getByText('busan-k8s')).toBeInTheDocument();
    expect(tab('IngressGateways')).toHaveTextContent('2');
  });

  it('opens an empty form again after a registration', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'apps-9');
    await page.resolve('IngressGatewaySettingModalCreateMutation');
    await page.resolve('AdminIngressGatewayGroupDetailPageQuery');
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole('button', {
        name: /ingressGatewayGroup.RegisterIngressGateway/,
      }),
    );
    const again = within(await screen.findByRole('dialog'));
    await resolveClusters(page);

    expect(
      again.getByRole('textbox', { name: 'ingressGatewayGroup.GatewayName' }),
    ).toHaveValue('');
    expect(
      again.getByRole('textbox', { name: 'ingressGatewayGroup.Namespace' }),
    ).toHaveValue('');
  });

  it('cannot choose a cluster with an ingress gateway or without a namespace', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await user.click(
      dialog.getByRole('combobox', { name: /ingressGatewayGroup.Cluster/ }),
    );

    const taken = await screen.findByRole('option', { name: /seoul-k8s/ });
    expect(taken).toHaveAttribute('aria-disabled', 'true');
    expect(taken).toHaveTextContent(
      'ingressGatewayGroup.ClusterHasIngressGateway',
    );
    const bare = screen.getByRole('option', { name: /jeju-k8s/ });
    expect(bare).toHaveAttribute('aria-disabled', 'true');
    expect(bare).toHaveTextContent('ingressGatewayGroup.ClusterHasNoNamespace');
    expect(
      screen.getByRole('option', { name: /busan-k8s/ }),
    ).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('asks only for Kubernetes clusters', async () => {
    const page = await renderPage();
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await userEvent.click(
      await screen.findByRole('button', {
        name: /ingressGatewayGroup.RegisterIngressGateway/,
      }),
    );
    const query = await resolveClusters(page);

    expect(query.request.variables.filter).toEqual({
      kind: { equals: 'kubernetes' },
    });
    // The server refuses a larger page.
    expect(query.request.variables.ingressGatewayLimit).toBeLessThanOrEqual(
      100,
    );
  });

  it.each([
    [['default-auth'], 'ingressGatewayGroup.GatewayUsedBy:default-auth'],
    [[], 'ingressGatewayGroup.GatewayUsed'],
  ])(
    'shows a used Gateway on its field and keeps the input (%o)',
    async (groups, text) => {
      const user = userEvent.setup();
      const page = await renderPage();
      const dialog = await openRegister(user, page);
      await fillRegister(user, dialog, 'apps-auth');
      await page.reject(
        'IngressGatewaySettingModalCreateMutation',
        'Conflict',
        'ingress-gateway_create_conflict',
      );
      const lookup = await page.resolve(
        'IngressGatewaySettingModalConflictQuery',
        {
          IngressGatewayGroup: () => ({ name: groups[0] }),
          IngressGatewayPage: ({ alias }) =>
            alias === 'sameGateway'
              ? {
                  items: groups.map((name) => ({
                    ingressGatewayGroup: { name },
                  })),
                }
              : { totalCount: 0 },
        },
      );

      expect(lookup.request.variables.sameGateway).toEqual({
        executionEnvironmentId: { equals: 'env-9' },
        gatewayName: { equals: 'apps-auth' },
      });
      expect(await dialog.findByText(text)).toBeInTheDocument();
      expect(
        dialog.getByRole('textbox', {
          name: 'ingressGatewayGroup.GatewayName',
        }),
      ).toHaveValue('apps-auth');
    },
  );

  it('keeps the name of a searched cluster after the search is cleared', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    const cluster = dialog.getByRole('combobox', {
      name: /ingressGatewayGroup.Cluster/,
    });
    await user.click(cluster);
    const search = () =>
      screen
        .getAllByRole('combobox')
        .concat(screen.queryAllByRole('searchbox'))
        .find((element) => element.tagName === 'INPUT' && element !== cluster)!;
    await user.type(search(), 'ulsan');
    await page.resolve('IngressGatewayClusterSelectQuery', {
      ExecutionEnvironmentPage: () => ({
        totalCount: 1,
        items: [
          {
            id: 'c7',
            entityId: 'env-7',
            name: 'ulsan-k8s',
            namespace: 'bai',
          },
        ],
      }),
    });
    await user.click(await screen.findByRole('option', { name: /ulsan-k8s/ }));
    if (cluster.getAttribute('aria-expanded') !== 'true') {
      await user.click(cluster);
    }
    await user.clear(search());
    await resolveClusters(page);
    await waitFor(() =>
      expect(
        screen.queryByRole('option', { name: /ulsan-k8s/ }),
      ).not.toBeInTheDocument(),
    );

    expect(cluster).toHaveTextContent('ulsan-k8s');
    expect(cluster).not.toHaveTextContent('env-7');
  });

  it('shows a cluster taken meanwhile on the cluster field', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'apps-9');
    await page.reject(
      'IngressGatewaySettingModalCreateMutation',
      'Conflict',
      'ingress-gateway_create_conflict',
    );
    await page.resolve('IngressGatewaySettingModalConflictQuery', {
      IngressGatewayPage: ({ alias }) =>
        alias === 'sameCluster' ? { totalCount: 1 } : { items: [] },
    });

    // Once on the taken option of the list, once as the field's error.
    await waitFor(() =>
      expect(
        dialog.getAllByText('ingressGatewayGroup.ClusterHasIngressGateway'),
      ).toHaveLength(2),
    );
    expect(
      dialog.queryByText('ingressGatewayGroup.GatewayUsed'),
    ).not.toBeInTheDocument();
  });

  it('does not send a Gateway name the server refuses', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'Apps_1');

    expect(
      await dialog.findByText('ingressGatewayGroup.GatewayNameInvalid'),
    ).toBeInTheDocument();
    expect(names(page.environment)).not.toContain(
      'IngressGatewaySettingModalCreateMutation',
    );
  });

  it('changes only the Gateway name and shows the response in the row', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    expect(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Cluster' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Namespace' }),
    ).toHaveAttribute('aria-disabled', 'true');
    const name = dialog.getByRole('textbox', {
      name: 'ingressGatewayGroup.GatewayName',
    });
    await user.clear(name);
    await user.type(name, 'apps-new');
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    const mutation = await find(
      page.environment,
      'IngressGatewaySettingModalUpdateMutation',
    );
    expect(mutation.request.variables).toEqual({
      id: 'ingress-gateway-uuid-1',
      input: { gateway: { namespace: 'backend-ai', name: 'apps-new' } },
    });
    await page.resolve('IngressGatewaySettingModalUpdateMutation', {
      IngressGateway: () => ({
        id: 'ingress-gateway-1',
        gateway: { namespace: 'backend-ai', name: 'apps-new' },
        authState: 'PENDING',
        authFailureReason: null,
      }),
    });

    expect(await screen.findByText('apps-new')).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.AuthState_PENDING'),
    ).toBeInTheDocument();
    expect(names(page.environment)).not.toContain(
      'IngressGatewayGroupIngressGatewayListQuery',
    );
  });

  it('sends nothing when the Gateway name is unchanged', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(names(page.environment)).not.toContain(
      'IngressGatewaySettingModalUpdateMutation',
    );
  });

  const openEdit = async (
    user: ReturnType<typeof userEvent.setup>,
    page: Awaited<ReturnType<typeof renderPage>>,
  ) => {
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    return within(await screen.findByRole('dialog'));
  };

  const moved = {
    ...ingressGateway(1, 'seoul-k8s', 'FAILED'),
    executionEnvironment: { name: 'seoul-k8s', namespace: 'bai-moved' },
  };

  it.each([
    ['apps-new', 'apps-new'],
    ['', 'apps-1'],
  ])(
    'sends the namespace the cluster has now (new name "%s")',
    async (typed, sent) => {
      const user = userEvent.setup();
      const page = await renderPage({ items: [moved] });
      const dialog = await openEdit(user, page);
      expect(
        dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Namespace' }),
      ).toHaveValue('bai-moved');
      if (typed) {
        const name = dialog.getByRole('textbox', {
          name: 'ingressGatewayGroup.GatewayName',
        });
        await user.clear(name);
        await user.type(name, typed);
      }
      await user.click(dialog.getByRole('button', { name: 'button.Save' }));

      const mutation = await find(
        page.environment,
        'IngressGatewaySettingModalUpdateMutation',
      );
      expect(mutation.request.variables.input).toEqual({
        gateway: { namespace: 'bai-moved', name: sent },
      });
    },
  );

  it('does not turn into the register form while the edit closes', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openEdit(user, page);
    await user.click(
      dialog.getByRole('button', { name: 'general.button.Cancel' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );

    expect(names(page.environment)).not.toContain(
      'IngressGatewayClusterSelectQuery',
    );
  });

  it('does not mark the read-only namespace as optional', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);

    expect(
      dialog.getAllByText('ingressGatewayGroup.Namespace'),
    ).not.toHaveLength(0);
    expect(dialog.queryByText(/\(optional\)/)).not.toBeInTheDocument();
  });

  const confirmDelete = async (
    user: ReturnType<typeof userEvent.setup>,
    page: Awaited<ReturnType<typeof renderPage>>,
  ) => {
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Delete' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByRole('textbox'), 'apps-1');
    await user.click(dialog.getByRole('button', { name: /delete/i }));
  };

  it('tells why an ingress gateway with an address is not deleted', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await confirmDelete(user, page);
    await page.reject(
      'IngressGatewayDeleteModalMutation',
      'an ingress frontend still has an address through the ingress gateway',
    );

    expect(
      await screen.findByText(
        'ingressGatewayGroup.IngressGatewayDeleteHasAddresses',
      ),
    ).toBeInTheDocument();
  });

  it('deletes an ingress gateway, then reads the table and the count again', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await confirmDelete(user, page);
    page.state.items = [];
    page.state.total = 0;
    await page.resolve('IngressGatewayDeleteModalMutation');
    await page.resolve('AdminIngressGatewayGroupDetailPageQuery');
    await page.resolve('IngressGatewayGroupIngressGatewayListQuery');

    await waitFor(() =>
      expect(screen.queryByText('apps-1')).not.toBeInTheDocument(),
    );
    // The badge of a tab is not drawn for a count of 0.
    expect(tab('IngressGateways')).not.toHaveTextContent('1');
  });

  it('keeps the chosen tab in the URL', async () => {
    const user = userEvent.setup();
    await renderPage();
    expect(tab('IngressGateways')).toHaveAttribute('aria-current', 'true');
    await user.click(tab('Addresses'));

    await waitFor(() => expect(window.location.search).toBe('?tab=addresses'));
  });

  it('opens the tab the URL names', async () => {
    const page = await renderPage({ search: '?tab=addresses' });
    await page.resolve('IngressGatewayGroupAddressListQuery');

    expect(tab('Addresses')).toHaveAttribute('aria-current', 'true');
    expect(names(page.environment)).not.toContain(
      'IngressGatewayGroupIngressGatewayListQuery',
    );
  });

  it('keeps the page of each table apart', async () => {
    const user = userEvent.setup();
    const page = await renderPage({ search: '?current=2' });
    const first = await page.resolve(
      'IngressGatewayGroupIngressGatewayListQuery',
      // A second page must exist, or the table goes back to the first.
      {
        IngressGatewayPage: () => ({
          totalCount: 11,
          items: [ingressGateway(11, 'jeju-k8s', 'APPLIED')],
        }),
      },
    );
    expect(first.request.variables.offset).toBe(10);

    await user.click(tab('Addresses'));
    const addresses = await page.resolve('IngressGatewayGroupAddressListQuery');
    expect(addresses.request.variables.offset).toBe(0);

    await user.click(tab('IngressGateways'));
    const again = await find(
      page.environment,
      'IngressGatewayGroupIngressGatewayListQuery',
    );
    expect(again.request.variables.offset).toBe(10);
  });
});
