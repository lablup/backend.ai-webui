/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { GeneralDeploymentSummaryTestQuery } from '../../../__generated__/GeneralDeploymentSummaryTestQuery.graphql';
import GeneralDeploymentSummary from './GeneralDeploymentSummary';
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
vi.mock('./DeploymentEndpointCard', () => ({
  default: ({ children }: { children: React.ReactNode }) => <dl>{children}</dl>,
}));

const Harness = () => {
  const data = useLazyLoadQuery<GeneralDeploymentSummaryTestQuery>(
    graphql`
      query GeneralDeploymentSummaryTestQuery @relay_test_operation {
        deployment(id: "deployment") {
          ...GeneralDeploymentSummary_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <GeneralDeploymentSummary deploymentFrgmt={data.deployment} fetchKey="" />
  ) : null;
};

describe('GeneralDeploymentSummary', () => {
  it('shows what the revision itself holds', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        DeploymentRevision: () => ({
          image: null,
          mounts: [],
          startupCommand: 'python serve.py',
          ports: [{ port: 8080, protocol: 'HTTP' }],
          healthCheck: { path: '/health' },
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

    expect(await screen.findByText('python serve.py')).toBeInTheDocument();
    expect(screen.getByText('8080 HTTP')).toBeInTheDocument();
    expect(screen.getByText('/health')).toBeInTheDocument();
  });
});
