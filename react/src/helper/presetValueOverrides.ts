/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import {
  buildModelDefinitionJson,
  parseModelDefinition,
  toSlotQuantity,
} from './deploymentRevisionJson';
import {
  type RuntimeArg,
  formatExtraArgs,
  getExtraArgsEnvName,
  mergeExtraArgsEnv,
  parseStoredExtraArgs,
  shellQuote,
} from './runtimeParameterArgs';
import { safeDecodeUuid } from 'backend.ai-ui';
import * as _ from 'lodash-es';

export type PresetOverrideRow =
  | 'image'
  | 'resources'
  | 'shmem'
  | 'cluster'
  | 'environ'
  | 'runtimeParams'
  | 'startCommand';

export interface PresetBase {
  imageId: string;
  imageFullName?: string;
  clusterMode: 'SINGLE_NODE' | 'MULTI_NODE';
  clusterSize: number;
  slots: ReadonlyArray<{ slotName: string; quantity: string }>;
  /** Field text the slot and shared memory inputs start from. */
  slotText: Record<string, string>;
  shmemText: string;
  environ: Record<string, string>;
  presetValues: ReadonlyArray<{
    runtimeVariantPresetId: string;
    value: string;
  }>;
  runtimeVariantName: string;
  startCommand: string;
}

export interface PresetOverrideValues {
  environments?: { image?: { id?: string | null }; manual?: string };
  slots?: Record<string, string | number | null | undefined>;
  addedSlotType?: string;
  addedSlotQuantity?: string | number | null;
  shmem?: string | null;
  clusterMode?: 'SINGLE_NODE' | 'MULTI_NODE';
  clusterSize?: number | null;
  environ?: Record<string, string | undefined>;
  addedEnviron?: Array<{ variable?: string; value?: string } | undefined>;
  runtimeParams?: Record<string, unknown>;
  runtimeCustomParams?: Record<string, string | undefined>;
  startCommand?: string;
}

/** Only what differs from the preset; spread into the revision input. */
export interface PresetOverrides {
  imageId?: string;
  clusterMode?: 'SINGLE_NODE' | 'MULTI_NODE';
  clusterSize?: number;
  resourceSlots?: Array<{ slotName: string; quantity: string }>;
  resourceOpts?: { shmem: string };
  environ?: Record<string, string>;
  presetValues?: Array<{ runtimeVariantPresetId: string; value: string }>;
  modelDefinition?: ReturnType<typeof buildModelDefinitionJson>;
}

export interface PresetOverrideDraft {
  overrides: PresetOverrides;
  /** A manually typed image name, resolved to an id before sending. */
  manualImageName?: string;
  changedRows: PresetOverrideRow[];
}

interface DraftInput {
  base: PresetBase;
  editingRows: ReadonlyArray<PresetOverrideRow>;
  values: PresetOverrideValues;
  params: ReadonlyArray<RuntimeVariantPresetDef>;
  touchedKeys: ReadonlySet<string>;
  customRows: ReadonlyArray<{ id: string; name: string }>;
}

/**
 * The command a replica would start with: the preset's model definition over
 * the runtime variant's default one, else the preset's startup command.
 */
export const effectiveStartCommand = (
  startupCommand: string | null | undefined,
  presetDefinition: unknown,
  variantDefinition: unknown,
): string => {
  for (const definition of [presetDefinition, variantDefinition]) {
    const service = parseModelDefinition(definition)[0]?.service;
    const command =
      service?.command ??
      // Single quotes, so no outer shell expands a `$` or a backtick.
      service?.startCommand?.map(shellQuote).join(' ');
    if (command) return command;
  }
  return startupCommand ?? '';
};

/**
 * Bytes of a size written any way the server reads one (`1g`, `1GiB`, `64MB`,
 * `1024`), or undefined for text that is not such a size.
 */
export const parseSizeInBytes = (text: string): number | undefined => {
  const size = text.trim().toLowerCase().replace(/b$/, '').replace(/i$/, '');
  const match = /^(.*?)\s*([kmgtp]?)$/.exec(size);
  const amount = match?.[1] ? Number(match[1]) : NaN;
  if (!match || !(amount > 0)) return undefined;
  const bytes = amount * 1024 ** ' kmgtp'.indexOf(match[2] || ' ');
  return Number.isFinite(bytes) ? Math.floor(bytes) : undefined;
};

const sizeOf = (value: unknown) => Number(toSlotQuantity(String(value)));

const isFilled = (value: unknown) =>
  value !== undefined && value !== null && value !== '';

const textOf = (value: unknown) => (isFilled(value) ? String(value) : '');

const isSameParamValue = (
  param: RuntimeVariantPresetDef,
  a: string,
  b: string,
) => {
  if (param.valueType === 'BOOL' || param.valueType === 'FLAG') {
    const isOn = (v: string) => ['true', '1'].includes(v.trim().toLowerCase());
    return isOn(a) === isOn(b);
  }
  if (param.valueType === 'INT' || param.valueType === 'FLOAT') {
    return Number(a) === Number(b);
  }
  return a === b;
};

const sortedArgs = (args: ReadonlyArray<RuntimeArg>) =>
  _.sortBy(args, ['name', 'value']).map((arg) => formatExtraArgs([arg]));

export const buildPresetOverrideDraft = ({
  base,
  editingRows,
  values,
  params,
  touchedKeys,
  customRows,
}: DraftInput): PresetOverrideDraft => {
  const overrides: PresetOverrides = {};
  const changedRows: PresetOverrideRow[] = [];
  let manualImageName: string | undefined;
  const isEditing = (row: PresetOverrideRow) => editingRows.includes(row);

  if (isEditing('image')) {
    const manual = values.environments?.manual?.trim();
    const selectedId = values.environments?.image?.id;
    if (manual) {
      if (manual !== base.imageFullName) {
        manualImageName = manual;
        changedRows.push('image');
      }
    } else if (selectedId && safeDecodeUuid(selectedId) !== base.imageId) {
      overrides.imageId = safeDecodeUuid(selectedId);
      changedRows.push('image');
    }
  }

  if (isEditing('resources')) {
    const slots = base.slots.flatMap(({ slotName }) => {
      const current = values.slots?.[slotName];
      return isFilled(current) &&
        sizeOf(current) !== sizeOf(base.slotText[slotName])
        ? [{ slotName, quantity: toSlotQuantity(String(current)) }]
        : [];
    });
    if (
      values.addedSlotType &&
      isFilled(values.addedSlotQuantity) &&
      sizeOf(values.addedSlotQuantity) > 0
    ) {
      slots.push({
        slotName: values.addedSlotType,
        quantity: toSlotQuantity(String(values.addedSlotQuantity)),
      });
    }
    if (slots.length > 0) {
      overrides.resourceSlots = slots;
      changedRows.push('resources');
    }
  }

  if (
    isEditing('shmem') &&
    values.shmem &&
    (!base.shmemText || sizeOf(values.shmem) !== sizeOf(base.shmemText))
  ) {
    // The server refuses a size that is not a whole number of bytes.
    overrides.resourceOpts = { shmem: toSlotQuantity(values.shmem) };
    changedRows.push('shmem');
  }

  if (isEditing('cluster')) {
    if (values.clusterMode && values.clusterMode !== base.clusterMode) {
      overrides.clusterMode = values.clusterMode;
    }
    if (values.clusterSize && values.clusterSize !== base.clusterSize) {
      overrides.clusterSize = values.clusterSize;
    }
    if (overrides.clusterMode || overrides.clusterSize) {
      changedRows.push('cluster');
    }
  }

  const extraArgsName = getExtraArgsEnvName(base.runtimeVariantName);
  const environ: Record<string, string> = {};

  if (isEditing('environ')) {
    Object.entries(base.environ).forEach(([name, value]) => {
      const current = values.environ?.[name];
      if (
        name !== extraArgsName &&
        current !== undefined &&
        current !== value
      ) {
        environ[name] = current;
      }
    });
    (values.addedEnviron ?? []).forEach((entry) => {
      if (entry?.variable) environ[entry.variable] = entry.value ?? '';
    });
    if (Object.keys(environ).length > 0) changedRows.push('environ');
  }

  if (isEditing('runtimeParams')) {
    const baseById = _.keyBy(base.presetValues, 'runtimeVariantPresetId');
    const baseArgs = extraArgsName
      ? parseStoredExtraArgs(base.environ[extraArgsName] ?? '')
      : [];
    const baseArgByName = _.keyBy(baseArgs, 'name');
    const keptArgs: RuntimeArg[] = [];
    const presetValues = params.flatMap((param) => {
      if (!touchedKeys.has(param.key)) return [];
      const current = textOf(values.runtimeParams?.[param.key]);
      if (current === '') return [];
      const fromValue = baseById[param.entityId]?.value;
      const fromArg = baseArgByName[param.key];
      // A flag given with no value is on.
      const fromArgValue = fromArg && (fromArg.value || 'true');
      if (
        fromValue !== undefined &&
        isSameParamValue(param, current, fromValue)
      ) {
        return [];
      }
      if (
        fromValue === undefined &&
        fromArgValue !== undefined &&
        isSameParamValue(param, current, fromArgValue)
      ) {
        keptArgs.push(fromArg);
        return [];
      }
      return [{ runtimeVariantPresetId: param.entityId, value: current }];
    });
    if (presetValues.length > 0) overrides.presetValues = presetValues;

    let areArgsChanged = false;
    if (extraArgsName) {
      const nextArgs = [
        ...keptArgs,
        ...customRows.map((row) => ({
          name: row.name,
          value: values.runtimeCustomParams?.[row.id] ?? '',
        })),
      ];
      areArgsChanged = !_.isEqual(sortedArgs(nextArgs), sortedArgs(baseArgs));
      // A variable of this name added by hand stays, ahead of the arguments.
      if (areArgsChanged) {
        Object.assign(
          environ,
          mergeExtraArgsEnv(
            { [extraArgsName]: '', ...environ },
            extraArgsName,
            nextArgs,
          ),
        );
      }
    }
    if (presetValues.length > 0 || areArgsChanged) {
      changedRows.push('runtimeParams');
    }
  }

  if (Object.keys(environ).length > 0) overrides.environ = environ;

  if (isEditing('startCommand')) {
    const command = values.startCommand?.trim();
    if (command && command !== base.startCommand) {
      overrides.modelDefinition = buildModelDefinitionJson([
        { service: { startCommand: command } },
      ]);
      changedRows.push('startCommand');
    }
  }

  return { overrides, manualImageName, changedRows };
};
