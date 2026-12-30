/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import type { DeploymentRevisionCardTestQuery } from '../../../__generated__/DeploymentRevisionCardTestQuery.graphql';
import DeploymentRevisionCard from './DeploymentRevisionCard';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import React, { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async () => ({
  ...(await vi.importActual<object>('react-i18next')),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('./DeploymentRevisionHistoryTab', () => ({
  default: () => {
    throw new Error('count failed');
  },
}));

const TestRenderer: React.FC = () => {
  const { deployment } = useLazyLoadQuery<DeploymentRevisionCardTestQuery>(
    graphql`
      query DeploymentRevisionCardTestQuery($id: ID!) @relay_test_operation {
        deployment(id: $id) {
          ...DeploymentRevisionCard_deployment
        }
      }
    `,
    { id: 'test-deployment-id' },
  );
  return (
    <DeploymentRevisionCard
      deploymentFrgmt={deployment ?? null}
      revisionFetchKey="initial"
      onAddRevision={vi.fn()}
      onEditRevision={vi.fn()}
    />
  );
};

describe('DeploymentRevisionCard', () => {
  it('shows an error inside the card when the history tab fails', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <MemoryRouter>
        <NuqsTestingAdapter searchParams="?revisionTab=revisionHistory">
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>
              <TestRenderer />
            </Suspense>
          </RelayEnvironmentProvider>
        </NuqsTestingAdapter>
      </MemoryRouter>,
    );

    expect(await screen.findByText('errorBoundary.Title')).toBeInTheDocument();
    // The card's primary action stays: Edit Settings, since the mocked
    // deployment has a current revision.
    expect(
      screen.getByRole('button', {
        name: 'deployment.editSettings.EditSettings',
      }),
    ).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
