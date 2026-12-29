/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { DeploymentAddRevisionModalTestQuery } from '../__generated__/DeploymentAddRevisionModalTestQuery.graphql';
import DeploymentAddRevisionModal, {
  definitionPathToSubmit,
  prefillDefinitionPath,
  toImageFullName,
} from './DeploymentAddRevisionModal';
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
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3411).
 *
 * DeploymentAddRevisionModal is derive-from-resource tier: the Add-revision
 * flow always targets the deployment's OWN project (metadata.projectId +
 * projectV2 name), regardless of any ambient header selection. These tests
 * exercise external behavior only: rendered output given fragment data.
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
    useSuspendedBackendaiClient: () => ({
      isManagerVersionCompatibleWith: () => false,
    }),
    useWebUINavigate: () => vi.fn(),
  };
});

// Decoy ambient project: the modal must never read it. If it did, the
// assertions on the folder picker / resource form / folder-creation project
// below would surface `ambient-project-id`.
vi.mock('../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
  };
});

// Mode is user-persisted; tests pin the starting one per scenario.
let mockMode: 'preset' | 'custom' = 'preset';
vi.mock('../hooks/useBAISetting', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useBAISetting')>();
  const React = await import('react');
  return {
    ...originalModule,
    useBAISettingUserState: (key: string) => {
      const state = React.useState(mockMode);
      if (key === 'deploymentRevisionCreationMode') return state;
      throw new Error(`Unexpected setting key in test: ${key}`);
    },
  };
});

vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    open: vi.fn(),
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

// The resource form's own project contract is covered by
// ResourceAllocationFormItems.contract.test.tsx; here a probe surfaces the
// project the modal hands down.
vi.mock('./SessionFormItems/ResourceAllocationFormItems', async () => {
  const React = await import('react');
  const { BAIFormItem } = await import('backend.ai-ui');
  return {
    default: (props: any) =>
      React.createElement(
        'div',
        {
          'data-testid': 'mock-resource-allocation-form',
          'data-project-id': props.project?.id ?? '',
          'data-project-name': props.project?.name ?? '',
        },
        'resource-allocation-form',
        ['cpu', 'mem', 'shmem', 'accelerator', 'acceleratorType'].map((key) =>
          React.createElement(
            BAIFormItem,
            {
              key,
              name: ['resource', key],
              initialValue: { cpu: 1, mem: '1g', shmem: '1g' }[key],
            },
            React.createElement('input', { 'aria-label': `resource-${key}` }),
          ),
        ),
      ),
    RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: {},
    AUTOMATIC_DEFAULT_SHMEM: '64m',
  };
});

let mockRouteScope: 'project' | 'projectAdmin' | 'admin' = 'project';
vi.mock('../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => mockRouteScope,
}));

// In-modal folder creation must target the deployment's project as well.
vi.mock('./FolderCreateModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-folder-create-modal',
        'data-project-id': props.project?.id ?? '',
        'data-show-project-select': String(!!props.showProjectSelect),
        'data-project-select-tooltip': props.projectSelectTooltip ?? '',
      }),
  };
});

// Heavy, contract-irrelevant children.
vi.mock('./ImageEnvironmentSelectFormItems', async () => {
  const React = await import('react');
  const { BAIFormItem } = await import('backend.ai-ui');
  return {
    default: () =>
      React.createElement(
        BAIFormItem,
        { name: ['environments', 'manual'] },
        React.createElement('input', { 'aria-label': 'manual-image-name' }),
      ),
  };
});
vi.mock('./RuntimeParameterFormSection', async () => ({
  default: (props: any) => (
    <output data-testid="mock-runtime-params">
      {JSON.stringify(props.initialPresetValues ?? [])}
    </output>
  ),
  RUNTIME_PARAMS_NAMESPACE: 'runtimeParams',
}));
vi.mock('./EnvVarFormList', () => ({ default: () => null }));
vi.mock('../hooks/useMountableStorageHosts', () => ({
  useMountableStorageHosts: () => [],
}));
vi.mock('./DeploymentPresetDetailModal', () => ({
  default: () => null,
}));

let presetSelectMounts = 0;

// The model-folder picker is the probe for the folder-picker side of the
// contract: it surfaces the project its `scope` reads.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    BAIVFolderMountConfigInput: (props: any) =>
      React.createElement(
        'output',
        { 'data-testid': 'mock-mount-rows' },
        JSON.stringify(props.value ?? []),
      ),
    useSuspendedAutoMountedVFolders: () => ({
      autoMountedFolders: [],
      refetch: () => {},
    }),
    BAIScopedVFolderSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-vfolder-select',
          'data-scope-project-id': props.scope?.projectIds?.[0] ?? '',
          'data-value': props.value ?? '',
          disabled: props.isDisabled ?? props.disabled,
          onClick: () => props.onChange?.('model-folder-id'),
          type: 'button',
        },
        'select-model-folder',
      ),
    // The preset picker is the probe for the single-select contract: it
    // surfaces the model-card scope it was given, its disabled hint, and a
    // per-instance mount id (the select owns a search string, so a source
    // switch must remount it rather than reuse the instance).
    BAIAvailablePresetSelect: (props: any) => {
      const mountId = React.useRef<number | null>(null);
      if (mountId.current === null) {
        presetSelectMounts += 1;
        mountId.current = presetSelectMounts;
      }
      return React.createElement(
        'button',
        {
          'data-testid': 'mock-preset-select',
          'data-model-card-id': props.modelCardId ?? '',
          'data-runtime-variant-id': props.runtimeVariantId ?? '',
          'data-description': props.description ?? '',
          'data-mount-id': String(mountId.current),
          disabled: props.isDisabled ?? false,
          onClick: () => props.onChange?.('preset-id'),
          type: 'button',
        },
        'select-preset',
      );
    },
    BAIRuntimeVariantSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-runtime-variant-select',
          onClick: () => props.onChange?.('runtime-variant-id'),
          type: 'button',
        },
        'select-runtime-variant',
      ),
  };
});

type DeploymentMock = {
  resourceGroup: { name: string };
  projectId: string;
  project: { name: string; type: string } | null;
};

const TestRenderer: React.FC<{ fromCurrentRevision?: boolean }> = ({
  fromCurrentRevision,
}) => {
  const data = useLazyLoadQuery<DeploymentAddRevisionModalTestQuery>(
    graphql`
      query DeploymentAddRevisionModalTestQuery($id: UUID!)
      @relay_test_operation {
        deployment(id: $id) {
          ...DeploymentAddRevisionModal_deployment
        }
        modelDeployment(id: $id) {
          currentRevision {
            ...DeploymentAddRevisionModal_revisionSource
          }
        }
      }
    `,
    { id: '00000000-0000-0000-0000-000000000001' },
  );
  if (!data.deployment) return null;
  return (
    <DeploymentAddRevisionModal
      open
      deploymentFrgmt={data.deployment}
      sourceRevisionFrgmt={
        fromCurrentRevision ? data.modelDeployment?.currentRevision : null
      }
      onRequestClose={vi.fn()}
    />
  );
};

/** Answers the two queries on mount: the test's own and the modal's. */
const queueQueryResolvers = (
  environment: RelayMockEnvironment,
  resolvers: object,
  { failsCurrentRevision = false } = {},
) => {
  [0, 1].forEach(() =>
    environment.mock.queueOperationResolver((operation) =>
      failsCurrentRevision &&
      operation.request.node.operation.name ===
        'DeploymentAddRevisionModalCurrentRevisionQuery'
        ? {
            data: { modelDeployment: null },
            errors: [{ message: 'Deployment not found' }],
          }
        : MockPayloadGenerator.generate(operation, resolvers),
    ),
  );
};

const renderModal = (
  deployment: DeploymentMock,
  options?: { failsCurrentRevision: boolean },
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const queryClient = new QueryClient();
  queueQueryResolvers(
    environment,
    {
      // Keep the "Load current revision" path quiet: no current revision.
      JSON: () => ({}),
      Deployment: () => deployment,
      ModelDeployment: () => ({ currentRevision: null }),
      DeploymentRevisionPresetPage: () => ({ totalCount: 1 }),
    },
    options,
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <>
          <Suspense fallback={null}>
            <TestRenderer />
          </Suspense>
        </>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment };
};

const DEPLOYMENT_METADATA: DeploymentMock = {
  resourceGroup: { name: 'deployment-rg' },
  projectId: 'deployment-project-id',
  project: { name: 'deployment-project-name', type: 'GENERAL' },
};

describe('DeploymentAddRevisionModal project derivation contract (ADR-0001)', () => {
  afterEach(() => {
    mockMode = 'preset';
  });

  it("scopes the model-folder picker to the deployment's own project (preset mode)", async () => {
    renderModal(DEPLOYMENT_METADATA);

    const folderSelect = await screen.findByTestId('mock-vfolder-select');
    // The picker follows the deployment's project — never the ambient one.
    expect(folderSelect).toHaveAttribute(
      'data-scope-project-id',
      'deployment-project-id',
    );
    expect(folderSelect).toBeEnabled();
    // Project resolved → no defensive warning, submit stays available.
    expect(
      screen.queryByText('deployment.CannotResolveDeploymentProject'),
    ).not.toBeInTheDocument();
  });

  it("feeds the deployment's own project to the resource form and in-modal folder creation (custom mode)", async () => {
    mockMode = 'custom';
    renderModal(DEPLOYMENT_METADATA);

    const resourceForm = await screen.findByTestId(
      'mock-resource-allocation-form',
    );
    expect(resourceForm).toHaveAttribute(
      'data-project-id',
      'deployment-project-id',
    );
    expect(resourceForm).toHaveAttribute(
      'data-project-name',
      'deployment-project-name',
    );
    expect(screen.getByTestId('mock-folder-create-modal')).toHaveAttribute(
      'data-project-id',
      'deployment-project-id',
    );
    expect(screen.getByTestId('mock-folder-create-modal')).toHaveAttribute(
      'data-show-project-select',
      'false',
    );
  });

  it('tells a current revision that could not be read apart from none', async () => {
    renderModal(DEPLOYMENT_METADATA);
    await screen.findByTestId('mock-vfolder-select');
    expect(
      screen.queryByText('deployment.FailedToLoadCurrentRevision'),
    ).not.toBeInTheDocument();
  });

  it('says so when the current revision cannot be read', async () => {
    renderModal(DEPLOYMENT_METADATA, { failsCurrentRevision: true });

    expect(
      await screen.findByText('deployment.FailedToLoadCurrentRevision'),
    ).toBeInTheDocument();
  });

  it('locks the in-modal folder creation to the deployment project with a reason in the admin console', async () => {
    mockMode = 'custom';
    mockRouteScope = 'admin';
    try {
      renderModal(DEPLOYMENT_METADATA);
      const folderCreate = await screen.findByTestId(
        'mock-folder-create-modal',
      );
      expect(folderCreate).toHaveAttribute('data-show-project-select', 'true');
      expect(folderCreate).toHaveAttribute(
        'data-project-select-tooltip',
        'data.folders.TargetProjectFixedToDeployment',
      );
    } finally {
      mockRouteScope = 'project';
    }
  });

  it('visibly disables submission instead of falling back to ambient when the project cannot be resolved', async () => {
    mockMode = 'custom';
    renderModal({
      resourceGroup: { name: 'deployment-rg' },
      projectId: 'deployment-project-id',
      // No project → the project name is unresolvable.
      project: null,
    });

    // Defensive warning is shown...
    expect(
      await screen.findByText('deployment.CannotResolveDeploymentProject'),
    ).toBeInTheDocument();
    // ...submission is disabled...
    await waitFor(() => {
      const addRevision = screen.getByRole('button', {
        name: 'deployment.AddRevision',
      });
      expect(addRevision).toHaveAttribute('aria-disabled', 'true');
      expect(addRevision).not.toHaveAttribute('aria-busy');
    });
    // ...the folder picker is disabled rather than scoped to ambient...
    const folderSelect = screen.getByTestId('mock-vfolder-select');
    expect(folderSelect).toBeDisabled();
    expect(folderSelect).not.toHaveAttribute(
      'data-scope-project-id',
      'ambient-project-id',
    );
    // ...and the resource form (non-null project required) is not rendered.
    expect(
      screen.queryByTestId('mock-resource-allocation-form'),
    ).not.toBeInTheDocument();
  });
});

// The Preset -> Custom prefill matches this string against the environment
// select's image full names (`registry/namespace:tag@architecture`).
describe('toImageFullName', () => {
  it('appends the architecture so the environment select can exact-match', () => {
    expect(
      toImageFullName({
        name: 'cr.backend.ai/stable/python:3.9-ubuntu20.04',
        architecture: 'x86_64',
      }),
    ).toBe('cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64');
  });

  it('falls back to the canonical name when no architecture is known', () => {
    expect(toImageFullName({ name: 'cr.backend.ai/stable/python:3.9' })).toBe(
      'cr.backend.ai/stable/python:3.9',
    );
  });

  it('resolves to undefined when the preset carries no image', () => {
    expect(toImageFullName(null)).toBeUndefined();
    expect(toImageFullName(undefined)).toBeUndefined();
  });
});

describe('model definition path with allowCustomModelDefinitionPath', () => {
  it('sends no path for a copied revision with a custom path while disallowed', () => {
    const prefilled = prefillDefinitionPath('configs/llm.yaml', true);
    expect(prefilled).toBeUndefined();
    expect(
      definitionPathToSubmit(prefilled, {
        readsVfolderConfigFiles: true,
        isHidden: true,
      }),
    ).toBeNull();
    // Even a value left in the form store is not sent.
    expect(
      definitionPathToSubmit('configs/llm.yaml', {
        readsVfolderConfigFiles: true,
        isHidden: true,
      }),
    ).toBeNull();
  });

  it('keeps and sends a copied path when a custom path is allowed', () => {
    const prefilled = prefillDefinitionPath('configs/llm.yaml', false);
    expect(prefilled).toBe('configs/llm.yaml');
    expect(
      definitionPathToSubmit(` ${prefilled} `, {
        readsVfolderConfigFiles: true,
        isHidden: false,
      }),
    ).toBe('configs/llm.yaml');
    expect(prefillDefinitionPath('', false)).toBeUndefined();
  });

  it('sends no path for a variant that does not read the folder config files', () => {
    expect(
      definitionPathToSubmit('configs/llm.yaml', {
        readsVfolderConfigFiles: false,
        isHidden: false,
      }),
    ).toBeNull();
  });
});

describe('DeploymentAddRevisionModal preset select (FR-3346)', () => {
  it('serves both model sources from one select, scoped by the chosen source', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA);

    // A preset belongs to a runtime, so the runtime is picked first.
    const unscoped = await screen.findByTestId('mock-preset-select');
    expect(unscoped).toBeDisabled();
    expect(unscoped).toHaveAttribute(
      'data-description',
      'deployment.SelectRuntimeVariantFirst',
    );
    await user.click(screen.getByTestId('mock-runtime-variant-select'));
    await waitFor(() =>
      expect(screen.getByTestId('mock-preset-select')).toHaveAttribute(
        'data-runtime-variant-id',
        'runtime-variant-id',
      ),
    );

    // Folder source (default): project-wide options, no card scope, enabled.
    const folderModePreset = await screen.findByTestId('mock-preset-select');
    expect(folderModePreset).toHaveAttribute('data-model-card-id', '');
    expect(folderModePreset).toHaveAttribute('data-description', '');
    expect(folderModePreset).toBeEnabled();
    const folderModeMountId =
      folderModePreset.getAttribute('data-mount-id') ?? '';

    await user.click(
      screen.getByRole('radio', { name: 'deployment.ModelCard' }),
    );

    // Card source without a card yet: still ONE select, now disabled + hinted.
    await waitFor(() => {
      expect(screen.getAllByTestId('mock-preset-select')).toHaveLength(1);
      expect(screen.getByTestId('mock-preset-select')).toBeDisabled();
    });
    expect(screen.getByTestId('mock-preset-select')).toHaveAttribute(
      'data-description',
      'deployment.SelectModelCardFirst',
    );
    // One element type now serves both sources, so the source switch has to
    // remount it explicitly — otherwise a folder-mode search string would
    // survive and filter the card's compatible presets.
    expect(screen.getByTestId('mock-preset-select')).not.toHaveAttribute(
      'data-mount-id',
      folderModeMountId,
    );
  });
});

describe('DeploymentAddRevisionModal first-revision mode', () => {
  // A `null` count leaves the preset lookup pending.
  const renderFirstRevision = ({
    presetCount = 1,
    presetRuntimeName,
  }: { presetCount?: number | null; presetRuntimeName?: string } = {}) => {
    const environment: RelayMockEnvironment = createMockEnvironment();
    if (presetCount !== null) {
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation, {
          DeploymentRevisionPresetPage: () => ({
            totalCount: presetCount,
            ...(presetRuntimeName
              ? { items: [{ runtimeVariant: { name: presetRuntimeName } }] }
              : {}),
          }),
          JSON: () => ({}),
        }),
      );
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <DeploymentAddRevisionModal
              open
              firstRevision={{
                project: { id: 'first-project-id', name: 'first-project' },
                resourceGroupName: 'first-rg',
                confirmLoading: false,
                onSubmit: vi.fn(),
              }}
              onRequestClose={vi.fn()}
            />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    return { environment };
  };

  afterEach(() => {
    mockMode = 'preset';
  });

  it('scopes the model-folder picker to the given project and has no apply option', async () => {
    renderFirstRevision();

    const folderSelect = await screen.findByTestId('mock-vfolder-select');
    expect(folderSelect).toHaveAttribute(
      'data-scope-project-id',
      'first-project-id',
    );
    expect(folderSelect).toBeEnabled();
    // The first revision is always applied, so there is nothing to choose.
    expect(screen.queryByText('deployment.AutoApply')).not.toBeInTheDocument();
  });

  const getPresetCountLookup = (environment: RelayMockEnvironment) =>
    environment.mock.findOperation(
      (operation) =>
        operation.request.node.params.name ===
        'DeploymentAddRevisionModalPresetCountQuery',
    );

  it('keeps the folder picked while the preset lookup was pending', async () => {
    const user = userEvent.setup();
    const { environment } = renderFirstRevision({ presetCount: null });

    await user.click(await screen.findByTestId('mock-vfolder-select'));
    // Pending is not "no preset".
    expect(
      screen.queryByTestId('mock-resource-allocation-form'),
    ).not.toBeInTheDocument();

    act(() =>
      environment.mock.resolve(
        getPresetCountLookup(environment),
        MockPayloadGenerator.generate(getPresetCountLookup(environment), {
          DeploymentRevisionPresetPage: () => ({ totalCount: 0 }),
        }),
      ),
    );

    expect(
      await screen.findByTestId('mock-resource-allocation-form'),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('mock-vfolder-select')).toHaveAttribute(
        'data-value',
        'model-folder-id',
      );
    });
  });

  it('stays in preset mode when the preset lookup fails', async () => {
    const { environment } = renderFirstRevision({ presetCount: null });
    await screen.findByTestId('mock-vfolder-select');

    await act(async () => {
      environment.mock.reject(
        getPresetCountLookup(environment),
        new Error('lookup failed'),
      );
    });

    expect(screen.getByTestId('mock-vfolder-select')).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-resource-allocation-form'),
    ).not.toBeInTheDocument();
  });

  it('starts in custom mode without a preset and keeps a later switch', async () => {
    const user = userEvent.setup();
    renderFirstRevision({ presetCount: 0 });

    expect(
      await screen.findByTestId('mock-resource-allocation-form'),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('radio', { name: 'deployment.PresetMode' }),
    );

    expect(
      await screen.findByText('deployment.NoPresetsAvailable'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-resource-allocation-form'),
    ).not.toBeInTheDocument();
  });

  it('says there is no preset when every preset is of a general runtime', async () => {
    const user = userEvent.setup();
    renderFirstRevision({ presetRuntimeName: 'custom' });

    expect(
      await screen.findByTestId('mock-resource-allocation-form'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('radio', { name: 'deployment.PresetMode' }),
    );

    expect(
      await screen.findByText('deployment.NoPresetsAvailable'),
    ).toBeInTheDocument();
  });
});

describe('DeploymentAddRevisionModal manual image name', () => {
  const IMAGE_ID = '11111111-2222-3333-4444-555555555555';

  beforeEach(() => {
    mockMode = 'custom';
    // jsdom has none; the form scrolls to the flagged field.
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    mockMode = 'preset';
  });

  const submitImageName = async (
    imageName: string,
    items: Array<{ id: string; entityId: string }>,
  ) => {
    const user = userEvent.setup();
    const { environment } = renderModal(DEPLOYMENT_METADATA);

    await user.click(await screen.findByTestId('mock-vfolder-select'));
    await user.click(screen.getByTestId('mock-runtime-variant-select'));
    await user.type(screen.getByLabelText('manual-image-name'), imageName);
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const findOperation = (name: string) =>
      environment.mock
        .getAllOperations()
        .find((operation) => operation.request.node.params.name === name);
    const lookup = await waitFor(() => {
      const operation = findOperation(
        'DeploymentAddRevisionModalManualImageQuery',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    act(() => {
      environment.mock.resolve(
        lookup,
        MockPayloadGenerator.generate(lookup, {
          ImagePage: () => ({ items }),
        }),
      );
    });
    return { lookup, findOperation };
  };

  it("adds the revision with the image found among the deployment project's images", async () => {
    const { lookup, findOperation } = await submitImageName(
      'cr.backend.ai/domain-only/python:3.9@aarch64',
      [{ id: 'image-node-id', entityId: IMAGE_ID }],
    );

    expect(lookup.request.variables).toEqual({
      projectId: 'deployment-project-id',
      filter: {
        name: { equals: 'cr.backend.ai/domain-only/python:3.9' },
        architecture: { equals: 'aarch64' },
      },
    });
    await waitFor(() =>
      expect(
        findOperation('DeploymentAddRevisionModalAddModelRevisionMutation')
          ?.request.variables.input,
      ).toMatchObject({ imageId: IMAGE_ID }),
    );
  });

  it('flags a name no image of the project has', async () => {
    const { findOperation } = await submitImageName(
      'cr.backend.ai/stable/missing:1.0',
      [],
    );

    expect(
      await screen.findByText('modelService.ManualImageNotFound'),
    ).toBeInTheDocument();
    expect(
      findOperation('DeploymentAddRevisionModalAddModelRevisionMutation'),
    ).toBeUndefined();
  });
});

describe('DeploymentAddRevisionModal mounts of a loaded revision', () => {
  const MODEL_ID = 'model-folder-id';
  const DATA_ID = 'data-folder-id';

  const mount = (
    vfolderId: string,
    mountDestination: string | null,
    subpath: string | null = null,
  ) => ({
    vfolderId,
    mountDestination,
    subpath,
    mountPermission: 'READ_WRITE',
  });

  beforeEach(() => {
    mockMode = 'custom';
  });
  afterEach(() => {
    mockMode = 'preset';
  });

  const loadRevision = async ({
    mounts,
    fromCurrentRevision = false,
  }: {
    mounts: Array<ReturnType<typeof mount>>;
    fromCurrentRevision?: boolean;
  }) => {
    const user = userEvent.setup();
    const environment: RelayMockEnvironment = createMockEnvironment();
    queueQueryResolvers(environment, {
      JSON: () => ({}),
      Deployment: () => DEPLOYMENT_METADATA,
      ModelDeployment: () => ({
        currentRevision: {
          clusterMode: 'SINGLE_NODE',
          clusterSize: 1,
          resourceSlots: [],
          presetValues: [{ runtimeVariantPresetId: 'param-id', value: '2' }],
          mounts,
          runtimeVariantId: 'runtime-variant-id',
          runtimeVariant: { name: 'vllm', readsVfolderConfigFiles: false },
          modelMountConfig: {
            vfolderId: MODEL_ID,
            vfolder: { entityId: MODEL_ID, name: 'llm' },
            mountDestination: '/models',
            subpath: null,
          },
        },
      }),
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <TestRenderer fromCurrentRevision={fromCurrentRevision} />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    const rowsProbe = await screen.findByTestId('mock-mount-rows');
    if (!fromCurrentRevision) {
      await user.click(
        screen.getByRole('button', {
          name: 'deployment.LoadCurrentRevision',
        }),
      );
    }
    const rows = () =>
      JSON.parse(rowsProbe.textContent ?? '[]') as Array<{
        vfolderId: string;
        name: string;
        mountDestination: string;
        subpath: string;
      }>;
    return { environment, rows };
  };

  const folders = (rows: Array<{ vfolderId: string; subpath: string }>) =>
    rows.map((row) => [row.vfolderId, row.subpath]);

  // A model revision's `mounts` are the extra folders only.
  it.each([
    ['the Load current revision button', false],
    ['adding from a revision', true],
  ])(
    'fills the values of the model revision through %s',
    async (_entry, fromCurrentRevision) => {
      const { rows } = await loadRevision({
        mounts: [
          mount(MODEL_ID, '/home/work/adapters', 'adapters'),
          mount(DATA_ID, '/home/work/data'),
        ],
        fromCurrentRevision,
      });

      await waitFor(() =>
        expect(folders(rows())).toEqual([
          [MODEL_ID, 'adapters'],
          [DATA_ID, ''],
        ]),
      );
      expect(screen.getByTestId('mock-vfolder-select')).toHaveAttribute(
        'data-value',
        MODEL_ID,
      );
      expect(screen.getByTestId('mock-runtime-params').textContent).toContain(
        '{"presetId":"param-id","value":"2"}',
      );
    },
  );

  it('keeps each destination of a folder mounted more than once after the names arrive', async () => {
    const { environment, rows } = await loadRevision({
      mounts: [
        mount(MODEL_ID, '/home/work/llm', 'base'),
        mount(MODEL_ID, '/opt/adapters', 'adapters'),
      ],
    });

    const lookups = await waitFor(() => {
      const operations = environment.mock
        .getAllOperations()
        .filter(
          (operation) =>
            operation.request.node.params.name ===
            'DeploymentAddRevisionModalMountFoldersQuery',
        );
      expect(operations.length).toBeGreaterThan(0);
      return operations;
    });
    await act(async () => {
      lookups.forEach((lookup) =>
        environment.mock.resolve(
          lookup,
          MockPayloadGenerator.generate(lookup, {
            VFolder: () => ({ entityId: MODEL_ID, name: 'llm' }),
          }),
        ),
      );
    });

    await waitFor(() =>
      expect(
        rows().map((row) => [row.name, row.mountDestination, row.subpath]),
      ).toEqual([
        ['llm', '', 'base'],
        ['llm', '/opt/adapters', 'adapters'],
      ]),
    );
  });

  it.each([
    ['a path named after the folder id', `/home/work/${DATA_ID}`, DATA_ID],
    ['no path', null, ''],
    ['the default path', '/home/work/data', ''],
  ])(
    'shows %s as the same mount after the names arrive',
    async (_case, mountDestination, shown) => {
      const { environment, rows } = await loadRevision({
        mounts: [mount(DATA_ID, mountDestination)],
      });

      const lookup = await waitFor(() => {
        const operation = environment.mock
          .getAllOperations()
          .find(
            ({ request }) =>
              request.node.params.name ===
              'DeploymentAddRevisionModalMountFoldersQuery',
          );
        expect(operation).toBeDefined();
        return operation!;
      });
      await act(async () => {
        environment.mock.resolve(
          lookup,
          MockPayloadGenerator.generate(lookup, {
            VFolder: () => ({ entityId: DATA_ID, name: 'data' }),
          }),
        );
      });

      await waitFor(() =>
        expect(rows().map((row) => [row.name, row.mountDestination])).toEqual([
          ['data', shown],
        ]),
      );
    },
  );
});

describe('DeploymentAddRevisionModal sizes of a loaded revision or preset', () => {
  const MiB = 1024 ** 2;

  beforeEach(() => {
    // jsdom has none; the form scrolls to a flagged field.
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    mockMode = 'preset';
  });

  const submitSizes = async (
    source: 'revision' | 'preset',
    memBytes: number,
    shmem: string | undefined,
    accelerators: Array<{ slotName: string; quantity: string }> = [],
    checkForm?: () => void,
  ) => {
    mockMode = source === 'revision' ? 'custom' : 'preset';
    const user = userEvent.setup();
    const loaded = {
      clusterMode: 'SINGLE_NODE',
      clusterSize: 1,
      resourceSlots: [
        { slotName: 'mem', quantity: String(memBytes) },
        ...accelerators,
      ],
      resourceOpts: shmem === undefined ? {} : { shmem },
    };
    const environment: RelayMockEnvironment = createMockEnvironment();
    queueQueryResolvers(environment, {
      JSON: () => ({}),
      Deployment: () => DEPLOYMENT_METADATA,
      ModelDeployment: () => ({
        currentRevision:
          source === 'revision'
            ? { ...loaded, presetValues: [], mounts: [] }
            : null,
      }),
      DeploymentRevisionPresetPage: () => ({ totalCount: 1 }),
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <TestRenderer />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    const findOperation = (name: string) =>
      environment.mock
        .getAllOperations()
        .find((operation) => operation.request.node.params.name === name);
    const resolve = async (name: string, resolvers: object) => {
      const lookup = await waitFor(() => {
        const operation = findOperation(name);
        expect(operation).toBeDefined();
        return operation!;
      });
      await act(async () => {
        environment.mock.resolve(
          lookup,
          MockPayloadGenerator.generate(lookup, resolvers),
        );
      });
    };

    await user.click(await screen.findByTestId('mock-vfolder-select'));
    if (source === 'revision') {
      await user.click(
        screen.getByRole('button', { name: 'deployment.LoadCurrentRevision' }),
      );
    } else {
      await user.click(screen.getByTestId('mock-runtime-variant-select'));
      await user.click(screen.getByTestId('mock-preset-select'));
      await user.click(
        screen.getByRole('radio', { name: 'deployment.CustomMode' }),
      );
      await resolve('DeploymentAddRevisionModalSelectedPresetQuery', {
        JSON: () => ({}),
        DeploymentRevisionPreset: () => ({
          ...loaded,
          environ: {},
          image: null,
        }),
      });
    }
    await user.click(await screen.findByTestId('mock-runtime-variant-select'));
    checkForm?.();
    await user.type(
      screen.getByLabelText('manual-image-name'),
      'cr.backend.ai/stable/python:3.9@aarch64',
    );
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );
    await resolve('DeploymentAddRevisionModalManualImageQuery', {
      ImagePage: () => ({
        items: [
          {
            id: 'image-node-id',
            entityId: '11111111-2222-3333-4444-555555555555',
          },
        ],
      }),
    });
    const mutation = await waitFor(() => {
      const operation = findOperation(
        'DeploymentAddRevisionModalAddModelRevisionMutation',
      );
      expect(operation).toBeDefined();
      return operation!;
    });
    return mutation.request.variables.input;
  };

  it.each([
    ['revision', 100 * MiB, '64m', '64m'],
    ['revision', 8 * 1024 * MiB, '1.5g', '1.5g'],
    ['revision', 512 * MiB, undefined, '64m'],
    // Not a whole number of MiB, and longer than a double prints exactly.
    ['revision', 100000001, '100000001', '95.36743259429931640625m'],
    ['preset', 100 * MiB, '64m', '64m'],
    ['preset', 8 * 1024 * MiB, '1.5g', '1.5g'],
    ['preset', 512 * MiB, undefined, '64m'],
  ] as const)(
    'sends the sizes of a %s unrounded (mem %s, shmem %s)',
    async (source, memBytes, shmem, sentShmem) => {
      const input = await submitSizes(source, memBytes, shmem);

      expect(input.resourceSlots).toContainEqual({
        slotName: 'mem',
        quantity: String(memBytes),
      });
      expect(input.resourceOpts).toEqual({ shmem: sentShmem });
    },
  );

  it.each([
    ['revision', 'cuda.mem', '17179869184', '16'],
    ['preset', 'cuda.mem', '17179869184', '16'],
    ['revision', 'cuda.device', '2', '2'],
    ['preset', 'cuda.shares', '2.5', '2.5'],
  ] as const)(
    'loads a %s with %s %s as %s and sends it back',
    async (source, slotName, quantity, shown) => {
      const accelerator = { slotName, quantity };
      const input = await submitSizes(
        source,
        1024 * MiB,
        '64m',
        [accelerator],
        () =>
          expect(screen.getByLabelText('resource-accelerator')).toHaveValue(
            shown,
          ),
      );

      expect(input.resourceSlots).toContainEqual(accelerator);
    },
  );
});
