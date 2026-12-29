/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import type { ScanArtifactModelsFromHuggingFaceModalTestQuery } from '../../../__generated__/ScanArtifactModelsFromHuggingFaceModalTestQuery.graphql';
import ScanArtifactModelsFromHuggingFaceModal from './ScanArtifactModelsFromHuggingFaceModal';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const messageError = vi.fn();

vi.mock('../../../app-shim', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { error: messageError, success: vi.fn() },
        modal: {},
      }),
    },
  };
});

const TestRenderer: React.FC = () => {
  const data =
    useLazyLoadQuery<ScanArtifactModelsFromHuggingFaceModalTestQuery>(
      graphql`
        query ScanArtifactModelsFromHuggingFaceModalTestQuery
        @relay_test_operation {
          adminArtifactRegistries(limit: 10) {
            items {
              ...ScanArtifactModelsFromHuggingFaceModalRegistriesFragment
            }
          }
        }
      `,
      {},
    );
  return data.adminArtifactRegistries ? (
    <ScanArtifactModelsFromHuggingFaceModal
      open
      registriesFrgmt={data.adminArtifactRegistries.items}
    />
  ) : null;
};

const FAILURES = [
  {
    name: 'the reason the server gave',
    error: Object.assign(new Error('No data returned for operation `x`.'), {
      source: { errors: [{ message: 'refused by the server' }] },
    }),
    shown: 'refused by the server',
  },
  {
    name: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

describe('ScanArtifactModelsFromHuggingFaceModal failed scan', () => {
  it.each(FAILURES)('shows $name', async ({ error, shown }) => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <TestRenderer />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    await user.type(
      await screen.findByRole('textbox', {
        name: 'scanArtifactModelsFromHuggingFaceModal.ModelID',
      }),
      'org/model',
    );
    await user.click(
      screen.getByRole('button', {
        name: 'scanArtifactModelsFromHuggingFaceModal.Scan',
      }),
    );
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    act(() => {
      environment.mock.rejectMostRecentOperation(error);
    });

    expect(messageError).toHaveBeenCalledWith(shown);
    messageError.mockClear();
  });
});
