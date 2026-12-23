/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentLogButtonTestQuery } from '../../../__generated__/DeploymentLogButtonTestQuery.graphql';
import DeploymentLogButton from './DeploymentLogButton';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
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

vi.mock(
  '../../../components/ComputeSessionNodeItems/ContainerLogModalWithLazyQueryLoader',
  () => ({
    default: ({ sessionId }: { sessionId?: string }) => (
      <div data-testid="log-modal">{sessionId}</div>
    ),
  }),
);

const Harness = () => {
  const data = useLazyLoadQuery<DeploymentLogButtonTestQuery>(
    graphql`
      query DeploymentLogButtonTestQuery @relay_test_operation {
        deployment(id: "deployment") {
          ...DeploymentLogButton_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <DeploymentLogButton deploymentFrgmt={data.deployment} />
  ) : null;
};

const renderWithSessions = (names: string[]) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ReplicaPage: () => ({
        items: names.map((name) => ({
          id: `replica-${name}`,
          session: { id: `id-${name}`, entityId: `session-${name}`, name },
        })),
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
};

const logButton = () =>
  screen.findByRole('button', { name: /deployment\.ViewLogs/ });

describe('DeploymentLogButton', () => {
  it('is disabled, saying why, with no running replica', async () => {
    renderWithSessions([]);

    expect(await logButton()).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.NoRunningReplicasForLogs'),
    ).toBeInTheDocument();
  });

  it('opens the log of the only running replica', async () => {
    renderWithSessions(['one']);

    fireEvent.click(await logButton());

    expect(await screen.findByText('session-one')).toBeInTheDocument();
  });

  it('asks which replica when there are several', async () => {
    renderWithSessions(['one', 'two']);

    fireEvent.click(await logButton());
    fireEvent.click(await screen.findByRole('menuitem', { name: 'two' }));

    expect(await screen.findByText('session-two')).toBeInTheDocument();
  });
});
