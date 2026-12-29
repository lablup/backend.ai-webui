/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  jsonToEntries,
  parseModelDefinition,
} from '../../../helper/deploymentRevisionJson';
import { formatShellCommand } from '../../../helper/parseCliCommand';

type Maybe<T> = T | null | undefined;

/** A revision's fields and, for its model, the ones of its `ModelRevision`. */
export interface RevisionDiffInput {
  clusterMode?: Maybe<string>;
  clusterSize?: Maybe<number>;
  resourceGroup?: Maybe<{ name?: Maybe<string> }>;
  resourceSlots?: Maybe<
    ReadonlyArray<{ slotName?: Maybe<string>; quantity?: unknown }>
  >;
  /** JSON object of option names and values. */
  resourceOpts?: unknown;
  runtimeVariant?: Maybe<{
    name?: Maybe<string>;
    presets?: Maybe<{
      items: ReadonlyArray<{
        entityId: string;
        name?: Maybe<string>;
        displayName?: Maybe<string>;
        key?: Maybe<string>;
      }>;
    }>;
  }>;
  /** JSON object of variable names and values. */
  environ?: unknown;
  presetValues?: Maybe<
    ReadonlyArray<{
      runtimeVariantPresetId?: Maybe<string>;
      key: string;
      value?: Maybe<string>;
    }>
  >;
  modelMountConfig?: Maybe<{
    vfolderId?: Maybe<string>;
    mountDestination?: Maybe<string>;
    definitionPath?: Maybe<string>;
    subpath?: Maybe<string>;
    vfolder?: Maybe<{ name?: Maybe<string> }>;
  }>;
  mounts?: Maybe<
    ReadonlyArray<{
      vfolderId?: Maybe<string>;
      mountDestination?: Maybe<string>;
      mountPermission?: Maybe<string>;
    }>
  >;
  image?: Maybe<{
    name?: Maybe<string>;
    architecture?: Maybe<string>;
  }>;
  /** JSON, `models` with snake_case keys. */
  modelDefinition?: unknown;
}

export type RevisionDiffGroup =
  'image' | 'resources' | 'runtime' | 'environ' | 'mounts' | 'modelDefinition';

export type RevisionDiffStatus = 'added' | 'removed' | 'changed' | 'same';

/**
 * `field` names a fixed setting (the view maps it to a label); `name` is the
 * per-entry key for keyed settings (env var name, slot name, JSON path, …).
 */
export interface RevisionDiffRow {
  group: RevisionDiffGroup;
  key: string;
  field: string;
  name?: string;
  /** The JSON path inside a structured setting, such as a health check. */
  path?: string;
  left: string | null;
  right: string | null;
  status: RevisionDiffStatus;
  isSecret?: boolean;
}

export const REVISION_DIFF_GROUPS: ReadonlyArray<RevisionDiffGroup> = [
  'image',
  'resources',
  'runtime',
  'environ',
  'mounts',
  'modelDefinition',
];

// keepsEmpty: an empty env var or option value is set, unlike a missing one.
const toText = (value: unknown, keepsEmpty = false): string | null => {
  if (value === null || value === undefined) return null;
  if (value === '' && !keepsEmpty) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return JSON.stringify(value);
};

const statusOf = (
  left: string | null,
  right: string | null,
): RevisionDiffStatus => {
  if (left === right) return 'same';
  if (left === null) return 'added';
  if (right === null) return 'removed';
  return 'changed';
};

const jsonToMap = (json: unknown): Map<string, string | null> => {
  const map = new Map<string, string | null>();
  for (const entry of jsonToEntries(json)) {
    map.set(entry.name, toText(entry.value, true));
  }
  return map;
};

/** Flattens a JSON value into `a.b[0].c` → leaf text pairs. */
export const flattenJson = (
  value: unknown,
  prefix = '',
  out: Map<string, string | null> = new Map(),
): Map<string, string | null> => {
  let parsed = value;
  if (typeof parsed === 'string' && prefix === '') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      // A non-JSON string is kept as a single leaf.
    }
  }
  if (Array.isArray(parsed)) {
    if (parsed.length === 0 && prefix) out.set(prefix, '[]');
    parsed.forEach((item, index) =>
      flattenJson(item, `${prefix}[${index}]`, out),
    );
  } else if (parsed !== null && typeof parsed === 'object') {
    const keys = Object.keys(parsed);
    if (keys.length === 0 && prefix) out.set(prefix, '{}');
    for (const key of keys) {
      flattenJson(
        (parsed as Record<string, unknown>)[key],
        prefix ? `${prefix}.${key}` : key,
        out,
      );
    }
  } else if (prefix) {
    out.set(prefix, toText(parsed, true));
  } else if (parsed != null && parsed !== '') {
    out.set(prefix, toText(parsed));
  }
  return out;
};

const imageText = (revision: Maybe<RevisionDiffInput>) => {
  const image = revision?.image;
  if (!image?.name) return null;
  return image.architecture
    ? `${image.name}@${image.architecture}`
    : image.name;
};

const presetMap = (revision: Maybe<RevisionDiffInput>) => {
  const map = new Map<string, { label: string; value: string | null }>();
  const presets = revision?.runtimeVariant?.presets?.items ?? [];
  for (const entry of revision?.presetValues ?? []) {
    const preset = presets.find(
      (item) => item.entityId === entry.runtimeVariantPresetId,
    );
    map.set(entry.runtimeVariantPresetId ?? entry.key, {
      label: preset?.displayName || preset?.name || entry.key,
      value: toText(entry.value),
    });
  }
  return map;
};

const extraMountMap = (revision: Maybe<RevisionDiffInput>) => {
  const map = new Map<string, { label: string; value: string }>();
  (revision?.mounts ?? []).forEach((mount, index) => {
    const destination = mount.mountDestination || '-';
    const id = mount.vfolderId ?? `#${index + 1}`;
    map.set(id, {
      label: id,
      value: mount.mountPermission
        ? `${destination} (${mount.mountPermission})`
        : destination,
    });
  });
  return map;
};

const MODEL_FIELDS = [
  'modelName',
  'modelPath',
  'command',
  'shell',
  'port',
  'preStartActions',
] as const;
type ModelField = (typeof MODEL_FIELDS)[number];

/** The per-model setting rows, which the view tags with the model's name. */
export const MODEL_SETTING_FIELDS: ReadonlySet<string> = new Set([
  ...MODEL_FIELDS.filter((field) => field !== 'modelName'),
  'healthCheck',
]);

// Runtime settings named like a credential are masked as env vars are.
const looksSecret = (name: string | undefined) =>
  !!name && /token|key|secret/i.test(name);

// Keyed by position: the add-revision modal renames the model, so a name would
// pair nothing across that edit.
const modelMap = (revision: Maybe<RevisionDiffInput>) => {
  const map = new Map<number, Record<ModelField, string | null>>();
  parseModelDefinition(revision?.modelDefinition).forEach((model, index) => {
    const service = model.service;
    // Same fallback as the revision detail view: the token list.
    const command =
      service?.command ||
      (service?.startCommand
        ? formatShellCommand([...service.startCommand])
        : null);
    map.set(index, {
      modelName: toText(model.name),
      modelPath: toText(model.modelPath),
      command: toText(command),
      shell: toText(service?.shell),
      port: toText(service?.port),
      preStartActions: service?.preStartActions.length
        ? toText(service.preStartActions)
        : null,
    });
  });
  return map;
};

const unionKeys = <K>(...maps: ReadonlyArray<Map<K, unknown>>): K[] => {
  const keys: K[] = [];
  for (const map of maps) {
    for (const key of map.keys()) if (!keys.includes(key)) keys.push(key);
  }
  return keys;
};

// The rows read from a revision's model.
const MODEL_ROW_FIELDS: ReadonlySet<string> = new Set([
  'runtimeVariant',
  'presetValue',
  'modelFolder',
  'mountDestination',
  'definitionPath',
  'subpath',
  'modelName',
  ...MODEL_SETTING_FIELDS,
]);

/**
 * Compares two revisions field by field. `left` is the baseline, `right` the
 * revision being looked at, so `added` means `right` sets what `left` lacks.
 */
export const diffRevisions = (
  left: Maybe<RevisionDiffInput>,
  right: Maybe<RevisionDiffInput>,
  /** Leaves the model rows uncompared, when one side's model was not read. */
  { skipsModelFields = false }: { skipsModelFields?: boolean } = {},
): RevisionDiffRow[] => {
  const rows: RevisionDiffRow[] = [];
  const push = (
    group: RevisionDiffGroup,
    field: string,
    l: string | null,
    r: string | null,
    extra: {
      name?: string;
      path?: string;
      keySuffix?: string;
      isSecret?: boolean;
    } = {},
  ) => {
    rows.push({
      group,
      key: `${group}:${field}${extra.keySuffix ? `:${extra.keySuffix}` : ''}`,
      field,
      name: extra.name,
      ...(extra.path ? { path: extra.path } : {}),
      left: l,
      right: r,
      status:
        skipsModelFields && MODEL_ROW_FIELDS.has(field)
          ? 'same'
          : statusOf(l, r),
      ...(extra.isSecret ? { isSecret: true } : {}),
    });
  };

  push('image', 'image', imageText(left), imageText(right));

  push(
    'resources',
    'resourceGroup',
    toText(left?.resourceGroup?.name),
    toText(right?.resourceGroup?.name),
  );
  const leftSlots = new Map<string, string | null>();
  const rightSlots = new Map<string, string | null>();
  for (const slot of left?.resourceSlots ?? []) {
    if (slot.slotName) leftSlots.set(slot.slotName, toText(slot.quantity));
  }
  for (const slot of right?.resourceSlots ?? []) {
    if (slot.slotName) rightSlots.set(slot.slotName, toText(slot.quantity));
  }
  for (const slot of unionKeys(leftSlots, rightSlots)) {
    push(
      'resources',
      'resourceSlot',
      leftSlots.get(slot) ?? null,
      rightSlots.get(slot) ?? null,
      { name: slot, keySuffix: slot },
    );
  }
  const leftOpts = jsonToMap(left?.resourceOpts);
  const rightOpts = jsonToMap(right?.resourceOpts);
  for (const opt of unionKeys(leftOpts, rightOpts)) {
    push(
      'resources',
      'resourceOpt',
      leftOpts.get(opt) ?? null,
      rightOpts.get(opt) ?? null,
      { name: opt, keySuffix: opt },
    );
  }
  push(
    'resources',
    'clusterMode',
    toText(left?.clusterMode),
    toText(right?.clusterMode),
  );
  push(
    'resources',
    'clusterSize',
    toText(left?.clusterSize),
    toText(right?.clusterSize),
  );

  push(
    'runtime',
    'runtimeVariant',
    toText(left?.runtimeVariant?.name),
    toText(right?.runtimeVariant?.name),
  );
  const leftPresets = presetMap(left);
  const rightPresets = presetMap(right);
  for (const presetId of unionKeys(leftPresets, rightPresets)) {
    const l = leftPresets.get(presetId);
    const r = rightPresets.get(presetId);
    const label = r?.label ?? l?.label;
    push('runtime', 'presetValue', l?.value ?? null, r?.value ?? null, {
      name: label,
      keySuffix: presetId,
      isSecret: looksSecret(label),
    });
  }
  const leftEnv = jsonToMap(left?.environ);
  const rightEnv = jsonToMap(right?.environ);
  for (const name of unionKeys(leftEnv, rightEnv)) {
    push(
      'environ',
      'environ',
      leftEnv.get(name) ?? null,
      rightEnv.get(name) ?? null,
      {
        name,
        keySuffix: name,
        isSecret: true,
      },
    );
  }

  const leftMount = left?.modelMountConfig;
  const rightMount = right?.modelMountConfig;
  push(
    'mounts',
    'modelFolder',
    toText(leftMount?.vfolder?.name || leftMount?.vfolderId),
    toText(rightMount?.vfolder?.name || rightMount?.vfolderId),
  );
  push(
    'mounts',
    'mountDestination',
    toText(leftMount?.mountDestination),
    toText(rightMount?.mountDestination),
  );
  push(
    'mounts',
    'definitionPath',
    toText(leftMount?.definitionPath),
    toText(rightMount?.definitionPath),
  );
  push(
    'mounts',
    'subpath',
    toText(leftMount?.subpath),
    toText(rightMount?.subpath),
  );
  const leftExtra = extraMountMap(left);
  const rightExtra = extraMountMap(right);
  for (const vfolderId of unionKeys(leftExtra, rightExtra)) {
    const l = leftExtra.get(vfolderId);
    const r = rightExtra.get(vfolderId);
    push('mounts', 'extraMount', l?.value ?? null, r?.value ?? null, {
      name: r?.label ?? l?.label,
      keySuffix: vfolderId,
    });
  }

  const leftModels = modelMap(left);
  const rightModels = modelMap(right);
  for (const index of unionKeys(leftModels, rightModels)) {
    const l = leftModels.get(index);
    const r = rightModels.get(index);
    const label = r?.modelName ?? l?.modelName ?? `#${index + 1}`;
    for (const field of MODEL_FIELDS) {
      push('modelDefinition', field, l?.[field] ?? null, r?.[field] ?? null, {
        name: label,
        keySuffix: String(index),
      });
    }
    const leftCheck = flattenJson(
      parseModelDefinition(left?.modelDefinition)[index]?.service?.healthCheck,
    );
    const rightCheck = flattenJson(
      parseModelDefinition(right?.modelDefinition)[index]?.service?.healthCheck,
    );
    for (const path of unionKeys(leftCheck, rightCheck)) {
      push(
        'modelDefinition',
        'healthCheck',
        leftCheck.get(path) ?? null,
        rightCheck.get(path) ?? null,
        { name: label, path, keySuffix: `${index}:${path}` },
      );
    }
  }

  return rows;
};
