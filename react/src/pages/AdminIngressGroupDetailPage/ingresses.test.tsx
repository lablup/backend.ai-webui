/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import { FormConfigProvider } from '../../form-engine';
import AdminIngressGroupDetailPage from './AdminIngressGroupDetailPage';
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

const ingress = (
  n: number,
  cluster: string | null,
  authState: string | null,
  authFailureReason: string | null = null,
) => ({
  id: `ingress-${n}`,
  entityId: `ingress-uuid-${n}`,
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
  items = [ingress(1, 'seoul-k8s', 'APPLIED')],
}: { search?: string; items?: ReturnType<typeof ingress>[] } = {}) => {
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
    { path: ':ingressGroupId', element: <AdminIngressGroupDetailPage /> },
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
  await resolve('AdminIngressGroupDetailPageQuery');
  return { environment, state, resolve, reject };
};

const resolveClusters = (page: Awaited<ReturnType<typeof renderPage>>) =>
  page.resolve('IngressClusterSelectQuery', {
    ExecutionEnvironmentPage: () => ({
      totalCount: CLUSTERS.length,
      items: CLUSTERS,
    }),
  });

const openRegister = async (
  user: ReturnType<typeof userEvent.setup>,
  page: Awaited<ReturnType<typeof renderPage>>,
) => {
  await page.resolve('IngressGroupIngressListQuery');
  await user.click(
    await screen.findByRole('button', {
      name: /ingressGroup.RegisterIngress/,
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
    dialog.getByRole('combobox', { name: /ingressGroup.Cluster/ }),
  );
  await user.click(await screen.findByRole('option', { name: /busan-k8s/ }));
  await user.type(
    dialog.getByRole('textbox', { name: 'ingressGroup.GatewayName' }),
    gatewayName,
  );
  await user.click(
    dialog.getByRole('button', { name: 'ingressGroup.Register' }),
  );
};

const tab = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`ingressGroup.${name}`) });

describe('AdminIngressGroupDetailPage ingresses', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('lists each ingress with its cluster, Gateway and request check', async () => {
    const page = await renderPage({
      items: [
        ingress(1, 'seoul-k8s', 'APPLIED'),
        ingress(2, null, 'FAILED', 'no permission'),
        ingress(3, 'jeju-k8s', null),
      ],
    });
    await page.resolve('IngressGroupIngressListQuery');

    const [, seoul, unnamed, open] = await screen.findAllByRole('row');
    expect(seoul).toHaveTextContent('seoul-k8s');
    expect(seoul).toHaveTextContent('Kubernetes');
    expect(seoul).toHaveTextContent('apps-1');
    expect(seoul).toHaveTextContent('backend-ai');
    expect(seoul).toHaveTextContent('ingressGroup.AuthState_APPLIED');
    expect(unnamed).toHaveTextContent('env-2');
    expect(unnamed).toHaveTextContent('ingressGroup.AuthState_FAILED');
    expect(unnamed).toHaveTextContent('no permission');
    expect(unnamed).toHaveTextContent('ingressGroup.AddressesStayClosed');
    expect(within(open).getByRole('cell', { name: '-' })).toBeInTheDocument();
  });

  it('registers an ingress, then reads the table and the count again', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'apps-9');

    const mutation = await find(
      page.environment,
      'IngressSettingModalCreateMutation',
    );
    expect(mutation.request.variables.input).toEqual({
      ingressGatewayGroupId: GROUP_ID,
      executionEnvironmentId: 'env-9',
      kind: 'kubernetes',
      gateway: { namespace: 'bai', name: 'apps-9' },
    });
    expect(
      dialog.getByRole('textbox', { name: 'ingressGroup.Namespace' }),
    ).toHaveValue('bai');
    page.state.items = [
      ...page.state.items,
      ingress(9, 'busan-k8s', 'PENDING'),
    ];
    page.state.total = 2;
    await page.resolve('IngressSettingModalCreateMutation');
    await page.resolve('AdminIngressGroupDetailPageQuery');
    await page.resolve('IngressGroupIngressListQuery');

    expect(await screen.findByText('apps-9')).toBeInTheDocument();
    expect(screen.getByText('busan-k8s')).toBeInTheDocument();
    expect(tab('Ingresses')).toHaveTextContent('2');
  });

  it('opens an empty form again after a registration', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'apps-9');
    await page.resolve('IngressSettingModalCreateMutation');
    await page.resolve('AdminIngressGroupDetailPageQuery');
    await page.resolve('IngressGroupIngressListQuery');
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole('button', { name: /ingressGroup.RegisterIngress/ }),
    );
    const again = within(await screen.findByRole('dialog'));
    await resolveClusters(page);

    expect(
      again.getByRole('textbox', { name: 'ingressGroup.GatewayName' }),
    ).toHaveValue('');
    expect(
      again.getByRole('textbox', { name: 'ingressGroup.Namespace' }),
    ).toHaveValue('');
  });

  it('cannot choose a cluster with an ingress or without a namespace', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await user.click(
      dialog.getByRole('combobox', { name: /ingressGroup.Cluster/ }),
    );

    const taken = await screen.findByRole('option', { name: /seoul-k8s/ });
    expect(taken).toHaveAttribute('aria-disabled', 'true');
    expect(taken).toHaveTextContent('ingressGroup.ClusterHasIngress');
    const bare = screen.getByRole('option', { name: /jeju-k8s/ });
    expect(bare).toHaveAttribute('aria-disabled', 'true');
    expect(bare).toHaveTextContent('ingressGroup.ClusterHasNoNamespace');
    expect(
      screen.getByRole('option', { name: /busan-k8s/ }),
    ).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('asks only for Kubernetes clusters', async () => {
    const page = await renderPage();
    await page.resolve('IngressGroupIngressListQuery');
    await userEvent.click(
      await screen.findByRole('button', {
        name: /ingressGroup.RegisterIngress/,
      }),
    );
    const query = await resolveClusters(page);

    expect(query.request.variables.filter).toEqual({
      kind: { equals: 'kubernetes' },
    });
    // The server refuses a larger page.
    expect(query.request.variables.ingressLimit).toBeLessThanOrEqual(100);
  });

  it.each([
    [['default-auth'], 'ingressGroup.GatewayUsedBy:default-auth'],
    [[], 'ingressGroup.GatewayUsed'],
  ])(
    'shows a used Gateway on its field and keeps the input (%o)',
    async (groups, text) => {
      const user = userEvent.setup();
      const page = await renderPage();
      const dialog = await openRegister(user, page);
      await fillRegister(user, dialog, 'apps-auth');
      await page.reject(
        'IngressSettingModalCreateMutation',
        'Conflict',
        'ingress-gateway_create_conflict',
      );
      const lookup = await page.resolve('IngressSettingModalConflictQuery', {
        IngressGatewayGroup: () => ({ name: groups[0] }),
        IngressGatewayPage: ({ alias }) =>
          alias === 'sameGateway'
            ? {
                items: groups.map((name) => ({
                  ingressGatewayGroup: { name },
                })),
              }
            : { totalCount: 0 },
      });

      expect(lookup.request.variables.sameGateway).toEqual({
        executionEnvironmentId: { equals: 'env-9' },
        gatewayName: { equals: 'apps-auth' },
      });
      expect(await dialog.findByText(text)).toBeInTheDocument();
      expect(
        dialog.getByRole('textbox', { name: 'ingressGroup.GatewayName' }),
      ).toHaveValue('apps-auth');
    },
  );

  it('keeps the name of a searched cluster after the search is cleared', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    const cluster = dialog.getByRole('combobox', {
      name: /ingressGroup.Cluster/,
    });
    await user.click(cluster);
    const search = () =>
      screen
        .getAllByRole('combobox')
        .concat(screen.queryAllByRole('searchbox'))
        .find((element) => element.tagName === 'INPUT' && element !== cluster)!;
    await user.type(search(), 'ulsan');
    await page.resolve('IngressClusterSelectQuery', {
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
      'IngressSettingModalCreateMutation',
      'Conflict',
      'ingress-gateway_create_conflict',
    );
    await page.resolve('IngressSettingModalConflictQuery', {
      IngressGatewayPage: ({ alias }) =>
        alias === 'sameCluster' ? { totalCount: 1 } : { items: [] },
    });

    // Once on the taken option of the list, once as the field's error.
    await waitFor(() =>
      expect(
        dialog.getAllByText('ingressGroup.ClusterHasIngress'),
      ).toHaveLength(2),
    );
    expect(
      dialog.queryByText('ingressGroup.GatewayUsed'),
    ).not.toBeInTheDocument();
  });

  it('does not send a Gateway name the server refuses', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);
    await fillRegister(user, dialog, 'Apps_1');

    expect(
      await dialog.findByText('ingressGroup.GatewayNameInvalid'),
    ).toBeInTheDocument();
    expect(names(page.environment)).not.toContain(
      'IngressSettingModalCreateMutation',
    );
  });

  it('changes only the Gateway name and shows the response in the row', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await page.resolve('IngressGroupIngressListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    expect(
      dialog.getByRole('textbox', { name: 'ingressGroup.Cluster' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(
      dialog.getByRole('textbox', { name: 'ingressGroup.Namespace' }),
    ).toHaveAttribute('aria-disabled', 'true');
    const name = dialog.getByRole('textbox', {
      name: 'ingressGroup.GatewayName',
    });
    await user.clear(name);
    await user.type(name, 'apps-new');
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    const mutation = await find(
      page.environment,
      'IngressSettingModalUpdateMutation',
    );
    expect(mutation.request.variables).toEqual({
      id: 'ingress-uuid-1',
      input: { gateway: { namespace: 'backend-ai', name: 'apps-new' } },
    });
    await page.resolve('IngressSettingModalUpdateMutation', {
      IngressGateway: () => ({
        id: 'ingress-1',
        gateway: { namespace: 'backend-ai', name: 'apps-new' },
        authState: 'PENDING',
        authFailureReason: null,
      }),
    });

    expect(await screen.findByText('apps-new')).toBeInTheDocument();
    expect(
      screen.getByText('ingressGroup.AuthState_PENDING'),
    ).toBeInTheDocument();
    expect(names(page.environment)).not.toContain(
      'IngressGroupIngressListQuery',
    );
  });

  it('sends nothing when the Gateway name is unchanged', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await page.resolve('IngressGroupIngressListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(names(page.environment)).not.toContain(
      'IngressSettingModalUpdateMutation',
    );
  });

  const openEdit = async (
    user: ReturnType<typeof userEvent.setup>,
    page: Awaited<ReturnType<typeof renderPage>>,
  ) => {
    await page.resolve('IngressGroupIngressListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Edit' })).at(-1)!,
    );
    return within(await screen.findByRole('dialog'));
  };

  const moved = {
    ...ingress(1, 'seoul-k8s', 'FAILED'),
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
        dialog.getByRole('textbox', { name: 'ingressGroup.Namespace' }),
      ).toHaveValue('bai-moved');
      if (typed) {
        const name = dialog.getByRole('textbox', {
          name: 'ingressGroup.GatewayName',
        });
        await user.clear(name);
        await user.type(name, typed);
      }
      await user.click(dialog.getByRole('button', { name: 'button.Save' }));

      const mutation = await find(
        page.environment,
        'IngressSettingModalUpdateMutation',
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

    expect(names(page.environment)).not.toContain('IngressClusterSelectQuery');
  });

  it('does not mark the read-only namespace as optional', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    const dialog = await openRegister(user, page);

    expect(dialog.getAllByText('ingressGroup.Namespace')).not.toHaveLength(0);
    expect(dialog.queryByText(/\(optional\)/)).not.toBeInTheDocument();
  });

  const confirmDelete = async (
    user: ReturnType<typeof userEvent.setup>,
    page: Awaited<ReturnType<typeof renderPage>>,
  ) => {
    await page.resolve('IngressGroupIngressListQuery');
    await user.click(
      (await screen.findAllByRole('button', { name: 'button.Delete' })).at(-1)!,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByRole('textbox'), 'apps-1');
    await user.click(dialog.getByRole('button', { name: /delete/i }));
  };

  it('tells why an ingress with an address is not deleted', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await confirmDelete(user, page);
    await page.reject(
      'IngressDeleteModalMutation',
      'an ingress frontend still has an address through the ingress gateway',
    );

    expect(
      await screen.findByText('ingressGroup.IngressDeleteHasAddresses'),
    ).toBeInTheDocument();
  });

  it('deletes an ingress, then reads the table and the count again', async () => {
    const user = userEvent.setup();
    const page = await renderPage();
    await confirmDelete(user, page);
    page.state.items = [];
    page.state.total = 0;
    await page.resolve('IngressDeleteModalMutation');
    await page.resolve('AdminIngressGroupDetailPageQuery');
    await page.resolve('IngressGroupIngressListQuery');

    await waitFor(() =>
      expect(screen.queryByText('apps-1')).not.toBeInTheDocument(),
    );
    // The badge of a tab is not drawn for a count of 0.
    expect(tab('Ingresses')).not.toHaveTextContent('1');
  });

  it('keeps the chosen tab in the URL', async () => {
    const user = userEvent.setup();
    await renderPage();
    expect(tab('Ingresses')).toHaveAttribute('aria-current', 'true');
    await user.click(tab('Addresses'));

    await waitFor(() => expect(window.location.search).toBe('?tab=addresses'));
  });

  it('opens the tab the URL names', async () => {
    const page = await renderPage({ search: '?tab=addresses' });
    await page.resolve('IngressGroupAddressListQuery');

    expect(tab('Addresses')).toHaveAttribute('aria-current', 'true');
    expect(names(page.environment)).not.toContain(
      'IngressGroupIngressListQuery',
    );
  });

  it('keeps the page of each table apart', async () => {
    const user = userEvent.setup();
    const page = await renderPage({ search: '?current=2' });
    const first = await page.resolve('IngressGroupIngressListQuery');
    expect(first.request.variables.offset).toBe(10);

    await user.click(tab('Addresses'));
    const addresses = await page.resolve('IngressGroupAddressListQuery');
    expect(addresses.request.variables.offset).toBe(0);

    await user.click(tab('Ingresses'));
    const again = await find(page.environment, 'IngressGroupIngressListQuery');
    expect(again.request.variables.offset).toBe(10);
  });
});
