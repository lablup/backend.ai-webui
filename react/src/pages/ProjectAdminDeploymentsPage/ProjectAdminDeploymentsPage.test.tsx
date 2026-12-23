/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ProjectAdminDeploymentsPage from './ProjectAdminDeploymentsPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/project/default/admin/${path}`,
}));
// The general tab's stored settings hide its image column.
vi.mock('../../hooks/useBAISetting', () => {
  const general = { image: { hidden: true } };
  return {
    useBAISettingUserState: (name: string) => [
      name === 'table_column_overrides.ProjectAdminDeploymentsPageGeneral'
        ? general
        : undefined,
      vi.fn(),
    ],
  };
});
vi.mock('../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

const deployment = {
  id: 'RGVwbG95bWVudDox',
  entityId: '11111111-1111-1111-1111-111111111111',
  name: 'llama-chat',
  state: 'READY',
  desiredState: 'READY',
  replicaCount: 1,
  desiredReplicaCount: 1,
};

const renderPage = (search = '') => {
  const environment = createMockEnvironment();
  const operations: Array<{ name: string; variables: any }> = [];
  const resolve = () =>
    environment.mock.queueOperationResolver((operation) => {
      const { name } = operation.request.node.params;
      operations.push({ name, variables: operation.request.variables });
      resolve();
      return MockPayloadGenerator.generate(operation, {
        Query: () => ({
          scopedModelDeployments: {
            totalCount: 1,
            items: [
              {
                entityId: deployment.entityId,
                currentRevision: {
                  modelMountConfig: { vfolder: { name: 'llama-folder' } },
                  runtimeVariant: { name: 'vllm' },
                },
                deployment,
              },
            ],
          },
          scopedDeployments: {
            totalCount: 1,
            items: [{ ...deployment, name: 'docs-web' }],
          },
        }),
      });
    });
  resolve();
  // nuqs reads the address from `window.location`, so the router is a browser one.
  window.history.replaceState(
    null,
    '',
    `/project/default/admin/deployments${search}`,
  );
  const router = createBrowserRouter([
    { path: '*', element: <ProjectAdminDeploymentsPage /> },
  ]);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <NuqsAdapter defaultOptions={{ shallow: false }}>
          <RouterProvider router={router} />
        </NuqsAdapter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  const listVariables = () =>
    operations
      .filter((o) => o.name === 'ProjectAdminDeploymentsPageQuery')
      .at(-1)?.variables;
  return { router, operations, listVariables };
};

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe('ProjectAdminDeploymentsPage kind tabs', () => {
  it('opens on the model deployments with their model and runtime', async () => {
    const { listVariables } = renderPage();

    expect(await screen.findByText('llama-chat')).toBeInTheDocument();
    expect(screen.getByText('llama-folder')).toBeInTheDocument();
    expect(screen.getByText('vllm')).toBeInTheDocument();
    expect(listVariables().isModel).toBe(true);
    expect(listVariables().modelFilter).not.toHaveProperty('managedBy');
  });

  it('reads an unknown tab as the model deployments', async () => {
    const { listVariables } = renderPage('?tab=chatting');

    expect(await screen.findByText('llama-chat')).toBeInTheDocument();
    expect(listVariables().isModel).toBe(true);
  });

  it('reads the general deployments on their tab and keeps each tab state', async () => {
    const user = userEvent.setup();
    const { router, listVariables } = renderPage('?statusCategory=paused');

    await screen.findByText('llama-chat');
    await user.click(
      screen.getByRole('button', { name: 'deployment.GeneralDeployments' }),
    );

    expect(await screen.findByText('docs-web')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?tab=general');
    expect(listVariables()).toMatchObject({
      isModel: false,
      filter: {
        AND: expect.arrayContaining([
          { managedBy: { notEquals: 'MODEL_DEPLOYMENT' } },
        ]),
      },
    });

    await user.click(
      screen.getByRole('button', { name: 'deployment.ModelDeployments' }),
    );
    await waitFor(() =>
      expect(router.state.location.search).toBe('?statusCategory=paused'),
    );
  });

  it('keeps the column settings of each kind apart', async () => {
    renderPage('?tab=general');

    await screen.findByText('docs-web');
    expect(
      screen.getByText('comp:BAIModelDeploymentNodes.Port'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('comp:BAIModelDeploymentNodes.Image'),
    ).not.toBeInTheDocument();
  });

  it('drops a label condition the model deployment filter lacks', async () => {
    const filter = JSON.stringify({
      name: { contains: 'll' },
      labels: { some: { key: { equals: 'a' } } },
    });
    const { listVariables } = renderPage(
      `?filter=${encodeURIComponent(filter)}`,
    );

    await screen.findByText('llama-chat');
    expect(JSON.stringify(listVariables().modelFilter)).toContain('"name"');
    expect(JSON.stringify(listVariables().modelFilter)).not.toContain('labels');
  });

  it.each([
    ['', 'llama-chat', true],
    ['?tab=general', 'docs-web', false],
  ])(
    'terminates a row of the tab %o through its own API',
    async (search, name, isModel) => {
      const user = userEvent.setup();
      const { operations } = renderPage(search);

      await screen.findByText(name);
      // jsdom measures no width, so the row actions are all in the menu.
      await user.click(
        screen.getByRole('button', {
          name: 'comp:BAINameActionCell.MoreActions',
        }),
      );
      await user.click(
        await screen.findByRole('menuitem', {
          name: 'deployment.DeleteDeployment',
        }),
      );
      await user.type(await screen.findByPlaceholderText(name), name);
      await user.click(
        screen.getByRole('button', { name: /Delete$|button\.Delete/ }),
      );

      await waitFor(() =>
        expect(
          operations.find((o) => o.name.endsWith('TerminateMutation'))
            ?.variables,
        ).toEqual({ id: deployment.entityId, isModel }),
      );
    },
  );
});
