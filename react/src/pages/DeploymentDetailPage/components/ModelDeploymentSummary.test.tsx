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
import { startTransition, Suspense, useState } from 'react';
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
  default: ({ title }: { title: string }) => <div>{title}</div>,
}));
vi.mock('../../../components/FolderLink', () => ({
  default: ({ folderName }: { folderName: string }) => (
    <span>{folderName}</span>
  ),
}));

const Harness = () => {
  const [fetchKey, setFetchKey] = useState<string>(INITIAL_FETCH_KEY);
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
    <>
      <button
        onClick={() => startTransition(() => setFetchKey('next'))}
        type="button"
      >
        refetch
      </button>
      <ModelDeploymentSummary
        deploymentFrgmt={data.deployment}
        fetchKey={fetchKey}
      />
    </>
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
  return environment;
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

  it('shows both cards while the model is being read', async () => {
    const environment = createMockEnvironment();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation),
      );
    });

    expect(screen.getByText('deployment.Model')).toBeInTheDocument();
    expect(screen.getByText('deployment.Endpoint')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.ModelFolder'),
    ).not.toBeInTheDocument();
  });

  it('keeps the model on screen while it is read again', async () => {
    const environment = await renderWith({
      currentRevision: revisionOf('current', 'current'),
    });
    await act(async () => {
      screen.getByRole('button', { name: 'refetch' }).click();
    });

    expect(environment.mock.getAllOperations()).toHaveLength(1);
    expect(screen.getByText('current-folder')).toBeInTheDocument();
  });
});
