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

vi.mock('./DeploymentLogModal', () => ({
  default: ({ open }: { open?: boolean }) =>
    open ? <div data-testid="log-modal" /> : null,
}));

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

describe('DeploymentLogButton', () => {
  it('opens the log dialog, whatever the replicas are', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    const button = await screen.findByRole('button', {
      name: /deployment\.ViewLogs/,
    });
    expect(screen.queryByTestId('log-modal')).not.toBeInTheDocument();

    fireEvent.click(button);

    expect(await screen.findByTestId('log-modal')).toBeInTheDocument();
  });
});
