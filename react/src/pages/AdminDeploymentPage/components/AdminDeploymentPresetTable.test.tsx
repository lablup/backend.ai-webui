/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { expectRowLabelEdit } from '../../../../__test__/entityLabelRowEdit';
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminDeploymentPresetTableTestQuery } from '../../../__generated__/AdminDeploymentPresetTableTestQuery.graphql';
import AdminDeploymentPresetTable from './AdminDeploymentPresetTable';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const PresetHarness = () => {
  const data = useLazyLoadQuery<AdminDeploymentPresetTableTestQuery>(
    graphql`
      query AdminDeploymentPresetTableTestQuery {
        adminDeploymentRevisionPresets {
          items {
            ...AdminDeploymentPresetTableFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <AdminDeploymentPresetTable
      presetsFrgmt={data.adminDeploymentRevisionPresets?.items ?? []}
    />
  );
};

describe('AdminDeploymentPresetTable labels', () => {
  it('reads them with the list and reloads only the edited row', async () => {
    await expectRowLabelEdit({
      table: <PresetHarness />,
      typeName: 'DeploymentRevisionPreset',
      pageTypeName: 'DeploymentRevisionPresetPage',
    });
  });
});

describe('AdminDeploymentPresetTable ingress gateway groups', () => {
  it('tells the three values apart with one read of the groups', async () => {
    const environment = createMockEnvironment();
    const operations: string[] = [];
    const preset = (name: string, ingressFrontends: unknown) => ({
      id: name,
      entityId: name,
      name,
      deploymentDefaults: { ingressFrontends, replicaCount: 1 },
    });
    for (let i = 0; i < 5; i++) {
      environment.mock.queueOperationResolver((operation) => {
        operations.push(operation.request.node.params.name);
        return MockPayloadGenerator.generate(operation, {
          Query: () => ({
            adminIngressGatewayGroups: {
              items: [
                { entityId: 'g', name: 'partner-auth', purpose: 'PUBLIC' },
              ],
            },
            adminDeploymentRevisionPresets: {
              items: [
                preset('unset', null),
                preset('none', []),
                preset('listed', [
                  { targetPort: 8000, ingressGatewayGroupId: 'g' },
                ]),
                preset('gone', [
                  { targetPort: null, ingressGatewayGroupId: 'gone-id' },
                ]),
              ],
            },
          }),
        });
      });
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <PresetHarness />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(
        'partner-auth, ingressGatewayGroup.Public, appAddress.PortNumber',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('adminDeploymentPreset.IngressFrontendsNotSet'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
    expect(screen.getByText('gone-id')).toBeInTheDocument();
    expect(
      operations.filter((n) => n === 'PresetIngressFrontendsAdminQuery'),
    ).toHaveLength(1);
  });
});
