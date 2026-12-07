/**
 * Mock data + GraphQL handler factories for the Admin Deployment Preset
 * creation wizard's Service Configuration flow (FR-3474).
 *
 * Same hybrid convention as `add-revision-mock.ts`: a real login + real page
 * navigation exercise the actual wizard, while the modal-internal GraphQL
 * operations that would otherwise depend on live-backend state are
 * intercepted by operation name via `setupGraphQLMocks`:
 *
 *   - AdminDeploymentPresetSettingPageRuntimeVariantsQuery
 *       feeds the Runtime selector (a plain Astryx Selector fed from this
 *       page-level list query) a single deterministic `custom` variant so the
 *       wizard's Service Configuration section is deterministically shown.
 *   - AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery
 *       point lookup (`runtimeVariant(id:)`) the page fires for the currently
 *       selected variant id; stubbed to the same node for determinism.
 *   - AdminDeploymentPresetSettingPageResourceSlotTypesQuery
 *       supplies cpu/mem resource slot type metadata for the Resources card.
 *   - BAIScopedImageSelectPaginatedQuery /
 *     BAIScopedImageSelectValueQuery
 *       feed the Image select a single deterministic image.
 *   - AdminDeploymentPresetSettingPageCreateMutation
 *       returns a canned success shape and lets a spec capture the outgoing
 *       `input` to assert the Service Configuration / Health Check /
 *       Pre-Start Actions payload shape.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Stable UUIDs
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_RUNTIME_VARIANT_UUID = '44444444-4444-4444-4444-444444444444';
export const MOCK_IMAGE_UUID = '55555555-5555-5555-5555-555555555555';
export const MOCK_CREATED_PRESET_UUID = '66666666-6666-6666-6666-666666666666';
/**
 * Canonical name WITHOUT the `@<architecture>` suffix: BAIScopedImageSelect
 * composes each option label as `${canonicalName}@${architecture}`, so a
 * canonical name that already embeds `@x86_64` would render doubled
 * (`...@x86_64@x86_64`) and no option would match the expected label.
 */
export const MOCK_IMAGE_CANONICAL_NAME =
  'cr.backend.ai/testing/mock-fr3474:1.0';
export const MOCK_IMAGE_ARCHITECTURE = 'x86_64';
/**
 * The string label the Image select keeps on its closed trigger and filter
 * chips for the mocked image.
 */
export const MOCK_IMAGE_OPTION_LABEL = `${MOCK_IMAGE_CANONICAL_NAME}@${MOCK_IMAGE_ARCHITECTURE}`;
/**
 * The popup row's accessible name (#9606): `BAIImageNodeSimpleTagV2` draws
 * "<aliased base image> <version> <architecture>", and an un-aliased base
 * image is start-cased (`mock-fr3474` -> "Mock Fr 3474"). Empty
 * `metadata.tags` (below) means no trailing tag chips.
 */
export const MOCK_IMAGE_OPTION_ROW_NAME = `Mock Fr 3474 1.0 ${MOCK_IMAGE_ARCHITECTURE}`;

// ─────────────────────────────────────────────────────────────────────────────
// Runtime variant (page-level list query + selected-value point lookup)
// ─────────────────────────────────────────────────────────────────────────────

function buildRuntimeVariantNode() {
  return {
    __typename: 'RuntimeVariant',
    id: btoa(`RuntimeVariant:${MOCK_RUNTIME_VARIANT_UUID}`),
    entityId: MOCK_RUNTIME_VARIANT_UUID,
    name: 'custom',
    readsVfolderConfigFiles: true,
  };
}

export function adminPresetRuntimeVariantsMock() {
  return () => ({
    runtimeVariants: {
      edges: [{ node: buildRuntimeVariantNode() }],
    },
  });
}

/**
 * `AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery` handler: the
 * page point-looks-up the currently selected variant (`runtimeVariant(id:)`)
 * so the selection resolves even when it falls outside the capped list query.
 * The query `@skip`s while nothing is selected (`skip: true`); return a null
 * variant in that case so the empty selection resolves cleanly.
 */
export function adminPresetSelectedRuntimeVariantMock() {
  return (variables: Record<string, any>) =>
    variables?.skip
      ? { runtimeVariant: null }
      : { runtimeVariant: buildRuntimeVariantNode() };
}

// ─────────────────────────────────────────────────────────────────────────────
// Resource slot types (cpu / mem only — the two the form always renders)
// ─────────────────────────────────────────────────────────────────────────────

export function adminPresetResourceSlotTypesMock() {
  return () => ({
    resourceSlotTypes: {
      edges: [
        {
          node: {
            __typename: 'ResourceSlotType',
            id: 'cpu',
            slotName: 'cpu',
            slotType: 'count',
            displayName: 'CPU',
            displayUnit: 'Core',
            numberFormat: { binary: false, roundLength: 0 },
          },
        },
        {
          node: {
            __typename: 'ResourceSlotType',
            id: 'mem',
            slotName: 'mem',
            slotType: 'bytes',
            displayName: 'Memory',
            displayUnit: 'GiB',
            numberFormat: { binary: true, roundLength: 0 },
          },
        },
      ],
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Image select (paginated list + value lookup, both resolve to one image)
// ─────────────────────────────────────────────────────────────────────────────

function buildImageNode() {
  return {
    __typename: 'ImageV2',
    id: btoa(`ImageV2:${MOCK_IMAGE_UUID}`),
    entityId: MOCK_IMAGE_UUID,
    identity: {
      canonicalName: MOCK_IMAGE_CANONICAL_NAME,
      architecture: MOCK_IMAGE_ARCHITECTURE,
    },
    // `...BAIImageNodeSimpleTagV2Fragment` (spread by the paginated query
    // since #9606) selects `metadata { tags labels }`.
    metadata: { tags: [], labels: [] },
  };
}

export function adminPresetImageSelectMocks() {
  const node = buildImageNode();
  return {
    BAIScopedImageSelectPaginatedQuery: () => ({
      scopedImagesV2: { count: 1, edges: [{ node }] },
    }),
    // The value query `@skip`s while nothing is selected (`skipSelected:
    // true`); return a null connection in that case so the empty selection
    // resolves cleanly.
    BAIScopedImageSelectValueQuery: (variables: Record<string, any>) =>
      variables?.skipSelected
        ? { scopedImagesV2: null }
        : { scopedImagesV2: { edges: [{ node }] } },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Create mutation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `AdminDeploymentPresetSettingPageCreateMutation` handler. Records the
 * outgoing `input` into `capture.input` (first call only — a re-render must
 * not clobber a good capture with a later null) and returns a minimal
 * successful preset matching the mutation's
 * `AdminDeploymentPresetSettingPageContent_preset` selection.
 */
export function adminPresetCreateMutationMock(capture: { input: any }) {
  return (variables: Record<string, any>) => {
    if (capture.input == null && variables?.input != null) {
      capture.input = variables.input;
    }
    return {
      adminCreateDeploymentRevisionPreset: {
        preset: buildCreatedPreset(),
      },
    };
  };
}

/**
 * Minimal `DeploymentRevisionPreset` shape satisfying the mutation's
 * `...AdminDeploymentPresetSettingPageContent_preset` selection. The spec
 * asserts on the outgoing request, not the returned preset detail.
 */
export function buildCreatedPreset(): Record<string, unknown> {
  return {
    __typename: 'DeploymentRevisionPreset',
    id: btoa(`DeploymentRevisionPreset:${MOCK_CREATED_PRESET_UUID}`),
    entityId: MOCK_CREATED_PRESET_UUID,
    name: 'mock-created-preset',
    description: null,
    runtimeVariantId: btoa(`RuntimeVariant:${MOCK_RUNTIME_VARIANT_UUID}`),
    runtimeVariant: { name: 'custom' },
    cluster: { clusterMode: 'MULTI_NODE', clusterSize: 1 },
    execution: {
      imageId: btoa(`ImageV2:${MOCK_IMAGE_UUID}`),
      startupCommand: null,
      bootstrapScript: null,
      environ: [],
    },
    resource: { resourceOpts: [] },
    resourceSlots: [],
    deploymentDefaults: {
      openToPublic: false,
      replicaCount: 1,
      revisionHistoryLimit: null,
      deploymentStrategy: 'ROLLING',
    },
    presetValues: [],
    modelDefinition: null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Source revision ("Create preset from this", #11669)
// ─────────────────────────────────────────────────────────────────────────────

export interface MockSourceRevision {
  /** Raw UUID of the revision the URL's `sourceRevisionId` names. */
  revisionId: string;
  revisionNumber: number;
  /** Raw UUID of the revision's deployment. */
  deploymentId: string;
  deploymentName: string;
  environ: Array<{ name: string; value: string }>;
  /** Resource slots as the manager returns them (mem in bytes). */
  resourceSlots: Array<{ slotName: string; quantity: string }>;
}

/**
 * `AdminDeploymentPresetSettingPageSourceRevisionQuery` handler. Returns a
 * revision on the mocked `custom` variant and mocked image, so the prefilled
 * form only references options the other preset mocks resolve. `null` answers
 * the query as if the revision does not exist.
 */
export function adminPresetSourceRevisionMock(
  source: MockSourceRevision | null,
) {
  return (variables: Record<string, any>) => {
    if (variables?.skip || !source) return { revision: null };
    return {
      revision: {
        __typename: 'ModelRevision',
        id: btoa(`ModelRevision:${source.revisionId}`),
        revisionNumber: source.revisionNumber,
        clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
        resourceConfig: { resourceOpts: { entries: [] } },
        resourceSlots: source.resourceSlots,
        modelRuntimeConfig: {
          runtimeVariantId: MOCK_RUNTIME_VARIANT_UUID,
          environ: { entries: source.environ },
          runtimeVariantPresetValues: [],
        },
        modelDefinition: null,
        imageV2: {
          __typename: 'ImageV2',
          id: btoa(`ImageV2:${MOCK_IMAGE_UUID}`),
          entityId: MOCK_IMAGE_UUID,
        },
        deployment: {
          __typename: 'ModelDeployment',
          id: btoa(`ModelDeployment:${source.deploymentId}`),
          metadata: { name: source.deploymentName },
          networkAccess: { openToPublic: false },
          replicaState: { replicaCount: 1, desiredReplicaCount: 1 },
        },
      },
    };
  };
}

/**
 * `AdminDeploymentPresetSettingPageContentSourceImageQuery` handler: the
 * mocked image is inside the image select's scope, so the form seeds it.
 */
export function adminPresetSourceImageMock() {
  return (variables: Record<string, any>) =>
    variables?.skip
      ? { scopedImagesV2: null }
      : {
          scopedImagesV2: {
            edges: [
              {
                node: {
                  __typename: 'ImageV2',
                  id: btoa(`ImageV2:${MOCK_IMAGE_UUID}`),
                  entityId: MOCK_IMAGE_UUID,
                },
              },
            ],
          },
        };
}

// ─────────────────────────────────────────────────────────────────────────────
// Deployment detail page with one revision in its history (#11669)
// ─────────────────────────────────────────────────────────────────────────────

export interface MockDeploymentWithRevision {
  /** Raw UUID the `/admin/deployments/:id` route takes. */
  deploymentId: string;
  deploymentName: string;
  /** Raw UUID of the single revision in the history. */
  revisionId: string;
  revisionNumber: number;
}

/**
 * Stubs the deployment detail page (`DeploymentDetailPageQuery`, its replica,
 * access token and auto-scaling cards, and the revision history list) with one
 * deployment holding one revision, so the history row's actions render without
 * a live deployment. The deployment has no current revision and no replicas.
 */
export function deploymentWithRevisionMocks(mock: MockDeploymentWithRevision) {
  const deploymentGlobalId = btoa(`ModelDeployment:${mock.deploymentId}`);
  const revisionGlobalId = btoa(`ModelRevision:${mock.revisionId}`);
  const creator = {
    __typename: 'UserV2',
    id: btoa('UserV2:00000000-0000-0000-0000-0000000000e2'),
    entityId: '00000000-0000-0000-0000-0000000000e2',
    basicInfo: { email: 'e2e-mock@lablup.com' },
  };
  const project = {
    __typename: 'ProjectV2',
    id: btoa('ProjectV2:00000000-0000-0000-0000-0000000000e3'),
    basicInfo: { name: 'e2e-mock-project', type: 'GENERAL' },
  };
  const deployment = {
    __typename: 'ModelDeployment',
    id: deploymentGlobalId,
    entityId: mock.deploymentId,
    metadata: {
      name: mock.deploymentName,
      status: 'READY',
      projectId: '00000000-0000-0000-0000-0000000000e3',
      domainName: 'default',
      resourceGroupName: 'default',
      tags: [],
      projectV2: project,
    },
    networkAccess: { openToPublic: false, endpointUrl: null },
    replicaState: { replicaCount: 0, desiredReplicaCount: 0 },
    runningReplicas: { count: 0 },
    accessTokens: { count: 0 },
    currentRevision: null,
    deployingRevision: null,
    creator,
    entityLabels: { edges: [] },
  };
  const revision = {
    __typename: 'ModelRevision',
    id: revisionGlobalId,
    fieldId: mock.revisionId,
    revisionNumber: mock.revisionNumber,
    revisionPresetId: null,
    createdAt: '2026-12-01T00:00:00+00:00',
    clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
    resourceSlots: [
      { slotName: 'cpu', quantity: '1' },
      { slotName: 'mem', quantity: String(1024 ** 3) },
    ],
    resourceConfig: { resourceOpts: { entries: [] } },
    extraMounts: [],
    modelRuntimeConfig: {
      runtimeVariantId: MOCK_RUNTIME_VARIANT_UUID,
      runtimeVariant: {
        __typename: 'RuntimeVariant',
        id: btoa(`RuntimeVariant:${MOCK_RUNTIME_VARIANT_UUID}`),
        name: 'custom',
        readsVfolderConfigFiles: true,
        inferenceRuntimeConfig: null,
      },
      environ: { entries: [] },
      runtimeVariantPresetValues: [],
    },
    modelMountConfig: {
      vfolderId: null,
      vfolder: null,
      mountDestination: '/models',
      definitionPath: null,
      subpath: null,
    },
    modelDefinition: null,
    imageV2: {
      __typename: 'ImageV2',
      id: btoa(`ImageV2:${MOCK_IMAGE_UUID}`),
      identity: {
        canonicalName: MOCK_IMAGE_CANONICAL_NAME,
        architecture: MOCK_IMAGE_ARCHITECTURE,
      },
      metadata: { tags: [], labels: [] },
    },
  };
  const emptyConnection = { count: 0, edges: [] };
  return {
    DeploymentDetailPageQuery: () => ({ deployment }),
    DeploymentReplicasCardListQuery: () => ({
      deployment: { id: deploymentGlobalId, replicas: emptyConnection },
    }),
    DeploymentAccessTokensCardListQuery: () => ({
      deployment: { id: deploymentGlobalId, accessTokens: emptyConnection },
    }),
    DeploymentAutoScalingCardListQuery: () => ({
      deployment: { id: deploymentGlobalId, autoScalingRules: emptyConnection },
    }),
    DeploymentRevisionHistoryTabListQuery: () => ({
      deployment: {
        __typename: 'ModelDeployment',
        id: deploymentGlobalId,
        currentRevisionId: null,
        deployingRevisionId: null,
        currentRevision: null,
        revisionHistory: { count: 1, edges: [{ node: revision }] },
      },
    }),
  };
}
