/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { DeploymentRevisionDetailTestQuery } from '../__generated__/DeploymentRevisionDetailTestQuery.graphql';
import DeploymentRevisionDetail from './DeploymentRevisionDetail';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense, type ComponentProps } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

const effective = vi.hoisted(() => ({ allowCustomModelDefinitionPath: true }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => effective,
}));
vi.mock('./FolderLink', () => ({ default: () => null }));
vi.mock('./SourceCodeView', () => ({ default: () => null }));

type RevisionStatus = ComponentProps<typeof DeploymentRevisionDetail>['status'];

type DetailProps = Pick<
  ComponentProps<typeof DeploymentRevisionDetail>,
  'status' | 'isModelDeployment'
>;

const TestRenderer = (props: DetailProps) => {
  const data = useLazyLoadQuery<DeploymentRevisionDetailTestQuery>(
    graphql`
      query DeploymentRevisionDetailTestQuery @relay_test_operation {
        deploymentRevision(id: "00000000-0000-0000-0000-000000000001") {
          ...DeploymentRevisionDetail_revision
        }
        modelDeployment(id: "00000000-0000-0000-0000-000000000002") {
          currentRevision {
            ...DeploymentRevisionDetail_modelRevision
          }
        }
      }
    `,
    {},
  );
  return data.deploymentRevision ? (
    <DeploymentRevisionDetail
      revisionFrgmt={data.deploymentRevision}
      modelRevisionFrgmt={data.modelDeployment?.currentRevision}
      {...props}
    />
  ) : null;
};

const renderDetail = (
  status?: RevisionStatus,
  modelRevision: object | null = {
    modelMountConfig: { definitionPath: 'custom-definition.yaml' },
  },
  isModelDeployment = true,
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({ currentRevision: modelRevision }),
      ModelRevision: () => modelRevision ?? {},
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <TestRenderer status={status} isModelDeployment={isModelDeployment} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('DeploymentRevisionDetail model definition path', () => {
  afterEach(() => {
    effective.allowCustomModelDefinitionPath = true;
  });

  it('shows the path by default', async () => {
    renderDetail();
    expect(
      await screen.findByText('deployment.ModelDefinitionPath'),
    ).toBeInTheDocument();
    expect(screen.getByText('custom-definition.yaml')).toBeInTheDocument();
  });

  it('drops the row when the System Setting disallows a custom path', async () => {
    effective.allowCustomModelDefinitionPath = false;
    renderDetail();
    // Another row proves the details rendered.
    expect(
      await screen.findByText('deployment.ModelFolder'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.ModelDefinitionPath'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('custom-definition.yaml'),
    ).not.toBeInTheDocument();
  });
});

describe('DeploymentRevisionDetail status badge', () => {
  it('shows the Applying badge while the revision is deploying', async () => {
    renderDetail('deploying');
    expect(await screen.findByText('deployment.Applying')).toBeInTheDocument();
    expect(screen.queryByText('deployment.Current')).not.toBeInTheDocument();
  });

  it('shows the Current badge for the current revision', async () => {
    renderDetail('current');
    expect(await screen.findByText('deployment.Current')).toBeInTheDocument();
    expect(screen.queryByText('deployment.Applying')).not.toBeInTheDocument();
  });
});

describe('DeploymentRevisionDetail model rows', () => {
  it('reads their values from the model revision', async () => {
    renderDetail('none', {
      modelMountConfig: {
        vfolderId: 'folder-id',
        mountDestination: '/models',
        vfolder: { entityId: 'folder-id', name: 'llama' },
      },
      runtimeVariant: {
        name: 'vllm',
        presets: { items: [{ entityId: 'p1', displayName: 'DType' }] },
      },
      presetValues: [{ runtimeVariantPresetId: 'p1', value: 'bf16' }],
      modelDefinitionOverride: {
        models: [{ name: 'llama-7b', model_path: '/models/llama' }],
      },
    });
    expect(await screen.findByText('vllm')).toBeInTheDocument();
    expect(screen.getByText('- DType: bf16')).toBeInTheDocument();
    expect(screen.getByText('/models')).toBeInTheDocument();
    expect(screen.getByText('llama-7b')).toBeInTheDocument();
    expect(screen.getByText('/models/llama')).toBeInTheDocument();
  });

  it('keeps them for a model revision whose folder is purged', async () => {
    renderDetail('none', {
      modelMountConfig: { vfolderId: null, vfolder: null },
    });
    expect(
      await screen.findByText('deployment.ModelFolder'),
    ).toBeInTheDocument();
  });

  it('keeps them as `-` for a revision without a model revision', async () => {
    renderDetail('current', null);
    expect(
      await screen.findByText('deployment.ModelFolder'),
    ).toBeInTheDocument();
    expect(screen.getByText('deployment.RuntimeVariant')).toBeInTheDocument();
  });

  it('drops them for a general deployment', async () => {
    renderDetail('current', null, false);
    expect(await screen.findByText('deployment.Current')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.ModelFolder'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('deployment.RuntimeVariant'),
    ).not.toBeInTheDocument();
  });
});
