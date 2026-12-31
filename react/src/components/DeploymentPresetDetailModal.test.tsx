/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { DeploymentPresetDetailModalTestQuery } from '../__generated__/DeploymentPresetDetailModalTestQuery.graphql';
import DeploymentPresetDetailModal from './DeploymentPresetDetailModal';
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
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
}));
vi.mock('./ResourceNumbersOfSession', () => ({
  ResourceNumbersOfSession: () => null,
}));

const Harness = () => {
  const data = useLazyLoadQuery<DeploymentPresetDetailModalTestQuery>(
    graphql`
      query DeploymentPresetDetailModalTestQuery {
        deploymentRevisionPreset(id: "preset") {
          ...DeploymentPresetDetailModalFragment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentPresetDetailModal
      open
      projectId="project"
      presetFrgmt={data.deploymentRevisionPreset}
    />
  );
};

const renderModal = (groupsFail: boolean) => {
  const environment = createMockEnvironment();
  const operations: string[] = [];
  for (let i = 0; i < 5; i++) {
    environment.mock.queueOperationResolver((operation) => {
      const name = operation.request.node.params.name!;
      operations.push(name);
      if (groupsFail && name === 'PresetIngressFrontendsProjectQuery') {
        return {
          data: { project: null },
          errors: [{ message: 'refused', path: ['project'] }],
        } as any;
      }
      return MockPayloadGenerator.generate(operation, {
        DeploymentRevisionPreset: () => ({
          name: 'chat-small',
          modelDefinition: null,
          resourceOpts: null,
          deploymentDefaults: {
            ingressFrontends: [
              { targetPort: 8000, ingressGatewayGroupId: 'group-id' },
            ],
            replicaCount: 1,
          },
        }),
        Project: () => ({
          usableIngressGatewayGroups: {
            items: [
              {
                entityId: 'group-id',
                name: 'partner-auth',
                purpose: 'AUTHENTICATED',
              },
            ],
          },
        }),
      });
    });
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return operations;
};

describe('DeploymentPresetDetailModal ingress gateway groups', () => {
  it('names them from the groups the project may use', async () => {
    const operations = renderModal(false);

    expect(
      await screen.findByText(
        'partner-auth, ingressGatewayGroup.Authenticated, appAddress.PortNumber',
      ),
    ).toBeInTheDocument();
    expect(operations).toEqual([
      'DeploymentPresetDetailModalTestQuery',
      'PresetIngressFrontendsProjectQuery',
    ]);
  });

  it('shows the id and the rest of the dialog when the read is refused', async () => {
    renderModal(true);

    expect(
      await screen.findByText('group-id, appAddress.PortNumber'),
    ).toBeInTheDocument();
    expect(screen.getByText('chat-small')).toBeInTheDocument();
  });
});
