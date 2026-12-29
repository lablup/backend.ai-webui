/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentAddRevisionModalAddModelRevisionMutation,
  DeploymentAddRevisionModalAddModelRevisionMutation$data,
} from '../__generated__/DeploymentAddRevisionModalAddModelRevisionMutation.graphql';
import type {
  DeploymentAddRevisionModalAddMutation,
  DeploymentAddRevisionModalAddMutation$data,
} from '../__generated__/DeploymentAddRevisionModalAddMutation.graphql';
import type { DeploymentAddRevisionModalManualImageQuery } from '../__generated__/DeploymentAddRevisionModalManualImageQuery.graphql';
import type { DeploymentAddRevisionModalMountFoldersQuery } from '../__generated__/DeploymentAddRevisionModalMountFoldersQuery.graphql';
import type { DeploymentAddRevisionModalPresetCountQuery } from '../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql';
import type { DeploymentAddRevisionModalPresetDetailQuery } from '../__generated__/DeploymentAddRevisionModalPresetDetailQuery.graphql';
import type { DeploymentAddRevisionModalResourceGroupQuery } from '../__generated__/DeploymentAddRevisionModalResourceGroupQuery.graphql';
import type {
  DeploymentAddRevisionModalSelectedPresetQuery,
  DeploymentAddRevisionModalSelectedPresetQuery$data,
} from '../__generated__/DeploymentAddRevisionModalSelectedPresetQuery.graphql';
import type { DeploymentAddRevisionModalVariantDefaultQuery } from '../__generated__/DeploymentAddRevisionModalVariantDefaultQuery.graphql';
import type { DeploymentAddRevisionModal_deployment$key } from '../__generated__/DeploymentAddRevisionModal_deployment.graphql';
import type {
  DeploymentAddRevisionModal_revisionSource$data,
  DeploymentAddRevisionModal_revisionSource$key,
} from '../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance, type NamePath } from '../form-engine';
import {
  buildModelDefinitionJson,
  entriesToJson,
  jsonToEntries,
  parseModelDefinition,
  toSlotQuantity,
} from '../helper/deploymentRevisionJson';
import { getErrorCode, parseForbiddenCode } from '../helper/forbiddenError';
import {
  MODEL_RUNTIME_FILTER,
  NON_MODEL_RUNTIME_NAMES,
} from '../helper/modelDeploymentRuntime';
import {
  DEFAULT_MODEL_SERVICE_SHELL,
  deriveCommandModeState,
  resolveCommandShell,
  type CommandExecutionMode,
} from '../helper/modelServiceCommand';
import { queryWithinOpenModal } from '../helper/openModalRoot';
import {
  modelDefinitionFromJson,
  type ParsedModelDefinition,
} from '../helper/parseModelDefinitionYaml';
import {
  getExtraArgsEnvName,
  mergeExtraArgsEnv,
  splitExtraArgsEnv,
} from '../helper/runtimeParameterArgs';
import {
  effectiveTensorParallelValue,
  findTensorParallelParam,
  tensorParallelFgpuWarningKind,
} from '../helper/tensorParallelWarning';
import { toExactSizeInput } from '../helper/toExactSizeInput';
import { useSuspendedBackendaiClient } from '../hooks';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useIsOpenRef } from '../hooks/useIsOpenRef';
import { useModelDefinitionPlaceholders } from '../hooks/useModelDefinitionDefaults';
import { useMountableStorageHosts } from '../hooks/useMountableStorageHosts';
import { useRouteScope } from '../hooks/useRouteScope';
import {
  buildRuntimeVariantPresetValues,
  type RuntimeParameterGroup,
  type RuntimeVariantPresetValueEntry,
} from '../hooks/useRuntimeParameterSchema';
import { useCommonEnvVarConfigs } from '../hooks/useVariantConfigs';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import type { ProjectContextOrNull } from '../types/projectContext';
import type {
  ModelHealthCheckFormValue,
  PreStartActionFormValue,
} from './AdminDeploymentPresetFormTypes';
import BAIFormItem from './BAIFormItem';
import CreationRefusalBanner from './CreationRefusalBanner';
import DeploymentPresetDetailModal from './DeploymentPresetDetailModal';
import type {
  DeploymentFirstRevisionModalProps,
  DeploymentInitialRevisionInput,
} from './DeploymentSettingModal';
import EnvVarFormList, { type EnvVarFormListValue } from './EnvVarFormList';
import FolderCreateModal from './FolderCreateModal';
import { useFolderExplorerOpener } from './FolderExplorerOpener';
import ImageEnvironmentSelectFormItems, {
  type ImageEnvironmentFormInput,
} from './ImageEnvironmentSelectFormItems';
import ModelCardDrawer from './ModelCardDrawer';
import ModelCardSelect from './ModelCardSelect';
import ModelServiceHealthCheckFormItems from './ModelServiceFormItems/ModelServiceHealthCheckFormItems';
import PreStartActionsFormList from './ModelServiceFormItems/PreStartActionsFormList';
import ServiceConfigurationFormItems from './ModelServiceFormItems/ServiceConfigurationFormItems';
import PresetValueOverrides, {
  type PresetValueOverridesHandle,
} from './PresetValueOverrides';
import RuntimeParameterFormSection, {
  RUNTIME_PARAMS_NAMESPACE,
  type RuntimeCustomParamRow,
  type RuntimeCustomParamValues,
  type RuntimeParameterValues,
} from './RuntimeParameterFormSection';
import ResourceAllocationFormItems, {
  AUTOMATIC_DEFAULT_SHMEM,
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
  type ResourceAllocationFormValue,
} from './SessionFormItems/ResourceAllocationFormItems';
import PresetTensorParallelFgpuWarning from './TensorParallelFgpuWarning';
import './collapsible-section.css';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { Divider } from '@lablup/ui-common/Divider';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICheckboxInput,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITextInput,
  BAIAvailablePresetSelect,
  BAIComplexSelect,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIRuntimeVariantSelect,
  BAISkeleton,
  BAIVFolderMountConfigInput,
  BAIScopedVFolderSelect,
  BAIScopedVFolderSelectRef,
  BAIVFolderPathPicker,
  mountDestinationToInput,
  mountableVFolderScope,
  notDeletedVFolderFilter,
  resolveVFolderMounts,
  safeDecodeUuid,
  useBAILogger,
  useSuspendedAutoMountedVFolders,
  useVFolderMountConfigFormRule,
  type VFolderFilter,
  type VFolderMountConfigValue,
  isBytesResourceSlot,
  toResourceSlotAmount,
  toResourceSlotQuantity,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { FolderOpenIcon, Info, PlusIcon, RotateCw } from 'lucide-react';
import React, {
  Suspense,
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

export type FormValues = ImageEnvironmentFormInput &
  ResourceAllocationFormValue & {
    runtimeVariantId: string;
    /** The additional folders mounted next to the model folder. */
    extraVFolderMounts?: VFolderMountConfigValue[];
    modelFolderId: string;
    // Mount config for the selected model folder (FR-3205): the container mount
    // destination and an optional subpath inside the model folder, rendered as
    // plain inputs beneath the model folder selector. Replaces the former
    // per-mode `mountDestination` / `commandModelMount` fields.
    modelMountDestination?: string;
    modelSubpath?: string;
    // Path (within the model folder) to a model-definition YAML the backend
    // reads service config from as an alternative to the explicit Start
    // Command below; optional, so it can be set alone or alongside a command.
    definitionPath?: string;
    startCommand?: string;
    // Start Command shell semantics (FR-3205). `execution` chooses Shell
    // (run `shell -c command`) vs Exec (argv, no shell); `shell` is the
    // shell binary for Shell execution.
    execution?: CommandExecutionMode;
    shell?: string;
    port?: number;
    enableHealthCheck?: boolean;
    // Shared with AdminDeploymentPresetSettingPageContent.tsx's ModelConfigFormValue
    // — the two forms' service-config leaf field names were unified (FR-3474),
    // so their value shapes are now genuinely identical, not just parallel.
    healthCheck?: ModelHealthCheckFormValue;
    preStartActions?: PreStartActionFormValue[];
    environ: EnvVarFormListValue[];
    /** Runtime-variant preset values, registered by RuntimeParameterFormSection. */
    runtimeParams?: RuntimeParameterValues;
    /** Custom argument values keyed by row id, registered by the same section. */
    runtimeCustomParams?: RuntimeCustomParamValues;
  };

const PRESET_MODE_MODAL_WIDTH = 800;
const CUSTOM_MODE_MODAL_WIDTH = 1100;
const CUSTOM_MODE_MODAL_MAX_HEIGHT = 'calc(100dvh - var(--spacing-12) * 2)';

export type PresetModelSource = 'folder' | 'card';

export type PresetFormValues = {
  /** Which model source drives this preset revision. */
  presetModelSource: PresetModelSource;
  /** The preset list is the one of this runtime variant. */
  runtimeVariantId: string;
  revisionPresetId: string;
  /**
   * UUID of the backing model VFolder. In `folder` mode the user picks it
   * directly; in `card` mode it is resolved from the selected model card's
   * `vfolderId`, so the submit path (`modelMountConfig.vfolderId`) is identical
   * for both.
   */
  modelFolderId: string;
  /** Selected model card local id — only set in `card` mode. */
  modelCardId?: string;
};

// Fragment ref of the revision returned by `addDeploymentRevision`. Derived from
// the mutation response — which already spreads `DeploymentRevisionDetail_revision`
// — instead of importing the fragment's generated `$key` directly. The ref type
// travels with the mutation, so consumers don't need to reach into the
// fragment's generated file (which also keeps this working when the fragment
// component lives in `backend.ai-ui`, where the `$key` isn't re-exported).
export type DeploymentAddRevisionModalCreatedRevision = NonNullable<
  DeploymentAddRevisionModalAddMutation$data['addDeploymentRevision']
>;

// The model revision `addModelRevision` returns, for the same drawer.
export type DeploymentAddRevisionModalCreatedModelRevision =
  DeploymentAddRevisionModalAddModelRevisionMutation$data['addModelRevision'];

interface DeploymentAddRevisionModalProps extends BAIModalProps {
  // `createdRevision` is the fragment ref of the revision just added (taken
  // straight from the `addDeploymentRevision` mutation response). The caller uses
  // it to open the revision detail drawer right after a successful create
  // (FR-3005). It is undefined on cancel/close and on the create failure path.
  onRequestClose: (
    success?: boolean,
    createdRevision?: DeploymentAddRevisionModalCreatedRevision | null,
    createdModelRevision?: DeploymentAddRevisionModalCreatedModelRevision | null,
  ) => void;
  /** The deployment the revision is added to. Omitted in the first-revision mode. */
  deploymentFrgmt?: DeploymentAddRevisionModal_deployment$key | null;
  /**
   * First-revision mode, the window of a model deployment create: no
   * deployment exists yet, so the confirmed revision goes to `onSubmit`
   * instead of a mutation, and the revision is always activated. `header` and
   * `footer` are the deployment's own settings around the revision's inputs.
   */
  firstRevision?: {
    project: ProjectContextOrNull;
    resourceGroupName?: string;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    validateSettings?: () => Promise<unknown>;
    confirmLoading: boolean;
    refusal?: unknown;
    onSubmit: (initialRevision: DeploymentInitialRevisionInput) => void;
  };
  // Optional source revision. When provided (e.g. "Add new revision from
  // this" / "Duplicate as new revision" in the revision detail drawer), the
  // Custom form is pre-filled from this revision on first Custom-mode entry
  // and the "Load current revision" alert is suppressed; the Preset/Custom
  // toggle remains user-controlled and the modal still opens in the user's
  // persisted mode. When omitted, the modal behaves as a plain "Add revision"
  // entry — Custom mode shows the alert with a button that loads on demand.
  sourceRevisionFrgmt?: DeploymentAddRevisionModal_revisionSource$key | null;
  open?: boolean;
}

type RevisionPrefillData = DeploymentAddRevisionModal_revisionSource$data;

// One spelling per folder path: `null`, `''`, `.`, `a/`, `./a`, `a//b`.
const normalizeSubpath = (subpath?: string | null): string =>
  (subpath ?? '')
    .split('/')
    .reduce<string[]>((segments, segment) => {
      if (segment === '..') segments.pop();
      else if (segment && segment !== '.') segments.push(segment);
      return segments;
    }, [])
    .join('/');

// Full image name (`registry/namespace:tag@architecture`); the architecture
// suffix is required so `ImageEnvironmentSelectFormItems` exact-matches the
// original image instead of defaulting to the first architecture in the list.
export const toImageFullName = (
  image?: {
    readonly name?: string | null;
    readonly architecture?: string | null;
  } | null,
): string | undefined =>
  image?.name
    ? image.architecture
      ? `${image.name}@${image.architecture}`
      : image.name
    : undefined;

/** The path a copied revision brings into the form; none while the setting hides it. */
export const prefillDefinitionPath = (
  path: string | null | undefined,
  isHidden: boolean,
): string | undefined => (isHidden ? undefined : path || undefined);

/** The path a revision sends; `null` lets the server use model-definition.yaml. */
export const definitionPathToSubmit = (
  value: string | undefined,
  options: { readsVfolderConfigFiles: boolean; isHidden: boolean },
): string | null =>
  options.readsVfolderConfigFiles && !options.isHidden
    ? value?.trim() || null
    : null;

// Suspense-wrapped side query that resolves the selected runtime variant's DB
// `defaultModelDefinition` baseline (FR-3205/FR-3342) and pushes the parsed
// result up via `onLoaded`. Runs only when the variant reads the vfolder
// config files (Custom mode); rendered inside a `<Suspense fallback={null}>`
// so the modal chrome / form never blank while it resolves.
const VariantDefaultModelDefinitionLoader: React.FC<{
  variantId: string;
  onLoaded: (
    defaults: Partial<ParsedModelDefinition> | null,
    variantId: string,
  ) => void;
}> = ({ variantId, onLoaded }) => {
  'use memo';
  const data = useLazyLoadQuery<DeploymentAddRevisionModalVariantDefaultQuery>(
    graphql`
      query DeploymentAddRevisionModalVariantDefaultQuery(
        $id: UUID!
        $skip: Boolean!
      ) {
        runtimeVariant(id: $id) @skip(if: $skip) {
          id
          defaultModelDefinition
        }
      }
    `,
    { id: variantId, skip: !variantId },
    { fetchPolicy: 'store-or-network' },
  );

  // Push the parsed baseline (or null) up as soon as it resolves; re-fires when
  // the resolved struct changes (i.e., a different variant).
  const notifyLoaded = useEffectEvent(() => {
    onLoaded(
      modelDefinitionFromJson(data.runtimeVariant?.defaultModelDefinition),
      variantId,
    );
  });
  useEffect(() => {
    notifyLoaded();
  }, [data.runtimeVariant?.defaultModelDefinition]);

  return null;
};

const SectionHeader: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  'use memo';
  // PILOT-DECISION: antd `Divider titlePlacement="left"` with a hand-styled
  // secondary/small Text label → Astryx `Divider label`. Astryx renders divider
  // labels centered with small secondary styling built in; there is no
  // placement prop, so the left placement (and the manual fontSizeSM Text) is
  // dropped per defaults-first.
  return <Divider label={children} />;
};

// Loader for the preset-detail modal in this paginated context. The Preset
// selector here (`BAIAvailablePresetSelect`) paginates independently of the
// modal's main query, so we cannot spread `DeploymentPresetDetailModalFragment`
// on a list edge. Instead, when the user opens the detail view, fire a tiny
// singular query keyed by the selected presetId and hand the fragment ref
// directly to `DeploymentPresetDetailModal`.
const PresetDetailLoader: React.FC<{
  presetId: string;
  onCancel: () => void;
}> = ({ presetId, onCancel }) => {
  'use memo';
  const data = useLazyLoadQuery<DeploymentAddRevisionModalPresetDetailQuery>(
    graphql`
      query DeploymentAddRevisionModalPresetDetailQuery($id: UUID!) {
        deploymentRevisionPreset(id: $id) {
          ...DeploymentPresetDetailModalFragment
        }
      }
    `,
    { id: presetId },
  );
  return (
    <DeploymentPresetDetailModal
      open
      presetFrgmt={data.deploymentRevisionPreset}
      onCancel={onCancel}
    />
  );
};

// Suspense fallback for the self-fetching selects: the same `BAIComplexSelect`
// they render, so the placeholder keeps their exact height and 100% width
// (`BAISelect` sits on Astryx `Selector` — taller, and it ignores `flex: 1`).
const modelFolderFilter: VFolderFilter = {
  AND: [notDeletedVFolderFilter, { usageMode: { equals: 'MODEL' } }],
};

const SelectLoadingFallback: React.FC<{ label: string }> = ({ label }) => {
  'use memo';
  return <BAIComplexSelect label={label} isLabelHidden isLoading isDisabled />;
};

/**
 * The additional folders mounted next to the model folder. Suspends on the
 * project's mountable hosts and the folder options, so it sits inside the
 * advanced section's Suspense boundary.
 */
const ExtraVFolderMountsFormItem: React.FC<{
  project: ProjectContextOrNull;
  modelFolderId?: string;
}> = ({ project, modelFolderId }) => {
  'use memo';
  const { t } = useTranslation();
  const { generateFolderPath } = useFolderExplorerOpener();
  const baiClient = useSuspendedBackendaiClient();
  const { isDirectorySizeVisible } = useEffectiveLoginConfig();
  const scope = mountableVFolderScope(baiClient.user_uuid, project?.id);
  const mountableHosts = useMountableStorageHosts();
  // Shares the query the input reads, so the rule sees what the input lists.
  const { autoMountedFolders } = useSuspendedAutoMountedVFolders({
    scope,
    mountableHosts,
  });
  const mountConfigRule = useVFolderMountConfigFormRule({ autoMountedFolders });
  const modelFolderUuid = modelFolderId || undefined;
  return (
    <BAIFormItem
      name="extraVFolderMounts"
      label={t('modelService.AdditionalMounts')}
      tooltip={t('modelService.AdditionalMountsTooltip')}
      rules={[mountConfigRule]}
    >
      <BAIVFolderMountConfigInput
        scope={scope}
        mountableHosts={mountableHosts}
        isDirectorySizeVisible={isDirectorySizeVisible}
        folderExplorerPath={generateFolderPath}
        // The model folder is mounted already, and other model folders are
        // not data mounts.
        filter={{
          usageMode: { notEquals: 'MODEL' },
          ...(modelFolderUuid
            ? { NOT: [{ entityId: { equals: modelFolderUuid } }] }
            : {}),
        }}
      />
    </BAIFormItem>
  );
};

const DeploymentAddRevisionModal: React.FC<DeploymentAddRevisionModalProps> = ({
  onRequestClose,
  deploymentFrgmt,
  firstRevision,
  sourceRevisionFrgmt,
  open,
  ...restModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const relayEnvironment = useRelayEnvironment();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const { isDirectorySizeVisible, allowCustomModelDefinitionPath } =
    useEffectiveLoginConfig();
  const hideModelDefinitionPath = !allowCustomModelDefinitionPath;

  // Deployment-scoped data (resourceGroupName for resource defaults,
  // currentRevision for the optional "Load current" affordance). Fragment-
  // based instead of an in-modal lazy query so callers can drive what they
  // pass in and the modal does not pay a separate network round-trip.
  const deployment = useFragment(
    graphql`
      fragment DeploymentAddRevisionModal_deployment on Deployment {
        id
        entityId
        projectId
        managedBy
        project {
          name
          type
        }
        creator {
          entityId
          email
        }
        resourceGroup {
          name
        }
        currentRevision {
          modelMountConfig {
            vfolderId
          }
          ...DeploymentAddRevisionModal_revisionSource
        }
      }
    `,
    deploymentFrgmt ?? null,
  );

  // Shared shape for the form-prefill source — used both for "Load current
  // revision" (current revision off the deployment fragment) and for the
  // "Add new revision from this" entry where an arbitrary source revision
  // is passed in via `sourceRevisionFrgmt`.
  const revisionPrefillFragment = graphql`
    fragment DeploymentAddRevisionModal_revisionSource on DeploymentRevision {
      revisionPresetId
      clusterMode
      clusterSize
      resourceOpts
      resourceSlots {
        slotName
        quantity
      }
      mounts {
        vfolderId
        mountDestination
        mountPermission
        subpath
      }
      runtimeVariantId
      runtimeVariant {
        name
        readsVfolderConfigFiles
      }
      environ
      presetValues {
        runtimeVariantPresetId
        value
      }
      modelMountConfig {
        vfolderId
        vfolder {
          entityId
          name
        }
        mountDestination
        definitionPath
        subpath
      }
      modelDefinition
      image {
        id
        name
        architecture
      }
    }
  `;

  const currentRevision =
    useFragment<DeploymentAddRevisionModal_revisionSource$key>(
      revisionPrefillFragment,
      deployment?.currentRevision ?? null,
    );
  const sourceRevision =
    useFragment<DeploymentAddRevisionModal_revisionSource$key>(
      revisionPrefillFragment,
      sourceRevisionFrgmt ?? null,
    );
  // Display names for prefilled model folders the selector may not resolve
  // itself (deleted, or outside its project scope — e.g. a model-store
  // folder behind a card-born revision). Keyed by the folder UUID the select holds.
  const revisionFolderFallbackLabels: Record<string, string> = _.fromPairs(
    _.compact(
      [currentRevision, sourceRevision].map((rev) => {
        const vfolder = rev?.modelMountConfig?.vfolder;
        return vfolder?.name ? [vfolder.entityId, vfolder.name] : null;
      }),
    ),
  );
  // ADR-0001 (FR-3411, derive-from-resource tier): adding a revision always
  // targets the deployment's own project — never the ambient header
  // selection. The id comes from the deployment (`projectId`); the name is
  // resolved via `project`. In the first-revision mode the caller names it. It scopes the
  // model-folder picker, the resource-allocation form, and the in-modal
  // folder-creation flow. When the pair cannot be resolved (defensive:
  // missing metadata), submission is visibly disabled instead of falling back to ambient.
  const deploymentProject: ProjectContextOrNull = firstRevision
    ? firstRevision.project
    : deployment?.projectId && deployment.project?.name
      ? { id: deployment.projectId, name: deployment.project.name }
      : null;
  const resourceGroupName =
    firstRevision?.resourceGroupName ?? deployment?.resourceGroup?.name;
  const isModelDeployment = deployment?.managedBy === 'MODEL_DEPLOYMENT';
  // A new model deployment does not offer the runtimes of a general one. An
  // existing deployment keeps every runtime, including the one it runs.
  const isCreate = !!firstRevision;
  const runtimeFilter = firstRevision ? MODEL_RUNTIME_FILTER : undefined;
  // The admin console's folder creation always shows a project selector.
  const isSystemAdminScope = useRouteScope() === 'admin';
  const { logger } = useBAILogger();
  const { open: openFolderExplorer } = useFolderExplorerOpener();
  const baiClient = useSuspendedBackendaiClient();
  const modelFolderScope = mountableVFolderScope(
    baiClient.user_uuid,
    deploymentProject?.id,
  );
  const commonEnvVars = useCommonEnvVarConfigs();

  // Refs to refetch each form's model folder select after creating a new
  // model-usage folder, or via the manual refresh button. Two refs because
  // the Preset and Custom forms each mount their own BAIScopedVFolderSelect.
  const presetVFolderSelectRef = useRef<BAIScopedVFolderSelectRef>(null);
  const presetOverridesRef = useRef<PresetValueOverridesHandle>(null);
  const customVFolderSelectRef = useRef<BAIScopedVFolderSelectRef>(null);
  const [isModelFolderCreateModalOpen, setIsModelFolderCreateModalOpen] =
    useState(false);

  const [customForm] = Form.useForm<FormValues>();
  const [presetForm] = Form.useForm<PresetFormValues>();
  // The preset form's selected preset drives the preset TP/fGPU warning.
  const presetFormSelectedPresetId = Form.useWatch(['revisionPresetId'], {
    form: presetForm,
    preserve: true,
  });
  // FR-2862 feedback: hoist `autoActivate` from the Custom body into the
  // modal so it can be rendered in the modal footer. Both modes forward
  // the value via `activate` on `addDeploymentRevision`.
  const [autoActivate, setAutoActivate] = useState(true);

  // Resolving a manually entered image name to its registered image id
  // (Custom mode) is an async pre-step before the mutation; surface it in the
  // submit button loading state alongside `isAddInFlight`.
  const [isResolvingImage, setIsResolvingImage] = useState(false);
  const [isReadingOverrides, setIsReadingOverrides] = useState(false);
  const isOpenRef = useIsOpenRef(!!open);

  const [mode, setMode] = useBAISettingUserState(
    'deploymentRevisionCreationMode',
  );
  // The preset "empty state" probe runs as a side-effect fetchQuery rather
  // than part of the main `useLazyLoadQuery`, because reading the count
  // from the lazy query throws a Suspense up to the nearest parent
  // boundary — which, with no inner boundary, lands in the deployment
  // detail page and blanks the whole page while the modal opens.
  // `undefined` means "still probing"; we render the form optimistically
  // until the answer arrives.
  const [hasNoPresets, setHasNoPresets] = useState<boolean | undefined>(
    undefined,
  );
  // Without a preset to pick, the modal starts in Custom mode until the user
  // switches; the saved preference is left as it was.
  const [hasSwitchedMode, setHasSwitchedMode] = useState(false);
  const effectiveMode =
    hasNoPresets && !hasSwitchedMode ? 'custom' : (mode ?? 'preset');

  // After the user clicks "Load current revision" the alert vanishes — there
  // is nothing else to load and the form already reflects the prefill.
  const [hasLoadedCurrent, setHasLoadedCurrent] = useState(false);
  // Apply the source-revision prefill exactly once on first Custom-mode
  // render so toggling Preset → Custom later does not re-stomp values the
  // user has since edited. When the modal opens in Preset mode (per the
  // user's saved preference), the prefill is deferred until they toggle
  // to Custom — the mode choice is always the user's, never forced by the
  // entry point.
  const [hasAppliedSourcePrefill, setHasAppliedSourcePrefill] = useState(false);
  // One-shot guard for the Preset-form twin of the source prefill. Also set
  // when the source revision carries no `revisionPresetId` and we flip to
  // Custom instead, so toggling back to Preset does not re-trigger the flip.
  const [hasAppliedSourcePresetPrefill, setHasAppliedSourcePresetPrefill] =
    useState(false);
  // True between "user clicked Load current revision while in Preset mode"
  // and "the Custom form has mounted and we applied the prefill". setMode
  // is async, so we can't `setFieldsValue` on the Custom form synchronously
  // — it isn't mounted yet and antd Form drops calls made before
  // registration. The mode-transition effect picks this flag up and applies
  // once Custom is active.
  const [pendingLoadCurrent, setPendingLoadCurrent] = useState(false);

  // One-shot carry-over consumed by the Custom body on mount. Set when the
  // user transitions Preset → Custom with a preset selected.
  const [presetTransferPrefill, setPresetTransferPrefill] =
    useState<Partial<FormValues> | null>(null);

  // One-shot carry-over consumed by the Preset body on mount. Set when the
  // user transitions Custom → Preset; carries the selected model folder so
  // the user does not have to re-pick it after switching modes.
  const [customTransferPrefill, setCustomTransferPrefill] =
    useState<Partial<PresetFormValues> | null>(null);

  // Preset detail modal target — opens DeploymentPresetDetailModal when the
  // user clicks the (i) button next to the preset selector. The modal owns
  // its own Relay query keyed by this id.
  const [presetDetailId, setPresetDetailId] = useState<string | null>(null);
  // A permission refusal of the last submit, shown above the entered form.
  const [refusedAdd, setRefusedAdd] = useState<unknown>(null);
  // Drives the (i) button's loading spinner while the preset-detail prefetch
  // query is in flight (see the persistent Suspense boundary below).
  const [isPresetDetailPending, startPresetDetailTransition] = useTransition();
  // Model card detail drawer target — opens ModelCardDrawer when the user
  // clicks the (i) button next to the model-card selector.
  const [modelCardDetailId, setModelCardDetailId] = useState<string | null>(
    null,
  );
  // Drives the (i) button's loading spinner while the detail-drawer prefetch
  // query is in flight (see the persistent Suspense boundary below).
  const [isModelCardDetailPending, startModelCardDetailTransition] =
    useTransition();
  // In Preset mode's "model card" source, the selected card resolves to its
  // backing vfolder. We keep that vfolder id here so the submit path can reuse
  // the same `modelMountConfig.vfolderId` a model-folder selection would send.
  const [selectedCardVfolderId, setSelectedCardVfolderId] = useState<
    string | null
  >(null);

  // Map of runtime variant id → { name, readsVfolderConfigFiles }, populated by
  // `BAIRuntimeVariantSelect` as it resolves the currently selected value
  // (via its `runtimeVariant(id:)` point lookup) and the visible page of the
  // paginated list. Used by the form to branch on whether the variant reads the
  // vfolder config files (see the `readsVfolderConfigFiles` derivation sites)
  // and to look up the human-readable name at submit time, without owning the
  // variant list here.
  const [runtimeVariantMap, setRuntimeVariantMap] = useState<
    Record<string, { name: string; readsVfolderConfigFiles: boolean }>
  >({});

  // Runtime parameter values live in `customForm` under the `runtimeParams`
  // namespace (registered by RuntimeParameterFormSection), so required presets
  // participate in normal form validation. Touched keys are kept in a ref —
  // changing them must not re-render the modal, and they are only read at
  // submit time. The groups live in a ref too, read at submit time and by the
  // TP/fGPU rule; only the TP parameter's key is state, for its dependencies.
  const runtimeParamTouchedKeysRef = useRef<Set<string>>(new Set());
  const runtimeParamGroupsRef = useRef<RuntimeParameterGroup[] | null>(null);
  const runtimeCustomParamRowsRef = useRef<RuntimeCustomParamRow[]>([]);
  const [tpParamKey, setTpParamKey] = useState<string>();

  // Initial preset values fed into `RuntimeParameterFormSection` for non-custom
  // variants in edit mode, keyed by preset id. State (not ref) so the child
  // re-renders with the right initial data after the revision body resolves.
  const [initialRuntimePresetValues, setInitialRuntimePresetValues] = useState<
    ReadonlyArray<RuntimeVariantPresetValueEntry> | undefined
  >(undefined);
  // The source revision's extra-args env var, shown as custom argument rows
  // instead of an Environment Variables entry.
  // Kept with the env var it came from, so a switch to another runtime does
  // not carry it over.
  const [initialRuntimeCustomArgs, setInitialRuntimeCustomArgs] = useState<
    { envName: string; value: string } | undefined
  >(undefined);
  // Bumped on every prefill: the section hydrates on mount, and a prefill with
  // the same runtime already selected must hydrate again.
  const [runtimeParamsHydrationKey, setRuntimeParamsHydrationKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetchQuery<DeploymentAddRevisionModalPresetCountQuery>(
      relayEnvironment,
      graphql`
        query DeploymentAddRevisionModalPresetCountQuery {
          publicDeploymentRevisionPresets(limit: 100) {
            items {
              runtimeVariant {
                name
              }
            }
            totalCount
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    )
      .toPromise()
      .then((result) => {
        if (cancelled) return;
        const presets = result?.publicDeploymentRevisionPresets;
        // A create offers model runtimes only; with more presets than one page
        // holds, a model runtime preset may be among the rest.
        const total = presets?.totalCount ?? 0;
        const isEmpty =
          total === 0 ||
          (isCreate &&
            !!presets &&
            presets.items.length >= total &&
            presets.items.every((preset) =>
              NON_MODEL_RUNTIME_NAMES.includes(
                preset.runtimeVariant?.name ?? '',
              ),
            ));
        // The folder picked while waiting moves to Custom mode, as on a switch.
        const { modelFolderId } = presetForm.getFieldsValue();
        if (isEmpty && modelFolderId) {
          setPresetTransferPrefill({ modelFolderId });
        }
        setHasNoPresets(isEmpty);
      })
      .catch(() => {
        if (cancelled) return;
        // On error, assume presets exist — the BAIAvailablePresetSelect's
        // own paginated query will surface a per-select empty state if it
        // also fails.
        setHasNoPresets(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, relayEnvironment, presetForm, isCreate]);

  // The parent deployment's vfolder is the default Model Folder. Users can
  // override it in this mode (in contrast to the VFolder/ModelStore entry
  // point where the folder is locked in by context). Read off the deployment
  // fragment's current revision (rather than the prefill source) so the
  // Preset form's initial folder reflects the deployment, not whichever
  // source revision was passed in.
  const defaultModelFolderId =
    deployment?.currentRevision?.modelMountConfig?.vfolderId ?? undefined;

  // The `BAIAvailablePresetSelect` paginates independently of this modal's
  // main query (it can scroll past the first page on demand), so the user
  // can select a preset that does not appear in any local list we hold.
  // Resolve the selected preset's full data on demand via the singular
  // `deploymentRevisionPreset(id:)` query — used by `handleModeChange` to
  // prefill the Custom form. A small in-memory cache avoids refetching when
  // the same preset is referenced multiple times during a session.
  const presetDataCacheRef = useRef<
    Map<
      string,
      NonNullable<
        DeploymentAddRevisionModalSelectedPresetQuery$data['deploymentRevisionPreset']
      >
    >
  >(new Map());
  const fetchPresetData = async (
    presetId: string,
  ): Promise<NonNullable<
    DeploymentAddRevisionModalSelectedPresetQuery$data['deploymentRevisionPreset']
  > | null> => {
    const cached = presetDataCacheRef.current.get(presetId);
    if (cached) return cached;
    const result =
      await fetchQuery<DeploymentAddRevisionModalSelectedPresetQuery>(
        relayEnvironment,
        graphql`
          query DeploymentAddRevisionModalSelectedPresetQuery($id: UUID!) {
            deploymentRevisionPreset(id: $id) {
              id
              runtimeVariantId
              clusterMode
              clusterSize
              environ
              resourceOpts
              image {
                id
                name
                architecture
              }
              resourceSlots {
                slotName
                quantity
              }
            }
          }
        `,
        { id: presetId },
        { fetchPolicy: 'store-or-network' },
      ).toPromise();
    const preset = result?.deploymentRevisionPreset ?? null;
    if (preset) {
      presetDataCacheRef.current.set(presetId, preset);
    }
    return preset;
  };

  // The `deployment` selection lets the mutation update the parent deployment
  // record in the Relay store, so the revision history rows and the current /
  // target revision panels stay consistent without a manual refresh.
  const [commitAdd, isAddInFlight] =
    useMutation<DeploymentAddRevisionModalAddMutation>(graphql`
      mutation DeploymentAddRevisionModalAddMutation(
        $deploymentId: UUID!
        $input: AddDeploymentRevisionInput!
      ) {
        addDeploymentRevision(deploymentId: $deploymentId, input: $input) {
          id
          ...DeploymentRevisionDetail_revision
          deployment {
            id
            currentRevisionId
            targetRevisionId
            desiredState
            currentRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
            targetRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
          }
        }
      }
    `);

  const [commitAddModelRevision, isAddModelInFlight] =
    useMutation<DeploymentAddRevisionModalAddModelRevisionMutation>(graphql`
      mutation DeploymentAddRevisionModalAddModelRevisionMutation(
        $modelDeploymentId: UUID!
        $input: AddModelRevisionInput!
      ) {
        addModelRevision(modelDeploymentId: $modelDeploymentId, input: $input) {
          id
          ...DeploymentRevisionDetail_modelRevision
          deploymentRevision {
            id
            ...DeploymentRevisionDetail_revision
            deployment {
              id
              currentRevisionId
              targetRevisionId
              desiredState
              currentRevision {
                id
                ...DeploymentRevisionDetail_revision
              }
              targetRevision {
                id
                ...DeploymentRevisionDetail_revision
              }
            }
          }
        }
      }
    `);

  // A stored accelerator quantity in the unit of the form field.
  const toAcceleratorAmount = (slotName: string, quantity: string) => {
    if (isBytesResourceSlot(slotName, mergedResourceSlots)) {
      return toResourceSlotAmount(slotName, quantity, mergedResourceSlots);
    }
    return slotName === 'cuda.shares'
      ? parseFloat(quantity)
      : parseInt(quantity, 10);
  };

  // Build a Custom-form prefill object from a preset node read off the
  // singular `deploymentRevisionPreset(id:)` query (resolved via
  // `fetchPresetData`).
  const buildPrefillFromPreset = (
    preset: NonNullable<
      DeploymentAddRevisionModalSelectedPresetQuery$data['deploymentRevisionPreset']
    >,
  ): Partial<FormValues> => {
    const slots = preset.resourceSlots;
    const cpuSlot = slots.find((s) => s.slotName === 'cpu');
    const memSlot = slots.find((s) => s.slotName === 'mem');
    const acceleratorSlot = slots.find(
      (s) => s.slotName !== 'cpu' && s.slotName !== 'mem',
    );

    const shmemEntry = jsonToEntries(preset.resourceOpts).find(
      (e) => e.name === 'shmem',
    );

    const clusterMode =
      preset.clusterMode === 'SINGLE_NODE'
        ? ('single-node' as const)
        : ('multi-node' as const);

    const imageFullName = toImageFullName(preset.image);

    const environEntries = jsonToEntries(preset.environ).map((e) => ({
      variable: e.name,
      value: e.value,
    }));

    // `setFieldsValue` accepts a deep partial structurally even though
    // FormValues' nested `environments` requires `environment` / `image`.
    // Build as a loosely-typed record and let antd handle merging.
    const prefill: Record<string, unknown> = {
      cluster_mode: clusterMode,
      cluster_size: preset.clusterSize,
      allocationPreset: 'custom',
      resource: {
        cpu: cpuSlot ? Number(cpuSlot.quantity) : 0,
        mem: toExactSizeInput(String(memSlot?.quantity ?? '0')),
        shmem: toExactSizeInput(shmemEntry?.value ?? AUTOMATIC_DEFAULT_SHMEM),
        ...(acceleratorSlot
          ? {
              acceleratorType: acceleratorSlot.slotName,
              accelerator: toAcceleratorAmount(
                acceleratorSlot.slotName,
                String(acceleratorSlot.quantity),
              ),
            }
          : {}),
      },
      enabledAutomaticShmem: !shmemEntry,
      runtimeVariantId: preset.runtimeVariantId ?? undefined,
      environ: environEntries,
      ...(imageFullName ? { environments: { version: imageFullName } } : {}),
    };

    return prefill as Partial<FormValues>;
  };

  const handleModeChange = async (next: 'preset' | 'custom') => {
    if (next === effectiveMode) return;
    setHasSwitchedMode(true);

    if (effectiveMode === 'preset' && next === 'custom') {
      // Carry the currently selected preset (if any) into the Custom form.
      // Also carry the model folder the user picked in Preset mode (spec (d)).
      //
      // Read the preset id from the form (source of truth for the selection,
      // since `BAIAvailablePresetSelect` is wrapped in a named `Form.Item`),
      // then resolve the preset's full data via the singular
      // `deploymentRevisionPreset(id:)` query so this works regardless of
      // which page the select scrolled to.
      const presetValues = presetForm.getFieldsValue();
      const selectedPresetId = presetValues.revisionPresetId;
      let prefill: Partial<FormValues> = {};
      if (selectedPresetId) {
        const preset = await fetchPresetData(selectedPresetId);
        if (preset) {
          prefill = buildPrefillFromPreset(preset);
        }
      }
      if (presetValues.modelFolderId) {
        prefill.modelFolderId = presetValues.modelFolderId;
      }
      if (presetValues.runtimeVariantId) {
        prefill.runtimeVariantId = presetValues.runtimeVariantId;
      }
      setPresetTransferPrefill(
        Object.keys(prefill).length > 0 ? prefill : null,
      );
      setMode('custom');
      return;
    }

    // Custom → Preset: discard custom edits (spec line 206), but carry over
    // the model folder the user picked in Custom mode so the selection is
    // not lost across mode switches (parallel to Preset → Custom carry-over).
    const customValues = customForm.getFieldsValue();
    const carryOver: Partial<PresetFormValues> = {};
    if (customValues.modelFolderId) {
      carryOver.modelFolderId = customValues.modelFolderId;
      // Custom mode only has a model folder, so force the Preset source back to
      // 'folder' and drop any leftover card selection. Otherwise a prior
      // `presetModelSource: 'card'` would persist and the carried folder would
      // be ignored at submit (which reads `selectedCardVfolderId` for cards).
      carryOver.presetModelSource = 'folder';
      carryOver.modelCardId = undefined;
      setSelectedCardVfolderId(null);
    }
    if (
      customValues.runtimeVariantId &&
      customValues.runtimeVariantId !==
        presetForm.getFieldValue('runtimeVariantId')
    ) {
      carryOver.runtimeVariantId = customValues.runtimeVariantId;
      // A preset belongs to its runtime.
      carryOver.revisionPresetId = undefined;
    }
    customForm.resetFields();
    setPresetTransferPrefill(null);
    setCustomTransferPrefill(
      Object.keys(carryOver).length > 0 ? carryOver : null,
    );
    setMode('preset');
  };

  // Build the form values that mirror a revision (either the deployment's
  // current revision via the "Load current revision" button, or the source
  // revision passed in via `sourceRevisionFrgmt`) and push them into the
  // Custom antd Form. The React Compiler handles memoization under the
  // `'use memo'` directive so a plain function suffices.
  const applyRevisionToCustomForm = (rev: RevisionPrefillData) => {
    const slots = rev.resourceSlots;
    const cpuSlot = slots.find((s) => s.slotName === 'cpu');
    const memSlot = slots.find((s) => s.slotName === 'mem');
    const acceleratorSlot = slots.find(
      (s) => s.slotName !== 'cpu' && s.slotName !== 'mem',
    );

    const shmemEntry = jsonToEntries(rev.resourceOpts).find(
      (e) => e.name === 'shmem',
    );

    // The query selects `runtimeVariant.name` and `readsVfolderConfigFiles`,
    // so the prefill path knows the variant metadata without waiting for
    // `BAIRuntimeVariantSelect` to resolve it.
    const variantName = rev.runtimeVariant?.name ?? '';
    const readsVfolderConfigFiles =
      !!rev.runtimeVariant?.readsVfolderConfigFiles;
    // Seed `runtimeVariantMap` so submit and any other consumers can resolve
    // `runtimeVariantId → { name, readsVfolderConfigFiles }` immediately,
    // without waiting for `BAIRuntimeVariantSelect`'s point lookup to
    // finish.
    const variantId = rev.runtimeVariantId;
    if (variantId && variantName) {
      setRuntimeVariantMap((prev) => ({
        ...prev,
        [variantId]: { name: variantName, readsVfolderConfigFiles },
      }));
    }
    const service = parseModelDefinition(rev.modelDefinition)[0]?.service;
    // A disabled source revision carries `enable: false`; treat that as
    // "no health check" for prefill so form fields stay empty.
    const healthCheck =
      service?.healthCheck && service.healthCheck.enable !== false
        ? service.healthCheck
        : undefined;
    // Command-mode prefill applies only to variants that read the vfolder config
    // files, since they are the only ones that expose the Service Configuration
    // (command) fields. A variant that does not read them can still carry a
    // stored command; prefilling from it would load that command into fields the
    // user cannot see, and it would then follow along when they switch to a
    // variant that does show them. Within a reading variant, prefill only when
    // the revision actually carries a command — either as a single string or as
    // a token list, depending on the manager that wrote it.
    const hasCustomCommand =
      readsVfolderConfigFiles &&
      !!service &&
      (!!service.command || (service.startCommand?.length ?? 0) > 0);
    // Reconstruct the command string and Execution + Shell UI state from
    // whichever field the revision carries (FR-3205).
    const commandModeState = deriveCommandModeState({
      command: service?.command,
      shell: service?.shell,
      startCommand: service?.startCommand,
    });

    // Hydrate the runtime-parameter section from the revision's preset values
    // (non-custom variants). Preset values are their own field now — no longer
    // encoded into `environ` / EXTRA_ARGS — so we feed them through directly,
    // keyed by preset id.
    if (!readsVfolderConfigFiles && variantName) {
      const presetValues = rev.presetValues.flatMap((p) =>
        p.runtimeVariantPresetId
          ? [{ presetId: p.runtimeVariantPresetId, value: p.value }]
          : [],
      );
      setInitialRuntimePresetValues(
        presetValues.length > 0 ? presetValues : undefined,
      );
    }
    const extraArgsEnvName = readsVfolderConfigFiles
      ? undefined
      : getExtraArgsEnvName(variantName);
    const { extraArgs, rest: environEntries } = splitExtraArgsEnv(
      jsonToEntries(rev.environ),
      extraArgsEnvName,
    );
    setInitialRuntimeCustomArgs(
      extraArgsEnvName && extraArgs !== undefined
        ? { envName: extraArgsEnvName, value: extraArgs }
        : undefined,
    );
    setRuntimeParamsHydrationKey((key) => key + 1);

    // A model revision lists the model folder in `mounts` as well, and the
    // form sends it through `modelMountConfig`. The same folder at another
    // subpath is a mount of its own.
    const modelMount = rev.modelMountConfig;
    const extraMounts = rev.mounts.filter(
      (m) =>
        m.vfolderId !== modelMount?.vfolderId ||
        normalizeSubpath(m.subpath) !== normalizeSubpath(modelMount?.subpath),
    );

    customForm.setFieldsValue({
      cluster_mode:
        rev.clusterMode === 'SINGLE_NODE' ? 'single-node' : 'multi-node',
      cluster_size: rev.clusterSize,
      // `custom` keeps the auto pick off these values; `keepRestoredAllocation`
      // on `ResourceAllocationFormItems` keeps them when custom allocation is off.
      allocationPreset: 'custom',
      resource: {
        cpu: cpuSlot ? Number(cpuSlot.quantity) : 0,
        mem: toExactSizeInput(String(memSlot?.quantity ?? '0')),
        shmem: toExactSizeInput(shmemEntry?.value ?? AUTOMATIC_DEFAULT_SHMEM),
        ...(acceleratorSlot
          ? {
              acceleratorType: acceleratorSlot.slotName,
              accelerator: toAcceleratorAmount(
                acceleratorSlot.slotName,
                String(acceleratorSlot.quantity),
              ),
            }
          : {}),
      },
      enabledAutomaticShmem: !shmemEntry,
      extraVFolderMounts: extraMounts.flatMap((m) => {
        const vfolderId = m.vfolderId;
        // A purged folder has no id to mount again.
        if (!vfolderId) return [];
        // The name is not on the mount; `fillMountFolderNames` replaces the
        // id with it once the folders are read.
        const name = vfolderId;
        return [
          {
            vfolderId,
            name,
            // No name yet: with the id here, `/home/work/<id>` would be
            // taken for the default path and follow the folder name.
            mountDestination: mountDestinationToInput(
              '',
              m.mountDestination ?? undefined,
            ),
            subpath: m.subpath ?? '',
          },
        ];
      }),
      runtimeVariantId: rev.runtimeVariantId,
      modelFolderId: rev.modelMountConfig?.vfolderId ?? undefined,
      // Model-folder mount config (destination + subpath) for the plain inputs
      // beneath the folder selector (FR-3205).
      modelMountDestination: rev.modelMountConfig?.mountDestination,
      modelSubpath: rev.modelMountConfig?.subpath ?? undefined,
      definitionPath: prefillDefinitionPath(
        rev.modelMountConfig?.definitionPath,
        hideModelDefinitionPath,
      ),
      // `ImageEnvironmentSelectFormItems` matches the form's
      // `environments.version` against its image catalog by full name
      // (`registry/namespace:tag@architecture`); the architecture suffix is
      // required so the exact-match step picks the originally-used image
      // instead of falling back to the first architecture in the sorted list
      // (e.g. aarch64 for an x86_64 deployment). Setting this drives the rest
      // of the environment selector and ultimately populates
      // `environments.image.id`.
      environments: rev.image?.name
        ? { version: toImageFullName(rev.image) }
        : undefined,
      // EnvVarFormList stores entries as { variable, value } — translate
      // from the GraphQL `{ name, value }` shape on prefill.
      environ: environEntries.map((e) => ({
        variable: e.name,
        value: e.value,
      })),
      // Health check prefill applies to every runtime variant and mode
      // (FR-3068): the checkbox + fields reflect the source revision's
      // health-check override regardless of how the definition is provided.
      enableHealthCheck: !!healthCheck,
      healthCheck: {
        path: healthCheck?.path ?? undefined,
        initialDelay: healthCheck?.initialDelay ?? undefined,
        maxRetries: healthCheck?.maxRetries ?? undefined,
        interval: healthCheck?.interval ?? undefined,
        maxWaitTime: healthCheck?.maxWaitTime ?? undefined,
        expectedStatusCode: healthCheck?.expectedStatusCode ?? undefined,
      },
      // Pre-start actions prefill (FR-3205): translate from the GraphQL shape
      // (args as object) to the form shape (args as JSON string).
      preStartActions:
        service?.preStartActions.map((a) => ({
          action: a.action,
          args: JSON.stringify(a.args),
        })) ?? [],
      ...(hasCustomCommand && service
        ? {
            startCommand: commandModeState.command,
            execution: commandModeState.execution,
            shell: commandModeState.shell,
            port: service.port,
          }
        : {}),
    });
    void fillMountFolderNames(extraMounts);
  };

  // `DeploymentRevisionMount` carries the folder id only. Read the names of
  // the prefilled extra mounts and put them in the form rows, keeping the
  // destination the way the user would have typed it.
  const fillMountFolderNames = async (
    mounts: RevisionPrefillData['mounts'],
  ) => {
    const ids = _.compact(mounts.map((m) => m.vfolderId));
    if (ids.length === 0) return;
    try {
      // `vfolder(id:)` reads a folder by id whatever its scope, so a folder of
      // the deployment's project is found too.
      const results = await Promise.all(
        ids.map((id) =>
          fetchQuery<DeploymentAddRevisionModalMountFoldersQuery>(
            relayEnvironment,
            graphql`
              query DeploymentAddRevisionModalMountFoldersQuery($id: UUID!) {
                vfolder(id: $id) {
                  entityId
                  name
                }
              }
            `,
            { id },
            { fetchPolicy: 'store-or-network' },
          ).toPromise(),
        ),
      );
      const names = new Map(
        results.flatMap((result) =>
          result?.vfolder
            ? [[result.vfolder.entityId, result.vfolder.name]]
            : [],
        ),
      );
      const rows: VFolderMountConfigValue[] =
        customForm.getFieldValue('extraVFolderMounts') ?? [];
      customForm.setFieldValue(
        'extraVFolderMounts',
        rows.map((row) => {
          const name = names.get(row.vfolderId);
          if (!name || row.name !== row.vfolderId) return row;
          return {
            ...row,
            name,
            // Each row keeps its own destination; a folder can have several.
            mountDestination:
              row.mountDestination === name ? '' : row.mountDestination,
          };
        }),
      );
    } catch (error) {
      // The id stays as the row name; the rows still submit correctly.
      logger.error(
        '[DeploymentAddRevisionModal] failed to read the extra mount folder names',
        error,
      );
    }
  };

  // One-shot consumption of preset-transfer prefill when the user transitions
  // to Custom mode. The Preset→Custom switch sets `presetTransferPrefill`;
  // here we apply it as soon as Custom mode is active, then clear it.
  const consumePresetTransferPrefill = useEffectEvent(() => {
    if (!presetTransferPrefill) return;
    customForm.setFieldsValue(presetTransferPrefill as FormValues);
    setPresetTransferPrefill(null);
  });

  // Mirror image of the above for Custom → Preset transitions. Applied after
  // the Preset form mounts, since `setFieldsValue` before the fields are
  // registered does not stick.
  const consumeCustomTransferPrefill = useEffectEvent(() => {
    if (!customTransferPrefill) return;
    presetForm.setFieldsValue(customTransferPrefill as PresetFormValues);
    setCustomTransferPrefill(null);
  });

  // Apply the source-revision prefill exactly once on first Custom-mode
  // mount when the modal was opened with a `sourceRevisionFrgmt`. Tracked
  // via `hasAppliedSourcePrefill` so a subsequent Preset→Custom toggle
  // does not stomp the user's edits, and the work runs through
  // `useEffectEvent` so we read the latest closures without subscribing
  // the effect to them.
  const applySourcePrefillOnce = useEffectEvent(() => {
    if (hasAppliedSourcePrefill) return;
    if (!sourceRevision) return;
    applyRevisionToCustomForm(sourceRevision);
    setHasAppliedSourcePrefill(true);
  });

  // Preset-mode twin of the source prefill: restores `revisionPresetId` +
  // model folder. The model-CARD selection is NOT restored (skipped in this
  // scope): a revision records only the mounted vfolder UUID, not the card
  // it came from, so a card-born revision prefills as a 'folder' source
  // pointing at the card's backing folder. A revision without
  // `revisionPresetId` (custom-made, or preset since deleted) cannot be represented in Preset mode at all, so flip to Custom
  // and let `applySourcePrefillOnce` take over — otherwise the "Add new
  // revision from this" entry silently does nothing when the modal
  // remembers Preset mode.
  const applySourcePresetPrefillOnce = useEffectEvent(() => {
    if (hasAppliedSourcePresetPrefill) return;
    if (!sourceRevision) return;
    setHasAppliedSourcePresetPrefill(true);
    if (!sourceRevision.revisionPresetId) {
      setMode('custom');
      return;
    }
    setSelectedCardVfolderId(null);
    presetForm.setFieldsValue({
      presetModelSource: 'folder',
      modelCardId: undefined,
      runtimeVariantId: sourceRevision.runtimeVariantId ?? undefined,
      revisionPresetId: sourceRevision.revisionPresetId,
      modelFolderId: sourceRevision.modelMountConfig?.vfolderId ?? undefined,
    });
  });

  // Pair with `handleLoadCurrent` below — when the user clicks "Load
  // current revision" while in Preset mode, we flip to Custom and queue the
  // apply via `pendingLoadCurrent`. This effect drains the queue once the
  // Custom form has actually mounted.
  const applyPendingLoadCurrent = useEffectEvent(() => {
    if (!pendingLoadCurrent) return;
    if (!currentRevision) return;
    applyRevisionToCustomForm(currentRevision);
    setPendingLoadCurrent(false);
    setHasLoadedCurrent(true);
    message.success(t('deployment.CurrentRevisionConfigurationLoaded'));
  });

  useEffect(() => {
    if (effectiveMode === 'custom') {
      // These prefill helpers call setFieldsValue on the freshly-mounted form
      // (which only sticks post-mount) alongside tracking-state updates, so they
      // must run in this mode-transition effect rather than during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- setState is coupled to post-mount form prefill and must run in this effect
      consumePresetTransferPrefill();
      applySourcePrefillOnce();
      applyPendingLoadCurrent();
    } else {
      consumeCustomTransferPrefill();
      applySourcePresetPrefillOnce();
    }
  }, [effectiveMode]);

  // In the create window the resource group is chosen while the form is up.
  useEffect(() => {
    if (firstRevision?.resourceGroupName) {
      customForm.setFieldValue(
        'resourceGroup',
        firstRevision.resourceGroupName,
      );
    }
  }, [customForm, firstRevision?.resourceGroupName, effectiveMode]);

  // "Load current revision" entry point — visible mode-independently as the
  // alert above the modal forms. In Custom mode we apply immediately; in
  // Preset mode we flip to Custom first and let the mode-transition effect
  // drain the apply queue once the Custom form has mounted.
  const handleLoadCurrent = () => {
    if (!currentRevision) return;
    if (effectiveMode === 'custom') {
      applyRevisionToCustomForm(currentRevision);
      setHasLoadedCurrent(true);
      message.success(t('deployment.CurrentRevisionConfigurationLoaded'));
      return;
    }
    setPendingLoadCurrent(true);
    setMode('custom');
  };

  // Collect runtime-variant preset values as a standalone list keyed by preset
  // id (`{ presetId, value }`), kept separate from `environ`. Sent to the
  // backend as `presetValues`. Reads from the
  // form's `runtimeParams` namespace (native-typed values), stringifying each
  // touched non-empty value before delegating to the schema helper.
  const collectRuntimeVariantPresetValues = (
    runtimeParams: RuntimeParameterValues | undefined,
  ): RuntimeVariantPresetValueEntry[] => {
    const groups = runtimeParamGroupsRef.current;
    if (!groups || !runtimeParams) return [];

    // Form values are native-typed (number/boolean/string); the backend's
    // preset value list works on the API's string encoding.
    const stringValues: Record<string, string> = {};
    for (const [key, val] of Object.entries(runtimeParams)) {
      if (val === undefined || val === null || val === '') continue;
      stringValues[key] = String(val);
    }

    return buildRuntimeVariantPresetValues(
      groups,
      stringValues,
      runtimeParamTouchedKeysRef.current,
    );
  };

  // Warns when the TP runtime parameter and the requested fGPU quantity
  // conflict (lablup/backend.ai-webui#11283). Dependencies match exact paths
  // only, so the TP field's own path is listed, not just its namespace.
  const tpFgpuDependencies: NamePath[] = tpParamKey
    ? [[RUNTIME_PARAMS_NAMESPACE], [RUNTIME_PARAMS_NAMESPACE, tpParamKey]]
    : [[RUNTIME_PARAMS_NAMESPACE]];
  // A variant switch or a restored revision brings the TP parameter without a
  // field edit. An empty accelerator is skipped: it would show `required`.
  useEffect(() => {
    if (Number(customForm.getFieldValue(['resource', 'accelerator'])) > 0) {
      customForm.validateFields([['resource', 'accelerator']]).catch(() => {});
    }
    customForm
      .validateFields(['allocationPreset'], { dirty: true })
      .catch(() => {});
  }, [customForm, tpParamKey]);
  const tpFgpuAcceleratorRules = [
    {
      warningOnly: true,
      validator: async (_rule: unknown, value: number) => {
        const tpParam = findTensorParallelParam(runtimeParamGroupsRef.current);
        if (!tpParam) return Promise.resolve();
        const accelType = customForm.getFieldValue([
          'resource',
          'acceleratorType',
        ]);
        if (typeof accelType !== 'string' || !accelType.endsWith('.shares')) {
          return Promise.resolve();
        }
        if (!Number.isFinite(value) || value <= 0) return Promise.resolve();
        const tpValue = effectiveTensorParallelValue(
          tpParam,
          customForm.getFieldValue(RUNTIME_PARAMS_NAMESPACE),
        );
        if (tpValue == null) return Promise.resolve();
        const kind = tensorParallelFgpuWarningKind(tpValue, value);
        if (kind === 'nonInteger') {
          return Promise.reject(
            t('deployment.TensorParallelFgpuNotInteger', {
              tp: tpValue,
              gpu: value,
            }),
          );
        }
        if (kind === 'mismatch') {
          return Promise.reject(
            t('deployment.TensorParallelFgpuMismatch', {
              tp: tpValue,
              gpu: value,
            }),
          );
        }
        return Promise.resolve();
      },
    },
  ];

  // `scrollToFirstError` walks `errorFields` in field *registration* order, not
  // DOM order, so DOM order is resolved by querying the document instead — the
  // first match is the errored item highest on screen. The status surface is
  // BAIFormItem's `data-status="error"` (see BAIFormItem.tsx, which aggregates
  // nested noStyle children's errors into the wrapper).
  const handleFinishFailed = () => {
    requestAnimationFrame(() => {
      const firstErrorEl = queryWithinOpenModal(
        '.uic-form-item[data-status="error"]',
      );
      if (firstErrorEl) {
        firstErrorEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  };

  const handleCustomFinish = async (values: FormValues): Promise<void> => {
    // Surface the image error on the field the user actually used — the
    // "Image Name (Manual)" input when they typed a name, otherwise the
    // Environments/Version dropdown. Both are owned by the shared
    // `ImageEnvironmentSelectFormItems`, so the modal raises the error with
    // `setFields` (it can't attach a `rules` validator to them) and scrolls that
    // specific field into view with antd's `scrollToField` (the setFields error
    // is raised post-submit, so `scrollToFirstError` never fires for it).
    const flagImageError = (
      name: ['environments', 'manual'] | ['environments', 'version'],
      messageKey: string,
    ) => {
      customForm.setFields([{ name, errors: [t(messageKey)] }]);
      customForm.scrollToField(name, { behavior: 'smooth', block: 'center' });
    };

    // The revision mutation only references an image by id (`ImageInput.id`).
    // The image field has two input modes (see `ImageEnvironmentSelectFormItems`):
    //   - picking from the Environments/Version dropdown populates
    //     `environments.image` (an object carrying `id`);
    //   - typing a name into the "Manual image name" field populates
    //     `environments.manual` (a string) and clears `environments.image`.
    // The mutation needs an id, so resolve the manually entered reference to a
    // registered image id here before committing (FR-3278).
    //
    // This client-side resolve is a workaround for the id-only mutation input;
    // the deeper fix is BA-6774 (accept an image by reference server-side),
    // after which this step can be dropped behind a manager-version gate.
    let imageId = values.environments?.image?.id;
    const manualImageName = values.environments?.manual?.trim();
    // Image errors are shown on the manual-name input if the user typed one,
    // otherwise on the Environments/Version dropdown.
    const imageFieldName:
      ['environments', 'manual'] | ['environments', 'version'] = manualImageName
      ? ['environments', 'manual']
      : ['environments', 'version'];
    if (!imageId && manualImageName) {
      // Manual names may carry an `@architecture` suffix; pass it through so the
      // lookup matches the exact image instead of the manager's default
      // architecture.
      const [reference, architecture] = manualImageName.split('@');
      setIsResolvingImage(true);
      // A name without `@architecture` matches whichever architecture comes first.
      try {
        const result =
          await fetchQuery<DeploymentAddRevisionModalManualImageQuery>(
            relayEnvironment,
            graphql`
              query DeploymentAddRevisionModalManualImageQuery(
                $projectId: UUID!
                $filter: ImageFilter
              ) {
                project(id: $projectId) {
                  id
                  images(filter: $filter, limit: 1) {
                    items {
                      id
                      entityId
                    }
                  }
                }
              }
            `,
            {
              projectId: deploymentProject?.id ?? deployment?.projectId ?? '',
              filter: {
                name: { equals: reference },
                ...(architecture
                  ? { architecture: { equals: architecture } }
                  : {}),
              },
            },
            { fetchPolicy: 'network-only' },
          ).toPromise();
        imageId = result?.project?.images.items[0]?.entityId;
      } catch (error) {
        // A thrown error here is a transport/GraphQL failure — an unmatched
        // reference resolves to `null`, not an error. Surface and log it as a
        // generic failure so a transient error isn't mislabeled as
        // "image not found".
        logger.error(
          '[DeploymentAddRevisionModal] failed to resolve manual image reference',
          error,
        );
        message.error(t('general.ErrorOccurred'));
        return;
      } finally {
        setIsResolvingImage(false);
      }
      if (!imageId) {
        flagImageError(imageFieldName, 'modelService.ManualImageNotFound');
        return;
      }
    }

    if (!imageId) {
      flagImageError(imageFieldName, 'modelService.ImageRequired');
      return;
    }
    // The dropdown value may be a Relay global id; the input takes the UUID.
    const decodedImageId = safeDecodeUuid(imageId);
    if (!decodedImageId) {
      flagImageError(imageFieldName, 'modelService.ImageRequired');
      return;
    }

    const slotEntries: { slotName: string; quantity: string }[] = [
      { slotName: 'cpu', quantity: String(values.resource.cpu) },
      { slotName: 'mem', quantity: toSlotQuantity(values.resource.mem) },
    ];
    if (
      values.resource.acceleratorType &&
      values.resource.accelerator &&
      values.resource.accelerator > 0
    ) {
      slotEntries.push({
        slotName: values.resource.acceleratorType,
        quantity: toResourceSlotQuantity(
          values.resource.acceleratorType,
          values.resource.accelerator,
          mergedResourceSlots,
        ),
      });
    }

    const optsEntries: { name: string; value: string }[] = [];
    if (values.resource.shmem) {
      optsEntries.push({ name: 'shmem', value: values.resource.shmem });
    }

    const clusterMode =
      values.cluster_mode === 'single-node' ||
      (values.cluster_mode === 'multi-node' && values.cluster_size === 1)
        ? 'SINGLE_NODE'
        : 'MULTI_NODE';

    const extraMounts = resolveVFolderMounts(values.extraVFolderMounts).map(
      (mount) => ({
        vfolderId: mount.vfolderId,
        mountDestination: mount.mountDestination,
        ...(mount.subpath ? { subpath: mount.subpath } : {}),
      }),
    );

    const variant = runtimeVariantMap[values.runtimeVariantId];
    const variantName = variant?.name ?? '';
    // Whether this variant reads the vfolder config files (command /
    // modelDefinition override).
    const readsVfolderConfigFiles = !!variant?.readsVfolderConfigFiles;

    // Resolve the model folder's mount destination + subpath from the plain
    // inputs beneath the folder selector (FR-3205). An empty destination falls
    // back to the conventional `/models` model mount root.
    const selectedModelFolderUuid = values.modelFolderId;
    const modelMountDestination =
      values.modelMountDestination?.trim() || '/models';
    const modelMountSubpath = values.modelSubpath?.trim() || null;

    // `environ` now carries ONLY the user's manual Environment Variables —
    // runtime-variant preset values are no longer merged in here.
    const environRecord: Record<string, string> = {};
    for (const { variable, value } of values.environ ?? []) {
      if (variable) environRecord[variable] = value;
    }
    // Custom arguments travel in the runtime's extra-args env var, after
    // anything the user put in that variable by hand.
    const extraArgsEnvName = readsVfolderConfigFiles
      ? undefined
      : getExtraArgsEnvName(variantName);
    const environJson = mergeExtraArgsEnv(
      environRecord,
      extraArgsEnvName,
      runtimeCustomParamRowsRef.current.map((row) => ({
        name: row.name,
        value: values.runtimeCustomParams?.[row.id] ?? '',
      })),
    );

    // Health check is opt-in via the explicit checkbox (FR-3068), shown for
    // every runtime variant and definition mode; blank fields are left to the
    // manager's defaults. For non-command modes (non-custom runtimes and
    // custom+file) we send a minimal modelDefinition override containing only
    // the health check when enabled.
    const healthCheckEnabled = !!values.enableHealthCheck;
    const healthCheck = (() => {
      const configuredFields = _.omitBy(
        {
          path: values.healthCheck?.path,
          interval: values.healthCheck?.interval,
          maxRetries: values.healthCheck?.maxRetries,
          maxWaitTime: values.healthCheck?.maxWaitTime,
          initialDelay: values.healthCheck?.initialDelay,
          expectedStatusCode: values.healthCheck?.expectedStatusCode,
        },
        // Blank fields are omitted so the manager applies its defaults.
        (v) => v === null || v === undefined || v === '',
      );
      // Always send the object so the server can seed defaults.
      return healthCheckEnabled
        ? { enable: true, ...configuredFields }
        : { enable: false };
    })();

    // Runtime-variant preset values are their own list (kept out of `environ`),
    // sent as `presetValues`. Only collected
    // for variants that do NOT read the vfolder config files.
    const runtimeVariantPresetValues = readsVfolderConfigFiles
      ? []
      : collectRuntimeVariantPresetValues(values.runtimeParams);

    // Start Command (FR-3205): send the user's raw command string in `command`
    // plus a `shell` derived from the Execution mode (Shell → selected shell,
    // Exec → null).
    const commandServiceFields = {
      command: values.startCommand ?? '',
      shell: resolveCommandShell({
        execution: values.execution,
        shell: values.shell,
      }),
    };

    // Pre-start actions from the form (FR-3205). Parse the JSON `args` string
    // for each entry; fallback to `{}` on invalid JSON.
    const preStartActions = (values.preStartActions ?? [])
      .filter((a) => a.action)
      .map((a) => ({
        action: a.action,
        args: (() => {
          try {
            return JSON.parse(a.args || '{}');
          } catch {
            return {};
          }
        })(),
      }));

    // Build the model definition from the service config fields. Custom
    // variants (readsVfolderConfigFiles) expose command/port; all variants
    // expose health check and pre-start actions. The definition is sent
    // whenever any service field has data — not just when a command is typed.
    const hasServiceConfig =
      readsVfolderConfigFiles && (values.startCommand || values.port != null);
    const hasHealthOrPreStart =
      healthCheckEnabled || preStartActions.length > 0;

    const modelDefinition = hasServiceConfig
      ? buildModelDefinitionJson([
          {
            name: 'model',
            modelPath: modelMountDestination,
            service: {
              preStartActions,
              startCommand: commandServiceFields.command,
              shell: commandServiceFields.shell,
              port: values.port ?? 8000,
              healthCheck,
            },
          },
        ])
      : hasHealthOrPreStart
        ? buildModelDefinitionJson([
            {
              service: {
                healthCheck,
                preStartActions,
              },
            },
          ])
        : null;

    const input: DeploymentInitialRevisionInput = {
      clusterMode,
      clusterSize: values.cluster_size,
      imageId: decodedImageId,
      resourceSlots: slotEntries,
      resourceOpts: entriesToJson(optsEntries),
      runtimeVariantId: values.runtimeVariantId,
      environ: entriesToJson(
        Object.entries(environJson).map(([name, value]) => ({ name, value })),
      ),
      // Preset values are sent as their own field, keyed by preset id —
      // NOT folded into `environ`.
      presetValues: runtimeVariantPresetValues.map((p) => ({
        runtimeVariantPresetId: p.presetId,
        value: p.value,
      })),
      modelMountConfig: {
        vfolderId: selectedModelFolderUuid,
        mountDestination: modelMountDestination,
        // Only variants that read the vfolder config files expose this
        // field; anything left in the form store for the others is not
        // theirs to send.
        definitionPath: definitionPathToSubmit(values.definitionPath, {
          readsVfolderConfigFiles,
          isHidden: hideModelDefinitionPath,
        }),
        // `subpath` mounts a subfolder inside the model vfolder.
        subpath: modelMountSubpath,
      },
      modelDefinition,
      mounts: extraMounts,
    };

    addRevision(input, customForm);
  };

  // Hands the confirmed revision to the create window, or adds it through the
  // API of the deployment's kind.
  const addRevision = (
    revisionInput: DeploymentInitialRevisionInput,
    submittedForm: { resetFields: () => void },
  ) => {
    if (firstRevision) {
      firstRevision.onSubmit(revisionInput);
      return;
    }
    setRefusedAdd(null);
    const input = { ...revisionInput, activate: autoActivate };
    const deploymentId = deployment?.entityId ?? '';
    if (isModelDeployment) {
      commitAddModelRevision({
        variables: { modelDeploymentId: deploymentId, input },
        onCompleted: (response, errors) => {
          if (errors && errors.length > 0) {
            if (parseForbiddenCode(getErrorCode(errors[0]))) {
              setRefusedAdd(errors[0]);
              return;
            }
            logger.error(
              '[DeploymentAddRevisionModal] failed to add the revision',
              errors[0],
            );
            message.error(
              errors[0].message?.includes(
                'Another deployment is already in progress',
              )
                ? t('deployment.AnotherDeploymentInProgress')
                : (errors[0].message ?? t('general.ErrorOccurred')),
            );
            return;
          }
          submittedForm.resetFields();
          message.success(t('deployment.RevisionAdded'));
          onRequestClose(
            true,
            response.addModelRevision.deploymentRevision,
            response.addModelRevision,
          );
        },
        onError: (error) => {
          if (parseForbiddenCode(getErrorCode(error))) {
            setRefusedAdd(error);
            return;
          }
          logger.error(
            '[DeploymentAddRevisionModal] failed to add the revision',
            error,
          );
          message.error(
            error.message?.includes('Another deployment is already in progress')
              ? t('deployment.AnotherDeploymentInProgress')
              : (error.message ?? t('general.ErrorOccurred')),
          );
        },
      });
      return;
    }
    commitAdd({
      variables: { deploymentId, input },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          if (parseForbiddenCode(getErrorCode(errors[0]))) {
            setRefusedAdd(errors[0]);
            return;
          }
          logger.error(
            '[DeploymentAddRevisionModal] failed to add the revision',
            errors[0],
          );
          message.error(
            errors[0].message?.includes(
              'Another deployment is already in progress',
            )
              ? t('deployment.AnotherDeploymentInProgress')
              : (errors[0].message ?? t('general.ErrorOccurred')),
          );
          return;
        }
        submittedForm.resetFields();
        message.success(t('deployment.RevisionAdded'));
        onRequestClose(true, response.addDeploymentRevision);
      },
      onError: (error) => {
        if (parseForbiddenCode(getErrorCode(error))) {
          setRefusedAdd(error);
          return;
        }
        logger.error(
          '[DeploymentAddRevisionModal] failed to add the revision',
          error,
        );
        message.error(
          error.message?.includes('Another deployment is already in progress')
            ? t('deployment.AnotherDeploymentInProgress')
            : (error.message ?? t('general.ErrorOccurred')),
        );
      },
    });
  };

  const handlePresetFinish = async (
    values: PresetFormValues,
  ): Promise<void> => {
    // Preset mode adds a revision using the selected `revisionPresetId`. Cluster / resource / image / runtime
    // configs are derived server-side from the preset; the client only
    // forwards the model mount source via `modelMountConfig` and the
    // `autoActivate` option. The mount vfolder comes either from the picked
    // model folder or — in "model card" source — from the card's backing
    // vfolder (already a raw UUID).
    // Both branches must resolve to a raw vfolder UUID. Card mode is gated on
    // a required model-card selection, which also records the card's backing
    // vfolder, so an empty id here means the selected card carried no vfolder.
    // Stop instead of sending an empty `vfolderId`, which the mutation would
    // either reject or turn into a revision with an unusable mount.
    const mountVfolderId =
      values.presetModelSource === 'card'
        ? selectedCardVfolderId
        : values.modelFolderId;
    if (!mountVfolderId) {
      message.error(t('deployment.ModelSourceMissingModelFolder'));
      return;
    }
    // `submit()` does not wait for this, so the button needs its own state.
    setIsReadingOverrides(true);
    const overrides = presetOverridesRef.current
      ? await presetOverridesRef.current.getOverrides()
      : {};
    setIsReadingOverrides(false);
    if (!overrides || !isOpenRef.current) return;
    addRevision(
      {
        runtimeVariantId: values.runtimeVariantId,
        revisionPresetId: values.revisionPresetId,
        modelMountConfig: {
          vfolderId: mountVfolderId,
          mountDestination: '/models',
        },
        ...overrides,
      },
      presetForm,
    );
  };

  // Watch the custom form's model folder + runtime variant so the placeholder
  // hook re-reads the definition file when the user changes either. `useWatch`
  // returns undefined until the field registers (Preset mode / before mount),
  // which naturally disables the read.
  const watchedModelFolderId = Form.useWatch('modelFolderId', customForm);
  const watchedRuntimeVariantId = Form.useWatch('runtimeVariantId', customForm);
  const watchedVariant = runtimeVariantMap[watchedRuntimeVariantId ?? ''];
  // Whether the watched variant reads the vfolder config files (command /
  // service-config fields, placeholders), in either Preset or Custom mode.
  const readsVfolderConfigFiles = !!watchedVariant?.readsVfolderConfigFiles;

  // Read the selected model folder's `model-definition.yaml` and use its parsed
  // values as placeholders (display-only hints) on the command fields. Enabled
  // only for a config-reading variant with a folder selected; failures fall
  // back to the DB baseline / static placeholders below.
  const { defaults: vfolderModelDefinitionDefaults } =
    useModelDefinitionPlaceholders(
      watchedModelFolderId,
      readsVfolderConfigFiles,
    );

  // Low-priority placeholder layer: the runtime variant's built-in
  // `defaultModelDefinition`, resolved by the Suspense-wrapped
  // `VariantDefaultModelDefinitionLoader` side query and pushed here via
  // `onLoaded`. It is stored together with the `variantId` it describes because
  // the loader for a newly selected variant suspends before it reports back:
  // without that tag, the previous variant's values would briefly show up as
  // this variant's placeholders.
  const [dbModelDefinitionDefaults, setDbModelDefinitionDefaults] = useState<{
    variantId: string;
    defaults: Partial<ParsedModelDefinition> | null;
  } | null>(null);
  const shouldLoadVariantDefault =
    readsVfolderConfigFiles && !!watchedRuntimeVariantId;
  // A stored baseline counts only while it still describes the current form
  // state: the selected variant must read the vfolder config files in this mode,
  // and the baseline must be the one loaded for that same variant. Deriving this
  // on render — instead of resetting the state whenever either input changes —
  // keeps a stale baseline out of the placeholders without a state write.
  const activeDbModelDefinitionDefaults =
    shouldLoadVariantDefault &&
    dbModelDefinitionDefaults &&
    dbModelDefinitionDefaults.variantId === watchedRuntimeVariantId
      ? dbModelDefinitionDefaults.defaults
      : null;

  // Placeholder precedence: the variant's built-in default (low) < the mounted
  // vfolder's `model-definition.yaml` (high) — the yaml is what the server will
  // actually read, so it wins wherever it speaks. Both layers list only the
  // fields they define, so the merge is field-by-field: a yaml that sets just
  // `start_command` keeps the variant's port / health-check hints rather than
  // blanking them. The Advanced "Model Definition File Path" field is
  // deliberately not an input here — it selects which yaml is read, so feeding
  // it back would make the fields above it depend on their own hint source.
  const modelDefinitionDefaults: Partial<ParsedModelDefinition> | null =
    activeDbModelDefinitionDefaults || vfolderModelDefinitionDefaults
      ? {
          ...activeDbModelDefinitionDefaults,
          // Safe as a plain spread: both layers omit the fields they do not
          // define rather than carrying `undefined`, so the higher layer can
          // never blank a value the lower one supplied.
          ...vfolderModelDefinitionDefaults,
        }
      : null;

  const handleOk = async () => {
    // Explicitly `validateFields()` before triggering the mutation. The
    // subsequent `form.submit()` will also validate, but routing through
    // `onFinishFailed` only — without an awaitable pre-check here — would
    // silently kick off `commitAdd` paths that depend on the user having
    // first dismissed validation errors (project rule: always validate
    // before deploy/commit mutations).
    const activeForm = effectiveMode === 'preset' ? presetForm : customForm;
    try {
      await Promise.all([
        firstRevision?.validateSettings?.(),
        activeForm.validateFields(),
      ]);
    } catch {
      handleFinishFailed();
      return;
    }
    activeForm.submit();
  };

  return (
    <BAIModal
      open={open}
      title={
        <BAIFlex
          direction="row"
          align="center"
          justify="between"
          gap="md"
          wrap="wrap"
          style={{ paddingRight: token('--spacing-6') }}
        >
          <span>
            {firstRevision
              ? t('deployment.CreateDeployment')
              : t('deployment.AddRevision')}
          </span>
          {/* PILOT-DECISION: antd's `style={{fontWeight: 'normal'}}` counter-
              acted the modal title's bold leaking into the Segmented — Astryx
              SegmentedControl styles its own items, so the override is
              dropped. The `label` is aria-only; reuses an existing key. */}
          <BAISegmentedControl
            value={effectiveMode}
            onChange={(next) => {
              void handleModeChange(next as 'preset' | 'custom');
            }}
            aria-label={t('deployment.AddRevision')}
          >
            <BAISegmentedControlItem
              value="preset"
              label={t('deployment.PresetMode')}
            />
            <BAISegmentedControlItem
              value="custom"
              label={t('deployment.CustomMode')}
            />
          </BAISegmentedControl>
        </BAIFlex>
      }
      // Custom (advanced) mode carries many more fields than Preset mode.
      width={
        effectiveMode === 'custom'
          ? CUSTOM_MODE_MODAL_WIDTH
          : PRESET_MODE_MODAL_WIDTH
      }
      maxHeight={
        effectiveMode === 'custom' ? CUSTOM_MODE_MODAL_MAX_HEIGHT : undefined
      }
      okText={firstRevision ? t('button.Create') : t('deployment.AddRevision')}
      okButtonProps={{
        disabled:
          (effectiveMode === 'preset' && hasNoPresets) || !deploymentProject,
      }}
      onOk={handleOk}
      footer={(_originNode, { OkBtn, CancelBtn }) => (
        <BAIFlex direction="row" align="center" justify="between" gap="sm">
          {/* The first revision of a new deployment is always applied. */}
          {firstRevision ? (
            <span />
          ) : (
            <BAICheckboxInput
              value={autoActivate}
              onChange={(next) => setAutoActivate(next)}
              disabled={effectiveMode === 'preset' && hasNoPresets}
            >
              {t('deployment.AutoApply')}
            </BAICheckboxInput>
          )}
          <BAIFlex direction="row" align="center" gap="xs">
            <CancelBtn />
            <OkBtn />
          </BAIFlex>
        </BAIFlex>
      )}
      onCancel={() => {
        setRefusedAdd(null);
        onRequestClose();
      }}
      confirmLoading={
        isAddInFlight ||
        isAddModelInFlight ||
        isResolvingImage ||
        isReadingOverrides ||
        !!firstRevision?.confirmLoading
      }
      {...restModalProps}
    >
      {/* "Load current revision" affordance — mode-independent, rendered
          above both the Preset and Custom forms. Only for the plain
          "Add revision" entry: when the modal opens with a source revision
          (`sourceRevisionFrgmt`) the form is already prefilled, so the alert
          would be redundant. After the user clicks Load once the alert
          vanishes — there is nothing left to load. In Preset mode the click
          flips to Custom first and applies once the form mounts (see
          `handleLoadCurrent`). */}
      {firstRevision?.refusal ? (
        <CreationRefusalBanner
          error={firstRevision.refusal}
          kind="deployment"
        />
      ) : refusedAdd ? (
        <CreationRefusalBanner error={refusedAdd} kind="revision" />
      ) : null}
      {!deploymentProject ? (
        <Banner
          role="alert"
          status="warning"
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.CannotResolveDeploymentProject')}
        />
      ) : null}
      {currentRevision && !sourceRevisionFrgmt && !hasLoadedCurrent ? (
        // antd Alert → Astryx Banner (`showIcon` dropped: Banner always shows
        // the status icon; `action` → `endContent`).
        <Banner
          role="status"
          status="info"
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.CurrentRevisionAvailableDescription')}
          endContent={
            <Button
              size="sm"
              label={t('deployment.LoadCurrentRevision')}
              onClick={handleLoadCurrent}
            />
          }
        />
      ) : null}
      {firstRevision?.header ? (
        <Suspense fallback={<BAISkeleton rows={2} />}>
          {firstRevision.header}
        </Suspense>
      ) : null}
      {effectiveMode === 'preset' ? (
        hasNoPresets ? (
          // Empty-state: per spec, when no preset is available in Preset Mode,
          // guide the user to switch to Custom Mode.
          <Banner
            role="status"
            status="info"
            style={{ marginTop: token('--spacing-2') }}
            title={t('deployment.NoPresetsAvailable')}
            description={t('deployment.NoPresetsAvailableSwitchToCustom')}
            endContent={
              <Button
                size="sm"
                label={t('deployment.SwitchToCustomMode')}
                onClick={() => void handleModeChange('custom')}
              />
            }
          />
        ) : (
          <>
            <Form<PresetFormValues>
              key="preset-form"
              form={presetForm}
              layout="vertical"
              style={{ marginTop: token('--spacing-2') }}
              onFinish={handlePresetFinish}
              onFinishFailed={handleFinishFailed}
              onValuesChange={(changed) => {
                // A preset belongs to its runtime.
                if (
                  Object.prototype.hasOwnProperty.call(
                    changed,
                    'runtimeVariantId',
                  )
                ) {
                  presetForm.setFieldsValue({ revisionPresetId: undefined });
                }
                // When the model source toggles, reset the other source's fields
                // so a stale selection can't leak into the submit payload.
                if (
                  Object.prototype.hasOwnProperty.call(
                    changed,
                    'presetModelSource',
                  )
                ) {
                  const next = changed.presetModelSource as PresetModelSource;
                  setSelectedCardVfolderId(null);
                  presetForm.setFieldsValue({
                    revisionPresetId: undefined,
                    modelCardId: undefined,
                    modelFolderId:
                      next === 'folder' ? defaultModelFolderId : undefined,
                  });
                }
              }}
              initialValues={{
                presetModelSource: 'folder',
                modelFolderId: defaultModelFolderId,
                runtimeVariantId:
                  currentRevision?.runtimeVariantId ?? undefined,
              }}
            >
              {/* 1) Choose the model source: a model folder or a model card. */}
              <BAIFormItem
                name="presetModelSource"
                label={t('deployment.ModelSource')}
                tooltip={t('deployment.ModelSourceTooltip')}
                required
                rules={[{ required: true }]}
              >
                <BAISegmentedControl>
                  <BAISegmentedControlItem
                    value="folder"
                    label={t('deployment.ModelFolder')}
                  />
                  <BAISegmentedControlItem
                    value="card"
                    label={t('deployment.ModelCard')}
                  />
                </BAISegmentedControl>
              </BAIFormItem>

              {/* 2) The source selector — model folder or model card. */}
              <BAIFormItem dependencies={['presetModelSource']} noStyle>
                {(form) => {
                  // BAIFormItem render-prop children receive `unknown`
                  // (antd typed this as FormInstance); narrow it back.
                  const { getFieldValue } =
                    form as FormInstance<PresetFormValues>;
                  const source = getFieldValue(
                    'presetModelSource',
                  ) as PresetModelSource;
                  return source === 'card' ? (
                    <BAIFormItem
                      label={t('deployment.ModelCard')}
                      tooltip={t('deployment.ModelCardTooltip')}
                      required
                    >
                      <BAIFlex direction="row" gap="xs">
                        <Suspense
                          fallback={
                            <SelectLoadingFallback
                              label={t('deployment.ModelCard')}
                            />
                          }
                        >
                          <BAIFormItem
                            name="modelCardId"
                            messageVariables={{
                              label: t('deployment.ModelCard'),
                            }}
                            noStyle
                            rules={[{ required: true }]}
                          >
                            <ModelCardSelect
                              label={t('deployment.ModelCard')}
                              isLabelHidden
                              onSelectCard={(card) => {
                                // A model card resolves to its backing vfolder;
                                // keep it for submit. Clear the preset since one
                                // compatible with the previous card may not exist
                                // for the new one.
                                setSelectedCardVfolderId(
                                  card?.vfolderId ?? null,
                                );
                                presetForm.setFieldsValue({
                                  revisionPresetId: undefined,
                                });
                              }}
                            />
                          </BAIFormItem>
                        </Suspense>
                        <BAIFormItem dependencies={['modelCardId']} noStyle>
                          {(cardForm) => {
                            const { getFieldValue: getCardId } =
                              cardForm as FormInstance<PresetFormValues>;
                            const selectedCardId = getCardId('modelCardId');
                            return (
                              <IconButton
                                icon={<Info size="1em" />}
                                label={t('modelStore.ModelCardDetail')}
                                tooltip={t('modelStore.ModelCardDetail')}
                                isLoading={isModelCardDetailPending}
                                isDisabled={!selectedCardId}
                                onClick={() => {
                                  if (selectedCardId)
                                    startModelCardDetailTransition(() => {
                                      setModelCardDetailId(selectedCardId);
                                    });
                                }}
                              />
                            );
                          }}
                        </BAIFormItem>
                      </BAIFlex>
                    </BAIFormItem>
                  ) : (
                    <BAIFormItem
                      label={t('deployment.ModelFolder')}
                      tooltip={t('deployment.ModelFolderTooltip')}
                      required
                    >
                      <BAIFlex direction="row" gap="xs">
                        <Suspense
                          fallback={
                            <SelectLoadingFallback
                              label={t('deployment.ModelFolder')}
                            />
                          }
                        >
                          <BAIFormItem
                            name="modelFolderId"
                            // BAIFormItem drops `label` on noStyle items (the
                            // outer layout item renders it); keep antd's default
                            // required-message interpolation via
                            // messageVariables instead.
                            messageVariables={{
                              label: t('deployment.ModelFolder'),
                            }}
                            noStyle
                            rules={[{ required: true }]}
                          >
                            <BAIScopedVFolderSelect
                              ref={presetVFolderSelectRef}
                              fallbackLabels={revisionFolderFallbackLabels}
                              label={t('deployment.ModelFolder')}
                              isLabelHidden
                              scope={modelFolderScope}
                              isDisabled={!deploymentProject}
                              filter={modelFolderFilter}
                            />
                          </BAIFormItem>
                        </Suspense>
                        <BAIFormItem dependencies={['modelFolderId']} noStyle>
                          {(folderForm) => {
                            const { getFieldValue: getModelFolderId } =
                              folderForm as FormInstance<PresetFormValues>;
                            const modelFolderId =
                              getModelFolderId('modelFolderId');
                            // antd Space.Compact → Astryx ButtonGroup; per-button
                            // antd Tooltips become the Button's built-in
                            // `tooltip` prop. The group `label` is aria-only
                            // (existing key reused).
                            return (
                              <ButtonGroup label={t('deployment.ModelFolder')}>
                                <IconButton
                                  icon={<FolderOpenIcon />}
                                  label={t('modelService.OpenFolder')}
                                  tooltip={t('modelService.OpenFolder')}
                                  isDisabled={!modelFolderId}
                                  onClick={() => {
                                    if (modelFolderId) {
                                      openFolderExplorer(modelFolderId);
                                    }
                                  }}
                                />
                                <IconButton
                                  icon={<PlusIcon />}
                                  label={t('data.CreateANewStorageFolder')}
                                  tooltip={t('data.CreateANewStorageFolder')}
                                  // Same gate as the BAIScopedVFolderSelect above.
                                  isDisabled={!deploymentProject}
                                  onClick={() =>
                                    setIsModelFolderCreateModalOpen(true)
                                  }
                                />
                                <IconButton
                                  icon={<RotateCw size="1em" />}
                                  label={t('button.Refresh')}
                                  tooltip={t('button.Refresh')}
                                  onClick={() => {
                                    startTransition(() => {
                                      presetVFolderSelectRef.current?.refetch();
                                    });
                                  }}
                                />
                              </ButtonGroup>
                            );
                          }}
                        </BAIFormItem>
                      </BAIFlex>
                    </BAIFormItem>
                  );
                }}
              </BAIFormItem>

              <Suspense
                fallback={
                  <SelectLoadingFallback
                    label={t('deployment.RuntimeVariant')}
                  />
                }
              >
                <BAIFormItem
                  name="runtimeVariantId"
                  label={t('deployment.RuntimeVariant')}
                  tooltip={t('deployment.RuntimeVariantTooltip')}
                  rules={[{ required: true }]}
                >
                  <BAIRuntimeVariantSelect
                    label={t('deployment.RuntimeVariant')}
                    isLabelHidden
                    filter={runtimeFilter}
                  />
                </BAIFormItem>
              </Suspense>

              {/* 3) The preset selector for the chosen source and runtime. In
                card mode the options are the card's compatible presets. */}
              <BAIFormItem
                dependencies={[
                  'presetModelSource',
                  'modelCardId',
                  'runtimeVariantId',
                ]}
                noStyle
              >
                {(form) => {
                  const { getFieldValue } =
                    form as FormInstance<PresetFormValues>;
                  const source = getFieldValue(
                    'presetModelSource',
                  ) as PresetModelSource;
                  const modelCardId = getFieldValue('modelCardId');
                  const runtimeVariantId = getFieldValue('runtimeVariantId');
                  return (
                    <BAIFormItem
                      label={t('modelStore.Preset')}
                      tooltip={t('modelStore.PresetTooltip')}
                      required
                    >
                      <BAIFlex direction="row" gap="xs">
                        <Suspense
                          fallback={
                            <SelectLoadingFallback
                              label={t('modelStore.Preset')}
                            />
                          }
                        >
                          {/* `modelCardId` routes the options through the card's
                            resource-compatible subset. The "pick a card first"
                            hint rides in `description` because Astryx forbids
                            wrapping a disabled control in a Tooltip.
                            `key={source}` remounts on a source switch so the
                            select's internal search string cannot filter the
                            other source's presets — the two swapped-in element
                            types used to give that for free. */}
                          <BAIFormItem
                            name="revisionPresetId"
                            messageVariables={{ label: t('modelStore.Preset') }}
                            noStyle
                            rules={[{ required: true }]}
                          >
                            <BAIAvailablePresetSelect
                              key={source}
                              modelCardId={
                                source === 'card' ? modelCardId : undefined
                              }
                              runtimeVariantId={runtimeVariantId}
                              isDisabled={
                                (source === 'card' && !modelCardId) ||
                                !runtimeVariantId
                              }
                              description={
                                source === 'card' && !modelCardId
                                  ? t('deployment.SelectModelCardFirst')
                                  : !runtimeVariantId
                                    ? t('deployment.SelectRuntimeVariantFirst')
                                    : undefined
                              }
                              label={t('modelStore.Preset')}
                              isLabelHidden
                            />
                          </BAIFormItem>
                        </Suspense>
                        <BAIFormItem
                          dependencies={['revisionPresetId']}
                          noStyle
                        >
                          {(presetIdForm) => {
                            const { getFieldValue: getPresetId } =
                              presetIdForm as FormInstance<PresetFormValues>;
                            const selectedId = getPresetId('revisionPresetId');
                            // PILOT-DECISION: antd `Space.Compact` around a
                            // SINGLE button carried no grouping — dropped, plain
                            // IconButton. The external antd Tooltip becomes the
                            // Button's built-in `tooltip` prop (Astryx forbids
                            // wrapping a disabled control in Tooltip).
                            return (
                              <IconButton
                                icon={<Info size="1em" />}
                                label={t('modelService.DeploymentPresetDetail')}
                                tooltip={t(
                                  'modelService.DeploymentPresetDetail',
                                )}
                                isLoading={isPresetDetailPending}
                                isDisabled={!selectedId}
                                onClick={() => {
                                  if (!selectedId) return;
                                  startPresetDetailTransition(() => {
                                    setPresetDetailId(selectedId);
                                  });
                                }}
                              />
                            );
                          }}
                        </BAIFormItem>
                      </BAIFlex>
                      {/* Warns when the selected preset's TP value and its fGPU
                        quantity conflict (lablup/backend.ai-webui#11283).
                        Inside the item so the message sits right under the
                        input, like a validation warning — outside it would sit
                        a form-item margin below. */}
                      <PresetTensorParallelFgpuWarning
                        presetId={presetFormSelectedPresetId}
                      />
                    </BAIFormItem>
                  );
                }}
              </BAIFormItem>
            </Form>
            {presetFormSelectedPresetId ? (
              <PresetValueOverrides
                key={presetFormSelectedPresetId}
                ref={presetOverridesRef}
                presetId={presetFormSelectedPresetId}
                projectId={deploymentProject?.id ?? deployment?.projectId}
              />
            ) : null}
          </>
        )
      ) : (
        <Form<FormValues>
          key="custom-form"
          form={customForm}
          layout="vertical"
          style={{ marginTop: token('--spacing-2') }}
          onFinish={handleCustomFinish}
          onFinishFailed={handleFinishFailed}
          initialValues={_.merge({}, RESOURCE_ALLOCATION_INITIAL_FORM_VALUES, {
            resourceGroup: resourceGroupName,
            execution: 'shell',
            shell: DEFAULT_MODEL_SERVICE_SHELL,
            enableHealthCheck: false,
            environ: [],
          })}
        >
          <SectionHeader>{t('deployment.step.ModelAndRuntime')}</SectionHeader>
          <BAIFormItem
            label={t('deployment.ModelFolder')}
            tooltip={t('deployment.ModelFolderTooltip')}
            required
          >
            <BAIFlex direction="row" gap="xs">
              <Suspense
                fallback={
                  <SelectLoadingFallback label={t('deployment.ModelFolder')} />
                }
              >
                <BAIFormItem
                  name="modelFolderId"
                  // BAIFormItem drops `label` on noStyle items (the outer
                  // layout item renders it); keep antd's default required-
                  // message interpolation via messageVariables instead.
                  messageVariables={{ label: t('deployment.ModelFolder') }}
                  noStyle
                  rules={[{ required: true }]}
                >
                  <BAIScopedVFolderSelect
                    ref={customVFolderSelectRef}
                    fallbackLabels={revisionFolderFallbackLabels}
                    label={t('deployment.ModelFolder')}
                    isLabelHidden
                    scope={modelFolderScope}
                    isDisabled={!deploymentProject}
                    filter={modelFolderFilter}
                    onChange={() => {
                      // A subpath belongs to the folder it was picked from.
                      customForm.setFieldValue('modelSubpath', undefined);
                    }}
                  />
                </BAIFormItem>
              </Suspense>
              <BAIFormItem dependencies={['modelFolderId']} noStyle>
                {(form) => {
                  const { getFieldValue } = form as FormInstance<FormValues>;
                  const modelFolderId = getFieldValue('modelFolderId');
                  return (
                    <ButtonGroup label={t('deployment.ModelFolder')}>
                      <IconButton
                        icon={<FolderOpenIcon />}
                        label={t('modelService.OpenFolder')}
                        tooltip={t('modelService.OpenFolder')}
                        isDisabled={!modelFolderId}
                        onClick={() => {
                          if (modelFolderId) {
                            openFolderExplorer(modelFolderId);
                          }
                        }}
                      />
                      <IconButton
                        icon={<PlusIcon />}
                        label={t('data.CreateANewStorageFolder')}
                        tooltip={t('data.CreateANewStorageFolder')}
                        // Same gate as the BAIScopedVFolderSelect above.
                        isDisabled={!deploymentProject}
                        onClick={() => setIsModelFolderCreateModalOpen(true)}
                      />
                      <IconButton
                        icon={<RotateCw size="1em" />}
                        label={t('button.Refresh')}
                        tooltip={t('button.Refresh')}
                        onClick={() => {
                          startTransition(() => {
                            customVFolderSelectRef.current?.refetch();
                          });
                        }}
                      />
                    </ButtonGroup>
                  );
                }}
              </BAIFormItem>
            </BAIFlex>
          </BAIFormItem>
          {/* Model-folder mount config (FR-3205): the destination path and an
              optional subpath for the selected model folder. Replaces the
              per-mode mount-path inputs that used to live in the command /
              config-file sections. */}
          <BAIFlex gap="sm" align="start">
            <BAIFormItem
              name="modelMountDestination"
              label={t('modelService.ModelMountDestination')}
              tooltip={t('modelService.ModelMountTooltip')}
              style={{ flex: 1 }}
            >
              <BAITextInput
                aria-label={t('modelService.ModelMountDestination')}
                hasClear
                placeholder={modelDefinitionDefaults?.modelMountDestination}
              />
            </BAIFormItem>
            <BAIFormItem
              name="modelSubpath"
              label={t('modelService.Subpath')}
              tooltip={t('modelService.SubpathTooltip')}
              style={{ flex: 1 }}
            >
              <BAIVFolderPathPicker
                label={t('modelService.Subpath')}
                isDirectorySizeVisible={isDirectorySizeVisible}
                vfolderUuid={watchedModelFolderId || undefined}
                disabled={!watchedModelFolderId}
              />
            </BAIFormItem>
          </BAIFlex>
          <Suspense
            fallback={
              <SelectLoadingFallback label={t('deployment.RuntimeVariant')} />
            }
          >
            <BAIFormItem
              name="runtimeVariantId"
              label={t('deployment.RuntimeVariant')}
              tooltip={t('deployment.RuntimeVariantTooltip')}
              rules={[
                { required: true },
                {
                  warningOnly: true,
                  validator: async (_rule, value: string) => {
                    const v = runtimeVariantMap[value];
                    // Warn for variants that do NOT read the vfolder config
                    // files: their default command is applied by the backend.
                    if (v && !v.readsVfolderConfigFiles) {
                      return Promise.reject(
                        t(
                          'modelService.RuntimeVariantDefaultCommandAppliedNote',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <BAIRuntimeVariantSelect
                label={t('deployment.RuntimeVariant')}
                isLabelHidden
                filter={runtimeFilter}
                onResolvedVariantsChange={(map) =>
                  setRuntimeVariantMap((prev) => ({ ...prev, ...map }))
                }
              />
            </BAIFormItem>
          </Suspense>

          <BAIFormItem dependencies={['runtimeVariantId']} noStyle>
            {(form) => {
              const { getFieldValue } = form as FormInstance<FormValues>;
              const variantId = getFieldValue('runtimeVariantId');
              const v = runtimeVariantMap[variantId];
              const variantName = v?.name;
              // Runtime-parameter presets apply only to variants that do NOT
              // read the vfolder config files.
              if (!variantName || v?.readsVfolderConfigFiles) return null;
              return (
                <div style={{ marginBottom: token('--spacing-5') }}>
                  <Suspense fallback={null}>
                    <RuntimeParameterFormSection
                      key={runtimeParamsHydrationKey}
                      runtimeVariant={variantName}
                      onTouchedKeysChange={(keys) => {
                        runtimeParamTouchedKeysRef.current = keys;
                      }}
                      onGroupsLoaded={(groups) => {
                        runtimeParamGroupsRef.current = groups;
                        setTpParamKey(findTensorParallelParam(groups)?.key);
                      }}
                      onCustomRowsChange={(rows) => {
                        runtimeCustomParamRowsRef.current = rows;
                      }}
                      initialPresetValues={initialRuntimePresetValues}
                      initialCustomArgs={
                        initialRuntimeCustomArgs &&
                        initialRuntimeCustomArgs.envName ===
                          getExtraArgsEnvName(variantName)
                          ? initialRuntimeCustomArgs.value
                          : undefined
                      }
                    />
                  </Suspense>
                </div>
              );
            }}
          </BAIFormItem>

          <BAIFormItem dependencies={['runtimeVariantId']} noStyle>
            {(form) => {
              const { getFieldValue } = form as FormInstance<FormValues>;
              const variantId = getFieldValue('runtimeVariantId');
              const v = runtimeVariantMap[variantId];
              // Service Configuration (command / port / etc.) is shown only for
              // variants that read the vfolder config files.
              if (!v?.readsVfolderConfigFiles) {
                return null;
              }
              return (
                // No extra bottom margin: ServiceConfigurationFormItems owns
                // its own section-end gap.
                <div>
                  <ServiceConfigurationFormItems
                    namePrefix={[]}
                    placeholders={{
                      command: modelDefinitionDefaults?.startCommand,
                      port: modelDefinitionDefaults?.port?.toString(),
                    }}
                  />
                </div>
              );
            }}
          </BAIFormItem>

          {/* Health check is shown for every runtime variant and definition
              mode (FR-3068); enabling it submits a health-check override. */}
          <ModelServiceHealthCheckFormItems
            namePrefix={[]}
            placeholders={{
              path: modelDefinitionDefaults?.healthCheckPath,
              maxRetries: modelDefinitionDefaults?.maxRetries,
              initialDelay: modelDefinitionDefaults?.initialDelay,
            }}
          />

          {/* Pre-Start Actions — always visible regardless of runtime variant */}
          <PreStartActionsFormList namePrefix={[]} />

          <SectionHeader>{t('session.launcher.Environments')}</SectionHeader>

          <Suspense fallback={<BAISkeleton rows={2} />}>
            <ImageEnvironmentSelectFormItems
              projectId={deploymentProject?.id}
            />
          </Suspense>
          <EnvVarFormList
            name="environ"
            optionalEnvVars={commonEnvVars}
            formItemProps={{
              validateTrigger: ['onChange', 'onBlur'],
            }}
          />

          <SectionHeader>
            {t('deployment.step.ClusterAndResources')}
          </SectionHeader>
          {deploymentProject ? (
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ResourceAllocationFormItems
                project={deploymentProject}
                enableResourcePresets
                hideResourceGroupFormItem
                keepRestoredAllocation
                extraAcceleratorRules={tpFgpuAcceleratorRules}
                extraAcceleratorDependencies={tpFgpuDependencies}
              />
            </Suspense>
          ) : null}

          {/* PILOT-DECISION: antd Collapse (single bordered panel) → Astryx
              Collapsible: the boxed/bordered panel chrome is dropped (Astryx
              Collapsible is a flat "ghost" trigger + content — the design's
              default). `defaultIsOpen={false}` is required: antd panels start
              collapsed, Astryx Collapsible defaults to open. */}
          <Collapsible
            className="bai-collapsible-section"
            trigger={t('session.launcher.AdvancedSettings')}
            defaultIsOpen={false}
          >
            <Suspense fallback={<BAISkeleton />}>
              {/* The path points at the model-definition.yaml the server
                  will read, so the field means nothing for a variant that
                  does not read the vfolder config files. With
                  `allowCustomModelDefinitionPath` off, the server default applies. */}
              {readsVfolderConfigFiles && !hideModelDefinitionPath && (
                <BAIFormItem
                  name="definitionPath"
                  label={t('deployment.ModelDefinitionPath')}
                  tooltip={t('modelService.ModelDefinitionPathTooltip')}
                  rules={[{ whitespace: true }]}
                  preserve={false}
                >
                  <BAITextInput
                    aria-label={t('deployment.ModelDefinitionPath')}
                    hasClear
                    placeholder="model-definition.yaml"
                  />
                </BAIFormItem>
              )}
              <BAIFormItem noStyle dependencies={['modelFolderId']}>
                {(form) => (
                  <ExtraVFolderMountsFormItem
                    project={deploymentProject}
                    modelFolderId={(
                      form as FormInstance<FormValues>
                    ).getFieldValue('modelFolderId')}
                  />
                )}
              </BAIFormItem>
            </Suspense>
          </Collapsible>
        </Form>
      )}
      {firstRevision?.footer}
      {/*
        Kept mounted (not gated by `presetDetailId`) for the same reason as the
        model-card boundary below: revealing the preset modal recedes an
        already-resolved boundary, so the `startPresetDetailTransition` update
        holds `isPresetDetailPending` true and spins the (i) button while the
        detail prefetch loads instead of committing the null fallback.
      */}
      <Suspense fallback={null}>
        {presetDetailId && (
          <PresetDetailLoader
            presetId={presetDetailId}
            onCancel={() => setPresetDetailId(null)}
          />
        )}
      </Suspense>
      {/*
        The boundary stays mounted (not gated by `modelCardDetailId`) so opening
        the drawer recedes an already-resolved boundary. Inside the
        `startModelCardDetailTransition` update React then holds the prior UI and
        keeps `isModelCardDetailPending` true while the detail prefetch loads —
        driving the (i) button's spinner — instead of committing the null
        fallback immediately.
      */}
      <Suspense fallback={null}>
        {modelCardDetailId && (
          <ModelCardDrawer
            modelCardId={modelCardDetailId}
            open
            onClose={() => setModelCardDetailId(null)}
          />
        )}
      </Suspense>
      {/* DB `defaultModelDefinition` baseline loader (FR-3205). Renders nothing;
          resolves the variant's built-in definition and pushes it into
          `dbModelDefinitionDefaults` for the placeholder merge. Keyed by
          variantId so switching variants remounts a fresh query. Wrapped in
          Suspense so the modal chrome / form never blank while it resolves. */}
      {shouldLoadVariantDefault && watchedRuntimeVariantId ? (
        <Suspense fallback={null}>
          <VariantDefaultModelDefinitionLoader
            key={watchedRuntimeVariantId}
            variantId={watchedRuntimeVariantId}
            onLoaded={(defaults, variantId) =>
              setDbModelDefinitionDefaults({ variantId, defaults })
            }
          />
        </Suspense>
      ) : null}
      <FolderCreateModal
        // Never reach the `project={null}` tier from here: `onRequestClose`
        // would write back a folder this revision cannot mount.
        open={isModelFolderCreateModalOpen && !!deploymentProject}
        project={deploymentProject}
        showProjectSelect={isSystemAdminScope}
        projectSelectTooltip={t('data.folders.TargetProjectFixedToDeployment')}
        // ADR 0044: a personal project's deployment auto-mounts on its owner.
        autoMountScopeType={
          deployment?.project?.type === 'PERSONAL' ? 'USER' : 'PROJECT'
        }
        autoMountUser={
          deployment?.project?.type === 'PERSONAL' && deployment.creator
            ? {
                id: deployment.creator.entityId,
                email: deployment.creator.email,
              }
            : undefined
        }
        initialValues={{ usage_mode: 'model' }}
        onRequestClose={(result) => {
          setIsModelFolderCreateModalOpen(false);
          if (result?.entityId) {
            const activeForm =
              effectiveMode === 'preset' ? presetForm : customForm;
            const activeRef =
              effectiveMode === 'preset'
                ? presetVFolderSelectRef
                : customVFolderSelectRef;
            activeForm.setFieldValue('modelFolderId', result.entityId);
            // Programmatic setFieldValue skips the select's onChange, so drop
            // any subpath picked from the previously selected folder here.
            customForm.setFieldValue('modelSubpath', undefined);
            startTransition(() => {
              activeRef.current?.refetch();
            });
          }
        }}
      />
    </BAIModal>
  );
};

/**
 * The window of a model deployment create: the revision modal without a
 * deployment, around the settings `DeploymentSettingModal` hands it. Fills its
 * `FirstRevisionModal` prop; the screen opening that modal places the Suspense
 * boundary.
 */
export const DeploymentFirstRevisionModal: React.FC<
  DeploymentFirstRevisionModalProps
> = ({ modalProps, resourceGroupId, onCancel, ...firstRevision }) => {
  'use memo';
  // Deferred, so that choosing another group does not blank the window.
  const deferredResourceGroupId = useDeferredValue(resourceGroupId);
  const data = useLazyLoadQuery<DeploymentAddRevisionModalResourceGroupQuery>(
    graphql`
      query DeploymentAddRevisionModalResourceGroupQuery(
        $id: UUID!
        $skip: Boolean!
      ) {
        resourceGroup(id: $id) @skip(if: $skip) {
          name
        }
      }
    `,
    { id: deferredResourceGroupId ?? '', skip: !deferredResourceGroupId },
    {
      fetchPolicy: deferredResourceGroupId ? 'store-or-network' : 'store-only',
    },
  );
  return (
    <DeploymentAddRevisionModal
      {...modalProps}
      firstRevision={{
        ...firstRevision,
        resourceGroupName: data.resourceGroup?.name,
      }}
      onRequestClose={() => onCancel()}
    />
  );
};

export default DeploymentAddRevisionModal;
