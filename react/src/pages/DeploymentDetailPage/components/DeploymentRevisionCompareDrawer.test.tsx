/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentRevisionCompareDrawerTestQuery } from '../../../__generated__/DeploymentRevisionCompareDrawerTestQuery.graphql';
import DeploymentRevisionCompareDrawer from './DeploymentRevisionCompareDrawer';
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
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
}));

const Drawer = ({ missingRight }: { missingRight?: boolean }) => {
  const { left, right, model } =
    useLazyLoadQuery<DeploymentRevisionCompareDrawerTestQuery>(
      graphql`
        query DeploymentRevisionCompareDrawerTestQuery @relay_test_operation {
          left: deploymentRevision(id: "left") {
            ...DeploymentRevisionCompareDrawer_revision
          }
          right: deploymentRevision(id: "right") {
            ...DeploymentRevisionCompareDrawer_revision
          }
          model: modelDeployment(id: "deployment-id") {
            revisions {
              items {
                ...DeploymentRevisionCompareDrawer_modelRevision
              }
            }
          }
        }
      `,
      {},
    );
  return (
    <DeploymentRevisionCompareDrawer
      open
      onClose={() => {}}
      leftRevisionFrgmt={left}
      rightRevisionFrgmt={right}
      leftModelRevisionFrgmt={model?.revisions.items[0]}
      rightModelRevisionFrgmt={
        missingRight ? undefined : model?.revisions.items[1]
      }
      isModelDeployment
      showsUnchanged={false}
      onShowsUnchangedChange={() => {}}
    />
  );
};

const modelRevision = (runtime: string, folder: string, command: string) => ({
  runtimeVariant: { name: runtime, presets: { items: [] } },
  presetValues: [],
  modelMountConfig: {
    vfolderId: folder,
    mountDestination: '/models',
    definitionPath: null,
    subpath: null,
    vfolder: { name: folder },
  },
  modelDefinitionOverride: {
    models: [{ name: 'llama', service: { start_command: command } }],
  },
});

const renderDrawer = (missingRight?: boolean) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      DeploymentRevision: () => ({
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceSlots: [],
        resourceOpts: {},
        resourceGroup: null,
        environ: {},
        mounts: [],
        image: null,
      }),
      ModelRevisionPage: () => ({
        items: [
          modelRevision('vllm', 'folder-a', 'serve a'),
          modelRevision('sglang', 'folder-b', 'serve b'),
        ],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Drawer missingRight={missingRight} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('DeploymentRevisionCompareDrawer', () => {
  it('compares the model values of the two model revisions', async () => {
    renderDrawer();

    for (const value of [
      'vllm',
      'sglang',
      'folder-a',
      'folder-b',
      'serve a',
      'serve b',
    ]) {
      expect(await screen.findByText(value)).toBeInTheDocument();
    }
    expect(screen.queryByText('/models')).not.toBeInTheDocument();
    expect(
      screen.queryByText('deployment.CompareModelNotCompared'),
    ).not.toBeInTheDocument();
  });

  it('says the model values were not compared when one side has none', async () => {
    renderDrawer(true);

    expect(
      await screen.findByText('deployment.CompareModelNotCompared'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.CompareNoDifferences'),
    ).not.toBeInTheDocument();
  });
});
