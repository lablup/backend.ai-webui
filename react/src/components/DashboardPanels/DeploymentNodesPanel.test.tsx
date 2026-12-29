/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { DeploymentNodesPanelContent } from './DeploymentNodesPanel';
import type { PanelDescriptor } from './types';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => (path: string) => `/${path}`,
}));
vi.mock('../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('./useDashboardFilters', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useDashboardFilters')>()),
  useDashboardQueryScope: () => ({ projectId: 'project-id' }),
}));

/** The lookups of model deployments still waiting; the table has others. */
const modelLookups = (environment: ReturnType<typeof createMockEnvironment>) =>
  environment.mock
    .getAllOperations()
    .filter(
      (operation) =>
        operation.fragment.node.name === 'useModelDeploymentsOfRowsQuery',
    );

const renderPanel = async (managedBy: string | null) => {
  const environment = createMockEnvironment();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <DeploymentNodesPanelContent
            descriptor={
              { resource: 'deployment' } as unknown as PanelDescriptor
            }
          />
        </Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        DeploymentPage: () => ({
          totalCount: 1,
          items: [
            {
              id: 'deployment-node',
              entityId: 'deployment-id',
              name: 'my-deployment',
              managedBy,
            },
          ],
        }),
      }),
    );
  });
  return environment;
};

describe('DeploymentNodesPanelContent model column', () => {
  it('shows the model of a model deployment', async () => {
    const environment = await renderPanel('MODEL_DEPLOYMENT');

    // The rows do not wait for the model.
    expect(screen.getByText('my-deployment')).toBeInTheDocument();
    const operation = modelLookups(environment)[0];
    expect(operation.request.variables).toEqual({
      scope: { projectIds: ['project-id'] },
      filter: { entityId: { in: ['deployment-id'] } },
      limit: 1,
    });
    await act(async () => {
      const [lookup] = modelLookups(environment);
      environment.mock.resolve(
        lookup,
        MockPayloadGenerator.generate(lookup, {
          ModelDeployment: () => ({ entityId: 'deployment-id' }),
          VFolder: () => ({ name: 'my-model' }),
        }),
      );
    });

    expect(screen.getByText('my-model')).toBeInTheDocument();
    expect(
      screen.queryByText('comp:BAIModelDeploymentNodes.RuntimeVariant'),
    ).not.toBeInTheDocument();
  });

  it('keeps the rows when the model cannot be read', async () => {
    const environment = await renderPanel('MODEL_DEPLOYMENT');
    await act(async () => {
      environment.mock.reject(
        modelLookups(environment)[0],
        new Error('forbidden'),
      );
    });

    expect(screen.getByText('my-deployment')).toBeInTheDocument();
  });

  it('asks nothing more without a model deployment', async () => {
    const environment = await renderPanel(null);

    expect(screen.getByText('my-deployment')).toBeInTheDocument();
    expect(modelLookups(environment)).toHaveLength(0);
  });
});
