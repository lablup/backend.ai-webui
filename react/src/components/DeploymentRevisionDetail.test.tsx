/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { DeploymentRevisionDetailTestQuery } from '../__generated__/DeploymentRevisionDetailTestQuery.graphql';
import DeploymentRevisionDetail from './DeploymentRevisionDetail';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
vi.mock('./SourceCodeView', () => ({
  default: ({ children }: { children: string }) => <pre>{children}</pre>,
}));

type RevisionStatus = ComponentProps<typeof DeploymentRevisionDetail>['status'];

const TestRenderer = ({ status }: { status?: RevisionStatus }) => {
  const data = useLazyLoadQuery<DeploymentRevisionDetailTestQuery>(
    graphql`
      query DeploymentRevisionDetailTestQuery @relay_test_operation {
        revision(id: "test-revision") {
          ...DeploymentRevisionDetail_revision
        }
      }
    `,
    {},
  );
  return data.revision ? (
    <DeploymentRevisionDetail revisionFrgmt={data.revision} status={status} />
  ) : null;
};

const renderDetail = (
  status?: RevisionStatus,
  revision: Record<string, unknown> = {},
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelRevision: () => ({
        modelMountConfig: { definitionPath: 'custom-definition.yaml' },
        ...revision,
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <TestRenderer status={status} />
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

describe('DeploymentRevisionDetail environment variables', () => {
  it('hides a credential-like value until the user asks for it', async () => {
    renderDetail(undefined, {
      modelRuntimeConfig: {
        environ: {
          entries: [
            { name: 'LOG_LEVEL', value: 'info' },
            { name: 'HF_TOKEN', value: 'hf_secret' },
          ],
        },
      },
    });
    expect(await screen.findByText(/LOG_LEVEL=info/)).toBeInTheDocument();
    expect(screen.queryByText(/hf_secret/)).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('switch', { name: 'deployment.CompareRevealValues' }),
    );
    expect(screen.getByText(/HF_TOKEN=hf_secret/)).toBeInTheDocument();
  });
});
