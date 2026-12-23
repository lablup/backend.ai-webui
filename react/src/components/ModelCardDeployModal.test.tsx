/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelCardDeployModalTestQuery } from '../__generated__/ModelCardDeployModalTestQuery.graphql';
import ModelCardDeployModal from './ModelCardDeployModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project' }),
}));

vi.mock('../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useRouteScope')>()),
  useProjectPath: () => (path: string) => `/${path}`,
}));

vi.mock('./DeploymentPresetDetailModal', () => ({ default: () => null }));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIAvailablePresetSelect: () => null,
  BAIScopedResourceGroupSelect: () => null,
}));

const TestRenderer = () => {
  const data = useLazyLoadQuery<ModelCardDeployModalTestQuery>(
    graphql`
      query ModelCardDeployModalTestQuery @relay_test_operation {
        modelCard(id: "00000000-0000-0000-0000-000000000001") {
          ...ModelCardDeployModalFragment
        }
      }
    `,
    {},
  );
  return (
    <ModelCardDeployModal
      open
      modelCardFrgmt={data.modelCard}
      onClose={vi.fn()}
      onDeployed={vi.fn()}
    />
  );
};

describe('ModelCardDeployModal after a refused one-click deploy', () => {
  it('keeps the selection dialog and sends the edited name', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    // One preset and one resource group: the modal deploys at once.
    const resolve = (operation: any) =>
      MockPayloadGenerator.generate(operation, {
        ModelCard: () => ({
          name: 'card',
          entityId: 'card-id',
          vfolderId: 'vfolder-id',
          availablePresets: {
            items: [{ entityId: 'preset-id', name: 'preset' }],
          },
        }),
        ResourceGroupPage: () => ({
          items: [{ entityId: 'rg-id', name: 'rg', isDefault: true }],
        }),
      });
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <TestRenderer />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    const answer = async (name: string) => {
      await waitFor(() => {
        expect(
          environment.mock.getMostRecentOperation().request.node.params.name,
        ).toBe(name);
      });
      act(() => environment.mock.resolveMostRecentOperation(resolve));
    };
    await answer('ModelCardDeployModalTestQuery');
    await answer('ModelCardDeployModalResourceGroupsQuery');

    const refuse = async (code: string) => {
      await waitFor(() => {
        expect(
          environment.mock.getMostRecentOperation().request.node.params.name,
        ).toBe('ModelCardDeployModalMutation');
      });
      const operation = environment.mock.getMostRecentOperation();
      act(() => {
        environment.mock.nextValue(operation, {
          data: null,
          errors: [{ message: 'refused', extensions: { code } }],
        } as never);
      });
      return operation.request.variables.input;
    };

    await refuse('image_create_forbidden');
    const name = await screen.findByRole('textbox');
    await user.clear(name);
    await user.type(name, 'renamed');
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    // The second failure is not a permission refusal.
    const input = await refuse('deployment_create_conflict');
    expect(input.name).toBe('renamed');
    expect(screen.getByDisplayValue('renamed')).toBeInTheDocument();
    // The OK button's action is a transition: the banner clears when it settles.
    await waitFor(() => {
      expect(
        screen.queryByText('forbidden.CannotCreateDeployment'),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByDisplayValue('renamed')).toBeInTheDocument();
  });
});
