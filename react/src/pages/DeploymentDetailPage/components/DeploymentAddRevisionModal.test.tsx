/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import type { DeploymentAddRevisionModalPresetCountQuery } from '../../../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql';
import type { DeploymentAddRevisionModalTestQuery } from '../../../__generated__/DeploymentAddRevisionModalTestQuery.graphql';
import { BAIApp } from '../../../app-shim';
import type { RevisionSettingGroup } from '../helper/revisionSettingsDiff';
import DeploymentAddRevisionModal, {
  DeploymentAddRevisionQuery,
  definitionPathToSubmit,
  prefillDefinitionPath,
  toImageFullName,
} from './DeploymentAddRevisionModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { convertToBinaryUnit } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  loadQuery,
  type PreloadedQuery,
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

vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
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
vi.mock('../../../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
  };
});

// Mode is user-persisted; tests pin it per scenario.
let mockMode: 'preset' | 'custom' = 'preset';
vi.mock('../../../hooks/useBAISetting', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/useBAISetting')>();
  return {
    ...originalModule,
    useBAISettingUserState: (key: string) => {
      if (key === 'deploymentRevisionCreationMode') {
        return [mockMode, vi.fn()];
      }
      throw new Error(`Unexpected setting key in test: ${key}`);
    },
  };
});

// The review labels accelerator slots from the manager's slot list.
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
}));

vi.mock('../../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    open: vi.fn(),
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

// The resource form's own project contract is covered by
// ResourceAllocationFormItems.contract.test.tsx; here a probe surfaces the
// project the modal hands down and registers the fields the submit reads.
vi.mock(
  '../../../components/SessionFormItems/ResourceAllocationFormItems',
  async () => {
    const React = await import('react');
    const { Form } = await import('../../../form-engine');
    const NoInput = () => null;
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
          ['resource', 'cluster_mode', 'cluster_size'].map((name) =>
            React.createElement(
              Form.Item,
              { key: name, name, noStyle: true },
              React.createElement(NoInput),
            ),
          ),
        ),
      RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: {},
      AUTOMATIC_DEFAULT_SHMEM: '64m',
    };
  },
);

let mockRouteScope: 'project' | 'projectAdmin' | 'admin' = 'project';
vi.mock('../../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => mockRouteScope,
}));

// In-modal folder creation must target the deployment's project as well.
vi.mock('../../../components/FolderCreateModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement(
        'div',
        {
          'data-testid': 'mock-folder-create-modal',
          'data-project-id': props.project?.id ?? '',
          'data-show-project-select': String(!!props.showProjectSelect),
          'data-project-select-tooltip': props.projectSelectTooltip ?? '',
        },
        props.open
          ? React.createElement(
              'button',
              {
                type: 'button',
                onClick: () =>
                  props.onRequestClose({
                    entityId: '0b1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d',
                    metadata: { name: 'fresh-model-folder' },
                  }),
              },
              'mock-create-folder',
            )
          : null,
      ),
  };
});

// Heavy, contract-irrelevant children. The image picker stand-in registers
// its fields and resolves the chosen version to an image id, as the real one does.
vi.mock('../../../components/ImageEnvironmentSelectFormItems', async () => {
  const React = await import('react');
  const { Form } = await import('../../../form-engine');
  const NoInput = () => null;
  const ManualImageInput = (props: any) =>
    React.createElement('input', {
      'aria-label': 'session.launcher.ManualImageName',
      'data-uic-field-id': props['data-uic-field-id'],
      value: props.value ?? '',
      onChange: (event: any) => props.onChange?.(event.target.value),
    });
  const MockImageEnvironmentSelectFormItems = () => {
    const form = Form.useFormInstance();
    const version = Form.useWatch(['environments', 'version']);
    React.useEffect(() => {
      if (version) {
        form.setFieldValue(['environments', 'image'], {
          id: '5d2f4a8e-3c1b-4e7f-9a6d-2b8c0e1f4a37',
        });
      }
    }, [form, version]);
    return React.createElement(
      React.Fragment,
      null,
      React.createElement(
        Form.Item,
        { name: ['environments', 'version'], noStyle: true },
        React.createElement(NoInput),
      ),
      React.createElement(
        Form.Item,
        { name: ['environments', 'image'], noStyle: true },
        React.createElement(NoInput),
      ),
      React.createElement(
        Form.Item,
        { name: ['environments', 'manual'], noStyle: true },
        React.createElement(ManualImageInput),
      ),
    );
  };
  return { default: MockImageEnvironmentSelectFormItems };
});
const runtimeSection = vi.hoisted(() => ({ reports: true }));
vi.mock('./RuntimeParameterFormSection', async () => {
  const { useEffect } = await import('react');
  // Reports a runtime without parameters, as the section does once it loads.
  const MockRuntimeParameterFormSection = ({
    onGroupsLoaded,
  }: {
    onGroupsLoaded?: (groups: null) => void;
  }) => {
    useEffect(() => {
      if (runtimeSection.reports) onGroupsLoaded?.(null);
    }, [onGroupsLoaded]);
    return null;
  };
  return {
    default: MockRuntimeParameterFormSection,
    RUNTIME_PARAMS_NAMESPACE: 'runtimeParams',
  };
});
vi.mock('../../SessionLauncherPage/components/EnvVarFormList', () => ({
  default: () => null,
}));
vi.mock('../../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({ personalProject: null }),
}));
vi.mock('../../SessionLauncherPage/hooks/useMountableStorageHosts', () => ({
  useMountableStorageHosts: () => [],
}));
vi.mock('../../../components/DeploymentPresetDetailModal', () => ({
  default: () => null,
}));

let presetSelectMounts = 0;

// The model-folder picker is the probe for the folder-picker side of the
// contract: it surfaces the project its `scope` reads.
// jsdom matches no media query; the editor's rail shows from `md` up.
const viewport = vi.hoisted(() => ({ md: true }));
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    useBAIBreakpoint: () => ({
      xs: !viewport.md,
      sm: true,
      md: viewport.md,
      lg: viewport.md,
      xl: false,
      xxl: false,
    }),
    BAIVFolderMountConfigInput: () => null,
    useSuspendedAutoMountedVFolders: () => ({
      autoMountedFolders: [],
      refetch: () => {},
    }),
    BAIScopedVFolderSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-vfolder-select',
          'data-scope-project-id': props.scope?.project?.[0]?.value ?? '',
          disabled: props.isDisabled ?? props.disabled,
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
          'data-description': props.description ?? '',
          'data-mount-id': String(mountId.current),
          disabled: props.isDisabled ?? false,
          type: 'button',
        },
        'select-preset',
      );
    },
    BAIRuntimeVariantSelect: () => null,
  };
});

type DeploymentMetadataMock = {
  resourceGroupName: string;
  projectId: string;
  projectV2: { basicInfo: { name: string } } | null;
};

interface TestRendererProps {
  queryRef: PreloadedQuery<DeploymentAddRevisionModalPresetCountQuery>;
  /** Opens the settings editor on the deployment's current revision. */
  editsCurrentRevision?: boolean;
  initialGroup?: RevisionSettingGroup;
  onRequestClose: () => void;
}

const TestRenderer: React.FC<TestRendererProps> = ({
  queryRef,
  editsCurrentRevision,
  initialGroup,
  onRequestClose,
}) => {
  const data = useLazyLoadQuery<DeploymentAddRevisionModalTestQuery>(
    graphql`
      query DeploymentAddRevisionModalTestQuery($id: ID!)
      @relay_test_operation {
        deployment(id: $id) {
          ...DeploymentAddRevisionModal_deployment
          currentRevision {
            ...DeploymentAddRevisionModal_revisionSource
          }
        }
      }
    `,
    { id: 'test-deployment-id' },
  );
  if (!data.deployment) return null;
  return (
    <DeploymentAddRevisionModal
      open
      deploymentFrgmt={data.deployment}
      queryRef={queryRef}
      sourceRevisionFrgmt={
        editsCurrentRevision ? data.deployment.currentRevision : null
      }
      initialGroup={initialGroup}
      onRequestClose={onRequestClose}
    />
  );
};

const renderModal = (
  metadata: DeploymentMetadataMock,
  {
    sourceRevision,
    initialGroup,
    presetCount = 3,
  }: {
    /** The current revision, opened in the settings editor. */
    sourceRevision?: object;
    initialGroup?: RevisionSettingGroup;
    presetCount?: number | null;
  } = {},
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const queryClient = new QueryClient();
  const onRequestClose = vi.fn();
  const queryRef = loadQuery<DeploymentAddRevisionModalPresetCountQuery>(
    environment,
    DeploymentAddRevisionQuery,
    {},
  );
  environment.mock.resolveMostRecentOperation({
    data: {
      deploymentRevisionPresets:
        presetCount === null ? null : { count: presetCount },
    },
  });
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeploymentMetadata: () => metadata,
      // Without a source revision there is no current revision either, which
      // keeps the "Load current revision" path quiet.
      ModelDeployment: () => (sourceRevision ? {} : { currentRevision: null }),
      ModelRevision: () => sourceRevision ?? {},
    }),
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <BAIApp>
          <Suspense fallback={null}>
            <TestRenderer
              queryRef={queryRef}
              editsCurrentRevision={!!sourceRevision}
              initialGroup={initialGroup}
              onRequestClose={onRequestClose}
            />
          </Suspense>
        </BAIApp>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment, onRequestClose };
};

const DEPLOYMENT_METADATA: DeploymentMetadataMock = {
  resourceGroupName: 'deployment-rg',
  projectId: 'deployment-project-id',
  projectV2: { basicInfo: { name: 'deployment-project-name' } },
};

// jsdom has no scrollIntoView; a test that shows a field stubs it.
const originalScrollIntoView = Element.prototype.scrollIntoView;
afterEach(() => {
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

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
      resourceGroupName: 'deployment-rg',
      projectId: 'deployment-project-id',
      // No projectV2 → the project name is unresolvable.
      projectV2: null,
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
        canonicalName: 'cr.backend.ai/stable/python:3.9-ubuntu20.04',
        architecture: 'x86_64',
      }),
    ).toBe('cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64');
  });

  it('falls back to the canonical name when no architecture is known', () => {
    expect(
      toImageFullName({ canonicalName: 'cr.backend.ai/stable/python:3.9' }),
    ).toBe('cr.backend.ai/stable/python:3.9');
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

describe('DeploymentAddRevisionModal without presets (#12566)', () => {
  it('shows the alert instead of the preset form and blocks submission', async () => {
    renderModal(DEPLOYMENT_METADATA, { presetCount: 0 });

    expect(
      await screen.findByText('deployment.NoPresetsAvailable'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('mock-preset-select')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('DeploymentAddRevisionModal with an unreadable preset count (#12566)', () => {
  it('says the presets failed to load and keeps the preset form', async () => {
    renderModal(DEPLOYMENT_METADATA, { presetCount: null });

    expect(
      await screen.findByText('deployment.PresetsLoadFailed'),
    ).toBeInTheDocument();
    expect(await screen.findByTestId('mock-preset-select')).toBeInTheDocument();
  });
});

describe('DeploymentAddRevisionModal preset select (FR-3346)', () => {
  it('serves both model sources from one select, scoped by the chosen source', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA);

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

const MODEL_FOLDER_UUID = '8a3c1f52-1b2d-4e5f-9a8b-7c6d5e4f3a21';

const SOURCE_REVISION = {
  id: 'TW9kZWxSZXZpc2lvbjpyZXZpc2lvbi0z',
  revisionNumber: 3,
  revisionPresetId: null,
  revisionPreset: null,
  clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
  resourceConfig: { resourceOpts: { entries: [] } },
  resourceSlots: [
    { slotName: 'cpu', quantity: '2' },
    { slotName: 'mem', quantity: '4294967296' },
  ],
  extraMounts: [],
  modelRuntimeConfig: {
    runtimeVariantId: '0c9e7d6a-5b4f-4e3d-8c2b-1a0f9e8d7c6b',
    runtimeVariant: { name: 'vllm', readsVfolderConfigFiles: false },
    environ: { entries: [] },
    runtimeVariantPresetValues: [],
  },
  modelMountConfig: {
    vfolderId: MODEL_FOLDER_UUID,
    vfolder: {
      id: 'VmlydHVhbEZvbGRlck5vZGU6OGEzYzFmNTItMWIyZC00ZTVmLTlhOGItN2M2ZDVlNGYzYTIx',
      name: 'llama',
    },
    mountDestination: '/models',
    definitionPath: null,
    subpath: null,
  },
  modelDefinition: {
    models: [
      {
        name: 'llama',
        modelPath: '/models',
        service: {
          command: null,
          shell: null,
          startCommand: null,
          port: 8000,
          preStartActions: [],
          healthCheck: null,
        },
      },
    ],
  },
  imageV2: {
    id: 'SW1hZ2VWMjo1ZDJmNGE4ZS0zYzFiLTRlN2YtOWE2ZC0yYjhjMGUxZjRhMzc=',
    identity: {
      canonicalName: 'cr.backend.ai/stable/vllm:0.9',
      architecture: 'x86_64',
    },
  },
};

const navItem = (label: string) =>
  within(
    screen.getByRole('navigation', {
      name: 'deployment.editSettings.SettingSections',
    }),
  ).getByText(label);

describe('DeploymentAddRevisionModal settings editor (#12032)', () => {
  it('lays the advanced form out by group with a review when the Add Revision modal goes full screen', async () => {
    mockMode = 'custom';
    renderModal(DEPLOYMENT_METADATA);
    const windowedForm = await screen.findByTestId(
      'mock-resource-allocation-form',
    );
    expect(
      screen.queryByRole('navigation', {
        name: 'deployment.editSettings.SettingSections',
      }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /fullscreen/i }));

    // The form is not remounted, so what its sections hold in state (typed
    // runtime parameters) survives the switch.
    expect(screen.getByTestId('mock-resource-allocation-form')).toBe(
      windowedForm,
    );

    expect(
      navItem('deployment.step.ModelAndRuntime').closest('[aria-current]'),
    ).not.toBeNull();
    expect(
      screen.getByTestId('mock-resource-allocation-form'),
    ).not.toBeVisible();
    // A new revision keeps its "apply after adding" choice.
    expect(screen.getByText('deployment.AutoApply')).toBeInTheDocument();
  });

  it('opens on the group it was asked for', async () => {
    renderModal(DEPLOYMENT_METADATA, {
      sourceRevision: SOURCE_REVISION,
      initialGroup: 'environmentAndResources',
    });

    expect(
      await screen.findByTestId('mock-resource-allocation-form'),
    ).toBeVisible();
    expect(
      screen.getByRole('textbox', {
        name: 'modelService.ModelMountDestination',
        hidden: true,
      }),
    ).not.toBeVisible();
    expect(
      navItem('deployment.revisionSettings.EnvironmentAndResources').closest(
        '[aria-current]',
      ),
    ).not.toBeNull();
    // The editor applies what it reviewed, so it has no "apply after adding" choice.
    expect(screen.queryByText('deployment.AutoApply')).not.toBeInTheDocument();
  });

  it('counts the changed settings per group and shows them in the review', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, { sourceRevision: SOURCE_REVISION });

    const mountDestination = await screen.findByRole('textbox', {
      name: 'modelService.ModelMountDestination',
    });
    await waitFor(() => expect(mountDestination).toHaveValue('/models'));
    await user.clear(mountDestination);
    await user.type(mountDestination, '/data');

    const modelGroupItem = navItem('deployment.step.ModelAndRuntime');
    await waitFor(() =>
      expect(modelGroupItem.closest('li') ?? modelGroupItem).toHaveTextContent(
        /1/,
      ),
    );

    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
    );
    const table = await screen.findByRole('table');
    expect(
      within(table).getByText('modelService.ModelMountDestination'),
    ).toBeInTheDocument();
    expect(within(table).getByText('/models')).toBeInTheDocument();
    expect(within(table).getByText('/data')).toBeInTheDocument();
    // Only the changed setting is listed until unchanged ones are asked for.
    expect(within(table).queryByText('llama')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('switch', { name: 'deployment.CompareShowUnchanged' }),
    );
    expect(
      (await within(screen.getByRole('table')).findAllByText('llama')).length,
    ).toBeGreaterThan(0);
  });

  it('keeps Apply disabled while nothing changed', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, { sourceRevision: SOURCE_REVISION });

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.nav.SkipToReview',
      }),
    );
    expect(
      await screen.findByText('deployment.CompareNoDifferences'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'deployment.editSettings.ApplyAsNewRevision',
      }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('lists the settings that block Apply and jumps to one with Fix', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, {
      // A revision whose model folder is gone leaves the required field empty.
      sourceRevision: {
        ...SOURCE_REVISION,
        modelMountConfig: {
          ...SOURCE_REVISION.modelMountConfig,
          vfolderId: null,
          vfolder: null,
        },
      },
      initialGroup: 'healthCheckAndAdvanced',
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.nav.SkipToReview',
      }),
    );
    expect(
      await screen.findByText('deployment.editSettings.BlockingIssues'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'deployment.editSettings.ApplyAsNewRevision',
      }),
    ).toHaveAttribute('aria-disabled', 'true');

    await user.click(
      screen.getByRole('button', { name: 'deployment.editSettings.Fix' }),
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(
      navItem('deployment.step.ModelAndRuntime').closest('[aria-current]'),
    ).not.toBeNull();
    expect(
      screen.getByRole('textbox', {
        name: 'modelService.ModelMountDestination',
      }),
    ).toBeVisible();
  });

  it("focuses a changed setting's field from its review row", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, {
      sourceRevision: SOURCE_REVISION,
    });

    const mountDestination = await screen.findByRole('textbox', {
      name: 'modelService.ModelMountDestination',
    });
    await waitFor(() => expect(mountDestination).toHaveValue('/models'));
    await user.clear(mountDestination);
    await user.type(mountDestination, '/data');
    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.Next' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
    );
    const table = await screen.findByRole('table');
    await user.click(
      within(table).getByRole('button', { name: 'button.Edit' }),
    );

    expect(
      navItem('deployment.step.ModelAndRuntime').closest('[aria-current]'),
    ).not.toBeNull();
    await waitFor(() => expect(mountDestination).toHaveFocus());
  });

  it("focuses the manual image name from the image's review row when one is typed", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, {
      sourceRevision: SOURCE_REVISION,
    });

    const manualImage = await screen.findByRole('textbox', {
      name: 'session.launcher.ManualImageName',
    });
    await user.type(manualImage, 'cr.backend.ai/stable/vllm:0.10');
    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
    );
    const table = await screen.findByRole('table');
    const imageRow = within(table)
      .getByText('cr.backend.ai/stable/vllm:0.10')
      .closest('tr') as HTMLElement;
    expect(within(imageRow).getByText('deployment.Image')).toBeInTheDocument();
    await user.click(
      within(imageRow).getByRole('button', { name: 'button.Edit' }),
    );

    expect(
      navItem('deployment.step.ModelAndRuntime').closest('[aria-current]'),
    ).not.toBeNull();
    await waitFor(() => expect(manualImage).toHaveFocus());
  });

  it('drills down from the section list to a section below `md`, keeping the form values', async () => {
    viewport.md = false;
    try {
      const user = userEvent.setup();
      renderModal(DEPLOYMENT_METADATA, { sourceRevision: SOURCE_REVISION });
      const mountDestination = await screen.findByRole('textbox', {
        name: 'modelService.ModelMountDestination',
      });
      await waitFor(() => expect(mountDestination).toHaveValue('/models'));
      await user.clear(mountDestination);
      await user.type(mountDestination, '/data');

      // The pane names its section beside a back button; the list is not shown.
      expect(
        screen.queryByRole('navigation', {
          name: 'deployment.editSettings.SettingSections',
        }),
      ).not.toBeInTheDocument();
      await user.click(
        screen.getByRole('button', { name: 'webui.menu.GoBack' }),
      );

      // A footer step button leaves the list for the step it goes to.
      await user.click(
        screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
      );
      expect(
        screen.queryByRole('navigation', {
          name: 'deployment.editSettings.SettingSections',
        }),
      ).not.toBeInTheDocument();
      expect(await screen.findByText('/data')).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: 'webui.menu.GoBack' }),
      );
      await user.click(navItem('deployment.step.ModelAndRuntime'));
      expect(
        screen.getByRole('textbox', {
          name: 'modelService.ModelMountDestination',
        }),
      ).toBeVisible();
    } finally {
      viewport.md = true;
    }
  });

  it('names a model folder created from the editor in the review', async () => {
    const user = userEvent.setup();
    renderModal(DEPLOYMENT_METADATA, { sourceRevision: SOURCE_REVISION });
    const mountDestination = await screen.findByRole('textbox', {
      name: 'modelService.ModelMountDestination',
    });
    await waitFor(() => expect(mountDestination).toHaveValue('/models'));

    await user.click(
      screen.getByRole('button', { name: 'data.CreateANewStorageFolder' }),
    );
    await user.click(await screen.findByText('mock-create-folder'));
    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
    );

    const table = await screen.findByRole('table');
    expect(within(table).getByText('fresh-model-folder')).toBeInTheDocument();
    expect(
      within(table).queryByText(/0b1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d/),
    ).not.toBeInTheDocument();
  });

  it('keeps Apply disabled until the runtime parameters have loaded', async () => {
    runtimeSection.reports = false;
    try {
      const user = userEvent.setup();
      renderModal(DEPLOYMENT_METADATA, { sourceRevision: SOURCE_REVISION });

      const mountDestination = await screen.findByRole('textbox', {
        name: 'modelService.ModelMountDestination',
      });
      await waitFor(() => expect(mountDestination).toHaveValue('/models'));
      await user.clear(mountDestination);
      await user.type(mountDestination, '/data');
      await user.click(
        screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
      );
      await screen.findByText('/data');
      expect(
        screen.getByRole('button', {
          name: 'deployment.editSettings.ApplyAsNewRevision',
        }),
      ).toHaveAttribute('aria-disabled', 'true');
    } finally {
      runtimeSection.reports = true;
    }
  });

  it('applies the new revision right away', async () => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderModal(DEPLOYMENT_METADATA, {
      sourceRevision: SOURCE_REVISION,
    });

    const mountDestination = await screen.findByRole('textbox', {
      name: 'modelService.ModelMountDestination',
    });
    await waitFor(() => expect(mountDestination).toHaveValue('/models'));
    await user.clear(mountDestination);
    await user.type(mountDestination, '/data');
    await user.click(
      screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
    );
    const apply = screen.getByRole('button', {
      name: 'deployment.editSettings.ApplyAsNewRevision',
    });
    await waitFor(() => expect(apply).not.toHaveAttribute('aria-disabled'));
    await user.click(apply);

    const mutation = await waitFor(() => {
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.node.params.name).toBe(
        'DeploymentAddRevisionModalAddMutation',
      );
      return operation;
    });
    expect(mutation.request.variables.input).toMatchObject({
      modelMountConfig: { mountDestination: '/data' },
      options: { autoActivate: true },
    });
    act(() => {
      environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await waitFor(() =>
      expect(onRequestClose).toHaveBeenCalledWith(true, expect.anything()),
    );
  });

  describe('submits an untouched size exactly as the revision holds it', () => {
    // Changes one unrelated setting, checks the review lists only it, applies,
    // and returns the resources the new revision is created with.
    const applyUnrelatedChange = async (sourceRevision: object) => {
      const user = userEvent.setup();
      const { environment } = renderModal(DEPLOYMENT_METADATA, {
        sourceRevision,
      });
      const mountDestination = await screen.findByRole('textbox', {
        name: 'modelService.ModelMountDestination',
      });
      await waitFor(() => expect(mountDestination).toHaveValue('/models'));
      await user.clear(mountDestination);
      await user.type(mountDestination, '/data');
      await user.click(
        screen.getByRole('button', { name: 'deployment.nav.SkipToReview' }),
      );
      const table = await screen.findByRole('table');
      expect(
        within(table).queryByText('resourcePreset.SharedMemory'),
      ).not.toBeInTheDocument();
      expect(
        within(table).queryByText('session.launcher.Memory'),
      ).not.toBeInTheDocument();
      const apply = screen.getByRole('button', {
        name: 'deployment.editSettings.ApplyAsNewRevision',
      });
      await waitFor(() => expect(apply).not.toHaveAttribute('aria-disabled'));
      await user.click(apply);
      const mutation = await waitFor(() => {
        const operation = environment.mock.getMostRecentOperation();
        expect(operation.request.node.params.name).toBe(
          'DeploymentAddRevisionModalAddMutation',
        );
        return operation;
      });
      return mutation.request.variables.input.resourceConfig as {
        resourceSlots: {
          entries: { resourceType: string; quantity: string }[];
        };
        resourceOpts: { entries: { name: string; value: string }[] } | null;
      };
    };
    const bytesOf = (size: string | undefined) =>
      convertToBinaryUnit(size, '')?.number;

    it('keeps a 64m shared memory', async () => {
      const resourceConfig = await applyUnrelatedChange({
        ...SOURCE_REVISION,
        resourceConfig: {
          resourceOpts: { entries: [{ name: 'shmem', value: '64m' }] },
        },
      });
      const shmem = resourceConfig.resourceOpts?.entries.find(
        (entry) => entry.name === 'shmem',
      )?.value;
      expect(bytesOf(shmem)).toBe(64 * 1024 ** 2);
    });

    it('keeps a resource option the form has no field for', async () => {
      const resourceConfig = await applyUnrelatedChange({
        ...SOURCE_REVISION,
        resourceConfig: {
          resourceOpts: {
            entries: [
              { name: 'shmem', value: '64m' },
              { name: 'hugepages', value: '2g' },
            ],
          },
        },
      });
      expect(resourceConfig.resourceOpts?.entries).toContainEqual({
        name: 'hugepages',
        value: '2g',
      });
    });

    it('keeps an accelerator slot beside the one the form shows', async () => {
      const resourceConfig = await applyUnrelatedChange({
        ...SOURCE_REVISION,
        resourceSlots: [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: '4294967296' },
          { slotName: 'cuda.device', quantity: '1' },
          { slotName: 'npu.device', quantity: '2' },
        ],
      });
      expect(resourceConfig.resourceSlots.entries).toContainEqual({
        resourceType: 'npu.device',
        quantity: '2',
      });
    });

    it('keeps a memory that is not a round number of GiB', async () => {
      const resourceConfig = await applyUnrelatedChange({
        ...SOURCE_REVISION,
        resourceSlots: [
          { slotName: 'cpu', quantity: '2' },
          // 1100 MiB is 1.07421875 GiB, which two decimals would round.
          { slotName: 'mem', quantity: String(1100 * 1024 ** 2) },
        ],
      });
      const mem = resourceConfig.resourceSlots.entries.find(
        (entry) => entry.resourceType === 'mem',
      )?.quantity;
      expect(bytesOf(mem)).toBe(1100 * 1024 ** 2);
    });
  });

  it('asks before closing with unsaved changes', async () => {
    const user = userEvent.setup();
    const { onRequestClose } = renderModal(DEPLOYMENT_METADATA, {
      sourceRevision: SOURCE_REVISION,
    });

    const mountDestination = await screen.findByRole('textbox', {
      name: 'modelService.ModelMountDestination',
    });
    await waitFor(() => expect(mountDestination).toHaveValue('/models'));
    await user.type(mountDestination, '/v2');
    await waitFor(() =>
      expect(
        navItem('deployment.editSettings.ReviewAndApply').closest('li') ??
          navItem('deployment.editSettings.ReviewAndApply'),
      ).toHaveTextContent(/1/),
    );
    await user.click(screen.getByRole('button', { name: /close/i }));

    expect(
      await screen.findByText('deployment.editSettings.DiscardChanges'),
    ).toBeInTheDocument();
    expect(onRequestClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'button.Discard' }));
    await waitFor(() => expect(onRequestClose).toHaveBeenCalled());
  });
});
