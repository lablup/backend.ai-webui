/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentPresetFormValue,
  ModelConfigFormValue,
  ModelDefinitionFormValue,
} from '../../../components/AdminDeploymentPresetFormTypes';
import { deploymentKindOf } from '../../../helper/deploymentKind';
import {
  jsonToEntries,
  parseModelDefinition,
  type ModelDefinitionModel,
} from '../../../helper/deploymentRevisionJson';
import {
  DEFAULT_MODEL_SERVICE_SHELL,
  deriveCommandModeState,
} from '../../../helper/modelServiceCommand';
import { toResourceSlotFormValue } from '../../../helper/resourceSlotFormValues';
import type { RuntimeVariantPresetValueEntry } from '../../../hooks/useRuntimeParameterSchema';
import type { RuntimeParameterGroup } from '../../../types/runtimeParameter';
import * as _ from 'lodash-es';

type Maybe<T> = T | null | undefined;

interface ResourceSlotSource {
  readonly slotName: string;
  readonly quantity: string;
}

/** A preset's or a revision's model, as `parseModelDefinition` reads it. */
export type ModelConfigSource = ModelDefinitionModel;

export interface RevisionPresetSource {
  readonly revisionNumber?: Maybe<number>;
  readonly imageId?: Maybe<string>;
  readonly clusterMode?: Maybe<string>;
  readonly clusterSize?: Maybe<number>;
  /** JSON object of option names and values. */
  readonly resourceOpts?: unknown;
  readonly resourceSlots?: Maybe<ReadonlyArray<ResourceSlotSource>>;
  /** JSON object of variable names and values. */
  readonly environ?: unknown;
  readonly deployment?: Maybe<{
    readonly name?: Maybe<string>;
    readonly managedBy?: Maybe<string>;
    readonly replicaCount?: Maybe<number>;
    readonly ingressFrontends?: Maybe<{
      readonly items: ReadonlyArray<{
        readonly targetPort?: Maybe<number>;
        readonly ingressGatewayGroupId: string;
        readonly state: string;
      }>;
    }>;
  }>;
}

/** The model values of the model revision a revision was made from. */
export interface ModelRevisionPresetSource {
  readonly runtimeVariantId?: Maybe<string>;
  /** Without the values of the runtime variant presets. */
  readonly environ?: unknown;
  /** JSON, `models` with snake_case keys. */
  readonly modelDefinitionOverride?: unknown;
}

// Seeded so a model entry is ready when the model definition switch is turned
// on. `name`/`modelPath` stay unset: '' is a real value, not "not provided".
export const EMPTY_MODEL_SEED: ModelConfigFormValue = {
  service: { execution: 'shell', shell: DEFAULT_MODEL_SERVICE_SHELL },
};

type ResourceSlotFormats = Parameters<typeof toResourceSlotFormValue>[1];

/** Splits resource slots into the form's fixed cpu / mem fields and the rest. */
export const resourceSlotsToFormValue = (
  slots: Maybe<ReadonlyArray<Maybe<ResourceSlotSource>>>,
  slotFormats: ResourceSlotFormats,
): Pick<AdminDeploymentPresetFormValue, 'resourceSlots'> & {
  cpu?: string;
  mem?: string;
} => {
  const list = (slots ?? []).filter((s): s is ResourceSlotSource => s != null);
  const formValueOf = (slot: ResourceSlotSource | undefined) => {
    const value = slot ? toResourceSlotFormValue(slot, slotFormats) : null;
    return value === null ? undefined : String(value);
  };
  return {
    cpu: formValueOf(list.find((s) => s.slotName === 'cpu')),
    mem: formValueOf(list.find((s) => s.slotName === 'mem')),
    resourceSlots: list
      .filter((s) => s.slotName !== 'cpu' && s.slotName !== 'mem')
      .map((s) => ({
        resourceType: s.slotName,
        quantity: formValueOf(s) ?? '',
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
      // `start_command` as a string, or as a token list.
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
              preStartActions: m.service.preStartActions.map((a) => ({
                action: a.action,
                args: JSON.stringify(a.args),
              })),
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
  slotFormats: ResourceSlotFormats,
  modelRevision?: Maybe<ModelRevisionPresetSource>,
): Partial<AdminDeploymentPresetFormValue> => {
  const deploymentName = revision.deployment?.name;
  const suffix =
    revision.revisionNumber != null ? `-rev${revision.revisionNumber}` : '';
  const clusterMode = revision.clusterMode;
  const replicaCount = revision.deployment?.replicaCount;
  // None, or unread, leaves the preset's value not specified.
  const ingressFrontends = _.uniqWith(
    (revision.deployment?.ingressFrontends?.items ?? [])
      .filter((f) => f.state !== 'RELEASING')
      .map((f) => ({
        targetPort: f.targetPort ?? null,
        ingressGatewayGroupId: f.ingressGatewayGroupId,
      })),
    _.isEqual,
  );
  // A model deployment's revision also holds the variables the server adds.
  const environ =
    deploymentKindOf(revision.deployment?.managedBy) === 'model'
      ? modelRevision?.environ
      : revision.environ;
  return {
    // Preset names reject whitespace.
    name: deploymentName
      ? `${deploymentName.trim().replace(/\s+/g, '-')}${suffix}`
      : undefined,
    runtimeVariantId: modelRevision?.runtimeVariantId ?? undefined,
    imageId: revision.imageId ?? undefined,
    clusterMode:
      clusterMode === 'SINGLE_NODE' || clusterMode === 'MULTI_NODE'
        ? clusterMode
        : undefined,
    clusterSize: revision.clusterSize ?? undefined,
    ...resourceSlotsToFormValue(revision.resourceSlots, slotFormats),
    environ: jsonToEntries(environ).map((e) => ({
      variable: e.name,
      value: e.value,
    })),
    resourceOpts: jsonToEntries(revision.resourceOpts),
    ingressFrontends: ingressFrontends.length ? ingressFrontends : undefined,
    // A deployment can be scaled to 0; the preset's Replicas field starts at 1.
    replicaCount:
      replicaCount != null && replicaCount >= 1 ? replicaCount : undefined,
    modelDefinition: modelDefinitionToFormValue(
      parseModelDefinition(modelRevision?.modelDefinitionOverride),
    ),
  };
};

/**
 * The preset values an edit saves: a value equal to the default stays only when
 * it was stored, and a stored value without a read definition stays as it is.
 */
export const toEditedPresetValues = (
  groups: ReadonlyArray<RuntimeParameterGroup>,
  values: Record<string, string>,
  touchedKeys: ReadonlySet<string>,
  storedValues: ReadonlyArray<RuntimeVariantPresetValueEntry>,
): RuntimeVariantPresetValueEntry[] => {
  const params = groups.flatMap((group) => group.params);
  const storedIds = new Set(storedValues.map((entry) => entry.presetId));
  const definedIds = new Set(params.map((param) => param.entityId));
  const edited = params.flatMap((param) => {
    const value = touchedKeys.has(param.key) ? values[param.key] : undefined;
    if (!value) return [];
    return value !== param.defaultValue || storedIds.has(param.entityId)
      ? [{ presetId: param.entityId, value }]
      : [];
  });
  return [
    ...edited,
    ...storedValues.filter((entry) => !definedIds.has(entry.presetId)),
  ];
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
