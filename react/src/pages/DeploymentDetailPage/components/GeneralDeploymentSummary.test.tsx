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
vi.mock('./DeploymentEndpointCard', () => ({ default: () => null }));
vi.mock('../../../components/FolderLink', () => ({
  default: ({ folderName }: { folderName: string }) => (
    <span>{folderName}</span>
  ),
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

const renderWithModelFolder = (vfolder: object | null) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      DeploymentRevision: () => ({
        image: null,
        mounts: [],
        modelMountConfig: { vfolderId: 'folder-id', vfolder },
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

describe('GeneralDeploymentSummary model folder mount', () => {
  it('shows the name of the folder', async () => {
    renderWithModelFolder({ entityId: 'folder-id', name: 'my-model' });

    expect(await screen.findByText('my-model')).toBeInTheDocument();
  });

  it('shows the id of a folder the user cannot read', async () => {
    renderWithModelFolder(null);

    expect(await screen.findByText('folder-id')).toBeInTheDocument();
  });
});
