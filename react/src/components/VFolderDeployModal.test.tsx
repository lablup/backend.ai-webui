/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { VFolderDeployModalQuery } from '../__generated__/VFolderDeployModalQuery.graphql';
import VFolderDeployModal, { VFolderDeployQuery } from './VFolderDeployModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { loadQuery, RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3410).
 *
 * A deployment is always created inside one project, and every surface that
 * can reach this modal is itself project-scoped, so `project` is a required
 * non-null prop and the modal renders no project selector of its own. These
 * tests exercise external behavior only: rendered output and mutation
 * variables.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useWebUINavigate: () => vi.fn(),
    useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  };
});

vi.mock('../hooks/useRouteScope', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useRouteScope')>();
  return {
    ...originalModule,
    useProjectPath: () => (path: string) => `/${path}`,
  };
});

let isManualImageAllowed = true;

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({
    allow_manual_image_name_for_session: isManualImageAllowed,
  }),
}));

vi.mock('../hooks/useThemeMode', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useThemeMode')>()),
  useThemeMode: () => ({ isDarkMode: false }),
}));

// Preset detail modal drags in its own fragment; irrelevant to the contract.
vi.mock('./DeploymentPresetDetailModal', () => ({
  default: () => null,
}));

// Stub the resource-group select, which fetches its own data.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    BAIScopedResourceGroupSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-resource-group-select',
          type: 'button',
          disabled: props.isDisabled,
          // Surfaced so a test can assert which project scopes the options.
          'data-project-ids': JSON.stringify(props.scope?.projectIds),
          onClick: () => props.onChange?.(RESOURCE_GROUP_ID),
        },
        'select-resource-group',
      ),
  };
});

const RESOURCE_GROUP_ID = 'rg-a-0000';
const PRESET_ID = 'preset-0000';
const FOLDER_NAME = 'my-model-folder';

const PAGE_PROJECT = {
  id: 'page-project-id',
  name: 'page-project-name',
};

const VLLM_PRESET = {
  id: 'preset-global',
  entityId: PRESET_ID,
  name: 'mock-preset',
  runtimeVariantId: 'vllm-id',
  runtimeVariant: { id: 'vllm-global', name: 'vllm' },
};

// jsdom has none; the selects scroll the highlighted option into view.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const VARIANT = { id: 'variant-global', entityId: 'vllm-id', name: 'vllm' };

const PRESET_VALUES = {
  id: 'preset-global',
  imageId: 'image-0000',
  image: {
    // Not the text the selectors list the image by.
    name: 'vllm',
    registryHost: 'cr.example',
    image: 'vllm',
    tag: '1',
    architecture: 'x86_64',
  },
  clusterMode: 'SINGLE_NODE',
  clusterSize: 1,
  resourceOpts: { shmem: '64m' },
  resourceSlots: [
    { slotName: 'cpu', quantity: '4' },
    { slotName: 'mem', quantity: '8589934592' },
    { slotName: 'cuda.device', quantity: '1' },
  ],
  environ: { LOG_LEVEL: 'info', KEEP: 'yes' },
  presetValues: [],
  startupCommand: null,
  modelDefinition: null,
  runtimeVariant: {
    name: 'vllm',
    readsVfolderConfigFiles: false,
    defaultModelDefinition: {
      models: [{ service: { start_command: 'serve' } }],
    },
  },
};

const resolveByName: Record<string, object> = {
  PresetValueFieldsQuery: {
    data: { deploymentRevisionPreset: PRESET_VALUES },
  },
  useRuntimeParameterSchemaQuery: {
    data: { publicRuntimeVariants: { items: [] } },
  },
  backendaiResourceSlotTypesQuery: {
    data: { publicResourceSlotTypes: { items: [] } },
  },
};

const renderModal = (
  presets = [VLLM_PRESET],
  totalCount = presets.length,
  // A function answers from the operation it is asked with.
  answers: Record<string, object> = {},
) => {
  const byName = { ...resolveByName, ...answers };
  const environment: RelayMockEnvironment = createMockEnvironment();
  const onClose = vi.fn();
  // Mirrors the opener: the query is started in the click event and the modal
  // receives only the resulting reference (render-as-you-fetch).
  const queryRef = loadQuery<VFolderDeployModalQuery>(
    environment,
    VFolderDeployQuery,
    { vfolderId: 'vf-0000', projectId: PAGE_PROJECT.id },
    { fetchPolicy: 'store-and-network' },
  );
  // `loadQuery` hits the mock network before the operation is registered as
  // pending, so `queueOperationResolver` would never see it — resolve the
  // already-started request explicitly instead.
  environment.mock.resolveMostRecentOperation((operation) =>
    MockPayloadGenerator.generate(operation, {
      VFolder: () => ({
        id: 'vf-global',
        entityId: 'vf-0000',
        name: FOLDER_NAME,
      }),
      DeploymentRevisionPresetPage: () => ({ items: presets, totalCount }),
      ResourceGroup: () => ({
        entityId: RESOURCE_GROUP_ID,
        name: 'rg-a',
        isDefault: true,
      }),
    }),
  );
  // What the preset and runtime selects ask for, as often as they ask.
  for (let i = 0; i < 40; i += 1) {
    environment.mock.queueOperationResolver((operation) =>
      byName[operation.request.node.params.name]
        ? ((typeof byName[operation.request.node.params.name] === 'function'
            ? (byName[operation.request.node.params.name] as Function)(
                operation,
              )
            : byName[operation.request.node.params.name]) as never)
        : operation.request.node.params.name.includes('Select')
          ? MockPayloadGenerator.generate(operation, {
              RuntimeVariantPage: () => ({ totalCount: 1, items: [VARIANT] }),
              RuntimeVariant: () => VARIANT,
              DeploymentRevisionPresetPage: () => ({
                totalCount: 1,
                items: [VLLM_PRESET],
              }),
            })
          : null,
    );
  }
  const { unmount } = render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <VFolderDeployModal
            open
            project={PAGE_PROJECT}
            vfolderId="vf-0000"
            queryRef={queryRef}
            onClose={onClose}
          />
        </Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment, onClose, unmount };
};

describe('VFolderDeployModal project prop contract (ADR-0001)', () => {
  it('renders no project selector — the target project comes from the prop', async () => {
    renderModal();

    await waitFor(() => {
      expect(
        screen.getByTestId('mock-resource-group-select'),
      ).toBeInTheDocument();
    });
    expect(screen.queryByTestId('mock-project-select')).not.toBeInTheDocument();
    expect(
      screen.queryByText('data.folders.TargetProject'),
    ).not.toBeInTheDocument();
  });

  it('scopes the resource-group options to the passed project', async () => {
    renderModal();

    const resourceGroupSelect = await screen.findByTestId(
      'mock-resource-group-select',
    );
    expect(resourceGroupSelect).toHaveAttribute(
      'data-project-ids',
      JSON.stringify([PAGE_PROJECT.id]),
    );
    expect(resourceGroupSelect).toBeEnabled();
  });

  it('starts the deployment name as the folder name', async () => {
    renderModal();

    expect(await screen.findByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
  });

  it('creates the deployment in the passed project with the folder mounted', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal();

    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    await waitFor(() => {
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.node.params.name).toBe(
        'VFolderDeployModalMutation',
      );
    });
    const { input } =
      environment.mock.getMostRecentOperation().request.variables;
    // The mutation carries exactly the project the page passed in — never an
    // ambient one, and never one derived from the folder's ownership.
    expect(input.projectId).toBe(PAGE_PROJECT.id);
    expect(input.resourceGroupId).toBe(RESOURCE_GROUP_ID);
    expect(input.name).toBe(FOLDER_NAME);
    expect(input.initialRevision).toEqual({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
      modelMountConfig: { vfolderId: 'vf-0000' },
    });
  });

  it('passes over a preset of a general deployment runtime', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal([
      {
        id: 'custom-preset-global',
        entityId: 'custom-preset',
        name: 'custom-preset',
        runtimeVariantId: 'custom-id',
        runtimeVariant: { id: 'custom-global', name: 'custom' },
      },
      VLLM_PRESET,
    ]);

    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision,
    ).toMatchObject({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
    });
  });
});

describe('VFolderDeployModal permission refusal', () => {
  const refuse = async (code: string, message: string) => {
    const user = userEvent.setup();
    const { environment, onClose } = renderModal();
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));
    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    const operation = environment.mock.getMostRecentOperation();
    act(() => {
      environment.mock.nextValue(operation, {
        data: null,
        errors: [{ message, extensions: { code } }],
      } as never);
    });
    return { onClose };
  };

  it('keeps the dialog and says the image is not permitted', async () => {
    const { onClose } = await refuse('image_create_forbidden', 'Forbidden');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'forbidden.CannotCreateDeployment forbidden.ImageDeployment',
    );
    expect(screen.getByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the dialog for a failure other than a permission refusal', async () => {
    const { onClose } = await refuse(
      'deployment_create_conflict',
      'name already taken',
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'name already taken (deployment_create_conflict)',
    );
    expect(screen.getByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows the server's message and code for an unknown code", async () => {
    await refuse('widget_create_forbidden', 'no widgets for you');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'no widgets for you (widget_create_forbidden)',
    );
  });
});

describe('VFolderDeployModal with only non-model presets listed', () => {
  it('lets a runtime and its preset be picked, and deploys nothing before', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(
      [
        {
          id: 'custom-preset-global',
          entityId: 'custom-preset',
          name: 'custom-preset',
          runtimeVariantId: 'custom-id',
          runtimeVariant: { id: 'custom-global', name: 'custom' },
        },
      ],
      // More presets than the list holds, so model ones may be among them.
      101,
    );
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    const deploy = screen.getByRole('button', { name: 'modelStore.Deploy' });
    const preset = () =>
      screen.getByRole('combobox', { name: 'modelStore.Preset' });
    expect(deploy).toHaveAttribute('aria-disabled', 'true');
    expect(preset()).toHaveAttribute('aria-disabled', 'true');

    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    expect(deploy).toHaveAttribute('aria-disabled', 'true');
    await user.click(preset());
    await user.click(
      await screen.findByRole('option', { name: /mock-preset/ }),
    );
    await user.click(deploy);

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision,
    ).toMatchObject({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
    });
  });
});

describe('VFolderDeployModal preset values', () => {
  const BASE_REVISION = {
    revisionPresetId: PRESET_ID,
    runtimeVariantId: 'vllm-id',
    modelMountConfig: { vfolderId: 'vf-0000' },
  };

  const openValues = async (answers?: Record<string, object>) => {
    const user = userEvent.setup();
    const { environment } = renderModal(undefined, undefined, answers);
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(
      screen.getByRole('button', { name: /deployment.PresetValues/ }),
    );
    return { user, environment };
  };

  const change = (row: string) =>
    screen.findByRole('button', { name: `${row}: general.Change` });

  const deploy = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
  ) => {
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));
    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    return environment.mock.getMostRecentOperation().request.variables.input
      .initialRevision;
  };

  const retype = async (
    user: ReturnType<typeof userEvent.setup>,
    input: HTMLElement,
    text: string,
  ) => {
    await user.clear(input);
    await user.type(input, text);
    await user.tab();
  };

  it('sends only the accelerator amount when only that is changed', async () => {
    const { user, environment } = await openValues();
    await user.click(await change('deployment.Resources'));
    await retype(
      user,
      screen.getByRole('spinbutton', { name: /cuda.device/ }),
      '2',
    );

    expect(
      await screen.findByText('deployment.ChangedFromPresetCount'),
    ).toBeInTheDocument();
    expect(await deploy(user, environment)).toEqual({
      ...BASE_REVISION,
      resourceSlots: [{ slotName: 'cuda.device', quantity: '2' }],
    });
  });

  it('sends nothing more after a value is reverted', async () => {
    const { user, environment } = await openValues();
    await user.click(await change('deployment.Resources'));
    await retype(user, screen.getByRole('spinbutton', { name: /cpu/ }), '8');
    await user.click(
      screen.getByRole('button', {
        name: 'deployment.Resources: deployment.RevertToPresetValue',
      }),
    );

    expect(
      screen.queryByText('deployment.ChangedFromPresetCount'),
    ).not.toBeInTheDocument();
    expect(await deploy(user, environment)).toEqual(BASE_REVISION);
  });

  it('sends nothing more when the inputs are opened and left as they are', async () => {
    const { user, environment } = await openValues();
    await user.click(await change('deployment.Resources'));
    await user.click(await change('resourcePreset.SharedMemory'));
    await user.click(await change('adminDeploymentPreset.Cluster'));
    await user.click(await change('deployment.Environ'));
    await user.click(await change('modelService.StartCommand'));

    expect(await deploy(user, environment)).toEqual(BASE_REVISION);
  });

  it('sends a changed variable and start command by name', async () => {
    const { user, environment } = await openValues();
    await user.click(await change('deployment.Environ'));
    await retype(
      user,
      screen.getByRole('textbox', { name: 'LOG_LEVEL' }),
      'debug',
    );
    await user.click(await change('modelService.StartCommand'));
    await retype(
      user,
      screen.getByRole('textbox', { name: 'modelService.StartCommand' }),
      'serve --port 8000',
    );

    expect(await deploy(user, environment)).toEqual({
      ...BASE_REVISION,
      environ: { LOG_LEVEL: 'debug' },
      modelDefinition: {
        models: [{ service: { start_command: 'serve --port 8000' } }],
      },
    });
  });
});

describe('VFolderDeployModal preset values at submit', () => {
  const BASE_REVISION = {
    revisionPresetId: PRESET_ID,
    runtimeVariantId: 'vllm-id',
    modelMountConfig: { vfolderId: 'vf-0000' },
  };
  const IMAGE_ID = '2f1b1c0a-0000-4000-8000-000000000001';

  const slotType = (slotName: string, binary: boolean) => ({
    slotName,
    slotType: binary ? 'BYTES' : 'COUNT',
    displayName: slotName,
    description: '',
    displayUnit: '',
    displayIcon: '',
    numberFormatBinary: binary,
    numberFormatRoundLength: 0,
  });

  // A preset without an accelerator, on a server that has two kinds.
  const NO_ACCELERATOR = {
    PresetValueFieldsQuery: {
      data: {
        deploymentRevisionPreset: {
          ...PRESET_VALUES,
          resourceSlots: PRESET_VALUES.resourceSlots.filter(
            ({ slotName }) => slotName !== 'cuda.device',
          ),
        },
      },
    },
    backendaiResourceSlotTypesQuery: {
      data: {
        publicResourceSlotTypes: {
          items: [slotType('cuda.device', false), slotType('cuda.mem', true)],
        },
      },
    },
  };

  beforeEach(() => {
    isManualImageAllowed = true;
    // jsdom has none; the slider and the unit inputs observe their size.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"imageInfo":{},"tagAlias":{}}')),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const start = async (answers?: Record<string, object>) => {
    const user = userEvent.setup();
    const { environment, unmount } = renderModal(undefined, undefined, answers);
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    const trigger = screen.getByRole('button', {
      name: /deployment.PresetValues/,
    });
    await user.click(trigger);
    const change = async (row: string) =>
      user.click(
        await screen.findByRole('button', { name: `${row}: general.Change` }),
      );
    const deploy = () =>
      user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));
    const revision = async () => {
      await waitFor(() => {
        expect(
          environment.mock.getMostRecentOperation().request.node.params.name,
        ).toBe('VFolderDeployModalMutation');
      });
      return environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision;
    };
    const sent = () =>
      environment.mock
        .getAllOperations()
        .some(
          (o) => o.request.node.params.name === 'VFolderDeployModalMutation',
        );
    return {
      user,
      environment,
      unmount,
      trigger,
      change,
      deploy,
      revision,
      sent,
    };
  };

  it('sends a changed value while the list is folded', async () => {
    const { user, trigger, change, deploy, revision } = await start();
    await change('modelService.StartCommand');
    const command = screen.getByRole('textbox', {
      name: 'modelService.StartCommand',
    });
    await user.clear(command);
    await user.type(command, 'serve --seed 1');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await deploy();

    expect(await revision()).toEqual({
      ...BASE_REVISION,
      modelDefinition: {
        models: [{ service: { start_command: 'serve --seed 1' } }],
      },
    });
  });

  it('unfolds the list and sends nothing when a value cannot be sent', async () => {
    const { user, trigger, change, deploy, sent } = await start();
    await change('deployment.Resources');
    await user.clear(screen.getByRole('spinbutton', { name: /cpu/ }));
    await user.tab();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await deploy();

    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });
    expect(sent()).toBe(false);
  });

  const NO_NAMESPACES = {
    launcherImagesNamespacesQuery: {
      data: {
        scopedContainerRegistryNamespaces: { totalCount: 0, items: [] },
      },
    },
  };
  const withPreset = (values: object) => ({
    PresetValueFieldsQuery: {
      data: { deploymentRevisionPreset: { ...PRESET_VALUES, ...values } },
    },
  });

  // `Image.name` here is not the text the selectors list the image by.
  it('keeps a listed preset image whose name differs from the listed text', async () => {
    isManualImageAllowed = false;
    const listed = (image: string, entityId: string) => ({
      entityId,
      name: image,
      registryHost: 'cr.example',
      image,
      tag: '1',
      architecture: 'x86_64',
      accelerators: [],
      labels: [],
      resourceLimits: [],
    });
    const { change, deploy, revision } = await start({
      ...NO_NAMESPACES,
      ...withPreset({ imageId: IMAGE_ID }),
      launcherImagesPublicQuery: (operation: any) =>
        MockPayloadGenerator.generate(operation, {
          ImagePage: () => ({
            totalCount: 2,
            items: [
              listed('alpha', '2f1b1c0a-0000-4000-8000-00000000000a'),
              listed('vllm', IMAGE_ID),
            ],
          }),
        }),
    });
    await change('deployment.Image');

    expect(
      await screen.findByText('cr.example/vllm:1@x86_64', { exact: false }),
    ).toBeInTheDocument();
    await screen.findAllByText(/session.launcher.Environments/);
    await act(async () => {});
    expect(
      screen.queryByText('deployment.PresetImageNotListed'),
    ).not.toBeInTheDocument();
    await deploy();
    expect(await revision()).toEqual(BASE_REVISION);
  });

  it('sends the image already filled in once it is ticked to be used', async () => {
    isManualImageAllowed = false;
    const { user, change, deploy, revision } = await start({
      ...NO_NAMESPACES,
      launcherImagesPublicQuery: (operation: any) =>
        MockPayloadGenerator.generate(operation, {
          ImagePage: () => ({
            totalCount: 1,
            items: [
              {
                entityId: IMAGE_ID,
                name: 'alpha',
                registryHost: 'cr.example',
                image: 'alpha',
                tag: '1',
                architecture: 'x86_64',
                accelerators: [],
                labels: [],
                resourceLimits: [],
              },
            ],
          }),
        }),
    });
    await change('deployment.Image');
    await user.click(
      await screen.findByRole('checkbox', {
        name: 'deployment.UseSelectedImage',
      }),
    );
    await deploy();

    expect(await revision()).toEqual({ ...BASE_REVISION, imageId: IMAGE_ID });
  });

  it.each([
    ['filled in from the preset', ''],
    ['typed', 'cr.example/other:2@x86_64'],
  ])('sends no image after the name %s is emptied', async (_case, typed) => {
    const { user, change, deploy, revision } = await start({
      ...NO_NAMESPACES,
      launcherImagesPublicQuery: (operation: any) =>
        MockPayloadGenerator.generate(operation, {
          ImagePage: () => ({
            totalCount: 1,
            items: [
              {
                entityId: IMAGE_ID,
                name: 'alpha',
                registryHost: 'cr.example',
                image: 'alpha',
                tag: '1',
                architecture: 'x86_64',
                accelerators: [],
                labels: [],
                resourceLimits: [],
              },
            ],
          }),
        }),
    });
    await change('deployment.Image');
    const manual = await screen.findByRole('textbox', {
      name: 'session.launcher.ManualImageName',
    });
    await waitFor(() => expect(manual).toHaveValue('cr.example/vllm:1@x86_64'));
    if (typed) {
      await user.clear(manual);
      await user.type(manual, typed);
    }
    await user.clear(manual);

    expect(
      await screen.findByRole('checkbox', {
        name: 'deployment.UseSelectedImage',
      }),
    ).not.toBeChecked();
    await deploy();
    expect(await revision()).toEqual(BASE_REVISION);
  });

  it.each([
    ['is not in the list', {}],
    ['cannot be read', { image: null }],
  ])(
    'sends no image the user did not pick when the preset image %s',
    async (_case, values) => {
      isManualImageAllowed = false;
      const { change, deploy, revision } = await start({
        ...NO_NAMESPACES,
        ...withPreset(values),
        launcherImagesPublicQuery: (operation: any) =>
          MockPayloadGenerator.generate(operation, {
            ImagePage: () => ({ totalCount: 1 }),
          }),
      });
      await change('deployment.Image');

      expect(
        await screen.findByText('deployment.PresetImageNotListed'),
      ).toBeInTheDocument();
      await deploy();
      expect(await revision()).toEqual(BASE_REVISION);
      isManualImageAllowed = true;
    },
  );

  it.each([
    ['1GiB', '1g'],
    ['64MB', '64m'],
    ['plenty', 'plenty'],
  ])('shows a shared memory of %s as %s', async (shmem, shown) => {
    await start(withPreset({ resourceOpts: { shmem } }));

    expect(await screen.findByText(shown)).toBeInTheDocument();
  });

  it('requires a value in an emptied start command input', async () => {
    const { user, change, deploy, sent } = await start();
    await change('modelService.StartCommand');
    await user.clear(
      screen.getByRole('textbox', { name: 'modelService.StartCommand' }),
    );
    await user.tab();
    await deploy();

    expect(
      await screen.findByText('general.ValueRequired'),
    ).toBeInTheDocument();
    expect(sent()).toBe(false);
  });

  // The unit input takes no empty value: it goes back to what it held.
  it('keeps a shared memory that is emptied', async () => {
    const { user, change, deploy, revision } = await start();
    await change('resourcePreset.SharedMemory');
    const inputs = screen.getAllByRole('spinbutton');
    const input = inputs[inputs.length - 1];
    await user.clear(input);
    await user.tab();

    expect(input).toHaveValue('64');
    await deploy();
    expect(await revision()).toEqual(BASE_REVISION);
  });

  it('requires a value in an emptied runtime parameter of the preset', async () => {
    const { user, change, deploy, sent } = await start({
      ...withPreset({
        presetValues: [{ runtimeVariantPresetId: 'p-len', value: '4096' }],
      }),
      useRuntimeParameterSchemaQuery: {
        data: {
          publicRuntimeVariants: {
            items: [
              {
                id: 'variant-global',
                entityId: 'vllm-id',
                name: 'vllm',
                presets: {
                  items: [
                    {
                      id: 'p-len-global',
                      entityId: 'p-len',
                      name: 'max-model-len',
                      description: null,
                      rank: 1,
                      category: null,
                      displayName: 'max-model-len',
                      required: false,
                      presetTarget: 'ARGS',
                      valueType: 'STR',
                      defaultValue: null,
                      key: '--max-model-len',
                      uiOption: null,
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    });
    await change('modelService.RuntimeParamTitle');
    const input = await screen.findByRole('textbox', {
      name: 'max-model-len',
    });
    await waitFor(() => expect(input).toHaveValue('4096'));
    await user.clear(input);
    await user.tab();
    await deploy();

    expect(
      await screen.findByText('general.ValueRequired'),
    ).toBeInTheDocument();
    expect(sent()).toBe(false);
  });

  it('sends nothing once the window is gone while an image name is read', async () => {
    const view = await start({
      ...NO_NAMESPACES,
      launcherImagesPublicQuery: {
        data: { publicImages: { totalCount: 0, items: [] } },
      },
    });
    await view.change('deployment.Image');
    const manual = await screen.findByRole('textbox', {
      name: 'session.launcher.ManualImageName',
    });
    await view.user.clear(manual);
    await view.user.type(manual, 'cr.example/other:2@x86_64');
    await view.deploy();
    const lookup = await waitFor(() => {
      const operation = view.environment.mock.getMostRecentOperation();
      expect(operation.request.node.params.name).toBe(
        'PresetValueFieldsImageQuery',
      );
      return operation;
    });
    view.unmount();
    await act(async () => {
      view.environment.mock.resolve(lookup, {
        data: { project: { images: { items: [{ entityId: IMAGE_ID }] } } },
      });
    });

    expect(view.sent()).toBe(false);
  });

  it('says so when the preset cannot be read, and deploys it as it is', async () => {
    const { deploy, revision } = await start({
      PresetValueFieldsQuery: { data: { deploymentRevisionPreset: null } },
    });

    expect(
      await screen.findByText('deployment.PresetValuesNotReadable'),
    ).toBeInTheDocument();
    await deploy();
    expect(await revision()).toEqual(BASE_REVISION);
  });

  it('asks for the amount of an added accelerator', async () => {
    const { user, change, deploy, sent } = await start(NO_ACCELERATOR);
    await change('deployment.Resources');
    await user.click(
      screen.getByRole('button', { name: /deployment.AddAccelerator/ }),
    );
    await user.click(
      await screen.findByRole('option', { name: /cuda.device/ }),
    );
    await deploy();

    expect(
      await screen.findByText('deployment.AcceleratorAmountRequired'),
    ).toBeInTheDocument();
    expect(sent()).toBe(false);
  });

  it('asks for the kind of an added amount', async () => {
    const { user, change, deploy, sent } = await start(NO_ACCELERATOR);
    await change('deployment.Resources');
    await user.type(
      screen.getByRole('spinbutton', {
        name: 'deployment.AcceleratorAmount',
      }),
      '2',
    );
    await user.tab();
    await deploy();

    expect(
      await screen.findByText('deployment.AcceleratorTypeRequired'),
    ).toBeInTheDocument();
    expect(sent()).toBe(false);
  });

  it('sends a memory accelerator in bytes', async () => {
    const { user, change, deploy, revision } = await start(NO_ACCELERATOR);
    await change('deployment.Resources');
    await user.click(
      screen.getByRole('button', { name: /deployment.AddAccelerator/ }),
    );
    await user.click(await screen.findByRole('option', { name: /cuda.mem/ }));
    const amounts = screen.getAllByRole('spinbutton');
    await user.type(amounts[amounts.length - 1], '2');
    await user.tab();
    await deploy();

    expect(await revision()).toEqual({
      ...BASE_REVISION,
      resourceSlots: [{ slotName: 'cuda.mem', quantity: '2147483648' }],
    });
  });

  const typeImageName = async (found: boolean) => {
    const view = await start({
      launcherImagesPublicQuery: {
        data: { publicImages: { totalCount: 0, items: [] } },
      },
      launcherImagesNamespacesQuery: {
        data: {
          scopedContainerRegistryNamespaces: { totalCount: 0, items: [] },
        },
      },
      PresetValueFieldsImageQuery: {
        data: {
          project: { images: { items: found ? [{ entityId: IMAGE_ID }] : [] } },
        },
      },
    });
    await view.change('deployment.Image');
    const manual = await screen.findByRole('textbox', {
      name: 'session.launcher.ManualImageName',
    });
    await view.user.clear(manual);
    await view.user.type(manual, 'cr.example/other:2@x86_64');
    await view.deploy();
    return view;
  };

  it('sends the image of a typed name', async () => {
    const { revision } = await typeImageName(true);

    expect(await revision()).toEqual({ ...BASE_REVISION, imageId: IMAGE_ID });
  });

  it('takes no second press while a typed image name is read', async () => {
    const view = await start({
      launcherImagesPublicQuery: {
        data: { publicImages: { totalCount: 0, items: [] } },
      },
      launcherImagesNamespacesQuery: {
        data: {
          scopedContainerRegistryNamespaces: { totalCount: 0, items: [] },
        },
      },
    });
    await view.change('deployment.Image');
    const manual = await screen.findByRole('textbox', {
      name: 'session.launcher.ManualImageName',
    });
    await view.user.clear(manual);
    await view.user.type(manual, 'cr.example/other:2@x86_64');
    await view.deploy();
    await waitFor(() => {
      expect(
        view.environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('PresetValueFieldsImageQuery');
    });

    expect(
      screen.getByRole('button', { name: 'modelStore.Deploy' }),
    ).toHaveAttribute('aria-busy', 'true');
  });

  it('says a typed image name is not found and sends nothing', async () => {
    const { sent } = await typeImageName(false);

    expect(
      await screen.findByText('modelService.ManualImageNotFound'),
    ).toBeInTheDocument();
    expect(sent()).toBe(false);
  });
});

describe('VFolderDeployModal without a model runtime preset', () => {
  const CUSTOM = {
    id: 'custom-preset-global',
    entityId: 'custom-preset',
    name: 'custom-preset',
    runtimeVariantId: 'custom-id',
    runtimeVariant: { id: 'custom-global', name: 'custom' },
  };

  it('says there is no preset when every preset is of a general runtime', async () => {
    renderModal([CUSTOM]);

    expect(
      await screen.findByText('deployment.NoPresetsAvailable'),
    ).toBeInTheDocument();
  });

  it('says nothing while more presets than were listed exist', async () => {
    renderModal([CUSTOM], 101);

    await screen.findByDisplayValue(FOLDER_NAME);
    expect(
      screen.queryByText('deployment.NoPresetsAvailable'),
    ).not.toBeInTheDocument();
  });
});
