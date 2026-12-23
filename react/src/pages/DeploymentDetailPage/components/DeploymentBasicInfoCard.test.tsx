/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentBasicInfoCardTestQuery } from '../../../__generated__/DeploymentBasicInfoCardTestQuery.graphql';
import DeploymentBasicInfoCard from './DeploymentBasicInfoCard';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => true,
  BAIFetchKeyButton: () => null,
}));
vi.mock('../../../components/DeploymentSettingModal', () => ({
  default: () => null,
}));
vi.mock('../../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('../../../hooks/useCurrentProject')
  >()),
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));

const Card = () => {
  const data = useLazyLoadQuery<DeploymentBasicInfoCardTestQuery>(
    graphql`
      query DeploymentBasicInfoCardTestQuery @relay_test_operation {
        deployment(id: "11111111-1111-1111-1111-111111111111") {
          ...DeploymentBasicInfoCard_deployment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentBasicInfoCard
      deploymentFrgmt={data.deployment ?? null}
      isPendingRefetch={false}
      onRefetch={() => {}}
    />
  );
};

describe('DeploymentBasicInfoCard label click', () => {
  it.each([
    ['/admin/deployments', 'kind'],
    ['/project/default/deployments', 'tab'],
    ['/project/default/admin/deployments', 'tab'],
  ])(
    'opens the general deployments of %s filtered by the label',
    async (listPath, key) => {
      const user = userEvent.setup();
      const environment = createMockEnvironment();
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation, {
          Deployment: () => ({
            managedBy: null,
            state: 'READY',
            desiredState: 'READY',
            entityLabels: { items: [{ key: 'env', value: 'prod' }] },
          }),
        }),
      );
      const router = createMemoryRouter(
        [
          {
            path: '*',
            element: (
              <Suspense fallback={null}>
                <Card />
              </Suspense>
            ),
          },
        ],
        { initialEntries: [`${listPath}/abc`] },
      );
      render(
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} />
        </RelayEnvironmentProvider>,
      );

      await user.click(await screen.findByRole('button', { name: 'env=prod' }));

      expect(router.state.location.pathname).toBe(listPath);
      const params = new URLSearchParams(router.state.location.search);
      expect(params.get(key)).toBe('general');
      expect(params.get('filter')).toContain('prod');
    },
  );
});
