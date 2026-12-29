/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ModelDeploymentSummaryTestQuery } from '../../../__generated__/ModelDeploymentSummaryTestQuery.graphql';
import ModelDeploymentSummary from './ModelDeploymentSummary';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { INITIAL_FETCH_KEY } from 'backend.ai-ui';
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
  const data = useLazyLoadQuery<ModelDeploymentSummaryTestQuery>(
    graphql`
      query ModelDeploymentSummaryTestQuery @relay_test_operation {
        deployment(id: "deployment") {
          ...ModelDeploymentSummary_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <ModelDeploymentSummary
      deploymentFrgmt={data.deployment}
      fetchKey={INITIAL_FETCH_KEY}
    />
  ) : null;
};

const revisionOf = (name: string, deploymentRevisionId: string) => ({
  id: `model-revision-${name}`,
  deploymentRevisionId,
  modelMountConfig: {
    vfolderId: `${name}-folder-id`,
    vfolder: {
      id: `vfolder-${name}`,
      entityId: `${name}-folder-id`,
      name: `${name}-folder`,
    },
  },
  runtimeVariant: { id: `variant-${name}`, name: `${name}-variant` },
  revisionPreset: { id: `preset-${name}`, name: `${name}-preset` },
});

const renderWith = async (modelDeployment: object) => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  const resolveNext = () =>
    act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          Deployment: () => ({ entityId: 'uuid', targetRevisionId: 'target' }),
          ModelDeployment: () => modelDeployment,
        }),
      );
    });
  await resolveNext();
  await resolveNext();
};

describe('ModelDeploymentSummary', () => {
  it('shows the model of the current revision', async () => {
    await renderWith({
      currentRevision: revisionOf('current', 'current'),
      revisions: { items: [revisionOf('target', 'target')] },
    });

    expect(await screen.findByText('current-folder')).toBeInTheDocument();
    expect(screen.getByText('current-variant')).toBeInTheDocument();
    expect(screen.getByText('current-preset')).toBeInTheDocument();
  });

  it('shows the target revision while the first one is deploying', async () => {
    await renderWith({
      currentRevision: null,
      revisions: {
        items: [revisionOf('newer', 'newer'), revisionOf('target', 'target')],
      },
    });

    expect(await screen.findByText('target-folder')).toBeInTheDocument();
    expect(screen.getByText('target-variant')).toBeInTheDocument();
    expect(screen.queryByText('newer-folder')).not.toBeInTheDocument();
  });
});
