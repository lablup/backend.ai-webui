/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import AdminDeploymentPage from './AdminDeploymentPage';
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
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-1', name: 'default' }),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'viewer-uuid', domainId: 'domain-1' }],
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/admin/${path}`,
}));
// The general tab's stored settings hide its image column.
vi.mock('../../hooks/useBAISetting', () => {
  const general = { image: { hidden: true } };
  return {
    useBAISettingUserState: (name: string) => [
      name === 'table_column_overrides.AdminDeploymentGeneral'
        ? general
        : undefined,
      vi.fn(),
    ],
  };
});
vi.mock('../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

const renderPage = () => {
  const environment = createMockEnvironment();
  const resolve = () =>
    environment.mock.queueOperationResolver((operation) => {
      resolve();
      return MockPayloadGenerator.generate(operation, {
        Query: () => ({
          adminModelDeployments: { totalCount: 0, items: [] },
          adminDeployments: {
            totalCount: 1,
            items: [
              {
                id: 'RGVwbG95bWVudDox',
                entityId: '11111111-1111-1111-1111-111111111111',
                name: 'docs-web',
                state: 'READY',
                desiredState: 'READY',
              },
            ],
          },
        }),
      });
    });
  resolve();
  // nuqs reads the address from `window.location`, so the router is a browser one.
  window.history.replaceState(null, '', '/admin/deployments');
  const router = createBrowserRouter([
    { path: '*', element: <AdminDeploymentPage /> },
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
  const params = () => new URLSearchParams(router.state.location.search);
  return { params };
};

describe('AdminDeploymentPage kind tabs', () => {
  it('stays on the deployments tab after a visit to another page tab', async () => {
    const user = userEvent.setup();
    const { params } = renderPage();
    const press = async (name: string) =>
      user.click(await screen.findByRole('button', { name }));

    await press('deployment.GeneralDeployments');
    await waitFor(() => expect(params().get('kind')).toBe('general'));
    await press('deployment.ModelDeployments');
    await press('deployment.GeneralDeployments');
    await press('adminDeploymentPreset.TabTitle');
    await waitFor(() => expect(params().get('tab')).toBe('deployment-presets'));
    await press('webui.menu.Deployments');
    await waitFor(() => expect(params().get('kind')).toBe('general'));
    await press('deployment.ModelDeployments');

    await waitFor(() => expect(params().get('kind')).not.toBe('general'));
    expect(params().get('tab')).not.toBe('deployment-presets');
    expect(
      screen.getByRole('button', { name: 'deployment.ModelDeployments' }),
    ).toBeInTheDocument();
  });

  it('keeps the column settings of each kind apart', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.GeneralDeployments',
      }),
    );

    expect(await screen.findByText('docs-web')).toBeInTheDocument();
    expect(
      await screen.findByText('comp:BAIModelDeploymentNodes.Port'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('comp:BAIModelDeploymentNodes.Image'),
    ).not.toBeInTheDocument();
  });
});
