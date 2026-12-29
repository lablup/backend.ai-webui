/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { BAIModelDeploymentNodesTestQuery } from '../__generated__/BAIModelDeploymentNodesTestQuery.graphql';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { BAIModelDeploymentNodes } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const Harness = () => {
  const data = useLazyLoadQuery<BAIModelDeploymentNodesTestQuery>(
    graphql`
      query BAIModelDeploymentNodesTestQuery {
        scopedDeployments(scope: { projectIds: ["project-id"] }) {
          items {
            ...BAIModelDeploymentNodesFragment
          }
        }
        scopedModelDeployments(scope: { projectIds: ["project-id"] }) {
          items {
            ...BAIModelDeploymentNodes_modelDeployments
          }
        }
      }
    `,
    {},
  );
  return (
    <BAIModelDeploymentNodes
      deploymentsFrgmt={data.scopedDeployments?.items ?? []}
      modelDeploymentsFrgmt={data.scopedModelDeployments?.items}
      failedModelEntityIds={new Set(['deployment-id'])}
    />
  );
};

describe('BAIModelDeploymentNodes with a failed model lookup', () => {
  it('says so in both model columns instead of the last values', async () => {
    const environment = createMockEnvironment();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <Harness />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          DeploymentPage: () => ({
            items: [{ entityId: 'deployment-id', name: 'my-deployment' }],
          }),
          ModelDeploymentPage: () => ({
            items: [{ entityId: 'deployment-id' }],
          }),
          VFolder: () => ({ name: 'last-model' }),
          RuntimeVariant: () => ({ name: 'last-runtime' }),
        }),
      );
    });

    expect(screen.getByText('my-deployment')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Failed to load the model.')).toHaveLength(
      2,
    );
    expect(screen.queryByText('last-model')).not.toBeInTheDocument();
    expect(screen.queryByText('last-runtime')).not.toBeInTheDocument();
  });
});
