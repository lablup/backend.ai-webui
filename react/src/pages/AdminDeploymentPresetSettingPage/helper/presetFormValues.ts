/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentPresetFormValue,
  ModelConfigFormValue,
  ModelDefinitionFormValue,
} from '../../../components/AdminDeploymentPresetFormTypes';
import {
  DEFAULT_MODEL_SERVICE_SHELL,
  deriveCommandModeState,
} from '../../../helper/modelServiceCommand';
import {
  mergeExtraArgsEnv,
  type RuntimeArg,
} from '../../../helper/runtimeParameterArgs';
import * as _ from 'lodash-es';

type Maybe<T> = T | null | undefined;

interface ResourceSlotSource {
  readonly slotName: string;
  readonly quantity: string;
}

/** Shape shared by a preset's and a revision's `modelDefinition.models[]`. */
export interface ModelConfigSource {
  readonly name?: Maybe<string>;
  readonly modelPath?: Maybe<string>;
  readonly service?: Maybe<{
    readonly port?: Maybe<number>;
    readonly command?: Maybe<string>;
    readonly shell?: Maybe<string>;
    readonly startCommand?: Maybe<ReadonlyArray<string>>;
    readonly preStartActions?: Maybe<
      ReadonlyArray<{ readonly action: string; readonly args: unknown }>
    >;
    readonly healthCheck?: Maybe<{
      readonly enable: boolean;
      readonly path: string;
      readonly interval: number;
      readonly maxRetries: number;
      readonly maxWaitTime: number;
      readonly expectedStatusCode: number;
      readonly initialDelay: number;
    }>;
  }>;
  readonly metadata?: Maybe<{
    readonly author?: Maybe<string>;
    readonly title?: Maybe<string>;
    readonly version?: Maybe<string | number>;
    readonly description?: Maybe<string>;
    readonly task?: Maybe<string>;
    readonly category?: Maybe<string>;
    readonly architecture?: Maybe<string>;
    readonly framework?: Maybe<ReadonlyArray<string>>;
    readonly label?: Maybe<ReadonlyArray<string>>;
    readonly license?: Maybe<string>;
  }>;
}

export interface RevisionPresetSource {
  readonly revisionNumber?: Maybe<number>;
  readonly imageV2?: Maybe<{ readonly entityId?: Maybe<string> }>;
  readonly clusterConfig?: Maybe<{
    readonly mode: string;
    readonly size: number;
  }>;
  readonly resourceConfig?: Maybe<{
    readonly resourceOpts?: Maybe<{
      readonly entries: ReadonlyArray<{
        readonly name: string;
        readonly value: string;
      }>;
    }>;
  }>;
  readonly resourceSlots?: Maybe<ReadonlyArray<ResourceSlotSource>>;
  readonly modelRuntimeConfig?: Maybe<{
    readonly runtimeVariantId: string;
    readonly environ?: Maybe<{
      readonly entries: ReadonlyArray<{
        readonly name: string;
        readonly value: string;
      }>;
    }>;
  }>;
  readonly modelDefinition?: Maybe<{
    readonly models: ReadonlyArray<ModelConfigSource>;
  }>;
  readonly deployment?: Maybe<{
    readonly metadata?: Maybe<{ readonly name: string }>;
    readonly networkAccess?: Maybe<{ readonly openToPublic: boolean }>;
    readonly replicaState?: Maybe<{
      readonly replicaCount?: Maybe<number>;
      readonly desiredReplicaCount?: Maybe<number>;
    }>;
  }>;
}

// Seeded so a model entry is ready when the model definition switch is turned
// on. `name`/`modelPath` stay unset: '' is a real value, not "not provided".
export const EMPTY_MODEL_SEED: ModelConfigFormValue = {
  service: { execution: 'shell', shell: DEFAULT_MODEL_SERVICE_SHELL },
};

const BYTES_PER_GIB = 1073741824;
const BYTES_PER_MIB = 1048576;

/** Splits resource slots into the form's fixed cpu / mem fields and the rest. */
export const resourceSlotsToFormValue = (
  slots: Maybe<ReadonlyArray<Maybe<ResourceSlotSource>>>,
): Pick<AdminDeploymentPresetFormValue, 'resourceSlots'> & {
  cpu?: string;
  mem?: string;
} => {
  const list = (slots ?? []).filter((s): s is ResourceSlotSource => s != null);
  const cpuSlot = list.find((s) => s.slotName === 'cpu');
  const memSlot = list.find((s) => s.slotName === 'mem');
  let mem: string | undefined;
  if (memSlot?.quantity) {
    const bytes = parseFloat(memSlot.quantity);
    const gib = bytes / BYTES_PER_GIB;
    mem = Number.isInteger(gib)
      ? `${gib}g`
      : `${Math.round(bytes / BYTES_PER_MIB)}m`;
  }
  return {
    cpu: cpuSlot?.quantity ? String(parseFloat(cpuSlot.quantity)) : undefined,
    mem,
    resourceSlots: list
      .filter((s) => s.slotName !== 'cpu' && s.slotName !== 'mem')
      .map((s) => ({
        resourceType: s.slotName,
        quantity: String(parseFloat(s.quantity)),
      })),
  };
};

export const modelDefinitionToFormValue = (
  models: Maybe<ReadonlyArray<ModelConfigSource>>,
): ModelDefinitionFormValue => {
  if (!models?.length) {
    return { enabled: false, models: [EMPTY_MODEL_SEED] };
  }
  return {
    // The switch gates name / path / metadata. A model carrying only service
    // data was saved with the switch off; a sparse preset (BA-7210) can have
    // null name/modelPath yet still carry metadata, so that counts as on.
    enabled: models.some((m) => !!m.name || !!m.modelPath || !!m.metadata),
    models: models.map((m) => {
      // `command` (26.7.0+) or the deprecated `startCommand` token list.
      const commandModeState = deriveCommandModeState({
        command: m.service?.command,
        shell: m.service?.shell,
        startCommand: m.service?.startCommand,
      });
      return {
        // Null means "inherit from the variant baseline" (BA-7210); '' until
        // the inherited UX (FR-3481) lands.
        name: m.name ?? '',
        modelPath: m.modelPath ?? '',
        service: m.service
          ? {
              port: m.service.port ?? undefined,
              shell: commandModeState.shell,
              startCommand: commandModeState.command,
              execution: commandModeState.execution,
              enableHealthCheck: m.service.healthCheck?.enable ?? false,
              healthCheck: m.service.healthCheck
                ? {
                    path: m.service.healthCheck.path,
                    interval: m.service.healthCheck.interval,
                    maxRetries: m.service.healthCheck.maxRetries,
                    maxWaitTime: m.service.healthCheck.maxWaitTime,
                    expectedStatusCode:
                      m.service.healthCheck.expectedStatusCode,
                    initialDelay: m.service.healthCheck.initialDelay,
                  }
                : undefined,
              preStartActions:
                m.service.preStartActions?.map((a) => ({
                  action: a.action,
                  args: JSON.stringify(a.args),
                })) ?? [],
            }
          : undefined,
        metadata: m.metadata
          ? {
              author: m.metadata.author ?? undefined,
              title: m.metadata.title ?? undefined,
              version:
                m.metadata.version != null
                  ? String(m.metadata.version)
                  : undefined,
              description: m.metadata.description ?? undefined,
              task: m.metadata.task ?? undefined,
              category: m.metadata.category ?? undefined,
              architecture: m.metadata.architecture ?? undefined,
              framework: m.metadata.framework
                ? [...m.metadata.framework]
                : undefined,
              label: m.metadata.label ? [...m.metadata.label] : undefined,
              license: m.metadata.license ?? undefined,
            }
          : undefined,
      };
    }),
  };
};

/**
 * Initial preset form values taken from an existing revision. Revision-only
 * settings (model folder, extra mounts, resource group) have no preset
 * counterpart and are left out.
 */
export const revisionToPresetFormValues = (
  revision: RevisionPresetSource,
): Partial<AdminDeploymentPresetFormValue> => {
  const deploymentName = revision.deployment?.metadata?.name;
  const suffix =
    revision.revisionNumber != null ? `-rev${revision.revisionNumber}` : '';
  const clusterMode = revision.clusterConfig?.mode;
  const replicaState = revision.deployment?.replicaState;
  const replicaCount =
    replicaState?.replicaCount ?? replicaState?.desiredReplicaCount;
  return {
    // Preset names reject whitespace.
    name: deploymentName
      ? `${deploymentName.trim().replace(/\s+/g, '-')}${suffix}`
      : undefined,
    runtimeVariantId: revision.modelRuntimeConfig?.runtimeVariantId,
    imageId: revision.imageV2?.entityId ?? undefined,
    clusterMode:
      clusterMode === 'SINGLE_NODE' || clusterMode === 'MULTI_NODE'
        ? clusterMode
        : undefined,
    clusterSize: revision.clusterConfig?.size ?? undefined,
    ...resourceSlotsToFormValue(revision.resourceSlots),
    environ:
      revision.modelRuntimeConfig?.environ?.entries.map((e) => ({
        variable: e.name,
        value: e.value,
      })) ?? [],
    resourceOpts:
      revision.resourceConfig?.resourceOpts?.entries.map((o) => ({
        name: o.name,
        value: o.value,
      })) ?? [],
    openToPublic: revision.deployment?.networkAccess?.openToPublic ?? undefined,
    // A deployment can be scaled to 0; the preset's Replicas field starts at 1.
    replicaCount:
      replicaCount != null && replicaCount >= 1 ? replicaCount : undefined,
    modelDefinition: modelDefinitionToFormValue(
      revision.modelDefinition?.models,
    ),
  };
};

type EnvironFormValue = NonNullable<AdminDeploymentPresetFormValue['environ']>;

/**
 * Take the runtime's extra-args variable out of the form's env list, so it is
 * shown as custom argument rows instead of an environment variable.
 */
export const splitExtraArgsFromEnviron = (
  environ: EnvironFormValue | undefined,
  envName: string | undefined,
): { extraArgs: string | undefined; environ: EnvironFormValue | undefined } => {
  if (!envName || !environ) return { extraArgs: undefined, environ };
  return {
    extraArgs: environ.find((e) => e?.variable === envName)?.value,
    environ: environ.filter((e) => e?.variable !== envName),
  };
};

/**
 * The env list to submit: custom arguments go into the runtime's extra-args
 * variable, after anything written into that variable by hand.
 */
export const environWithCustomArgs = (
  environ: EnvironFormValue | undefined,
  envName: string | undefined,
  args: ReadonlyArray<RuntimeArg>,
): EnvironFormValue => {
  const list = environ ?? [];
  if (!envName) return list;
  const existing = list.find((e) => e?.variable === envName);
  const value = mergeExtraArgsEnv(
    existing ? { [envName]: existing.value } : {},
    envName,
    args,
  )[envName];
  if (value === undefined) return list;
  return existing
    ? list.map((e) => (e === existing ? { ...e, value } : e))
    : [...list, { variable: envName, value }];
};

/**
 * The create-mode URL keeps env-var names but blanks their values, so a
 * reloaded "from revision" form would lose them. Restore a blank value from the
 * source when the variable name still matches.
 */
export const restoreBlankedEnvironValues = (
  environ: AdminDeploymentPresetFormValue['environ'],
  source: AdminDeploymentPresetFormValue['environ'],
): AdminDeploymentPresetFormValue['environ'] => {
  if (!environ || !source?.length) return environ;
  const sourceValues = new Map(source.map((e) => [e.variable, e.value]));
  return environ.map((e) =>
    e && e.value === '' && sourceValues.has(e.variable)
      ? { ...e, value: sourceValues.get(e.variable) ?? '' }
      : e,
  );
};

/** The URL blanks pre-start action args too; restore them the same way. */
export const restoreBlankedPreStartArgs = (
  modelDefinition: ModelDefinitionFormValue | undefined,
  source: ModelDefinitionFormValue | undefined,
): ModelDefinitionFormValue | undefined => {
  const model = modelDefinition?.models?.[0];
  const actions = model?.service?.preStartActions;
  const sourceActions = source?.models?.[0]?.service?.preStartActions;
  if (!modelDefinition || !model || !actions || !sourceActions?.length) {
    return modelDefinition;
  }
  return {
    ...modelDefinition,
    models: [
      {
        ...model,
        service: {
          ...model.service,
          preStartActions: actions.map((a, i) =>
            a && a.args === '' && sourceActions[i]?.action === a.action
              ? { ...a, args: sourceActions[i].args }
              : a,
          ),
        },
      },
      ...(modelDefinition.models?.slice(1) ?? []),
    ],
  };
};

/**
 * Create-mode URL restore. A list from the URL replaces the default one, so an
 * entry removed from a seeded list stays removed. `modelDefinition.models` is a
 * fixed single-model tuple whose URL copy holds only the mounted fields, so it
 * merges by index and keeps the seeded fields the URL lacks.
 */
export const mergeURLFormValues = <TInitial extends object, TFromURL>(
  initialValues: TInitial,
  formValuesFromURL: TFromURL,
): TInitial & TFromURL =>
  _.mergeWith(
    {},
    initialValues,
    formValuesFromURL,
    (_objValue: unknown, srcValue: unknown, key: string) =>
      Array.isArray(srcValue) && key !== 'models' ? srcValue : undefined,
  );
