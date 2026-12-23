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

describe('ModelCardDeployModal after a failed one-click deploy', () => {
  it('keeps the selection dialog and sends the edited name', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    // One usable preset and one resource group: the modal deploys at once.
    const resolve = (operation: any) =>
      MockPayloadGenerator.generate(operation, {
        ModelCard: () => ({
          name: 'card',
          entityId: 'card-id',
          vfolderId: 'vfolder-id',
          availablePresets: {
            items: [
              {
                entityId: 'cmd-preset',
                name: 'cmd-preset',
                runtimeVariantId: 'cmd-id',
                runtimeVariant: { name: 'cmd' },
              },
              {
                entityId: 'preset-id',
                name: 'preset',
                runtimeVariantId: 'vllm-id',
                runtimeVariant: { name: 'vllm' },
              },
            ],
          },
        }),
        ResourceGroupPage: () => ({
          items: [{ entityId: 'rg-id', name: 'rg', isDefault: true }],
        }),
      });
    // The preset and runtime selects read the label of what they hold.
    const answerSelects = () => {
      environment.mock
        .getAllOperations()
        .filter((o) => o.request.node.params.name.includes('SelectValueQuery'))
        .forEach((o) =>
          act(() =>
            environment.mock.resolve(o, MockPayloadGenerator.generate(o)),
          ),
        );
    };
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

    const first = await refuse('deployment_create_conflict');
    expect(first.initialRevision).toEqual({
      revisionPresetId: 'preset-id',
      runtimeVariantId: 'vllm-id',
      modelMountConfig: { vfolderId: 'vfolder-id' },
    });
    answerSelects();
    const name = await screen.findByRole('textbox');
    await user.clear(name);
    await user.type(name, 'renamed');
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    const input = await refuse('image_create_forbidden');
    expect(input.name).toBe('renamed');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'forbidden.ImageDeployment',
    );
    expect(screen.getByDisplayValue('renamed')).toBeInTheDocument();
  });
});
