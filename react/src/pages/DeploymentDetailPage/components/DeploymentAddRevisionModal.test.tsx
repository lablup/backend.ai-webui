/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import type { DeploymentAddRevisionModalPresetCountQuery } from '../../../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql';
import type { DeploymentAddRevisionModalTestQuery } from '../../../__generated__/DeploymentAddRevisionModalTestQuery.graphql';
import DeploymentAddRevisionModal, {
  DeploymentAddRevisionQuery,
  definitionPathToSubmit,
  prefillDefinitionPath,
  toImageFullName,
} from './DeploymentAddRevisionModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

vi.mock('../../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    open: vi.fn(),
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

// The resource form's own project contract is covered by
// ResourceAllocationFormItems.contract.test.tsx; here a probe surfaces the
// project the modal hands down.
vi.mock(
  '../../../components/SessionFormItems/ResourceAllocationFormItems',
  async () => {
    const React = await import('react');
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
      React.createElement('div', {
        'data-testid': 'mock-folder-create-modal',
        'data-project-id': props.project?.id ?? '',
        'data-show-project-select': String(!!props.showProjectSelect),
        'data-project-select-tooltip': props.projectSelectTooltip ?? '',
      }),
  };
});

// Heavy, contract-irrelevant children.
vi.mock('../../../components/ImageEnvironmentSelectFormItems', () => ({
  default: () => null,
}));
vi.mock('./RuntimeParameterFormSection', () => ({
  default: () => null,
  RUNTIME_PARAMS_NAMESPACE: 'runtimeParams',
}));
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
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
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

const TestRenderer: React.FC<{
  queryRef: PreloadedQuery<DeploymentAddRevisionModalPresetCountQuery>;
}> = ({ queryRef }) => {
  const data = useLazyLoadQuery<DeploymentAddRevisionModalTestQuery>(
    graphql`
      query DeploymentAddRevisionModalTestQuery($id: ID!)
      @relay_test_operation {
        deployment(id: $id) {
          ...DeploymentAddRevisionModal_deployment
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
      onRequestClose={vi.fn()}
    />
  );
};

const renderModal = (
  metadata: DeploymentMetadataMock,
  { presetCount = 3 }: { presetCount?: number | null } = {},
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const queryClient = new QueryClient();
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
      // Keep the "Load current revision" path quiet: no current revision.
      ModelDeployment: () => ({ currentRevision: null }),
    }),
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <>
          <Suspense fallback={null}>
            <TestRenderer queryRef={queryRef} />
          </Suspense>
        </>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment };
};

const DEPLOYMENT_METADATA: DeploymentMetadataMock = {
  resourceGroupName: 'deployment-rg',
  projectId: 'deployment-project-id',
  projectV2: { basicInfo: { name: 'deployment-project-name' } },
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
