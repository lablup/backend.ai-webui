/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentHealthTableTestQuery } from '../../../__generated__/DeploymentHealthTableTestQuery.graphql';
import DeploymentHealthTable from './DeploymentHealthTable';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import type { BAITableColumnOverrideRecord } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useRouteScope')>()),
  useProjectPath: () => (path: string) => `/${path}`,
}));

/** The lookups of model deployments still waiting; the table has others. */
const modelLookups = (environment: ReturnType<typeof createMockEnvironment>) =>
  environment.mock
    .getAllOperations()
    .filter(
      (operation) =>
        operation.fragment.node.name === 'useModelDeploymentsOfRowsQuery',
    );

const Harness = ({
  columnOverrides,
}: {
  columnOverrides?: BAITableColumnOverrideRecord;
}) => {
  const data = useLazyLoadQuery<DeploymentHealthTableTestQuery>(
    graphql`
      query DeploymentHealthTableTestQuery {
        scopedDeployments(scope: { projectIds: ["project-id"] }) {
          items {
            id
            entityId
            managedBy
            desiredReplicaCount
            ...BAIModelDeploymentNodesFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <DeploymentHealthTable
      nodes={data.scopedDeployments?.items ?? []}
      scope={{ projectIds: ['project-id'] }}
      total={1}
      loading={false}
      pagination={{ pageSize: 5, current: 1, onChange: () => {} }}
      order={null}
      onChangeOrder={() => {}}
      columnOverrides={columnOverrides}
      onColumnOverridesChange={() => {}}
    />
  );
};

const renderTable = async (
  managedBy: string | null,
  columnOverrides?: BAITableColumnOverrideRecord,
) => {
  const environment = createMockEnvironment();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <Harness columnOverrides={columnOverrides} />
          </Suspense>
        </RelayEnvironmentProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        DeploymentPage: () => ({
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

const MODEL_SHOWN = { model: { hidden: false } };

describe('DeploymentHealthTable model column', () => {
  it('shows the model of a model deployment once the column is on', async () => {
    const environment = await renderTable('MODEL_DEPLOYMENT', MODEL_SHOWN);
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

  it('says so when the model of a model deployment cannot be read', async () => {
    const environment = await renderTable('MODEL_DEPLOYMENT', MODEL_SHOWN);
    await act(async () => {
      environment.mock.reject(
        modelLookups(environment)[0],
        new Error('refused'),
      );
    });

    expect(
      screen.getByLabelText('comp:BAIModelDeploymentNodes.FailedToLoadModel'),
    ).toBeInTheDocument();
    expect(screen.getByText('my-deployment')).toBeInTheDocument();
  });

  it.each([
    ['the column is off', 'MODEL_DEPLOYMENT', undefined],
    ['there is no model deployment', null, MODEL_SHOWN],
  ])('asks nothing more when %s', async (_label, managedBy, overrides) => {
    const environment = await renderTable(managedBy, overrides);

    expect(screen.getByText('my-deployment')).toBeInTheDocument();
    expect(modelLookups(environment)).toHaveLength(0);
  });
});
