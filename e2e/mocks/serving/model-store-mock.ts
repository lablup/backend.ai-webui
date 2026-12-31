/**
 * Mock responses for ModelStore GraphQL operations.
 *
 * Provides model card data variants:
 *   - Multi-preset model card (2 presets, 2 runtime variants)
 *   - No-preset model card (0 available presets)
 *   - Single-preset model card (1 preset, for auto-deploy scenario)
 *
 * Also provides:
 *   - ModelCardDeployModalResourceGroupsQuery mock (resource groups of the project)
 *   - ModelCardDeployModalResourceGroupsQuery single-RG variant (for auto-deploy)
 *   - ModelCardDeployModalMutation mock
 */

// ─────────────────────────────────────────────────────────────────────────────
// Model card IDs
// ─────────────────────────────────────────────────────────────────────────────

// Proper UUIDs: the card's `entityId` goes into `?modelCard=`, and the page
// only hands a valid UUID to ModelCardDrawer's lazy query.
const MOCK_MODEL_CARD_WITH_PRESETS_UUID =
  '00000000-0000-0000-0000-000000000001';
const MOCK_MODEL_CARD_NO_PRESETS_UUID = '00000000-0000-0000-0000-000000000002';
const MOCK_MODEL_CARD_SINGLE_PRESET_UUID =
  '00000000-0000-0000-0000-000000000003';
export const MOCK_MODEL_CARD_WITH_PRESETS_ID = btoa(
  `ModelCard:${MOCK_MODEL_CARD_WITH_PRESETS_UUID}`,
);
export const MOCK_MODEL_CARD_NO_PRESETS_ID = btoa(
  `ModelCard:${MOCK_MODEL_CARD_NO_PRESETS_UUID}`,
);
export const MOCK_MODEL_CARD_SINGLE_PRESET_ID = btoa(
  `ModelCard:${MOCK_MODEL_CARD_SINGLE_PRESET_UUID}`,
);

const MOCK_VFOLDER_UUID = '00000000-0000-0000-0000-000000000010';
const MOCK_VFOLDER_ID = btoa(`VFolder:${MOCK_VFOLDER_UUID}`);

export const MOCK_DEPLOYMENT_ID = 'deploy-uuid-001';

// ─────────────────────────────────────────────────────────────────────────────
// Runtime variant local IDs (used as runtimeVariantId in presets)
// ─────────────────────────────────────────────────────────────────────────────

const RUNTIME_VARIANT_VLLM_LOCAL_ID = 'runtime-variant-uuid-011';
const RUNTIME_VARIANT_TGI_LOCAL_ID = 'runtime-variant-uuid-012';

// ─────────────────────────────────────────────────────────────────────────────
// Shared metadata for all mock model cards
// ─────────────────────────────────────────────────────────────────────────────

const BASE_CARD_FIELDS = {
  title: 'Mock LLM Model',
  author: 'MockOrg',
  description: 'A mock large language model for testing.',
  task: 'text-generation',
  category: 'nlp',
  architecture: 'transformer',
  framework: ['pytorch', 'transformers'],
  label: ['llm', 'mock'],
  license: 'Apache-2.0',
  modelVersion: '1.0',
};

const BASE_RESOURCE_REQUIREMENTS = [
  { slotName: 'cpu', minQuantity: '4' },
  { slotName: 'mem', minQuantity: '8589934592' },
  { slotName: 'cuda.device', minQuantity: '1' },
];

const BASE_VFOLDER = {
  id: MOCK_VFOLDER_ID,
  entityId: MOCK_VFOLDER_UUID,
  name: 'mock-model-store-folder',
};

// ─────────────────────────────────────────────────────────────────────────────
// Individual model card definitions
// ─────────────────────────────────────────────────────────────────────────────

const MULTI_PRESET_ITEMS = [
  {
    id: btoa('DeploymentRevisionPreset:preset-uuid-011'),
    entityId: 'preset-uuid-011',
    name: 'gpu-small',
    runtimeVariantId: RUNTIME_VARIANT_VLLM_LOCAL_ID,
  },
  {
    id: btoa('DeploymentRevisionPreset:preset-uuid-012'),
    entityId: 'preset-uuid-012',
    name: 'gpu-medium',
    runtimeVariantId: RUNTIME_VARIANT_TGI_LOCAL_ID,
  },
];

export const MOCK_MODEL_CARD_WITH_MULTI_PRESETS = {
  __typename: 'ModelCard',
  id: MOCK_MODEL_CARD_WITH_PRESETS_ID,
  entityId: MOCK_MODEL_CARD_WITH_PRESETS_UUID,
  name: 'mock-llm-model',
  ...BASE_CARD_FIELDS,
  resourceRequirements: BASE_RESOURCE_REQUIREMENTS,
  readme: '# Mock LLM Model\n\nA mock model for E2E testing.',
  createdAt: '2026-01-01T00:00:00+00:00',
  updatedAt: null,
  vfolderId: MOCK_VFOLDER_UUID,
  vfolder: BASE_VFOLDER,
  availablePresets: {
    totalCount: 2,
    items: MULTI_PRESET_ITEMS,
  },
};

export const MOCK_MODEL_CARD_NO_PRESETS = {
  ...MOCK_MODEL_CARD_WITH_MULTI_PRESETS,
  id: MOCK_MODEL_CARD_NO_PRESETS_ID,
  entityId: MOCK_MODEL_CARD_NO_PRESETS_UUID,
  name: 'mock-no-preset-model',
  title: 'Mock No-Preset Model',
  availablePresets: {
    totalCount: 0,
    items: [],
  },
};

export const MOCK_MODEL_CARD_SINGLE_PRESET = {
  ...MOCK_MODEL_CARD_WITH_MULTI_PRESETS,
  id: MOCK_MODEL_CARD_SINGLE_PRESET_ID,
  entityId: MOCK_MODEL_CARD_SINGLE_PRESET_UUID,
  name: 'mock-single-preset-model',
  title: 'Mock Single-Preset Model',
  availablePresets: {
    totalCount: 1,
    items: [
      {
        id: btoa('DeploymentRevisionPreset:preset-uuid-021'),
        entityId: 'preset-uuid-021',
        name: 'gpu-small',
        runtimeVariantId: RUNTIME_VARIANT_VLLM_LOCAL_ID,
      },
    ],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// ModelStoreListPageV2Query mock factory functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a model card list with a single model card that has multiple presets
 * (2 presets across 2 runtime variants). Used for Groups A and C scenarios.
 */
export function modelStoreListWithMultiPresetsMock() {
  return () => ({
    scopedModelCards: {
      totalCount: 1,
      items: [MOCK_MODEL_CARD_WITH_MULTI_PRESETS],
    },
  });
}

/**
 * Returns a model card list with a single model card that has no presets.
 * Used for Group B (no presets) scenarios.
 */
export function modelStoreListWithNoPresetsMock() {
  return () => ({
    scopedModelCards: {
      totalCount: 1,
      items: [MOCK_MODEL_CARD_NO_PRESETS],
    },
  });
}

/**
 * Returns a model card list with a single model card that has exactly one preset.
 * Used for Group D (auto-deploy) scenarios.
 */
export function modelStoreListWithSinglePresetMock() {
  return () => ({
    scopedModelCards: {
      totalCount: 1,
      items: [MOCK_MODEL_CARD_SINGLE_PRESET],
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ModelCardDeployModalResourceGroupsQuery mock factory functions
// ─────────────────────────────────────────────────────────────────────────────

function resourceGroupsResponse(names: ReadonlyArray<string>) {
  return {
    scopedResourceGroups: {
      items: names.map((name, index) => ({
        __typename: 'ResourceGroup',
        id: btoa(`ResourceGroup:resource-group-uuid-0${index + 1}`),
        entityId: `resource-group-uuid-0${index + 1}`,
        name,
        isDefault: index === 0,
      })),
    },
  };
}

/**
 * Returns 2 resource groups of the project.
 * Used for Group C (multi-preset, multi-resource-group) scenarios.
 */
export function modelCardDeployModalResourceGroupsMock() {
  return () => resourceGroupsResponse(['default', 'gpu-cluster']);
}

/**
 * Returns 1 resource group of the project.
 * Used for Group D (auto-deploy) scenarios.
 */
export function modelCardDeployModalResourceGroupsSingleMock() {
  return () => resourceGroupsResponse(['default']);
}

// ─────────────────────────────────────────────────────────────────────────────
// ModelCardDeployModalMutation mock factory function
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a successful deployment response.
 * Used for deploy mutation scenarios (C.9 and D.1).
 */
export function modelCardDeployModalMutationMock() {
  return () => ({
    createModelDeployment: {
      __typename: 'ModelDeployment',
      id: btoa(`ModelDeployment:${MOCK_DEPLOYMENT_ID}`),
      entityId: MOCK_DEPLOYMENT_ID,
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ModelCardDrawerQuery mock factory functions
//
// The ModelCardDrawer component fetches card details (including the
// ModelCardDeployModalFragment preset list) via a dedicated
// ModelCardDrawerQuery that is separate from the list-page query. Without
// mocking this query, the drawer opens with empty data (null modelCard) and
// the Deploy button remains disabled.
// ─────────────────────────────────────────────────────────────────────────────

/** Minimal preset node satisfying DeploymentPresetDetailModalFragment */
function buildPresetNode(
  presetLocalId: string,
  presetName: string,
  runtimeVariantLocalId: string,
  runtimeVariantName: string,
) {
  return {
    __typename: 'DeploymentRevisionPreset',
    id: btoa(`DeploymentRevisionPreset:${presetLocalId}`),
    entityId: presetLocalId,
    name: presetName,
    runtimeVariantId: runtimeVariantLocalId,
    description: null,
    runtimeVariant: {
      __typename: 'RuntimeVariant',
      id: btoa(`RuntimeVariant:${runtimeVariantLocalId}`),
      name: runtimeVariantName,
    },
    clusterMode: 'SINGLE_NODE',
    clusterSize: 1,
    image: null,
    resourceOpts: {},
    resourceSlots: [],
    deploymentDefaults: {
      ingressFrontends: null,
      replicaCount: 1,
      revisionHistoryLimit: 5,
      strategy: 'ROLLING',
    },
    modelDefinition: null,
  };
}

/** The multi-preset card's two presets, shared by the drawer and dropdown mocks. */
const MULTI_PRESET_NODES = [
  buildPresetNode(
    'preset-uuid-011',
    'gpu-small',
    RUNTIME_VARIANT_VLLM_LOCAL_ID,
    'vllm',
  ),
  buildPresetNode(
    'preset-uuid-012',
    'gpu-medium',
    RUNTIME_VARIANT_TGI_LOCAL_ID,
    'huggingface-tgi',
  ),
];

/**
 * Returns a ModelCardDrawerQuery mock for the multi-preset model card.
 * Used for Groups A and C (drawer open, deploy modal).
 */
export function modelCardDrawerQueryWithMultiPresetsMock() {
  return (_vars: Record<string, any>) => ({
    modelCard: {
      ...MOCK_MODEL_CARD_WITH_MULTI_PRESETS,
      availablePresets: {
        totalCount: MULTI_PRESET_NODES.length,
        items: MULTI_PRESET_NODES,
      },
    },
  });
}

/**
 * Returns a ModelCardDrawerQuery mock for the no-preset model card.
 * Used for Group B (no presets scenario).
 */
export function modelCardDrawerQueryWithNoPresetsMock() {
  return (_vars: Record<string, any>) => ({
    modelCard: {
      ...MOCK_MODEL_CARD_NO_PRESETS,
      readme: null,
      availablePresets: { items: [] },
    },
  });
}

/**
 * Returns a ModelCardDrawerQuery mock for the single-preset model card.
 * Used for Group D (auto-deploy scenario).
 */
export function modelCardDrawerQueryWithSinglePresetMock() {
  return (_vars: Record<string, any>) => ({
    modelCard: {
      ...MOCK_MODEL_CARD_SINGLE_PRESET,
      readme: null,
      availablePresets: {
        items: [
          buildPresetNode(
            'preset-uuid-021',
            'gpu-small',
            RUNTIME_VARIANT_VLLM_LOCAL_ID,
            'vllm',
          ),
        ],
      },
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// BAIAvailablePresetSelect query mocks (the Deploy modal's Preset dropdown)
// ─────────────────────────────────────────────────────────────────────────────

/** The multi-preset card's presets, as the dropdown's own queries return them. */
const SELECTABLE_PRESETS = MULTI_PRESET_NODES.map((preset, index) => ({
  ...preset,
  rank: index + 1,
}));

/** The runtimes of the multi-preset card, as the Runtime select reads them. */
const RUNTIME_VARIANT_NODES = MULTI_PRESET_NODES.map((preset) => ({
  ...preset.runtimeVariant,
  entityId: preset.runtimeVariantId,
  readsVfolderConfigFiles: false,
}));

/**
 * Mocks for the dropdown's option list (`BAIAvailablePresetSelectPaginatedQuery`)
 * and its selected-label lookup (`BAIAvailablePresetSelectValueQuery`), and for
 * the Runtime select above it, whose real queries would refuse the mock ids.
 */
export function availablePresetSelectMocks() {
  return {
    BAIRuntimeVariantSelectPaginatedQuery: () => ({
      publicRuntimeVariants: {
        totalCount: RUNTIME_VARIANT_NODES.length,
        items: RUNTIME_VARIANT_NODES,
      },
    }),
    BAIRuntimeVariantSelectValueQuery: (vars: Record<string, any>) => ({
      runtimeVariant:
        RUNTIME_VARIANT_NODES.find((node) => node.entityId === vars.id) ?? null,
    }),
    BAIAvailablePresetSelectPaginatedQuery: () => ({
      publicDeploymentRevisionPresets: {
        totalCount: SELECTABLE_PRESETS.length,
        items: SELECTABLE_PRESETS,
      },
    }),
    BAIAvailablePresetSelectValueQuery: (vars: Record<string, any>) => {
      const ids: string[] = vars.ids ?? [];
      return {
        publicDeploymentRevisionPresets: {
          items: SELECTABLE_PRESETS.filter((preset) =>
            ids.includes(preset.entityId),
          ),
        },
      };
    },
  };
}
