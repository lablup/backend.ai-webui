/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentAddRevisionModalAddMutation,
  DeploymentAddRevisionModalAddMutation$data,
} from '../../../__generated__/DeploymentAddRevisionModalAddMutation.graphql';
import type { DeploymentAddRevisionModalCardDetailQuery } from '../../../__generated__/DeploymentAddRevisionModalCardDetailQuery.graphql';
import type { DeploymentAddRevisionModalManualImageQuery } from '../../../__generated__/DeploymentAddRevisionModalManualImageQuery.graphql';
import type { DeploymentAddRevisionModalPresetCountQuery } from '../../../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql';
import type { DeploymentAddRevisionModalPresetDetailQuery } from '../../../__generated__/DeploymentAddRevisionModalPresetDetailQuery.graphql';
import type {
  DeploymentAddRevisionModalSelectedPresetQuery,
  DeploymentAddRevisionModalSelectedPresetQuery$data,
} from '../../../__generated__/DeploymentAddRevisionModalSelectedPresetQuery.graphql';
import type { DeploymentAddRevisionModalVariantDefaultQuery } from '../../../__generated__/DeploymentAddRevisionModalVariantDefaultQuery.graphql';
import type { DeploymentAddRevisionModal_deployment$key } from '../../../__generated__/DeploymentAddRevisionModal_deployment.graphql';
import type {
  DeploymentAddRevisionModal_revisionSource$data,
  DeploymentAddRevisionModal_revisionSource$key,
} from '../../../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import DeploymentPresetDetailModal from '../../../components/DeploymentPresetDetailModal';
import FolderCreateModal from '../../../components/FolderCreateModal';
import { useFolderExplorerOpener } from '../../../components/FolderExplorerOpener';
import ImageEnvironmentSelectFormItems, {
  type ImageEnvironmentFormInput,
} from '../../../components/ImageEnvironmentSelectFormItems';
import ResourceAllocationFormItems, {
  AUTOMATIC_DEFAULT_SHMEM,
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
  type ResourceAllocationFormValue,
} from '../../../components/SessionFormItems/ResourceAllocationFormItems';
import '../../../components/collapsible-section.css';
import { Form, type FormInstance, type NamePath } from '../../../form-engine';
import { queryWithinOpenModal } from '../../../helper/openModalRoot';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useAccessibleProjects } from '../../../hooks/useAccessibleProjects';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useRouteScope } from '../../../hooks/useRouteScope';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import type { ProjectContextOrNull } from '../../../types/projectContext';
import type {
  ModelHealthCheckFormValue,
  PreStartActionFormValue,
} from '../../AdminDeploymentPresetSettingPage/components/AdminDeploymentPresetFormTypes';
import ModelCardDrawer from '../../ModelStoreListPageV2/components/ModelCardDrawer';
import EnvVarFormList, {
  type EnvVarFormListValue,
} from '../../SessionLauncherPage/components/EnvVarFormList';
import { useMountableStorageHosts } from '../../SessionLauncherPage/hooks/useMountableStorageHosts';
import {
  DEFAULT_MODEL_SERVICE_PORT,
  DEFAULT_MODEL_SERVICE_SHELL,
  deriveCommandModeState,
  resolveCommandShell,
  type CommandExecutionMode,
} from '../helper/modelServiceCommand';
import {
  modelDefinitionFromGraphQL,
  type ParsedModelDefinition,
} from '../helper/parseModelDefinitionYaml';
import {
  diffRevisionSettings,
  REVISION_SETTING_GROUPS,
  revisionSettingsOf,
  type RevisionSettingField,
  type RevisionSettingGroup,
} from '../helper/revisionSettingsDiff';
import {
  getExtraArgsEnvName,
  mergeExtraArgsEnv,
  parseStoredExtraArgs,
  splitExtraArgsEnv,
} from '../helper/runtimeParameterArgs';
import {
  effectiveTensorParallelValue,
  findTensorParallelParam,
  tensorParallelFgpuWarningKind,
} from '../helper/tensorParallelWarning';
import { useModelDefinitionPlaceholders } from '../hooks/useModelDefinitionDefaults';
import {
  buildRuntimeVariantPresetValues,
  type RuntimeParameterGroup,
  type RuntimeVariantPresetValueEntry,
} from '../hooks/useRuntimeParameterSchema';
import { useCommonEnvVarConfigs } from '../hooks/useVariantConfigs';
import DeploymentRevisionEditNav, {
  type RevisionEditStep,
} from './DeploymentRevisionEditNav';
import DeploymentRevisionEditReview, {
  type RevisionEditIssue,
} from './DeploymentRevisionEditReview';
import ModelCardSelect from './ModelCardSelect';
import ModelServiceHealthCheckFormItems from './ModelServiceFormItems/ModelServiceHealthCheckFormItems';
import PreStartActionsFormList from './ModelServiceFormItems/PreStartActionsFormList';
import ServiceConfigurationFormItems from './ModelServiceFormItems/ServiceConfigurationFormItems';
import RuntimeParameterFormSection, {
  RUNTIME_PARAMS_NAMESPACE,
  type RuntimeCustomParamRow,
  type RuntimeCustomParamValues,
  type RuntimeParameterValues,
} from './RuntimeParameterFormSection';
import PresetTensorParallelFgpuWarning from './TensorParallelFgpuWarning';
import { Badge } from '@lablup/ui-common/Badge';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { Divider } from '@lablup/ui-common/Divider';
import { Heading } from '@lablup/ui-common/Heading';
import { Icon } from '@lablup/ui-common/Icon';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Layout, LayoutContent, LayoutPanel } from '@lablup/ui-common/Layout';
import { Toolbar } from '@lablup/ui-common/Toolbar';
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
  convertToUUID,
  mountDestinationToInput,
  mountableVFolderScope,
  notDeletedVFolderFilter,
  resolveVFolderMounts,
  safeDecodeUuid,
  toGlobalId,
  toLocalId,
  useBAILogger,
  useSuspendedAutoMountedVFolders,
  useVFolderMountConfigFormRule,
  type VFolderFilter,
  type VFolderMountConfigValue,
  convertToBinaryUnit,
  parseValueWithUnit,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  ArrowLeft,
  FolderOpenIcon,
  Info,
  PlusIcon,
  RotateCw,
} from 'lucide-react';
import React, {
  Suspense,
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  PreloadedQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
  usePreloadedQuery,
  useQueryLoader,
  useRelayEnvironment,
} from 'react-relay';

type FormValues = ImageEnvironmentFormInput &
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
const EDIT_NAV_WIDTH = 240;

type PresetModelSource = 'folder' | 'card';

type PresetFormValues = {
  /** Which model source drives this preset revision. */
  presetModelSource: PresetModelSource;
  revisionPresetId: string;
  /**
   * The backing model VFolder. In `folder` mode the user picks it directly;
   * in `card` mode it is resolved from the selected model card's `vfolderId`,
   * so the submit path (`modelMountConfig.vfolderId`) is identical for both.
   */
  modelFolderId: string;
  /** Selected model card local id — only set in `card` mode. */
  modelCardId?: string;
};

// Fragment ref of the revision returned by `addModelRevision`. Derived from
// the mutation response — which already spreads `DeploymentRevisionDetail_revision`
// — instead of importing the fragment's generated `$key` directly. The ref type
// travels with the mutation, so consumers don't need to reach into the
// fragment's generated file (which also keeps this working when the fragment
// component lives in `backend.ai-ui`, where the `$key` isn't re-exported).
export type DeploymentAddRevisionModalCreatedRevision = NonNullable<
  DeploymentAddRevisionModalAddMutation$data['addModelRevision']
>['revision'];

interface DeploymentAddRevisionModalProps extends BAIModalProps {
  // `createdRevision` is the fragment ref of the revision just added (taken
  // straight from the `addModelRevision` mutation response). The caller uses
  // it to open the revision detail drawer right after a successful create
  // (FR-3005). It is undefined on cancel/close and on the create failure path.
  onRequestClose: (
    success?: boolean,
    createdRevision?: DeploymentAddRevisionModalCreatedRevision | null,
  ) => void;
  deploymentFrgmt: DeploymentAddRevisionModal_deployment$key;
  // With a source revision the modal is the full-screen settings editor: the
  // advanced form prefilled from it, step by step, with a review before Apply.
  // Without one it is the windowed "Add revision" modal.
  sourceRevisionFrgmt?: DeploymentAddRevisionModal_revisionSource$key | null;
  queryRef: PreloadedQuery<DeploymentAddRevisionModalPresetCountQuery>;
  /** The settings group the editor opens on. */
  initialGroup?: RevisionSettingGroup;
  open?: boolean;
}

type RevisionPrefillData = DeploymentAddRevisionModal_revisionSource$data;

const EDIT_STEPS: ReadonlyArray<RevisionEditStep> = [
  ...REVISION_SETTING_GROUPS,
  'review',
];

// The field the review's Edit focuses; a setting missing here opens its group.
const EDIT_FIELD_OF: Partial<Record<RevisionSettingField, NamePath>> = {
  modelFolder: ['modelFolderId'],
  modelMountDestination: ['modelMountDestination'],
  modelSubpath: ['modelSubpath'],
  runtimeVariant: ['runtimeVariantId'],
  image: ['environments', 'version'],
  clusterMode: ['cluster_mode'],
  clusterSize: ['cluster_size'],
  cpu: ['resource', 'cpu'],
  mem: ['resource', 'mem'],
  shmem: ['resource', 'shmem'],
  accelerator: ['resource', 'accelerator'],
  command: ['startCommand'],
  shell: ['execution'],
  port: ['port'],
  healthCheck: ['enableHealthCheck'],
  healthCheckPath: ['healthCheck', 'path'],
  healthCheckInterval: ['healthCheck', 'interval'],
  healthCheckMaxRetries: ['healthCheck', 'maxRetries'],
  healthCheckMaxWaitTime: ['healthCheck', 'maxWaitTime'],
  healthCheckExpectedStatusCode: ['healthCheck', 'expectedStatusCode'],
  healthCheckInitialDelay: ['healthCheck', 'initialDelay'],
  definitionPath: ['definitionPath'],
};

// The units the form's size inputs offer (`BAIDynamicUnitInputNumber`).
const FORM_SIZE_UNITS = [
  ['p', 5],
  ['t', 4],
  ['g', 3],
  ['m', 2],
] as const;

// A stored size as the form's size inputs take it, never rounded (a 2-decimal
// GiB conversion made `64m` `0.06g`, which an untouched form then submitted).
const toFormSize = (size: string): string => {
  const trimmed = size.trim().toLowerCase();
  const [number, unit] = parseValueWithUnit(trimmed);
  if (FORM_SIZE_UNITS.some(([formUnit]) => formUnit === unit)) {
    return `${number}${unit}`;
  }
  const bytes = convertToBinaryUnit(trimmed, '')?.number ?? 0;
  if (bytes === 0) return '0g';
  const [wholeUnit, power] = FORM_SIZE_UNITS.find(
    ([, unitPower]) => bytes % 1024 ** unitPower === 0,
  ) ?? ['m', 2];
  return `${bytes / 1024 ** power}${wholeUnit}`;
};

/**
 * The custom form values that mirror a revision, plus what the runtime
 * parameter section hydrates from (`runtimePresetValues` is set only for a
 * runtime that takes them).
 */
const revisionFormValuesOf = (
  rev: RevisionPrefillData,
  isDefinitionPathHidden: boolean,
) => {
  const slots = rev.resourceSlots ?? [];
  const cpuSlot = slots.find((s) => s.slotName === 'cpu');
  const memSlot = slots.find((s) => s.slotName === 'mem');
  const acceleratorSlot = slots.find(
    (s) => s.slotName !== 'cpu' && s.slotName !== 'mem',
  );
  const shmemEntry = (rev.resourceConfig?.resourceOpts?.entries ?? []).find(
    (e) => e.name === 'shmem',
  );
  const variantId = rev.modelRuntimeConfig?.runtimeVariantId;
  const variantName = rev.modelRuntimeConfig?.runtimeVariant?.name ?? '';
  const readsVfolderConfigFiles =
    !!rev.modelRuntimeConfig?.runtimeVariant?.readsVfolderConfigFiles;
  const service = rev.modelDefinition?.models?.[0]?.service;
  // A disabled source revision carries `enable: false`; treat that as
  // "no health check" for prefill so form fields stay empty.
  const healthCheck =
    service?.healthCheck && service.healthCheck.enable !== false
      ? service.healthCheck
      : undefined;
  // Only a runtime that reads the vfolder config files shows the command
  // fields; a command stored for another runtime would follow a later switch.
  const hasCustomCommand =
    readsVfolderConfigFiles &&
    !!service &&
    (!!service.command || (service.startCommand?.length ?? 0) > 0);
  const commandModeState = deriveCommandModeState({
    command: service?.command,
    shell: service?.shell,
    startCommand: service?.startCommand,
  });
  const extraArgsEnvName = readsVfolderConfigFiles
    ? undefined
    : getExtraArgsEnvName(variantName);
  const { extraArgs, rest: environEntries } = splitExtraArgsEnv(
    rev.modelRuntimeConfig?.environ?.entries ?? [],
    extraArgsEnvName,
  );
  const presetValues = rev.modelRuntimeConfig?.runtimeVariantPresetValues;

  const values: Partial<FormValues> = {
    cluster_mode:
      rev.clusterConfig?.mode === 'SINGLE_NODE' ? 'single-node' : 'multi-node',
    cluster_size: rev.clusterConfig?.size ?? 1,
    // `custom` keeps the auto pick off these values; `keepRestoredAllocation`
    // on `ResourceAllocationFormItems` keeps them when custom allocation is off.
    allocationPreset: 'custom',
    resource: {
      cpu: cpuSlot ? Number(cpuSlot.quantity) : 0,
      mem: toFormSize(String(memSlot?.quantity ?? '0')),
      shmem: toFormSize(shmemEntry?.value ?? AUTOMATIC_DEFAULT_SHMEM),
      ...(acceleratorSlot
        ? {
            acceleratorType: acceleratorSlot.slotName,
            accelerator:
              acceleratorSlot.slotName === 'cuda.shares'
                ? parseFloat(String(acceleratorSlot.quantity))
                : parseInt(String(acceleratorSlot.quantity), 10),
          }
        : {}),
    },
    enabledAutomaticShmem: !shmemEntry,
    extraVFolderMounts: (rev.extraMounts ?? []).map((m) => {
      const vfolderId = convertToUUID(m.vfolderId);
      const name = m.vfolder?.name ?? vfolderId;
      return {
        vfolderId,
        name,
        mountDestination: mountDestinationToInput(
          name,
          m.mountDestination ?? undefined,
        ),
        subpath: m.subpath ?? '',
      };
    }),
    runtimeVariantId: variantId ?? undefined,
    modelFolderId: rev.modelMountConfig?.vfolderId
      ? toGlobalId('VirtualFolderNode', rev.modelMountConfig.vfolderId)
      : undefined,
    modelMountDestination: rev.modelMountConfig?.mountDestination ?? undefined,
    modelSubpath: rev.modelMountConfig?.subpath ?? undefined,
    definitionPath: prefillDefinitionPath(
      rev.modelMountConfig?.definitionPath,
      isDefinitionPathHidden,
    ),
    // The architecture suffix makes `ImageEnvironmentSelectFormItems` match
    // this exact image instead of the first architecture it lists.
    environments: rev.imageV2?.identity?.canonicalName
      ? ({
          version: toImageFullName(rev.imageV2.identity),
        } as FormValues['environments'])
      : undefined,
    environ: environEntries.map((e) => ({ variable: e.name, value: e.value })),
    enableHealthCheck: !!healthCheck,
    healthCheck: {
      path: healthCheck?.path ?? undefined,
      initialDelay: healthCheck?.initialDelay ?? undefined,
      maxRetries: healthCheck?.maxRetries ?? undefined,
      interval: healthCheck?.interval ?? undefined,
      maxWaitTime: healthCheck?.maxWaitTime ?? undefined,
      expectedStatusCode: healthCheck?.expectedStatusCode ?? undefined,
    },
    preStartActions:
      service?.preStartActions?.map((a) => ({
        action: a.action,
        args: JSON.stringify(a.args),
      })) ?? [],
    ...(hasCustomCommand && service
      ? {
          startCommand: commandModeState.command,
          execution: commandModeState.execution,
          shell: commandModeState.shell,
        }
      : {}),
    // A port can be stored without a command.
    ...(readsVfolderConfigFiles && service?.port != null
      ? { port: service.port }
      : {}),
  };

  return {
    values,
    variant:
      variantId && variantName
        ? { id: variantId, name: variantName, readsVfolderConfigFiles }
        : undefined,
    runtimePresetValues:
      !readsVfolderConfigFiles && variantName
        ? (presetValues ?? []).map((p) => ({
            presetId: p.presetId,
            value: p.value,
          }))
        : undefined,
    customArgs:
      extraArgsEnvName && extraArgs !== undefined
        ? { envName: extraArgsEnvName, value: extraArgs }
        : undefined,
  };
};

// Full image name (`registry/namespace:tag@architecture`); the architecture
// suffix is required so `ImageEnvironmentSelectFormItems` exact-matches the
// original image instead of defaulting to the first architecture in the list.
export const toImageFullName = (
  identity?: {
    readonly canonicalName?: string | null;
    readonly architecture?: string | null;
  } | null,
): string | undefined =>
  identity?.canonicalName
    ? identity.architecture
      ? `${identity.canonicalName}@${identity.architecture}`
      : identity.canonicalName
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
  const uuid = convertToUUID(variantId);
  const data = useLazyLoadQuery<DeploymentAddRevisionModalVariantDefaultQuery>(
    graphql`
      query DeploymentAddRevisionModalVariantDefaultQuery(
        $id: UUID!
        $skip: Boolean!
      ) {
        runtimeVariant(id: $id) @skip(if: $skip) {
          id
          defaultModelDefinition {
            models {
              name
              modelPath
              service {
                command
                shell
                port
                healthCheck {
                  path
                  interval
                  maxRetries
                  maxWaitTime
                  expectedStatusCode
                  initialDelay
                }
              }
            }
          }
        }
      }
    `,
    { id: uuid, skip: !uuid },
    { fetchPolicy: 'store-or-network' },
  );

  // Push the parsed baseline (or null) up as soon as it resolves; re-fires when
  // the resolved struct changes (i.e., a different variant).
  const notifyLoaded = useEffectEvent(() => {
    onLoaded(
      modelDefinitionFromGraphQL(data.runtimeVariant?.defaultModelDefinition),
      variantId,
    );
  });
  useEffect(() => {
    notifyLoaded();
  }, [data.runtimeVariant?.defaultModelDefinition]);

  return null;
};

/**
 * A settings group's title: a divider in the windowed modal, a heading with
 * the group's change count in the editor, which shows one group at a time.
 */
const SettingGroupHeader: React.FC<{
  label: string;
  /** Set when the groups are laid out one at a time. */
  changedCount?: number;
}> = ({ label, changedCount }) => {
  const { t } = useTranslation();
  if (changedCount === undefined) return <Divider label={label} />;
  return (
    <BAIFlex
      gap="sm"
      align="center"
      style={{ marginBottom: 'var(--spacing-5)' }}
    >
      <Heading level={4}>{label}</Heading>
      {changedCount > 0 ? (
        <Badge
          variant="warning"
          label={t('deployment.CompareChangedCount', { count: changedCount })}
        />
      ) : null}
    </BAIFlex>
  );
};

export const DeploymentAddRevisionQuery = graphql`
  query DeploymentAddRevisionModalPresetCountQuery {
    deploymentRevisionPresets(
      orderBy: [{ field: RANK, direction: "ASC" }]
      first: 1
    ) {
      count
    }
  }
`;

const PresetDetailQuery = graphql`
  query DeploymentAddRevisionModalPresetDetailQuery($id: UUID!) {
    deploymentRevisionPreset(id: $id) {
      ...DeploymentPresetDetailModalFragment
    }
  }
`;

// The preset selector (`BAIAvailablePresetSelect`) paginates on its own, so
// the detail modal's fragment comes from a query keyed by the selected preset.
const PresetDetailLoader: React.FC<{
  queryRef: PreloadedQuery<DeploymentAddRevisionModalPresetDetailQuery>;
  onCancel: () => void;
}> = ({ queryRef, onCancel }) => {
  const data = usePreloadedQuery<DeploymentAddRevisionModalPresetDetailQuery>(
    PresetDetailQuery,
    queryRef,
  );
  return (
    <DeploymentPresetDetailModal
      open
      presetFrgmt={data.deploymentRevisionPreset}
      onCancel={onCancel}
    />
  );
};

// Loader for the model-card detail drawer. The `ModelCardSelect` list query
// only loads a card's summary fields, so prefetch the full
// `ModelCardDrawerFragment` here and suspend until it lands. By the time
// `ModelCardDrawer` renders below, its own id-keyed query is a warm-cache hit,
// so the drawer opens fully populated instead of showing in-place "-"
// placeholders while its fetch is in flight. The `Suspense` boundary at the
// call site keeps that suspense local (it never bubbles up to blank the page).
const ModelCardDetailLoader: React.FC<{
  modelCardId: string;
  onClose: () => void;
}> = ({ modelCardId, onClose }) => {
  useLazyLoadQuery<DeploymentAddRevisionModalCardDetailQuery>(
    graphql`
      query DeploymentAddRevisionModalCardDetailQuery($id: UUID!) {
        modelCardV2(id: $id) {
          ...ModelCardDrawerFragment
        }
      }
    `,
    { id: modelCardId },
  );
  return <ModelCardDrawer modelCardId={modelCardId} open onClose={onClose} />;
};

// Suspense fallback for the self-fetching selects: the same `BAIComplexSelect`
// they render, so the placeholder keeps their exact height and 100% width
// (`BAISelect` sits on Astryx `Selector` — taller, and it ignores `flex: 1`).
const toModelFolderUuid = (globalId: string) =>
  convertToUUID(toLocalId(globalId));

// The forms hold the `VirtualFolderNode` global id; the select takes the folder UUID.
const modelFolderFieldAdapter = {
  getValueProps: (globalId?: string | null) => ({
    value: globalId ? toModelFolderUuid(globalId) : globalId,
  }),
  getValueFromEvent: (uuid?: string) =>
    uuid ? toGlobalId('VirtualFolderNode', uuid) : uuid,
};

const modelFolderFilter: VFolderFilter = {
  AND: [notDeletedVFolderFilter, { usageMode: { equals: 'MODEL' } }],
};

const SelectLoadingFallback: React.FC<{ label: string }> = ({ label }) => {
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
  const { t } = useTranslation();
  const { generateFolderPath } = useFolderExplorerOpener();
  const baiClient = useSuspendedBackendaiClient();
  const { isDirectorySizeVisible } = useEffectiveLoginConfig();
  const { personalProject } = useAccessibleProjects();
  const scope = mountableVFolderScope(baiClient.user_uuid, project?.id);
  const mountableHosts = useMountableStorageHosts(project?.id ?? null);
  // Shares the query the input reads, so the rule sees what the input lists.
  const { autoMountedFolders } = useSuspendedAutoMountedVFolders({
    scope,
    mountableHosts,
  });
  const mountConfigRule = useVFolderMountConfigFormRule({ autoMountedFolders });
  const modelFolderUuid = modelFolderId
    ? safeDecodeUuid(String(modelFolderId))
    : undefined;
  return (
    <BAIFormItem
      name="extraVFolderMounts"
      label={t('modelService.AdditionalMounts')}
      tooltip={t('modelService.AdditionalMountsTooltip')}
      rules={[mountConfigRule]}
    >
      <BAIVFolderMountConfigInput
        scope={scope}
        personalProjectId={personalProject?.id}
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
  sourceRevisionFrgmt,
  queryRef,
  initialGroup,
  open,
  ...restModalProps
}) => {
  const { t } = useTranslation();
  const { deploymentRevisionPresets } = usePreloadedQuery(
    DeploymentAddRevisionQuery,
    queryRef,
  );
  const hasNoPresets = deploymentRevisionPresets?.count === 0;
  const { token } = useTheme();
  const { message, modal } = App.useApp();
  // Read once: the caller clears the source while the modal animates closed.
  const [isEditFlow] = useState(!!sourceRevisionFrgmt);
  const relayEnvironment = useRelayEnvironment();
  const { isDirectorySizeVisible, allowCustomModelDefinitionPath } =
    useEffectiveLoginConfig();
  const hideModelDefinitionPath = !allowCustomModelDefinitionPath;

  // Deployment-scoped data (resourceGroupName for resource defaults,
  // currentRevision for the optional "Load current" affordance). Fragment-
  // based instead of an in-modal lazy query so callers can drive what they
  // pass in and the modal does not pay a separate network round-trip.
  const deployment = useFragment(
    graphql`
      fragment DeploymentAddRevisionModal_deployment on ModelDeployment {
        id
        entityId
        metadata {
          name
          resourceGroupName
          projectId
          projectV2 {
            basicInfo {
              name
              type
            }
          }
        }
        creator {
          entityId
          basicInfo {
            email
          }
        }
        currentRevision {
          id
          modelMountConfig {
            vfolderId
          }
          ...DeploymentAddRevisionModal_revisionSource
        }
      }
    `,
    deploymentFrgmt,
  );

  // Shared shape for the form-prefill source — used both for "Load current
  // revision" (current revision off the deployment fragment) and for the
  // "Add new revision from this" entry where an arbitrary source revision
  // is passed in via `sourceRevisionFrgmt`.
  const revisionPrefillFragment = graphql`
    fragment DeploymentAddRevisionModal_revisionSource on ModelRevision {
      id
      revisionNumber
      revisionPresetId
      clusterConfig {
        mode
        size
      }
      resourceConfig {
        resourceOpts {
          entries {
            name
            value
          }
        }
      }
      resourceSlots {
        slotName
        quantity
      }
      extraMounts {
        vfolderId
        vfolder {
          name
        }
        mountDestination
        subpath
      }
      modelRuntimeConfig {
        runtimeVariantId
        runtimeVariant {
          name
          readsVfolderConfigFiles
        }
        environ {
          entries {
            name
            value
          }
        }
        runtimeVariantPresetValues {
          presetId
          value
          preset {
            targetSpec {
              key
            }
          }
        }
      }
      modelMountConfig {
        vfolderId
        vfolder {
          id
          name
        }
        mountDestination
        definitionPath
        subpath
      }
      modelDefinition {
        models {
          name
          modelPath
          service {
            command
            shell
            startCommand
            port
            preStartActions {
              action
              args
            }
            healthCheck {
              enable
              path
              maxRetries
              initialDelay
              interval
              maxWaitTime
              expectedStatusCode
            }
          }
        }
      }
      imageV2 {
        id
        identity {
          canonicalName
          architecture
        }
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
        return vfolder?.id && vfolder.name
          ? [toModelFolderUuid(vfolder.id), vfolder.name]
          : null;
      }),
    ),
  );
  // ADR-0001 (FR-3411, derive-from-resource tier): adding a revision always
  // targets the deployment's own project — never the ambient header
  // selection. The id comes from the deployment metadata (`projectId`); the
  // name is resolved via `projectV2`. It scopes the
  // model-folder picker, the resource-allocation form, and the in-modal
  // folder-creation flow. When the pair cannot be resolved (defensive:
  // missing metadata), submission is visibly disabled instead of falling back to ambient.
  const deploymentProject: ProjectContextOrNull =
    deployment?.metadata?.projectId &&
    deployment?.metadata?.projectV2?.basicInfo?.name
      ? {
          id: deployment.metadata.projectId,
          name: deployment.metadata.projectV2.basicInfo.name,
        }
      : null;
  // The admin console's folder creation always shows a project selector.
  const isSystemAdminScope = useRouteScope() === 'admin';
  const { logger } = useBAILogger();
  const { open: openFolderExplorer } = useFolderExplorerOpener();
  const baiClient = useSuspendedBackendaiClient();
  const { personalProject } = useAccessibleProjects();
  const modelFolderScope = mountableVFolderScope(
    baiClient.user_uuid,
    deploymentProject?.id,
  );
  const commonEnvVars = useCommonEnvVarConfigs();

  // Refs to refetch each form's model folder select after creating a new
  // model-usage folder, or via the manual refresh button. Two refs because
  // the Preset and Custom forms each mount their own BAIScopedVFolderSelect.
  const presetVFolderSelectRef = useRef<BAIScopedVFolderSelectRef>(null);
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
  // the value via `AddRevisionOptions.autoActivate` on `addModelRevision`.
  const [autoActivate, setAutoActivate] = useState(true);

  // Resolving a manually entered image name to its registered image id
  // (Custom mode) is an async pre-step before the mutation; surface it in the
  // submit button loading state alongside `isAddInFlight`.
  const [isResolvingImage, setIsResolvingImage] = useState(false);

  const [mode, setMode] = useBAISettingUserState(
    'deploymentRevisionCreationMode',
  );
  // The editor edits every setting, so it is always the advanced form.
  const effectiveMode = isEditFlow ? 'custom' : (mode ?? 'preset');
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Full screen, the advanced form is laid out as the editor: groups in a sidebar, then a review.
  const isStepLayout =
    isEditFlow || (effectiveMode === 'custom' && isFullscreen);
  const [editStep, setEditStep] = useState<RevisionEditStep>(
    initialGroup ?? 'modelAndRuntime',
  );
  const [reviewIssues, setReviewIssues] = useState<
    RevisionEditIssue[] | undefined
  >();

  // After the user clicks "Load current revision" the alert vanishes — there
  // is nothing else to load and the form already reflects the prefill.
  const [hasLoadedCurrent, setHasLoadedCurrent] = useState(false);
  const [hasAppliedSourcePrefill, setHasAppliedSourcePrefill] = useState(false);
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
  // The preset carried into Custom mode, kept until the user edits a field:
  // an untouched carry-over is still that preset, so the revision records it.
  const [untouchedPresetId, setUntouchedPresetId] = useState<string | null>(
    null,
  );

  // The preset-mode choice kept while the user is in Custom mode, restored on the way back.
  const [lastPresetSelection, setLastPresetSelection] =
    useState<Partial<PresetFormValues> | null>(null);
  // One-shot carry-over consumed by the Preset body on mount. Set when the
  // user transitions Custom → Preset; carries the preset choice and the model
  // folder so the user does not have to re-pick them after switching modes.
  const [customTransferPrefill, setCustomTransferPrefill] =
    useState<Partial<PresetFormValues> | null>(null);

  const [
    presetDetailQueryRef,
    loadPresetDetailQuery,
    disposePresetDetailQuery,
  ] =
    useQueryLoader<DeploymentAddRevisionModalPresetDetailQuery>(
      PresetDetailQuery,
    );
  // Model card detail drawer target — opens ModelCardDrawer when the user
  // clicks the (i) button next to the model-card selector.
  const [modelCardDetailId, setModelCardDetailId] = useState<string | null>(
    null,
  );
  // Drives the (i) button's loading spinner while the detail-drawer prefetch
  // query is in flight (see the persistent Suspense boundary below).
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
  // participate in normal form validation. What the section reports is state:
  // the editor's change count reads it while rendering. `undefined` groups
  // mean the section has not reported yet.
  const [runtimeParamTouchedKeys, setRuntimeParamTouchedKeys] = useState<
    Set<string>
  >(new Set());
  const [runtimeParamGroups, setRuntimeParamGroups] = useState<
    RuntimeParameterGroup[] | null | undefined
  >(undefined);
  const [runtimeCustomParamRows, setRuntimeCustomParamRows] = useState<
    RuntimeCustomParamRow[]
  >([]);
  // The runtime `runtimeParamGroups` was last reported for.
  const [runtimeParamGroupsVariant, setRuntimeParamGroupsVariant] =
    useState<string>();
  const [tpParamKey, setTpParamKey] = useState<string>();
  // Names of the model folders picked in the select, keyed by folder UUID.
  const [pickedModelFolderNames, setPickedModelFolderNames] = useState<
    Record<string, string>
  >({});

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

  // The parent deployment's vfolder is the default Model Folder. Users can
  // override it in this mode (in contrast to the VFolder/ModelStore entry
  // point where the folder is locked in by context). Read off the deployment
  // fragment's current revision (rather than the prefill source) so the
  // Preset form's initial folder reflects the deployment, not whichever
  // source revision was passed in.
  const defaultModelFolderId = deployment?.currentRevision?.modelMountConfig
    ?.vfolderId
    ? toGlobalId(
        'VirtualFolderNode',
        deployment.currentRevision.modelMountConfig.vfolderId,
      )
    : undefined;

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
              runtimeVariant {
                name
                readsVfolderConfigFiles
              }
              cluster {
                clusterMode
                clusterSize
              }
              execution {
                environ {
                  key
                  value
                }
              }
              image {
                id
                identity {
                  canonicalName
                  architecture
                }
              }
              resource {
                resourceOpts {
                  name
                  value
                }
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

  // The `revision.deployment` selection (added in BA-6056) lets the mutation
  // update the parent deployment record in the Relay store atomically — so
  // row tags in the revision history table and the Configuration Section's
  // "current / deploying" panels stay consistent without a manual refresh.
  // `currentRevisionId` / `deployingRevisionId` aren't in any deployment
  // fragment yet (DeploymentRevisionHistoryTab reads them inline), so they
  // are selected explicitly here.
  const [commitAdd, isAddInFlight] =
    useMutation<DeploymentAddRevisionModalAddMutation>(graphql`
      mutation DeploymentAddRevisionModalAddMutation(
        $input: AddRevisionInput!
      ) {
        addModelRevision(input: $input) {
          revision {
            id
            ...DeploymentRevisionDetail_revision
            deployment {
              id
              currentRevisionId
              deployingRevisionId
              currentRevision {
                id
                ...DeploymentRevisionDetail_revision
              }
              deployingRevision {
                id
                ...DeploymentRevisionDetail_revision
              }
            }
          }
        }
      }
    `);

  // Build a Custom-form prefill object from a preset node read off the
  // singular `deploymentRevisionPreset(id:)` query (resolved via
  // `fetchPresetData`).
  const buildPrefillFromPreset = (
    preset: NonNullable<
      DeploymentAddRevisionModalSelectedPresetQuery$data['deploymentRevisionPreset']
    >,
  ): Partial<FormValues> => {
    const slots = preset.resourceSlots ?? [];
    const cpuSlot = slots.find((s) => s.slotName === 'cpu');
    const memSlot = slots.find((s) => s.slotName === 'mem');
    const acceleratorSlot = slots.find(
      (s) => s.slotName !== 'cpu' && s.slotName !== 'mem',
    );

    const shmemEntry = (preset.resource?.resourceOpts ?? []).find(
      (e) => e.name === 'shmem',
    );

    const clusterMode =
      preset.cluster?.clusterMode === 'SINGLE_NODE'
        ? ('single-node' as const)
        : ('multi-node' as const);

    const imageFullName = toImageFullName(preset.image?.identity);

    const environEntries = (preset.execution?.environ ?? []).map((e) => ({
      variable: e.key,
      value: e.value,
    }));

    // `setFieldsValue` accepts a deep partial structurally even though
    // FormValues' nested `environments` requires `environment` / `image`.
    // Build as a loosely-typed record and let antd handle merging.
    const prefill: Record<string, unknown> = {
      cluster_mode: clusterMode,
      cluster_size: preset.cluster?.clusterSize ?? 1,
      allocationPreset: 'custom',
      resource: {
        cpu: cpuSlot ? Number(cpuSlot.quantity) : 0,
        mem: toFormSize(String(memSlot?.quantity ?? '0')),
        shmem: toFormSize(shmemEntry?.value ?? AUTOMATIC_DEFAULT_SHMEM),
        ...(acceleratorSlot
          ? {
              acceleratorType: acceleratorSlot.slotName,
              accelerator:
                acceleratorSlot.slotName === 'cuda.shares'
                  ? parseFloat(String(acceleratorSlot.quantity))
                  : parseInt(String(acceleratorSlot.quantity), 10),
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
      setLastPresetSelection({
        presetModelSource: presetValues.presetModelSource,
        modelCardId: presetValues.modelCardId,
        revisionPresetId: selectedPresetId,
      });
      let prefill: Partial<FormValues> = {};
      let customArgsSeed: { envName: string; value: string } | undefined;
      if (selectedPresetId) {
        const preset = await fetchPresetData(selectedPresetId);
        if (preset) {
          prefill = buildPrefillFromPreset(preset);
          // The preset's extra-args variable becomes custom argument rows.
          const variant = preset.runtimeVariant;
          const envName = variant?.readsVfolderConfigFiles
            ? undefined
            : getExtraArgsEnvName(variant?.name);
          const extraArgs = prefill.environ?.find(
            (e) => e.variable === envName,
          );
          if (envName && extraArgs) {
            prefill.environ = prefill.environ?.filter((e) => e !== extraArgs);
            customArgsSeed = { envName, value: extraArgs.value };
          }
        }
      }
      setInitialRuntimeCustomArgs(customArgsSeed);
      setRuntimeParamsHydrationKey((key) => key + 1);
      if (presetValues.modelFolderId) {
        prefill.modelFolderId = presetValues.modelFolderId;
      }
      setPresetTransferPrefill(
        Object.keys(prefill).length > 0 ? prefill : null,
      );
      setUntouchedPresetId(
        selectedPresetId && Object.keys(prefill).length > 0
          ? selectedPresetId
          : null,
      );
      setMode('custom');
      return;
    }

    // Custom → Preset: discard custom edits (spec line 206), but restore the
    // preset choice and carry over the model folder picked in Custom mode.
    const customValues = customForm.getFieldsValue();
    const carryOver: Partial<PresetFormValues> = { ...lastPresetSelection };
    if (customValues.modelFolderId) {
      // A preset picked for a model card may not fit the folder carried back.
      if (carryOver.presetModelSource === 'card') {
        carryOver.revisionPresetId = undefined;
      }
      carryOver.modelFolderId = customValues.modelFolderId;
      // Custom mode only has a model folder, so force the Preset source back to
      // 'folder' and drop any leftover card selection. Otherwise a prior
      // `presetModelSource: 'card'` would persist and the carried folder would
      // be ignored at submit (which reads `selectedCardVfolderId` for cards).
      carryOver.presetModelSource = 'folder';
      carryOver.modelCardId = undefined;
      setSelectedCardVfolderId(null);
    }
    customForm.resetFields();
    setInitialRuntimeCustomArgs(undefined);
    setPresetTransferPrefill(null);
    setUntouchedPresetId(null);
    setCustomTransferPrefill(
      Object.keys(carryOver).length > 0 ? carryOver : null,
    );
    setMode('preset');
  };

  // Push a revision's settings (the current one for "Load current revision",
  // or the source revision) into the custom form and the runtime section.
  const applyRevisionToCustomForm = (rev: RevisionPrefillData) => {
    setUntouchedPresetId(null);
    const prefill = revisionFormValuesOf(rev, hideModelDefinitionPath);
    const { variant } = prefill;
    if (variant) {
      setRuntimeVariantMap((prev) => ({
        ...prev,
        [variant.id]: {
          name: variant.name,
          readsVfolderConfigFiles: variant.readsVfolderConfigFiles,
        },
      }));
    }
    if (prefill.runtimePresetValues) {
      setInitialRuntimePresetValues(
        prefill.runtimePresetValues.length > 0
          ? prefill.runtimePresetValues
          : undefined,
      );
    }
    setInitialRuntimeCustomArgs(prefill.customArgs);
    setRuntimeParamsHydrationKey((key) => key + 1);
    customForm.setFieldsValue(prefill.values);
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

  // Applied once, on the first render of the custom form, so later renders
  // never stomp what the user has edited since.
  const applySourcePrefillOnce = useEffectEvent(() => {
    if (hasAppliedSourcePrefill) return;
    if (!sourceRevision) return;
    applyRevisionToCustomForm(sourceRevision);
    setHasAppliedSourcePrefill(true);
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
    }
  }, [effectiveMode]);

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
  // backend as `modelRuntimeConfig.runtimeVariantPresetValues`. Reads from the
  // form's `runtimeParams` namespace (native-typed values), stringifying each
  // touched non-empty value before delegating to the schema helper.
  const collectRuntimeVariantPresetValues = (
    runtimeParams: RuntimeParameterValues | undefined,
  ): RuntimeVariantPresetValueEntry[] => {
    const groups = runtimeParamGroups;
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
      runtimeParamTouchedKeys,
      initialRuntimePresetValues,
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
        const tpParam = findTensorParallelParam(runtimeParamGroups ?? null);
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

  // The editor shows one group at a time, so a field is scrolled to once its
  // group is on screen.
  const showEditField = (group: RevisionSettingGroup, name?: NamePath) => {
    setEditStep(group);
    if (name === undefined) return;
    requestAnimationFrame(() => {
      customForm.scrollToField(name, { block: 'center', focus: true });
    });
  };

  const reviewIssuesOf = (error: unknown): RevisionEditIssue[] => {
    const { errorFields = [] } = error as {
      errorFields?: Array<{ name: NamePath; errors: string[] }>;
    };
    return errorFields.flatMap((field) => {
      const element: Element | null | undefined = customForm.getFieldInstance(
        field.name,
      );
      const group = element
        ?.closest('[data-revision-setting-group]')
        ?.getAttribute('data-revision-setting-group') as
        RevisionSettingGroup | null | undefined;
      // Some controls hand the form their wrapper, not the input itself.
      const control = element?.matches('input, textarea')
        ? element
        : element?.querySelector('input, textarea');
      const label =
        control?.getAttribute('aria-label') ||
        (control as HTMLInputElement | null | undefined)?.labels?.[0]
          ?.textContent ||
        undefined;
      return field.errors.map((errorMessage, index) => ({
        key: `${String(field.name)}:${index}`,
        group: group ?? 'modelAndRuntime',
        name: field.name,
        label,
        message: errorMessage,
      }));
    });
  };

  // Entering the review validates every group, so it can list what blocks Apply.
  // Below `md` the section list and the pane are a drill-down (ADR 0020).
  const [narrowEditorView, setNarrowEditorView] = useState<'nav' | 'pane'>(
    'pane',
  );
  const editPaneRef = useRef<HTMLDivElement>(null);
  const goToEditStep = (step: RevisionEditStep) => {
    setEditStep(step);
    setNarrowEditorView('pane');
    // The steps share one scroll container: show the next one from its top.
    requestAnimationFrame(() =>
      editPaneRef.current?.scrollIntoView?.({ block: 'start' }),
    );
    if (step !== 'review') return;
    setReviewIssues(undefined);
    customForm.validateFields().then(
      () => setReviewIssues([]),
      (error: unknown) => setReviewIssues(reviewIssuesOf(error)),
    );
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
      if (isStepLayout) {
        showEditField('modelAndRuntime', name);
        return;
      }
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
      // TODO(needs-backend): #10300 no V2 lookup by reference falls back to the manager's
      // default architecture when the name carries no `@architecture`.
      const resolved =
        await fetchQuery<DeploymentAddRevisionModalManualImageQuery>(
          relayEnvironment,
          graphql`
            query DeploymentAddRevisionModalManualImageQuery(
              $reference: String!
              $architecture: String
            ) {
              image(reference: $reference, architecture: $architecture) {
                id
              }
            }
          `,
          { reference, architecture: architecture || null },
          { fetchPolicy: 'network-only' },
        )
          .toPromise()
          .then((result) => ({ imageId: result?.image?.id ?? undefined }))
          .catch((error) => {
            // A thrown error here is a transport/GraphQL failure — an unmatched
            // reference resolves to `null`, not an error. Surface and log it as a
            // generic failure so a transient error isn't mislabeled as
            // "image not found".
            logger.error(
              '[DeploymentAddRevisionModal] failed to resolve manual image reference',
              error,
            );
            message.error(t('general.ErrorOccurred'));
            return null;
          })
          .finally(() => setIsResolvingImage(false));
      if (!resolved) return;
      imageId = resolved.imageId;
      if (!imageId) {
        flagImageError(imageFieldName, 'modelService.ManualImageNotFound');
        return;
      }
    }

    if (!imageId) {
      flagImageError(imageFieldName, 'modelService.ImageRequired');
      return;
    }
    // `ImageInput.id` is declared as `ID!` but parsed as `UUID!` server-side.
    const decodedImageId = safeDecodeUuid(imageId);
    if (!decodedImageId) {
      flagImageError(imageFieldName, 'modelService.ImageRequired');
      return;
    }

    const slotEntries: { resourceType: string; quantity: string }[] = [
      { resourceType: 'cpu', quantity: String(values.resource.cpu) },
      { resourceType: 'mem', quantity: values.resource.mem },
    ];
    if (
      values.resource.acceleratorType &&
      values.resource.accelerator &&
      values.resource.accelerator > 0
    ) {
      slotEntries.push({
        resourceType: values.resource.acceleratorType,
        quantity: String(values.resource.accelerator),
      });
    }

    const optsEntries: { name: string; value: string }[] = [];
    if (values.resource.shmem) {
      optsEntries.push({ name: 'shmem', value: values.resource.shmem });
    }
    // The form shows cpu, memory, one accelerator and shared memory. What else
    // the source revision holds travels unchanged instead of being dropped.
    if (isEditFlow && sourceRevision) {
      const sourceSlots = sourceRevision.resourceSlots ?? [];
      const shownAccelerator = sourceSlots.find(
        (slot) => slot.slotName !== 'cpu' && slot.slotName !== 'mem',
      )?.slotName;
      for (const slot of sourceSlots) {
        if (
          slot.slotName === 'cpu' ||
          slot.slotName === 'mem' ||
          slot.slotName === shownAccelerator ||
          slotEntries.some((entry) => entry.resourceType === slot.slotName)
        ) {
          continue;
        }
        slotEntries.push({
          resourceType: slot.slotName,
          quantity: String(slot.quantity),
        });
      }
      for (const entry of sourceRevision.resourceConfig?.resourceOpts
        ?.entries ?? []) {
        if (entry.name !== 'shmem') {
          optsEntries.push({ name: entry.name, value: entry.value });
        }
      }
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
    const selectedModelFolderUuid = toLocalId(values.modelFolderId);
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
    const environEntries = Object.entries(
      mergeExtraArgsEnv(
        environRecord,
        extraArgsEnvName,
        runtimeCustomParamRows.map((row) => ({
          name: row.name,
          value: values.runtimeCustomParams?.[row.id] ?? '',
        })),
      ),
    ).map(([name, value]) => ({ name, value }));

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
    // sent via `modelRuntimeConfig.runtimeVariantPresetValues`. Only collected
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
      ? {
          models: [
            {
              name: 'model',
              modelPath: modelMountDestination,
              service: {
                preStartActions,
                ...commandServiceFields,
                port: values.port ?? DEFAULT_MODEL_SERVICE_PORT,
                healthCheck,
              },
            },
          ],
        }
      : hasHealthOrPreStart
        ? {
            models: [
              {
                service: {
                  healthCheck,
                  ...(preStartActions.length > 0 ? { preStartActions } : {}),
                },
              },
            ],
          }
        : null;

    commitAdd({
      variables: {
        input: {
          deploymentId: deployment?.entityId ?? '',
          revisionPresetId: isEditFlow ? null : untouchedPresetId,
          clusterConfig: {
            mode: clusterMode,
            size: values.cluster_size,
          },
          resourceConfig: {
            resourceSlots: { entries: slotEntries },
            resourceOpts:
              optsEntries.length > 0 ? { entries: optsEntries } : null,
          },
          image: { id: decodedImageId },
          modelRuntimeConfig: {
            runtimeVariantId: values.runtimeVariantId,
            environ:
              environEntries.length > 0 ? { entries: environEntries } : null,
            // Preset values are sent as their own field, keyed by preset id —
            // NOT folded into `environ`.
            runtimeVariantPresetValues:
              runtimeVariantPresetValues.length > 0
                ? runtimeVariantPresetValues
                : null,
          },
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
          extraMounts: extraMounts.length > 0 ? extraMounts : null,
          // The editor applies what it reviewed. TODO(needs-backend): a refused
          // activation still leaves the new revision added, inactive (#12032).
          options: { autoActivate: isEditFlow || autoActivate },
        },
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          const err = errors[0];
          const isInProgress = err?.message?.includes(
            'Another deployment is already in progress',
          );
          message.error(
            isInProgress
              ? t('deployment.AnotherDeploymentInProgress')
              : (err?.message ?? t('general.ErrorOccurred')),
          );
          return;
        }
        customForm.resetFields();
        message.success(t('deployment.RevisionAdded'));
        onRequestClose(true, response.addModelRevision?.revision);
      },
      onError: (err) => {
        const isInProgress = err.message?.includes(
          'Another deployment is already in progress',
        );
        message.error(
          isInProgress
            ? t('deployment.AnotherDeploymentInProgress')
            : (err.message ?? t('general.ErrorOccurred')),
        );
      },
    });
  };

  const handlePresetFinish = (values: PresetFormValues): void => {
    // Preset mode adds a revision to the current deployment using the
    // selected `revisionPresetId`. Cluster / resource / image / runtime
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
        : toLocalId(values.modelFolderId);
    if (!mountVfolderId) {
      message.error(t('deployment.ModelSourceMissingModelFolder'));
      return;
    }
    commitAdd({
      variables: {
        input: {
          deploymentId: deployment?.entityId ?? '',
          revisionPresetId: values.revisionPresetId,
          modelMountConfig: {
            vfolderId: mountVfolderId,
            mountDestination: '/models',
          },
          options: { autoActivate },
        },
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          const err = errors[0];
          const isInProgress = err?.message?.includes(
            'Another deployment is already in progress',
          );
          logger.error(
            '[DeploymentAddRevisionModal] addModelRevision (preset) returned errors',
            errors,
          );
          message.error(
            isInProgress
              ? t('deployment.AnotherDeploymentInProgress')
              : (err?.message ?? t('general.ErrorOccurred')),
          );
          return;
        }
        presetForm.resetFields();
        message.success(t('deployment.RevisionAdded'));
        onRequestClose(true, response.addModelRevision?.revision);
      },
      onError: (error) => {
        const isInProgress = error.message?.includes(
          'Another deployment is already in progress',
        );
        logger.error(
          '[DeploymentAddRevisionModal] addModelRevision (preset) failed',
          error,
        );
        message.error(
          isInProgress
            ? t('deployment.AnotherDeploymentInProgress')
            : (error.message ?? t('general.ErrorOccurred')),
        );
      },
    });
  };

  // Watch the custom form's model folder + runtime variant so the placeholder
  // hook re-reads the definition file when the user changes either. `useWatch`
  // returns undefined until the field registers (Preset mode / before mount),
  // which naturally disables the read.
  const watchedModelFolderId = Form.useWatch('modelFolderId', customForm);
  const watchedRuntimeVariantId = Form.useWatch('runtimeVariantId', customForm);
  const watchedVariant = runtimeVariantMap[watchedRuntimeVariantId ?? ''];
  // Submitting before the runtime section reports would send no parameters.
  const isRuntimeParamsPending =
    effectiveMode === 'custom' &&
    !!watchedVariant?.name &&
    !watchedVariant.readsVfolderConfigFiles &&
    // Also while another runtime's parameters are still on screen.
    (runtimeParamGroups === undefined ||
      runtimeParamGroupsVariant !== watchedVariant.name);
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
      await activeForm.validateFields();
    } catch (error) {
      if (isStepLayout) {
        setReviewIssues(reviewIssuesOf(error));
        return;
      }
      handleFinishFailed();
      return;
    }
    activeForm.submit();
  };

  // The editor compares in form terms: the source revision as the form shows
  // it, and the form now, both normalized the way the submit builds its input.
  const customFormInitialValues = _.merge(
    {},
    RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
    {
      resourceGroup: deployment?.metadata?.resourceGroupName,
      execution: 'shell',
      shell: DEFAULT_MODEL_SERVICE_SHELL,
      enableHealthCheck: false,
      environ: [],
    },
  );
  const watchedEditValues = Form.useWatch(
    (values: FormValues) => (isStepLayout ? values : null),
    { form: customForm, preserve: true },
  );
  const sourcePrefill = sourceRevision
    ? revisionFormValuesOf(sourceRevision, hideModelDefinitionPath)
    : null;
  // The form holds a flag as a boolean, so a stored `1` / `0` reads as it will be sent.
  const flagKeys = new Set(
    (runtimeParamGroups ?? [])
      .flatMap((group) => group.params)
      .filter((param) => param.valueType === 'FLAG')
      .map((param) => param.key),
  );
  const paramTypeByKey = new Map(
    (runtimeParamGroups ?? [])
      .flatMap((group) => group.params)
      .map((param) => [param.key, param.valueType]),
  );
  const sourceRuntimeArgs = [
    ...(
      sourceRevision?.modelRuntimeConfig?.runtimeVariantPresetValues ?? []
    ).map((entry) => {
      const name = entry.preset?.targetSpec?.key ?? entry.presetId;
      const flagValue = { '1': 'true', '0': 'false' }[entry.value];
      return {
        name,
        value: flagKeys.has(name) && flagValue ? flagValue : entry.value,
        valueType: paramTypeByKey.get(name),
      };
    }),
    // An argument the runtime defines compares by its type wherever it is stored.
    ...parseStoredExtraArgs(sourcePrefill?.customArgs?.value ?? '').map(
      (arg) => ({ ...arg, valueType: paramTypeByKey.get(arg.name) }),
    ),
  ];
  const editedModelFolderUuid = watchedModelFolderId
    ? toModelFolderUuid(watchedModelFolderId)
    : undefined;
  const paramKeyById = new Map(
    (runtimeParamGroups ?? [])
      .flatMap((group) => group.params)
      .map((param) => [param.entityId, param.key]),
  );
  // Until the runtime section reports, it still holds what it was given.
  const editedRuntimeArgs =
    runtimeParamGroups === undefined
      ? watchedRuntimeVariantId === sourcePrefill?.variant?.id
        ? sourceRuntimeArgs
        : []
      : [
          ...collectRuntimeVariantPresetValues(
            watchedEditValues?.runtimeParams,
          ).map((entry) => {
            const name = paramKeyById.get(entry.presetId) ?? entry.presetId;
            return {
              name,
              value: entry.value,
              valueType: paramTypeByKey.get(name),
            };
          }),
          ...runtimeCustomParamRows.map((row) => ({
            name: row.name,
            value: watchedEditValues?.runtimeCustomParams?.[row.id] ?? '',
          })),
        ];
  const editedSettings = watchedEditValues
    ? revisionSettingsOf(watchedEditValues, {
        modelFolderName: editedModelFolderUuid
          ? (pickedModelFolderNames[editedModelFolderUuid] ??
            revisionFolderFallbackLabels[editedModelFolderUuid])
          : undefined,
        runtimeVariantName: watchedVariant?.name,
        readsVfolderConfigFiles,
        isDefinitionPathHidden: hideModelDefinitionPath,
        runtimeArgs: editedRuntimeArgs,
      })
    : null;
  // A new revision has nothing to compare with, so every setting it has is listed.
  const settingChanges = !editedSettings
    ? []
    : !isEditFlow
      ? diffRevisionSettings([], editedSettings)
      : hasAppliedSourcePrefill && sourcePrefill
        ? diffRevisionSettings(
            revisionSettingsOf(
              _.merge({}, customFormInitialValues, sourcePrefill.values),
              {
                modelFolderName:
                  sourceRevision?.modelMountConfig?.vfolder?.name ?? undefined,
                runtimeVariantName: sourcePrefill.variant?.name,
                readsVfolderConfigFiles:
                  !!sourcePrefill.variant?.readsVfolderConfigFiles,
                isDefinitionPathHidden: hideModelDefinitionPath,
                runtimeArgs: sourceRuntimeArgs,
              },
            ),
            editedSettings,
          )
        : [];
  const changedSettings = settingChanges.filter(
    (change) => change.status !== 'same',
  );
  const changedCountByGroup = _.countBy(changedSettings, 'group');
  const editGroupLabels: Record<RevisionSettingGroup, string> = {
    modelAndRuntime: t('deployment.step.ModelAndRuntime'),
    environmentAndResources: t(
      'deployment.revisionSettings.EnvironmentAndResources',
    ),
    healthCheckAndAdvanced: t(
      'deployment.revisionSettings.HealthCheckAndAdvanced',
    ),
  };
  const editStepIndex = EDIT_STEPS.indexOf(editStep);
  const editStepLabel = (step: RevisionEditStep) =>
    step === 'review'
      ? t('deployment.editSettings.ReviewAndApply')
      : editGroupLabels[step];
  // ADR 0020 R3 and section 6: below `md` the rail becomes a drill-down.
  const { md } = useBAIBreakpoint();
  const isNarrowEditor = !md;
  const isEditNavView =
    isStepLayout && isNarrowEditor && narrowEditorView === 'nav';
  const editNav = (
    <DeploymentRevisionEditNav
      activeStep={editStep}
      onSelect={goToEditStep}
      steps={EDIT_STEPS.map((step) => ({
        key: step,
        label: editStepLabel(step),
        changedCount: !isEditFlow
          ? 0
          : step === 'review'
            ? changedSettings.length
            : (changedCountByGroup[step] ?? 0),
      }))}
    />
  );

  const customFormElement = (
    <Form<FormValues>
      key="custom-form"
      form={customForm}
      layout="vertical"
      style={{ marginTop: token('--spacing-2') }}
      onFinish={handleCustomFinish}
      onFinishFailed={handleFinishFailed}
      onValuesChange={() => setUntouchedPresetId(null)}
      initialValues={customFormInitialValues}
    >
      <div
        data-revision-setting-group="modelAndRuntime"
        hidden={isStepLayout && editStep !== 'modelAndRuntime'}
      >
        <SettingGroupHeader
          label={editGroupLabels.modelAndRuntime}
          changedCount={
            isEditFlow
              ? (changedCountByGroup.modelAndRuntime ?? 0)
              : isStepLayout
                ? 0
                : undefined
          }
        />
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
                {...modelFolderFieldAdapter}
              >
                <BAIScopedVFolderSelect
                  ref={customVFolderSelectRef}
                  fallbackLabels={revisionFolderFallbackLabels}
                  label={t('deployment.ModelFolder')}
                  isLabelHidden
                  scope={modelFolderScope}
                  personalProjectId={personalProject?.id}
                  isDisabled={!deploymentProject}
                  filter={modelFolderFilter}
                  onChange={(uuid, option) => {
                    // A subpath belongs to the folder it was picked from.
                    customForm.setFieldValue('modelSubpath', undefined);
                    if (
                      typeof uuid === 'string' &&
                      option &&
                      'label' in option
                    ) {
                      setPickedModelFolderNames((prev) => ({
                        ...prev,
                        [uuid]: option.label,
                      }));
                    }
                  }}
                />
              </BAIFormItem>
            </Suspense>
            <BAIFormItem
              shouldUpdate={(prev, next) =>
                prev.modelFolderId !== next.modelFolderId
              }
              noStyle
            >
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
                          openFolderExplorer(toLocalId(modelFolderId));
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
              vfolderUuid={
                watchedModelFolderId
                  ? toLocalId(watchedModelFolderId)
                  : undefined
              }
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
                      t('modelService.RuntimeVariantDefaultCommandAppliedNote'),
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
              onResolvedVariantsChange={(map) =>
                setRuntimeVariantMap((prev) => ({ ...prev, ...map }))
              }
            />
          </BAIFormItem>
        </Suspense>

        <BAIFormItem
          shouldUpdate={(prev, next) =>
            prev.runtimeVariantId !== next.runtimeVariantId
          }
          noStyle
        >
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
                    onTouchedKeysChange={setRuntimeParamTouchedKeys}
                    onGroupsLoaded={(groups) => {
                      setRuntimeParamGroups(groups);
                      setRuntimeParamGroupsVariant(variantName);
                      setTpParamKey(findTensorParallelParam(groups)?.key);
                    }}
                    onCustomRowsChange={setRuntimeCustomParamRows}
                    onEdit={() => setUntouchedPresetId(null)}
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

        <BAIFormItem
          shouldUpdate={(prev, next) =>
            prev.runtimeVariantId !== next.runtimeVariantId
          }
          noStyle
        >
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

        <Suspense fallback={<BAISkeleton rows={2} />}>
          <ImageEnvironmentSelectFormItems />
        </Suspense>
      </div>
      <div
        data-revision-setting-group="environmentAndResources"
        hidden={isStepLayout && editStep !== 'environmentAndResources'}
      >
        <SettingGroupHeader
          label={editGroupLabels.environmentAndResources}
          changedCount={
            isEditFlow
              ? (changedCountByGroup.environmentAndResources ?? 0)
              : isStepLayout
                ? 0
                : undefined
          }
        />
        <BAIFormItem label={t('deployment.Environ')}>
          <EnvVarFormList
            name="environ"
            optionalEnvVars={commonEnvVars}
            formItemProps={{
              validateTrigger: ['onChange', 'onBlur'],
            }}
          />
        </BAIFormItem>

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
      </div>
      <div
        data-revision-setting-group="healthCheckAndAdvanced"
        hidden={isStepLayout && editStep !== 'healthCheckAndAdvanced'}
      >
        <SettingGroupHeader
          label={editGroupLabels.healthCheckAndAdvanced}
          changedCount={
            isEditFlow
              ? (changedCountByGroup.healthCheckAndAdvanced ?? 0)
              : isStepLayout
                ? 0
                : undefined
          }
        />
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

        {/* Astryx Collapsible defaults to open; the windowed modal keeps the
            advanced settings folded, the editor shows its group in full. */}
        <Collapsible
          className="bai-collapsible-section"
          trigger={t('session.launcher.AdvancedSettings')}
          defaultIsOpen={isEditFlow}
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
            <BAIFormItem
              shouldUpdate={(prev, next) =>
                prev.modelFolderId !== next.modelFolderId
              }
              noStyle
            >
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
      </div>
    </Form>
  );

  return (
    <BAIModal
      open={open}
      title={
        isEditFlow ? (
          <BAIFlex direction="column" align="start" gap="xxs">
            <span>
              {t('deployment.editSettings.Title', {
                name: deployment?.metadata?.name,
              })}
            </span>
          </BAIFlex>
        ) : (
          <BAIFlex
            direction="row"
            align="center"
            justify="between"
            gap="md"
            wrap="wrap"
            style={{
              paddingRight: token('--spacing-6'),
              // The mode switch is taller than the title line the header's icon buttons centre on.
              marginBlock:
                'calc((var(--text-heading-2-size) * var(--text-heading-2-leading) - var(--size-element-md)) / 2)',
            }}
          >
            <span>{t('deployment.AddRevision')}</span>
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
        )
      }
      // Custom (advanced) mode carries many more fields than Preset mode.
      variant={isEditFlow ? 'fullscreen' : undefined}
      windowActions={isEditFlow ? undefined : ['fullscreen']}
      onWindowStateChange={(state) => setIsFullscreen(state === 'fullscreen')}
      width={
        effectiveMode === 'custom'
          ? CUSTOM_MODE_MODAL_WIDTH
          : PRESET_MODE_MODAL_WIDTH
      }
      maxHeight={
        effectiveMode === 'custom' && !isEditFlow
          ? CUSTOM_MODE_MODAL_MAX_HEIGHT
          : undefined
      }
      okText={
        isEditFlow
          ? t('deployment.editSettings.ApplyAsNewRevision')
          : t('deployment.AddRevision')
      }
      okButtonProps={{
        disabled:
          (effectiveMode === 'preset' && hasNoPresets) ||
          !deploymentProject ||
          isRuntimeParamsPending ||
          (isEditFlow && changedSettings.length === 0) ||
          (isStepLayout && (!reviewIssues || reviewIssues.length > 0)),
      }}
      onOk={handleOk}
      footer={(_originNode, { OkBtn }) =>
        isStepLayout ? (
          <BAIFlex
            direction="row"
            align="center"
            justify={isEditFlow ? 'end' : 'between'}
            gap="sm"
          >
            {isEditFlow ? null : (
              <BAICheckboxInput
                value={autoActivate}
                onChange={(next) => setAutoActivate(next)}
                disabled={effectiveMode === 'preset' && hasNoPresets}
              >
                {t('deployment.AutoApply')}
              </BAICheckboxInput>
            )}
            <BAIFlex direction="row" align="center" gap="xs">
              {editStepIndex > 0 ? (
                <Button
                  label={t('deployment.nav.Previous')}
                  onClick={() => goToEditStep(EDIT_STEPS[editStepIndex - 1])}
                />
              ) : null}
              {editStep === 'review' ? (
                <OkBtn />
              ) : (
                <>
                  <Button
                    label={t('deployment.nav.SkipToReview')}
                    onClick={() => goToEditStep('review')}
                  />
                  <Button
                    variant="primary"
                    label={t('deployment.nav.Next')}
                    onClick={() => goToEditStep(EDIT_STEPS[editStepIndex + 1])}
                  />
                </>
              )}
            </BAIFlex>
          </BAIFlex>
        ) : (
          <BAIFlex direction="row" align="center" justify="between" gap="sm">
            <BAICheckboxInput
              value={autoActivate}
              onChange={(next) => setAutoActivate(next)}
              disabled={effectiveMode === 'preset' && hasNoPresets}
            >
              {t('deployment.AutoApply')}
            </BAICheckboxInput>
            <OkBtn />
          </BAIFlex>
        )
      }
      onCancel={() => onRequestClose()}
      // Closing the editor drops its changes, so it asks first.
      confirmBeforeClose={isEditFlow}
      onConfirmClose={async () =>
        changedSettings.length === 0 ||
        (await modal.confirm({
          title: t('deployment.editSettings.DiscardChanges'),
          content: t('deployment.editSettings.DiscardChangesDescription', {
            count: changedSettings.length,
          }),
          okText: t('button.Discard'),
          // The shim's default Cancel label comes from BUI's i18n, which can lag the app language.
          cancelText: t('button.Cancel'),
          okButtonProps: { danger: true },
          closable: true,
        }))
      }
      confirmLoading={isAddInFlight || isResolvingImage}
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
      {!deploymentProject ? (
        <Banner
          role="alert"
          status="warning"
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.CannotResolveDeploymentProject')}
        />
      ) : null}
      {currentRevision && !isEditFlow && !hasLoadedCurrent ? (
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
      {effectiveMode === 'preset' && !deploymentRevisionPresets ? (
        <Banner
          role="alert"
          status="warning"
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.PresetsLoadFailed')}
          endContent={
            <Button
              size="sm"
              label={t('deployment.SwitchToCustomMode')}
              onClick={() => void handleModeChange('custom')}
            />
          }
        />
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
          <Form<PresetFormValues>
            key="preset-form"
            form={presetForm}
            layout="vertical"
            style={{ marginTop: token('--spacing-2') }}
            onFinish={handlePresetFinish}
            onFinishFailed={handleFinishFailed}
            onValuesChange={(changed) => {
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
            <BAIFormItem
              shouldUpdate={(prev, next) =>
                prev.presetModelSource !== next.presetModelSource
              }
              noStyle
            >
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
                              setSelectedCardVfolderId(card?.vfolderId ?? null);
                              presetForm.setFieldsValue({
                                revisionPresetId: undefined,
                              });
                            }}
                          />
                        </BAIFormItem>
                      </Suspense>
                      <BAIFormItem
                        shouldUpdate={(prev, next) =>
                          prev.modelCardId !== next.modelCardId
                        }
                        noStyle
                      >
                        {(cardForm) => {
                          const { getFieldValue: getCardId } =
                            cardForm as FormInstance<PresetFormValues>;
                          const selectedCardId = getCardId('modelCardId');
                          return (
                            <IconButton
                              icon={<Info size="1em" />}
                              label={t('modelStore.ModelCardDetail')}
                              tooltip={t('modelStore.ModelCardDetail')}
                              isDisabled={!selectedCardId}
                              clickAction={() => {
                                if (selectedCardId)
                                  setModelCardDetailId(selectedCardId);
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
                          {...modelFolderFieldAdapter}
                        >
                          <BAIScopedVFolderSelect
                            ref={presetVFolderSelectRef}
                            fallbackLabels={revisionFolderFallbackLabels}
                            label={t('deployment.ModelFolder')}
                            isLabelHidden
                            scope={modelFolderScope}
                            personalProjectId={personalProject?.id}
                            isDisabled={!deploymentProject}
                            filter={modelFolderFilter}
                          />
                        </BAIFormItem>
                      </Suspense>
                      <BAIFormItem
                        shouldUpdate={(prev, next) =>
                          prev.modelFolderId !== next.modelFolderId
                        }
                        noStyle
                      >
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
                                    openFolderExplorer(
                                      toLocalId(modelFolderId),
                                    );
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

            {/* 3) The preset selector for the chosen source. In card mode the
                options are scoped to the card's compatible presets. */}
            <BAIFormItem
              shouldUpdate={(prev, next) =>
                prev.presetModelSource !== next.presetModelSource ||
                prev.modelCardId !== next.modelCardId
              }
              noStyle
            >
              {(form) => {
                const { getFieldValue } =
                  form as FormInstance<PresetFormValues>;
                const source = getFieldValue(
                  'presetModelSource',
                ) as PresetModelSource;
                const modelCardId = getFieldValue('modelCardId');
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
                            isDisabled={source === 'card' && !modelCardId}
                            description={
                              source === 'card' && !modelCardId
                                ? t('deployment.SelectModelCardFirst')
                                : undefined
                            }
                            label={t('modelStore.Preset')}
                            isLabelHidden
                          />
                        </BAIFormItem>
                      </Suspense>
                      <BAIFormItem
                        shouldUpdate={(prev, next) =>
                          prev.revisionPresetId !== next.revisionPresetId
                        }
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
                              tooltip={t('modelService.DeploymentPresetDetail')}
                              isDisabled={!selectedId}
                              clickAction={async () => {
                                if (!selectedId) return;
                                loadPresetDetailQuery(
                                  { id: selectedId },
                                  { fetchPolicy: 'network-only' },
                                );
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
        )
      ) : (
        // One tree for every layout: toggling full screen or crossing `md` must
        // not remount the form, whose runtime parameter rows live in component
        // state. The rail is ADR 0020 section 6's composition.
        <Layout
          height="auto"
          padding={0}
          start={
            isStepLayout && !isNarrowEditor ? (
              <LayoutPanel
                hasDivider
                padding={0}
                width={EDIT_NAV_WIDTH}
                isScrollable={false}
                role="navigation"
                label={t('deployment.editSettings.SettingSections')}
              >
                <div
                  style={{
                    position: 'sticky',
                    top: 0,
                    paddingBlock: 'var(--spacing-4)',
                    paddingInline: 'var(--spacing-3)',
                  }}
                >
                  {editNav}
                </div>
              </LayoutPanel>
            ) : undefined
          }
          content={
            // Layout escapes the modal body's padding; step 6 puts it back.
            <LayoutContent padding={6} isScrollable={false}>
              {/* Below `md` the rail and the pane are a drill-down. */}
              {isEditNavView ? (
                <nav aria-label={t('deployment.editSettings.SettingSections')}>
                  {editNav}
                </nav>
              ) : null}
              {isStepLayout && isNarrowEditor && !isEditNavView ? (
                <Toolbar
                  label={editStepLabel(editStep)}
                  gap={2}
                  startContent={
                    <>
                      <Button
                        label={t('webui.menu.GoBack')}
                        variant="ghost"
                        size="sm"
                        isIconOnly
                        icon={<Icon icon={ArrowLeft} size="sm" />}
                        onClick={() => setNarrowEditorView('nav')}
                      />
                      <Heading level={5}>{editStepLabel(editStep)}</Heading>
                    </>
                  }
                />
              ) : null}
              <div
                ref={editPaneRef}
                hidden={isEditNavView}
                style={{ minWidth: 0 }}
              >
                {isStepLayout && editStep === 'review' ? (
                  <DeploymentRevisionEditReview
                    changes={settingChanges}
                    groupLabels={editGroupLabels}
                    sourceRevisionNumber={sourceRevision?.revisionNumber}
                    issues={reviewIssues}
                    onFix={(issue) => showEditField(issue.group, issue.name)}
                    onEdit={(change) => {
                      const environIndex =
                        change.field === 'environ'
                          ? (
                              (customForm.getFieldValue('environ') ??
                                []) as FormValues['environ']
                            ).findIndex(
                              (entry) => entry?.variable === change.name,
                            )
                          : -1;
                      // A typed image name is what applies, and it disables the version select.
                      const isManualImage =
                        change.field === 'image' &&
                        !!customForm
                          .getFieldValue(['environments', 'manual'])
                          ?.trim();
                      showEditField(
                        change.group,
                        environIndex >= 0
                          ? ['environ', environIndex, 'value']
                          : isManualImage
                            ? ['environments', 'manual']
                            : EDIT_FIELD_OF[change.field],
                      );
                    }}
                  />
                ) : null}
                <div hidden={isStepLayout && editStep === 'review'}>
                  {customFormElement}
                </div>
              </div>
            </LayoutContent>
          }
        />
      )}
      {presetDetailQueryRef != null && (
        <PresetDetailLoader
          queryRef={presetDetailQueryRef}
          onCancel={disposePresetDetailQuery}
        />
      )}
      {/*
        The boundary stays mounted (not gated by `modelCardDetailId`) so opening
        the drawer recedes an already-resolved boundary. The (i) button's
        `clickAction` is a transition, so React then holds the prior UI and the
        button stays pending while the detail prefetch loads, instead of
        committing the null fallback immediately.
      */}
      <Suspense fallback={null}>
        {modelCardDetailId && (
          <ModelCardDetailLoader
            modelCardId={modelCardDetailId}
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
          deployment?.metadata?.projectV2?.basicInfo?.type === 'PERSONAL'
            ? 'USER'
            : 'PROJECT'
        }
        autoMountUser={
          deployment?.metadata?.projectV2?.basicInfo?.type === 'PERSONAL' &&
          deployment.creator
            ? {
                id: deployment.creator.entityId,
                email: deployment.creator.basicInfo.email,
              }
            : undefined
        }
        initialValues={{ usage_mode: 'model' }}
        onRequestClose={(result) => {
          setIsModelFolderCreateModalOpen(false);
          if (result?.entityId) {
            // The form holds the `VirtualFolderNode` global ID.
            const newFolderGlobalId = toGlobalId(
              'VirtualFolderNode',
              result.entityId,
            );
            const activeForm =
              effectiveMode === 'preset' ? presetForm : customForm;
            const activeRef =
              effectiveMode === 'preset'
                ? presetVFolderSelectRef
                : customVFolderSelectRef;
            activeForm.setFieldValue('modelFolderId', newFolderGlobalId);
            // Programmatic setFieldValue skips the select's onChange, so drop
            // any subpath picked from the previously selected folder here, and
            // record the new folder's name for the review.
            customForm.setFieldValue('modelSubpath', undefined);
            const newFolderName = result.metadata?.name;
            if (newFolderName) {
              setPickedModelFolderNames((prev) => ({
                ...prev,
                [toModelFolderUuid(newFolderGlobalId)]: newFolderName,
              }));
            }
            startTransition(() => {
              activeRef.current?.refetch();
            });
          }
        }}
      />
    </BAIModal>
  );
};

export default DeploymentAddRevisionModal;
