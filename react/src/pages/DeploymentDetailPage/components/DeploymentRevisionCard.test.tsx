/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentRevisionCardTestQuery } from '../../../__generated__/DeploymentRevisionCardTestQuery.graphql';
import DeploymentRevisionCard from './DeploymentRevisionCard';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import * as _ from 'lodash-es';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => 'user',
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me', email: 'me@example.com' }],
}));
vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

const Card = () => {
  const data = useLazyLoadQuery<DeploymentRevisionCardTestQuery>(
    graphql`
      query DeploymentRevisionCardTestQuery @relay_test_operation {
        deployment(id: "test") {
          ...DeploymentRevisionCard_deployment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentRevisionCard
      deploymentFrgmt={data.deployment ?? null}
      revisionFetchKey="0"
      fetchKey="0"
    />
  );
};

describe('DeploymentRevisionCard', () => {
  it('reads the audit log of a model deployment once, as a deployment', async () => {
    const environment = createMockEnvironment();
    const targets: unknown[] = [];
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <NuqsTestingAdapter searchParams="?revisionTab=auditLog">
            <Suspense fallback={null}>
              <Card />
            </Suspense>
          </NuqsTestingAdapter>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    const resolveNext = () =>
      act(async () => {
        const operation = environment.mock.getMostRecentOperation();
        const { variables } = operation.request;
        if (variables.target) targets.push(variables.target);
        environment.mock.resolve(
          // `loadQuery` requests only what it is given, and the mock matches
          // the request by its variables.
          {
            ...operation,
            request: {
              ...operation.request,
              variables: _.omitBy(variables, _.isNil),
            },
          },
          MockPayloadGenerator.generate(operation, {
            Deployment: () => ({
              entityId: 'deployment-id',
              managedBy: 'MODEL_DEPLOYMENT',
            }),
            AuditLogPage: () => ({
              totalCount: 1,
              items: [
                { id: 'log-1', actionName: 'recorded', triggeredBy: null },
              ],
            }),
          }),
        );
      });
    await resolveNext();
    // The tab mounts once the revealed card runs its effects.
    await vi.waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    await resolveNext();

    expect(await screen.findByText(/recorded/i)).toBeInTheDocument();
    expect(targets).toEqual([
      { entity: { type: 'deployment', id: 'deployment-id' } },
    ]);
    // The mock keeps the one read listed, since it was answered without the
    // defaulted variables.
    expect(
      environment.mock
        .getAllOperations()
        .map((operation) => operation.request.node.params.name),
    ).toEqual(['ScopedAuditLogQuery']);
  });
});
