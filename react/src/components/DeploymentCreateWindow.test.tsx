/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { DeploymentCreateWindowTestQuery } from '../__generated__/DeploymentCreateWindowTestQuery.graphql';
import { toSlotQuantity } from '../helper/deploymentRevisionJson';
import DeploymentAddRevisionModal, {
  DeploymentFirstRevisionModal,
} from './DeploymentAddRevisionModal';
import DeploymentSettingModal from './DeploymentSettingModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * The window of a model deployment create and the revision it adds to one. The
 * runtime and preset selects are the real ones: what they send to the server is
 * the behaviour under test.
 */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    isManagerVersionCompatibleWith: () => false,
  }),
  useWebUINavigate: () => vi.fn(),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
}));

vi.mock('../hooks/useThemeMode', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useThemeMode')>()),
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({
    allow_manual_image_name_for_session: true,
  }),
}));

vi.mock('../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => 'project',
  useProjectPath: () => (path: string) => `/${path}`,
}));

vi.mock('../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
  useBAISettingUserState: () => ['preset', vi.fn()],
}));

vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ open: vi.fn() }),
}));
vi.mock('./FolderCreateModal', () => ({ default: () => null }));
vi.mock('./DeploymentPresetDetailModal', () => ({ default: () => null }));

// The folder and resource-group pickers are stubbed to a button that picks one.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const pick = (label: string, value: string) => (props: any) =>
    React.createElement(
      'button',
      { type: 'button', onClick: () => props.onChange?.(value) },
      props.value ? `${label}: ${props.value}` : label,
    );
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    BAIScopedVFolderSelect: pick('pick-folder', 'folder-id'),
    BAIScopedResourceGroupSelect: pick('pick-group', 'group-id'),
  };
});

// jsdom has none; the selects scroll the highlighted option into view.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const VARIANT = {
  id: 'variant-global',
  entityId: 'vllm-id',
  name: 'vllm',
  readsVfolderConfigFiles: false,
};
const PRESET = {
  id: 'preset-global',
  entityId: 'preset-id',
  name: 'vllm-small',
  runtimeVariantId: 'vllm-id',
};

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
  launcherImagesPublicQuery: {
    data: { publicImages: { totalCount: 0, items: [] } },
  },
  launcherImagesNamespacesQuery: {
    data: { scopedContainerRegistryNamespaces: { totalCount: 0, items: [] } },
  },
  backendaiResourceSlotTypesQuery: {
    data: { publicResourceSlotTypes: { items: [] } },
  },
};

const gatewayGroup = (purpose: 'AUTHENTICATED' | 'PUBLIC') => ({
  id: `${purpose}-node`,
  entityId: `${purpose}-group`,
  name: `${purpose.toLowerCase()}-name`,
  purpose,
  network: 'EXTERNAL',
  wildcardDomain: `${purpose.toLowerCase()}.example.com`,
  httpsPorts: [10443],
});

// Without `hasDefault` the authenticated group is not the server's default one.
const defaultGroups = ({ hasDefault = true } = {}) => {
  const page = (purpose: 'AUTHENTICATED' | 'PUBLIC') => ({
    items: [gatewayGroup(purpose)],
  });
  return {
    data: {
      project: {
        id: 'project-node',
        defaultAuthenticated: hasDefault
          ? page('AUTHENTICATED')
          : { items: [] },
        authenticated: page('AUTHENTICATED'),
        defaultPublic: page('PUBLIC'),
        public: page('PUBLIC'),
      },
    },
  };
};

// Answers every query a select or the modal makes, as often as it is asked,
// and keeps what each one asked for.
const answerQueries = (
  environment: RelayMockEnvironment,
  responses: Record<
    string,
    object | ((variables: Record<string, unknown>) => object) | null
  > = {},
  presets: object[] = [PRESET],
) => {
  const asked: Record<string, Record<string, unknown>> = {};
  for (let i = 0; i < 40; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      const { name, operationKind } = operation.request.node.params;
      // The image lookup is left pending for a test to answer.
      if (
        operationKind === 'mutation' ||
        name.includes('TestQuery') ||
        name === 'PresetValueFieldsImageQuery'
      ) {
        return null;
      }
      asked[name] = operation.request.variables;
      // A `null` response leaves the query pending.
      if (responses[name] === null) return null;
      const given =
        responses[name] ??
        (name === 'useDefaultIngressGatewayGroupsQuery'
          ? defaultGroups()
          : VALUE_QUERIES[name]);
      const response =
        typeof given === 'function'
          ? given(operation.request.variables)
          : given;
      if (response) return response as never;
      return MockPayloadGenerator.generate(operation, {
        RuntimeVariantPage: () => ({ totalCount: 1, items: [VARIANT] }),
        RuntimeVariant: () => VARIANT,
        DeploymentRevisionPresetPage: () => ({
          totalCount: presets.length,
          items: presets,
        }),
        ResourceGroupPage: () => ({ items: [] }),
        ResourceGroup: () => ({ name: 'group-name' }),
        JSON: () => ({}),
      });
    });
  }
  return asked;
};

const operationNamed = (environment: RelayMockEnvironment, name: string) =>
  environment.mock
    .getAllOperations()
    .find((operation) => operation.request.node.params.name === name);

const renderWith = (
  environment: RelayMockEnvironment,
  children: React.ReactNode,
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>{children}</Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );

describe('model deployment create window', () => {
  it('creates a model deployment from a name, a folder, a runtime and a preset', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    const asked = answerQueries(environment);
    renderWith(
      environment,
      <DeploymentSettingModal
        open
        project={{ id: 'project-id', name: 'project' }}
        FirstRevisionModal={DeploymentFirstRevisionModal}
        onRequestClose={vi.fn()}
      />,
    );

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'llama-chat',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await user.click(screen.getByRole('button', { name: 'pick-folder' }));

    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));

    // The server is asked to leave out the runtimes of a general deployment.
    expect(asked.BAIRuntimeVariantSelectPaginatedQuery?.filter).toEqual({
      name: { notIn: ['custom', 'cmd'] },
    });

    await user.click(
      screen.getByRole('combobox', { name: 'modelStore.Preset' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm-small/ }));
    // The presets are those of the chosen runtime.
    expect(asked.BAIAvailablePresetSelectPaginatedQuery?.filter).toEqual({
      runtimeVariantId: { equals: 'vllm-id' },
    });
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    const create = await waitFor(() => {
      const operation = operationNamed(
        environment,
        'DeploymentSettingModalCreateMutation',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    expect(create.request.variables.input).toEqual({
      projectId: 'project-id',
      resourceGroupId: 'group-id',
      name: 'llama-chat',
      tags: null,
      replicaCount: 1,
      initialRevision: {
        runtimeVariantId: 'vllm-id',
        revisionPresetId: 'preset-id',
        modelMountConfig: {
          vfolderId: 'folder-id',
          mountDestination: '/models',
        },
      },
    });
  });
});

describe('model deployment create window with a changed preset value', () => {
  it('sends the changed value alone on top of the preset', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    answerQueries(environment);
    renderWith(
      environment,
      <DeploymentSettingModal
        open
        project={{ id: 'project-id', name: 'project' }}
        FirstRevisionModal={DeploymentFirstRevisionModal}
        onRequestClose={vi.fn()}
      />,
    );

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'llama-chat',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await user.click(screen.getByRole('button', { name: 'pick-folder' }));
    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    await user.click(
      screen.getByRole('combobox', { name: 'modelStore.Preset' }),
    );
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
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    const create = await waitFor(() => {
      const operation = operationNamed(
        environment,
        'DeploymentSettingModalCreateMutation',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    expect(create.request.variables.input.initialRevision).toEqual({
      runtimeVariantId: 'vllm-id',
      revisionPresetId: 'preset-id',
      modelMountConfig: { vfolderId: 'folder-id', mountDestination: '/models' },
      modelDefinition: {
        models: [{ service: { start_command: 'serve --seed 1' } }],
      },
    });
  });
});

// The preset of `VALUE_QUERIES` with a memory and a shared memory of its own.
const sizedPreset = (mem: string, shmem: string) => {
  const { data } = VALUE_QUERIES.PresetValueFieldsQuery as {
    data: { deploymentRevisionPreset: object };
  };
  return {
    PresetValueFieldsQuery: {
      data: {
        deploymentRevisionPreset: {
          ...data.deploymentRevisionPreset,
          resourceOpts: { shmem },
          resourceSlots: [
            { slotName: 'cpu', quantity: '4' },
            { slotName: 'mem', quantity: mem },
          ],
        },
      },
    },
  };
};

const openPresetValues = async (
  user: ReturnType<typeof userEvent.setup>,
  environment: RelayMockEnvironment,
) => {
  renderWith(
    environment,
    <DeploymentSettingModal
      open
      project={{ id: 'project-id', name: 'project' }}
      FirstRevisionModal={DeploymentFirstRevisionModal}
      onRequestClose={vi.fn()}
    />,
  );
  await user.type(
    await screen.findByPlaceholderText('deployment.NamePlaceholder'),
    'llama-chat',
  );
  await user.click(screen.getByRole('button', { name: 'pick-group' }));
  await user.click(screen.getByRole('button', { name: 'pick-folder' }));
  await user.click(
    screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
  );
  await user.click(await screen.findByRole('option', { name: /vllm/ }));
  await user.click(screen.getByRole('combobox', { name: 'modelStore.Preset' }));
  await user.click(await screen.findByRole('option', { name: /vllm-small/ }));
  await user.click(
    screen.getByRole('button', { name: /deployment.PresetValues/ }),
  );
  await screen.findByRole('button', {
    name: 'resourcePreset.SharedMemory: general.Change',
  });
};

describe('model deployment create window with the sizes of a preset', () => {
  it.each([
    ['1077000000', '100000000', '1027.10723876953125m', '95.367431640625m'],
    ['8589934592', '100000001', '8g', '95.36743259429931640625m'],
    ['8589934592', '64MB', '8g', '64m'],
    ['8589934592', '1GiB', '8g', '1g'],
  ])(
    'lists memory %s and shared memory %s without rounding',
    async (mem, shmem, memText, shmemText) => {
      const user = userEvent.setup();
      const environment = createMockEnvironment();
      answerQueries(environment, sizedPreset(mem, shmem));
      await openPresetValues(user, environment);

      // A long size has to wrap inside the list.
      expect(screen.getByText(`cpu 4, mem ${memText}`)).toHaveStyle({
        wordBreak: 'break-word',
      });
      expect(screen.getByText(shmemText)).toHaveStyle({
        wordBreak: 'break-word',
      });
    },
  );

  it.each([
    ['1077000000', '100000000'],
    ['110000000', '100000001'],
  ])(
    'sends neither %s nor %s opened and left as it was',
    async (mem, shmem) => {
      const user = userEvent.setup();
      const environment = createMockEnvironment();
      answerQueries(environment, sizedPreset(mem, shmem));
      await openPresetValues(user, environment);

      await user.click(
        screen.getByRole('button', {
          name: 'resourcePreset.SharedMemory: general.Change',
        }),
      );
      await user.click(
        screen.getByRole('button', {
          name: 'deployment.Resources: general.Change',
        }),
      );
      // The unit inputs have no name of their own, so they are found by id.
      const input = (id: string) =>
        document.getElementById(id) as HTMLInputElement;
      const [memInput, shmemInput] = [input('slots_mem'), input('shmem')];
      const filled = [memInput.value, shmemInput.value];
      // The number each input shows is the stored size to the byte.
      expect(filled.map((value) => toSlotQuantity(`${value}m`))).toEqual([
        mem,
        shmem,
      ]);
      // Leaving an input is when it would rewrite what it was filled with.
      await user.click(shmemInput);
      await user.tab();
      await user.click(memInput);
      await user.tab();
      expect([memInput.value, shmemInput.value]).toEqual(filled);
      expect(
        screen.queryByText('deployment.ChangedFromPresetCount'),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'button.Create' }));
      const create = await waitFor(() => {
        const operation = operationNamed(
          environment,
          'DeploymentSettingModalCreateMutation',
        );
        expect(operation).toBeDefined();
        return operation!;
      });
      expect(create.request.variables.input.initialRevision).toEqual({
        runtimeVariantId: 'vllm-id',
        revisionPresetId: 'preset-id',
        modelMountConfig: {
          vfolderId: 'folder-id',
          mountDestination: '/models',
        },
      });
    },
  );
});

describe('model deployment create window while a typed image is read', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"imageInfo":{},"tagAlias":{}}')),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('takes no second press and creates one deployment', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    answerQueries(environment);
    renderWith(
      environment,
      <DeploymentSettingModal
        open
        project={{ id: 'project-id', name: 'project' }}
        FirstRevisionModal={DeploymentFirstRevisionModal}
        onRequestClose={vi.fn()}
      />,
    );

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'llama-chat',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await user.click(screen.getByRole('button', { name: 'pick-folder' }));
    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    await user.click(
      screen.getByRole('combobox', { name: 'modelStore.Preset' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm-small/ }));
    await user.click(
      screen.getByRole('button', { name: /deployment.PresetValues/ }),
    );
    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.Image: general.Change',
      }),
    );
    await user.type(
      await screen.findByRole('textbox', {
        name: 'session.launcher.ManualImageName',
      }),
      'cr.example/other:2@x86_64',
    );
    const create = screen.getByRole('button', { name: 'button.Create' });
    await user.click(create);
    const lookup = await waitFor(() => {
      const operation = operationNamed(
        environment,
        'PresetValueFieldsImageQuery',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    expect(create).toHaveAttribute('aria-busy', 'true');
    await user.click(create);

    act(() =>
      environment.mock.resolve(lookup, {
        data: {
          project: {
            images: {
              items: [{ entityId: '2f1b1c0a-0000-4000-8000-000000000001' }],
            },
          },
        },
      }),
    );

    await waitFor(() => {
      expect(
        operationNamed(environment, 'DeploymentSettingModalCreateMutation'),
      ).toBeDefined();
    });
    expect(
      environment.mock
        .getAllOperations()
        .filter(
          (o) =>
            o.request.node.params.name ===
            'DeploymentSettingModalCreateMutation',
        ),
    ).toHaveLength(1);
  });

  it('creates nothing once it is gone while the name is read', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    answerQueries(environment);
    const { unmount } = renderWith(
      environment,
      <DeploymentSettingModal
        open
        project={{ id: 'project-id', name: 'project' }}
        FirstRevisionModal={DeploymentFirstRevisionModal}
        onRequestClose={vi.fn()}
      />,
    );

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'llama-chat',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await user.click(screen.getByRole('button', { name: 'pick-folder' }));
    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    await user.click(
      screen.getByRole('combobox', { name: 'modelStore.Preset' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm-small/ }));
    await user.click(
      screen.getByRole('button', { name: /deployment.PresetValues/ }),
    );
    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.Image: general.Change',
      }),
    );
    await user.type(
      await screen.findByRole('textbox', {
        name: 'session.launcher.ManualImageName',
      }),
      'cr.example/other:2@x86_64',
    );
    const create = screen.getByRole('button', { name: 'button.Create' });
    await user.click(create);
    const lookup = await waitFor(() => {
      const operation = operationNamed(
        environment,
        'PresetValueFieldsImageQuery',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    unmount();

    act(() =>
      environment.mock.resolve(lookup, {
        data: {
          project: {
            images: {
              items: [{ entityId: '2f1b1c0a-0000-4000-8000-000000000001' }],
            },
          },
        },
      }),
    );

    await act(async () => {});

    expect(
      operationNamed(environment, 'DeploymentSettingModalCreateMutation'),
    ).toBeUndefined();
  });
});

const SourceRevisionModal: React.FC = () => {
  const data = useLazyLoadQuery<DeploymentCreateWindowTestQuery>(
    graphql`
      query DeploymentCreateWindowTestQuery @relay_test_operation {
        deployment(id: "00000000-0000-0000-0000-000000000001") {
          ...DeploymentAddRevisionModal_deployment
        }
        modelDeployment(id: "00000000-0000-0000-0000-000000000001") {
          currentRevision {
            ...DeploymentAddRevisionModal_revisionSource
          }
        }
      }
    `,
    {},
  );
  return (
    <DeploymentAddRevisionModal
      open
      deploymentFrgmt={data.deployment}
      sourceRevisionFrgmt={data.modelDeployment?.currentRevision}
      onRequestClose={vi.fn()}
    />
  );
};

describe('adding a revision', () => {
  it('copies a model revision and adds it through addModelRevision', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    // The test's query and the modal's own query of the current revision.
    [0, 1].forEach(() =>
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation, {
          Deployment: () => ({
            entityId: 'deployment-id',
            projectId: 'project-id',
            project: { name: 'project', type: 'GENERAL' },
          }),
          ModelRevision: () => ({
            revisionPresetId: 'preset-id',
            runtimeVariantId: 'custom-id',
            modelMountConfig: {
              vfolderId: 'folder-id',
              vfolder: { entityId: 'folder-id', name: 'folder' },
            },
          }),
          JSON: () => ({}),
        }),
      ),
    );
    answerQueries(environment);
    renderWith(environment, <SourceRevisionModal />);

    await screen.findByRole('button', { name: 'pick-folder: folder-id' });
    await act(async () => {});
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
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const add = await waitFor(() => {
      const operation = operationNamed(
        environment,
        'DeploymentAddRevisionModalAddModelRevisionMutation',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    // A custom deployment keeps its runtime.
    expect(add.request.variables.input).toEqual({
      runtimeVariantId: 'custom-id',
      revisionPresetId: 'preset-id',
      modelMountConfig: {
        vfolderId: 'folder-id',
        mountDestination: '/models',
      },
      modelDefinition: {
        models: [{ service: { start_command: 'serve --seed 1' } }],
      },
      activate: true,
    });
    expect(add.request.variables.modelDeploymentId).toBe('deployment-id');
  });
});

interface PresetAccess {
  /** `null` is not specified, an empty list is no address. */
  purposes?: Array<'AUTHENTICATED' | 'PUBLIC'> | null;
  port?: number;
  readsVfolderConfigFiles?: boolean;
}

// What the access field reads of each preset.
const presetAccess =
  (presets: Record<string, PresetAccess>) =>
  (variables: Record<string, unknown>) => {
    const {
      purposes = null,
      port,
      readsVfolderConfigFiles = false,
    } = presets[String(variables.presetId)] ?? {};
    return {
      data: {
        deploymentRevisionPreset: {
          id: `${variables.presetId}-node`,
          deploymentDefaults: {
            ingressFrontends:
              purposes &&
              purposes.map((purpose) => ({
                targetPort: null,
                ingressGatewayGroupId: `${purpose}-group`,
              })),
          },
          modelDefinition: port ? { models: [{ service: { port } }] } : null,
          runtimeVariant: {
            id: 'variant-global',
            readsVfolderConfigFiles,
            defaultModelDefinition: null,
          },
        },
        project: {
          id: 'project-node',
          usableIngressGatewayGroups: {
            items: [gatewayGroup('AUTHENTICATED'), gatewayGroup('PUBLIC')],
          },
        },
      },
    };
  };

const PRESET_LARGE = {
  ...PRESET,
  id: 'preset-large-global',
  entityId: 'preset-large-id',
  name: 'vllm-large',
};

describe('who reaches a new model deployment', () => {
  let asked: Record<string, Record<string, unknown>> = {};
  // Returns once the access field has asked for the chosen preset.
  const choosePreset = async (
    user: ReturnType<typeof userEvent.setup>,
    name: RegExp,
    presetId: string,
  ) => {
    await user.click(
      screen.getByRole('combobox', { name: 'modelStore.Preset' }),
    );
    await user.click(await screen.findByRole('option', { name }));
    await waitFor(() =>
      expect(asked.usePresetDeploymentAccessQuery).toMatchObject({ presetId }),
    );
  };
  // Until the preset is read, nothing is selected and no preset value shows.
  const presetShown = () =>
    waitFor(() =>
      expect(
        screen.queryByText(
          /appAddress\.(PresetValue|DefaultAccessUnavailable)/,
        ) ?? within(access()).queryByRole('radio', { checked: true }),
      ).not.toBeNull(),
    );
  // The window filled up to the preset named `vllm-small`.
  const openWindow = async (
    user: ReturnType<typeof userEvent.setup>,
    presets: Record<string, PresetAccess>,
    responses: Parameters<typeof answerQueries>[1] = {},
  ) => {
    const environment = createMockEnvironment();
    asked = answerQueries(
      environment,
      {
        usePresetDeploymentAccessQuery: presetAccess(presets),
        ...responses,
      },
      [PRESET, PRESET_LARGE],
    );
    renderWith(
      environment,
      <DeploymentSettingModal
        open
        project={{ id: 'project-id', name: 'project' }}
        FirstRevisionModal={DeploymentFirstRevisionModal}
        onRequestClose={vi.fn()}
      />,
    );
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'llama-chat',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await user.click(screen.getByRole('button', { name: 'pick-folder' }));
    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    await choosePreset(user, /vllm-small/, 'preset-id');
    // A `null` response never arrives.
    if (responses.usePresetDeploymentAccessQuery !== null) await presetShown();
    return environment;
  };
  const access = () =>
    screen.getByRole('radiogroup', { name: 'appAddress.Access' });
  const choose = (user: ReturnType<typeof userEvent.setup>, name: string) =>
    user.click(within(access()).getByRole('radio', { name }));
  const create = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
  ) => {
    await user.click(screen.getByRole('button', { name: 'button.Create' }));
    const operation = await waitFor(() => {
      const sent = operationNamed(
        environment,
        'DeploymentSettingModalCreateMutation',
      );
      expect(sent).toBeDefined();
      return sent!;
    });
    return operation.request.variables.input;
  };

  it('shows the public group of the preset and sends no list', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(user, {
      'preset-id': { purposes: ['PUBLIC'], port: 8000 },
    });

    expect(await screen.findByText(/public-name/)).toHaveTextContent(
      'ingressGatewayGroup.Public',
    );
    expect(screen.getByText('appAddress.PublicNotice')).toBeInTheDocument();
    expect(
      within(access()).getByRole('radio', {
        name: 'ingressGatewayGroup.Authenticated',
      }),
    ).not.toBeChecked();
    expect(await create(user, environment)).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  it('sends the public group and the port shown', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(user, {
      'preset-id': { port: 8000 },
    });

    await choose(user, 'ingressGatewayGroup.Public');

    expect(
      screen.getByRole('spinbutton', { name: 'appAddress.TargetPort' }),
    ).toHaveValue('8000');
    expect((await create(user, environment)).ingressFrontends).toEqual([
      { targetPort: 8000, ingressGatewayGroupId: 'PUBLIC-group' },
    ]);
  });

  it('sends an empty list for no address', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(user, {
      'preset-id': { purposes: ['PUBLIC'] },
    });

    await choose(user, 'appAddress.NoAddress');

    expect(
      screen.queryByRole('spinbutton', { name: 'appAddress.TargetPort' }),
    ).not.toBeInTheDocument();
    expect((await create(user, environment)).ingressFrontends).toEqual([]);
  });

  it('asks for a port it does not know', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(user, { 'preset-id': {} });

    await choose(user, 'ingressGatewayGroup.Public');
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(
      await screen.findByText('deployment.PortRequired'),
    ).toBeInTheDocument();
    expect(
      operationNamed(environment, 'DeploymentSettingModalCreateMutation'),
    ).toBeUndefined();

    await user.type(
      screen.getByRole('spinbutton', { name: 'appAddress.TargetPort' }),
      '9000',
    );
    await user.tab();
    expect((await create(user, environment)).ingressFrontends).toEqual([
      { targetPort: 9000, ingressGatewayGroupId: 'PUBLIC-group' },
    ]);
  });

  it('keeps a choice over a preset change and returns to the new preset', async () => {
    const user = userEvent.setup();
    await openWindow(user, {
      'preset-id': { purposes: ['PUBLIC'], port: 8000 },
      'preset-large-id': { purposes: [], port: 8000 },
    });
    await choose(user, 'ingressGatewayGroup.Authenticated');

    await choosePreset(user, /vllm-large/, 'preset-large-id');

    expect(
      within(access()).getByRole('radio', {
        name: 'ingressGatewayGroup.Authenticated',
      }),
    ).toBeChecked();

    await user.click(
      screen.getByRole('button', { name: 'appAddress.UsePresetValue' }),
    );

    expect(
      await screen.findByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
  });

  it('shows a name in use on the name field and keeps what was entered', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(user, {
      'preset-id': { port: 8000 },
    });
    await user.click(
      screen.getByRole('button', { name: 'appAddress.DetailedSettings' }),
    );
    const name = await screen.findByRole('textbox', {
      name: 'appAddress.AddressName',
    });
    await user.type(name, 'taken');
    await create(user, environment);

    await act(async () => {
      environment.mock.reject(
        operationNamed(environment, 'DeploymentSettingModalCreateMutation')!,
        {
          message: 'in use',
          source: {
            errors: [
              {
                message: 'in use',
                extensions: {
                  errors: [
                    {
                      field: 'ingressFrontends[0].subdomain',
                      rule: 'in_use',
                    },
                  ],
                },
              },
            ],
          },
        } as unknown as Error,
      );
    });

    expect(await screen.findByText('appAddress.NameInUse')).toBeInTheDocument();
    expect(name).toHaveValue('taken');
  });

  it.each([
    ['subdomain', 'appAddress.NameInUse', 'textbox', 'appAddress.AddressName'],
    ['port', 'appAddress.PortInUse', 'spinbutton', 'appAddress.Port'],
  ])(
    'shows why the %s was refused while the details were closed',
    async (field, reason, role, label) => {
      const user = userEvent.setup();
      const environment = await openWindow(user, {
        'preset-id': { port: 8000 },
      });
      await choose(user, 'ingressGatewayGroup.Authenticated');
      await create(user, environment);
      expect(screen.queryByRole(role, { name: label })).not.toBeInTheDocument();

      await act(async () => {
        environment.mock.reject(
          operationNamed(environment, 'DeploymentSettingModalCreateMutation')!,
          {
            message: 'in use',
            source: {
              errors: [
                {
                  message: 'in use',
                  extensions: {
                    errors: [
                      { field: `ingressFrontends[0].${field}`, rule: 'in_use' },
                    ],
                  },
                },
              ],
            },
          } as unknown as Error,
        );
      });

      expect(await screen.findByText(reason)).toBeInTheDocument();
      await user.type(await screen.findByRole(role, { name: label }), '1');
      await user.tab();
      await waitFor(() =>
        expect(screen.queryByText(reason)).not.toBeInTheDocument(),
      );
    },
  );

  // The window after a press that must not send anything.
  const expectRefused = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
    reason: string,
  ) => {
    await user.click(screen.getByRole('button', { name: 'button.Create' }));
    expect(await screen.findByText(reason)).toBeInTheDocument();
    expect(
      operationNamed(environment, 'DeploymentSettingModalCreateMutation'),
    ).toBeUndefined();
  };

  it('creates nothing for sign-in chosen without a group, over a public preset', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(
      user,
      {
        'preset-id': { port: 8000 },
        'preset-large-id': { purposes: ['PUBLIC'], port: 8000 },
      },
      { useDefaultIngressGatewayGroupsQuery: { data: { project: null } } },
    );
    await choose(user, 'appAddress.NoAddress');
    await choose(user, 'ingressGatewayGroup.Authenticated');
    await choosePreset(user, /vllm-large/, 'preset-large-id');

    await expectRefused(user, environment, 'appAddress.NoGroupToSend');

    await user.click(
      screen.getByRole('button', { name: 'appAddress.UsePresetValue' }),
    );
    await presetShown();
    expect(await create(user, environment)).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  it('creates nothing for a name entered while the groups are read', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(
      user,
      { 'preset-id': { port: 8000 } },
      { useDefaultIngressGatewayGroupsQuery: null },
    );
    await user.click(
      screen.getByRole('button', { name: 'appAddress.DetailedSettings' }),
    );
    await user.type(
      await screen.findByRole('textbox', { name: 'appAddress.AddressName' }),
      'mine',
    );

    await expectRefused(user, environment, 'appAddress.GroupsLoading');
  });

  it('asks to choose when the default group cannot be used', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(
      user,
      { 'preset-id': { port: 8000 } },
      {
        useDefaultIngressGatewayGroupsQuery: defaultGroups({
          hasDefault: false,
        }),
      },
    );
    expect(
      await screen.findByText('appAddress.DefaultAccessUnavailable'),
    ).toBeInTheDocument();
    within(access())
      .getAllByRole('radio')
      .forEach((radio) => expect(radio).not.toBeChecked());

    await expectRefused(user, environment, 'appAddress.ChooseAccess');

    await choose(user, 'ingressGatewayGroup.Authenticated');
    expect((await create(user, environment)).ingressFrontends).toEqual([
      { targetPort: 8000, ingressGatewayGroupId: 'AUTHENTICATED-group' },
    ]);
  });

  it('leaves the port of a folder-reading variant to the user', async () => {
    const user = userEvent.setup();
    await openWindow(user, {
      'preset-id': { port: 8000, readsVfolderConfigFiles: true },
    });

    await choose(user, 'ingressGatewayGroup.Public');

    expect(
      screen.getByRole('spinbutton', { name: 'appAddress.TargetPort' }),
    ).toHaveValue('');
  });

  it('creates nothing while the preset is read', async () => {
    const user = userEvent.setup();
    const environment = await openWindow(
      user,
      {},
      { usePresetDeploymentAccessQuery: null },
    );

    await expectRefused(user, environment, 'appAddress.PresetAccessLoading');
  });
});
