/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelCardDeployModalTestQuery } from '../__generated__/ModelCardDeployModalTestQuery.graphql';
import ModelCardDeployModal from './ModelCardDeployModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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

const VALUE_QUERIES: Record<string, object> = {
  PresetValueFieldsQuery: {
    data: {
      deploymentRevisionPreset: {
        id: 'preset-global',
        imageId: 'image-0000',
        image: null,
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceOpts: {},
        resourceSlots: [
          { slotName: 'cpu', quantity: '4' },
          { slotName: 'mem', quantity: '8589934592' },
        ],
        environ: {},
        presetValues: [],
        startupCommand: 'serve',
        modelDefinition: null,
        runtimeVariant: {
          name: 'vllm',
          readsVfolderConfigFiles: false,
          defaultModelDefinition: null,
        },
      },
    },
  },
  useRuntimeParameterSchemaQuery: {
    data: { publicRuntimeVariants: { items: [] } },
  },
  backendaiResourceSlotTypesQuery: {
    data: { publicResourceSlotTypes: { items: [] } },
  },
};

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

describe('ModelCardDeployModal with only non-model presets listed', () => {
  it('opens the dialog, deploys nothing by itself and lets a runtime be picked', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    const variant = { id: 'variant-global', entityId: 'vllm-id', name: 'vllm' };
    const preset = {
      id: 'preset-global',
      entityId: 'preset-id',
      name: 'vllm-small',
      runtimeVariantId: 'vllm-id',
    };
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
            ],
          },
        }),
        ResourceGroupPage: () => ({
          items: [{ entityId: 'rg-id', name: 'rg', isDefault: true }],
        }),
      });
    for (let i = 0; i < 20; i += 1) {
      environment.mock.queueOperationResolver((operation) =>
        VALUE_QUERIES[operation.request.node.params.name]
          ? (VALUE_QUERIES[operation.request.node.params.name] as never)
          : operation.request.node.params.name.includes('Select')
            ? MockPayloadGenerator.generate(operation, {
                RuntimeVariantPage: () => ({ totalCount: 1, items: [variant] }),
                RuntimeVariant: () => variant,
                DeploymentRevisionPresetPage: () => ({
                  totalCount: 1,
                  items: [preset],
                }),
              })
            : null,
      );
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <TestRenderer />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    for (const name of [
      'ModelCardDeployModalTestQuery',
      'ModelCardDeployModalResourceGroupsQuery',
    ]) {
      await waitFor(() => {
        expect(
          environment.mock.getMostRecentOperation().request.node.params.name,
        ).toBe(name);
      });
      act(() => environment.mock.resolveMostRecentOperation(resolve));
    }

    const presetSelect = () =>
      screen.getByRole('combobox', { name: 'modelStore.Preset' });
    const deploy = await screen.findByRole('button', {
      name: 'modelStore.Deploy',
    });
    expect(deploy).toHaveAttribute('aria-disabled', 'true');
    expect(presetSelect()).toHaveAttribute('aria-disabled', 'true');
    expect(environment.mock.getAllOperations()).toHaveLength(0);

    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    await user.click(presetSelect());
    await user.click(await screen.findByRole('option', { name: /vllm-small/ }));
    await user.click(
      screen.getByRole('button', { name: /deployment.PresetValues/ }),
    );
    await user.click(
      await screen.findByRole('button', {
        name: 'modelService.StartCommand: general.Change',
      }),
    );
    const command = screen.getByRole('textbox', {
      name: 'modelService.StartCommand',
    });
    await user.clear(command);
    await user.type(command, 'serve --seed 1');
    // The resource group select is stubbed out, so the form holds its default.
    await user.click(deploy);

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('ModelCardDeployModalMutation');
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input,
    ).toMatchObject({
      resourceGroupId: 'rg-id',
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision,
    ).toEqual({
      revisionPresetId: 'preset-id',
      runtimeVariantId: 'vllm-id',
      modelMountConfig: { vfolderId: 'vfolder-id' },
      modelDefinition: {
        models: [{ service: { start_command: 'serve --seed 1' } }],
      },
    });
  });
});

describe('ModelCardDeployModal without a model runtime preset', () => {
  it('says there is no preset when the card has only general ones', async () => {
    const environment = createMockEnvironment();
    const resolve = (operation: any) =>
      MockPayloadGenerator.generate(operation, {
        ModelCard: () => ({
          name: 'card',
          entityId: 'card-id',
          vfolderId: 'vfolder-id',
          availablePresets: {
            totalCount: 1,
            items: [
              {
                entityId: 'custom-preset',
                name: 'custom-preset',
                runtimeVariantId: 'custom-id',
                runtimeVariant: { name: 'custom' },
              },
            ],
          },
        }),
        ResourceGroupPage: () => ({
          items: [{ entityId: 'rg-id', name: 'rg', isDefault: true }],
        }),
      });
    for (let i = 0; i < 10; i += 1) {
      environment.mock.queueOperationResolver((operation) =>
        operation.request.node.params.name.includes('Select')
          ? MockPayloadGenerator.generate(operation)
          : null,
      );
    }
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <TestRenderer />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    for (const name of [
      'ModelCardDeployModalTestQuery',
      'ModelCardDeployModalResourceGroupsQuery',
    ]) {
      await waitFor(() => {
        expect(
          environment.mock.getMostRecentOperation().request.node.params.name,
        ).toBe(name);
      });
      act(() => environment.mock.resolveMostRecentOperation(resolve));
    }

    expect(
      await screen.findByText('deployment.NoPresetsAvailable'),
    ).toBeInTheDocument();
  });
});

// jsdom has none; the selects scroll the highlighted option into view.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
