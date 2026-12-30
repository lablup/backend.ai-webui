/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentEndpointCardTestQuery } from '../../../__generated__/DeploymentEndpointCardTestQuery.graphql';
import DeploymentEndpointCard from './DeploymentEndpointCard';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const Harness = () => {
  const data = useLazyLoadQuery<DeploymentEndpointCardTestQuery>(
    graphql`
      query DeploymentEndpointCardTestQuery @relay_test_operation {
        deployment(id: "deployment") {
          ...DeploymentEndpointCard_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <DeploymentEndpointCard deploymentFrgmt={data.deployment} title="card" />
  ) : null;
};

describe('DeploymentEndpointCard', () => {
  it('shows the address and visibility, and no access token count', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({
          url: 'https://endpoint.example',
          openToPublic: false,
        }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(
      await screen.findByText('https://endpoint.example'),
    ).toBeInTheDocument();
    expect(screen.getByText('deployment.Private')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.AccessTokens'),
    ).not.toBeInTheDocument();
  });
});
