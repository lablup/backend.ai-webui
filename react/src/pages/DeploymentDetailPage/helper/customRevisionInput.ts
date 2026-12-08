/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit } from '../../../helper';
import { resolveCommandShell } from '../../../helper/modelServiceCommand';
import { tokenizeShellCommand } from '../../../helper/parseCliCommand';
import type { FormValues } from '../components/DeploymentAddRevisionModal';
import type { RevisionDiffInput } from './revisionDiff';
import { resolveVFolderMounts, toLocalId } from 'backend.ai-ui';
import * as _ from 'lodash-es';

const DEFAULT_DEFINITION_PATH = 'model-definition.yaml';

/** The path a revision sends; `null` lets the server use model-definition.yaml. */
export const definitionPathToSubmit = (
  value: string | undefined,
  options: { readsVfolderConfigFiles: boolean; isHidden: boolean },
): string | null =>
  options.readsVfolderConfigFiles && !options.isHidden
    ? value?.trim() || null
    : null;

export interface CustomRevisionPartsOptions {
  readsVfolderConfigFiles: boolean;
  supportsCommandShell: boolean;
  hideModelDefinitionPath: boolean;
}

/**
 * The parts of an `addModelRevision` input that come straight from the Custom
 * form, shared by the submit path and the review of what changes.
 */
export const buildCustomRevisionParts = (
  values: Partial<FormValues>,
  {
    readsVfolderConfigFiles,
    supportsCommandShell,
    hideModelDefinitionPath,
  }: CustomRevisionPartsOptions,
) => {
  const resource = values.resource;
  const slotEntries: { resourceType: string; quantity: string }[] = [
    { resourceType: 'cpu', quantity: String(resource?.cpu ?? 0) },
    { resourceType: 'mem', quantity: resource?.mem ?? '0g' },
  ];
  if (
    resource?.acceleratorType &&
    resource.accelerator &&
    resource.accelerator > 0
  ) {
    slotEntries.push({
      resourceType: resource.acceleratorType,
      quantity: String(resource.accelerator),
    });
  }

  const optsEntries: { name: string; value: string }[] = [];
  if (resource?.shmem) {
    optsEntries.push({ name: 'shmem', value: resource.shmem });
  }

  const clusterMode: 'SINGLE_NODE' | 'MULTI_NODE' =
    values.cluster_mode === 'single-node' ||
    (values.cluster_mode === 'multi-node' && values.cluster_size === 1)
      ? 'SINGLE_NODE'
      : 'MULTI_NODE';

  const extraMounts = resolveVFolderMounts(values.extraVFolderMounts).map(
    (mount) => ({
      vfolderId: mount.vfolderId,
      name: mount.name,
      mountDestination: mount.mountDestination,
      subpath: mount.subpath,
    }),
  );

  // An empty destination falls back to the conventional `/models` root.
  const modelMountDestination =
    values.modelMountDestination?.trim() || '/models';
  const modelMountSubpath = values.modelSubpath?.trim() || null;
  const definitionPath = definitionPathToSubmit(values.definitionPath, {
    readsVfolderConfigFiles,
    isHidden: hideModelDefinitionPath,
  });

  // Health check is opt-in; blank fields are left to the manager's defaults.
  const healthCheckEnabled = !!values.enableHealthCheck;
  const configuredHealthCheck = _.omitBy(
    {
      path: values.healthCheck?.path,
      interval: values.healthCheck?.interval,
      maxRetries: values.healthCheck?.maxRetries,
      maxWaitTime: values.healthCheck?.maxWaitTime,
      initialDelay: values.healthCheck?.initialDelay,
      expectedStatusCode: values.healthCheck?.expectedStatusCode,
    },
    (v) => v === null || v === undefined || v === '',
  );
  // Always sent so the server can seed defaults.
  const healthCheck = healthCheckEnabled
    ? { enable: true, ...configuredHealthCheck }
    : { enable: false };

  const rawCommand = values.startCommand ?? '';
  // `command` + `shell` on 26.8.0+, the deprecated token list before; never both.
  const commandServiceFields = supportsCommandShell
    ? {
        command: rawCommand,
        shell: resolveCommandShell({
          execution: values.execution,
          shell: values.shell,
        }),
      }
    : { startCommand: tokenizeShellCommand(rawCommand) };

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

  const hasServiceConfig =
    readsVfolderConfigFiles && (!!values.startCommand || values.port != null);
  const hasHealthOrPreStart = healthCheckEnabled || preStartActions.length > 0;

  const modelDefinition = hasServiceConfig
    ? {
        models: [
          {
            name: 'model',
            modelPath: modelMountDestination,
            service: {
              preStartActions,
              ...commandServiceFields,
              port: values.port ?? 8000,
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

  return {
    slotEntries,
    optsEntries,
    clusterMode,
    clusterSize: values.cluster_size,
    extraMounts,
    modelFolderId: values.modelFolderId
      ? toLocalId(values.modelFolderId)
      : undefined,
    modelMountDestination,
    modelMountSubpath,
    definitionPath,
    modelDefinition,
  };
};

export interface CustomRevisionDiffContext extends CustomRevisionPartsOptions {
  /** The image as `canonicalName@architecture`. */
  image?: string | null;
  resourceGroupName?: string | null;
  runtimeVariantName?: string | null;
  modelFolderName?: string | null;
  environ: ReadonlyArray<{ name: string; value: string }>;
  presetValues: ReadonlyArray<{ presetId: string; value?: string | null }>;
  /** Preset id → the label the runtime parameter section shows. */
  presetLabels: Record<string, string>;
  /** Not edited by the form, so both sides carry the same one. */
  inferenceRuntimeConfig?: unknown;
}

const toBytes = (value: string) => {
  const bytes = convertToBinaryUnit(value, '', 0)?.number;
  return bytes === undefined ? value : String(Math.round(Number(bytes)));
};

/**
 * Turns Custom form values into the shape `diffRevisions` reads. Run on both
 * the submitted values and the current revision's prefill, so the two sides go
 * through the same conversion and only real edits show as changes.
 */
export const customFormToDiffInput = (
  values: Partial<FormValues>,
  context: CustomRevisionDiffContext,
): RevisionDiffInput => {
  const parts = buildCustomRevisionParts(values, context);
  const [imageName, architecture] = (context.image ?? '').split('@');
  return {
    clusterConfig: { mode: parts.clusterMode, size: parts.clusterSize },
    resourceSlots: parts.slotEntries.map((slot) => ({
      slotName: slot.resourceType,
      quantity:
        slot.resourceType === 'mem' ? toBytes(slot.quantity) : slot.quantity,
    })),
    resourceConfig: {
      resourceGroupName: context.resourceGroupName,
      resourceOpts: { entries: parts.optsEntries },
    },
    modelRuntimeConfig: {
      runtimeVariant: { name: context.runtimeVariantName },
      inferenceRuntimeConfig: context.inferenceRuntimeConfig,
      environ: { entries: context.environ },
      runtimeVariantPresetValues: context.presetValues.map((entry) => ({
        presetId: entry.presetId,
        value: entry.value,
        preset: { displayName: context.presetLabels[entry.presetId] },
      })),
    },
    modelMountConfig: {
      vfolderId: parts.modelFolderId,
      mountDestination: parts.modelMountDestination,
      // A variant that reads the folder's config files reads model-definition.yaml
      // when no path is sent, so no path and that name are the same setting.
      definitionPath:
        parts.definitionPath ??
        (context.readsVfolderConfigFiles ? DEFAULT_DEFINITION_PATH : null),
      subpath: parts.modelMountSubpath,
      vfolder: { name: context.modelFolderName },
    },
    extraMounts: parts.extraMounts.map((mount) => ({
      vfolderId: mount.vfolderId,
      mountDestination: mount.subpath
        ? `${mount.mountDestination} (${mount.subpath})`
        : mount.mountDestination,
      vfolder: { name: mount.name },
    })),
    imageV2: imageName
      ? { identity: { canonicalName: imageName, architecture } }
      : null,
    modelDefinition: parts.modelDefinition,
  };
};

/**
 * Adds to a form-built baseline what the Custom form cannot carry over from
 * the revision: resource slots past the first accelerator, resource options
 * other than shmem, and models after the first. The submitted input has none
 * of them, so the review lists them as removed instead of hiding the loss.
 */
export const withSettingsTheFormDrops = (
  baseline: RevisionDiffInput,
  revision: RevisionDiffInput,
): RevisionDiffInput => {
  const formSlotNames = new Set(
    (baseline.resourceSlots ?? []).map((slot) => slot.slotName),
  );
  // The form keeps cpu, mem and the first other slot, as its prefill does.
  const keptAccelerator = (revision.resourceSlots ?? []).find(
    (slot) => slot.slotName !== 'cpu' && slot.slotName !== 'mem',
  )?.slotName;
  // A zero quantity or an empty value carries nothing, so dropping it is no loss.
  const droppedSlots = (revision.resourceSlots ?? []).filter(
    (slot) =>
      Number(slot.quantity) > 0 &&
      slot.slotName !== 'cpu' &&
      slot.slotName !== 'mem' &&
      slot.slotName !== keptAccelerator &&
      !formSlotNames.has(slot.slotName),
  );
  const droppedOpts = (
    revision.resourceConfig?.resourceOpts?.entries ?? []
  ).filter(
    (entry) =>
      entry?.name &&
      entry.name !== 'shmem' &&
      entry.value != null &&
      entry.value !== '',
  );
  const droppedModels = (revision.modelDefinition?.models ?? []).slice(1);
  if (
    droppedSlots.length === 0 &&
    droppedOpts.length === 0 &&
    droppedModels.length === 0
  ) {
    return baseline;
  }
  const baselineModels = baseline.modelDefinition?.models ?? [];
  return {
    ...baseline,
    resourceSlots: [...(baseline.resourceSlots ?? []), ...droppedSlots],
    resourceConfig: {
      ...baseline.resourceConfig,
      resourceOpts: {
        entries: [
          ...(baseline.resourceConfig?.resourceOpts?.entries ?? []),
          ...droppedOpts,
        ],
      },
    },
    modelDefinition:
      droppedModels.length > 0
        ? {
            models: [
              // Models pair by position, so the first slot stays taken.
              baselineModels[0] ?? {},
              ...droppedModels,
            ],
          }
        : baseline.modelDefinition,
  };
};
