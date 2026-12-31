/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RevisionDetailGroup } from '../../../components/DeploymentRevisionDetail';
import { isSensitiveEnv } from '../../../helper/sensitiveEnv';
import {
  DEFAULT_MODEL_SERVICE_PORT,
  resolveCommandShell,
} from './modelServiceCommand';
import { looksSecret } from './revisionDiff';
import { convertToBinaryUnit } from 'backend.ai-ui';
import {
  resolveVFolderMounts,
  safeDecodeUuid,
  type VFolderMountConfigValue,
} from 'backend.ai-ui';

/** The three groups the Revision tab and the settings editor lay settings out in. */
export type RevisionSettingGroup = Exclude<RevisionDetailGroup, 'revision'>;

export const REVISION_SETTING_GROUPS: ReadonlyArray<RevisionSettingGroup> = [
  'modelAndRuntime',
  'environmentAndResources',
  'healthCheckAndAdvanced',
];

const FIELD_GROUP = {
  modelFolder: 'modelAndRuntime',
  modelMountDestination: 'modelAndRuntime',
  modelSubpath: 'modelAndRuntime',
  runtimeVariant: 'modelAndRuntime',
  runtimeArg: 'modelAndRuntime',
  command: 'modelAndRuntime',
  shell: 'modelAndRuntime',
  port: 'modelAndRuntime',
  image: 'modelAndRuntime',
  environ: 'environmentAndResources',
  clusterMode: 'environmentAndResources',
  clusterSize: 'environmentAndResources',
  cpu: 'environmentAndResources',
  mem: 'environmentAndResources',
  shmem: 'environmentAndResources',
  accelerator: 'environmentAndResources',
  healthCheck: 'healthCheckAndAdvanced',
  healthCheckPath: 'healthCheckAndAdvanced',
  healthCheckInterval: 'healthCheckAndAdvanced',
  healthCheckMaxRetries: 'healthCheckAndAdvanced',
  healthCheckMaxWaitTime: 'healthCheckAndAdvanced',
  healthCheckExpectedStatusCode: 'healthCheckAndAdvanced',
  healthCheckInitialDelay: 'healthCheckAndAdvanced',
  preStartActions: 'healthCheckAndAdvanced',
  definitionPath: 'healthCheckAndAdvanced',
  extraMount: 'healthCheckAndAdvanced',
} as const satisfies Record<string, RevisionSettingGroup>;

export type RevisionSettingField = keyof typeof FIELD_GROUP;

/** One setting as the editor shows it; `value` is `''` when it is left unset. */
interface RevisionSetting {
  key: string;
  field: RevisionSettingField;
  /** The variable, flag, folder or slot an entry of a repeated field is about. */
  name?: string;
  value: string;
  /** Decides equality when the shown value is formatted (a size, a name). */
  compareValue?: string;
  isSecret?: boolean;
}

type RevisionSettingStatus = 'added' | 'removed' | 'changed' | 'same';

export interface RevisionSettingChange {
  key: string;
  group: RevisionSettingGroup;
  field: RevisionSettingField;
  name?: string;
  /** `null` when the setting does not exist on that side. */
  before: string | null;
  after: string | null;
  status: RevisionSettingStatus;
  isSecret?: boolean;
}

/** The custom form's values this module reads; the add-revision modal's `FormValues` fits it. */
export interface RevisionSettingsFormValues {
  modelFolderId?: string;
  modelMountDestination?: string;
  modelSubpath?: string;
  runtimeVariantId?: string;
  environments?: { version?: string; manual?: string };
  environ?: ReadonlyArray<{ variable?: string; value?: string } | null>;
  cluster_mode?: string;
  cluster_size?: number;
  resource?: {
    cpu?: number | string;
    mem?: string;
    shmem?: string;
    accelerator?: number;
    acceleratorType?: string;
  };
  startCommand?: string;
  execution?: 'shell' | 'exec';
  shell?: string;
  port?: number | null;
  enableHealthCheck?: boolean;
  healthCheck?: {
    path?: string;
    interval?: number;
    maxRetries?: number;
    maxWaitTime?: number;
    expectedStatusCode?: number;
    initialDelay?: number;
  };
  preStartActions?: ReadonlyArray<{ action?: string; args?: string } | null>;
  definitionPath?: string;
  extraVFolderMounts?: VFolderMountConfigValue[];
}

export interface RevisionSettingsContext {
  modelFolderName?: string;
  runtimeVariantName?: string;
  readsVfolderConfigFiles: boolean;
  isDefinitionPathHidden: boolean;
  /**
   * The runtime's arguments by flag, defined parameters and custom ones alike.
   * `valueType` is the defined parameter's; an argument without one is text.
   */
  runtimeArgs: ReadonlyArray<{
    name: string;
    value: string;
    valueType?: string | null;
  }>;
}

const text = (value: unknown): string =>
  value === undefined || value === null ? '' : String(value).trim();

// A bare flag or `1` is on, and a number's `0.90` is `0.9`; any other argument is its text.
const argCompareValue = (value: string, valueType?: string | null): string => {
  const trimmed = value.trim();
  if (valueType === 'BOOL' || valueType === 'FLAG') {
    if (trimmed === '' || /^(true|1)$/i.test(trimmed)) return 'true';
    if (/^(false|0)$/i.test(trimmed)) return 'false';
  }
  if (valueType === 'INT' || valueType === 'FLOAT') {
    const asNumber = Number(trimmed);
    if (trimmed !== '' && Number.isFinite(asNumber)) return String(asNumber);
  }
  return trimmed;
};

const sizeOf = (size: string | undefined) => ({
  value: size ? (convertToBinaryUnit(size, 'auto')?.displayValue ?? size) : '',
  compareValue: size
    ? String(convertToBinaryUnit(size, 'k', 0)?.number ?? size)
    : '',
});

const preStartActionText = (
  actions: RevisionSettingsFormValues['preStartActions'],
): string =>
  (actions ?? [])
    .filter((action) => !!action?.action)
    .map((action) => {
      try {
        return `${action?.action} ${JSON.stringify(JSON.parse(action?.args || '{}'))}`;
      } catch {
        // The submit sends `{}` for arguments that are not JSON.
        return `${action?.action} {}`;
      }
    })
    .join('\n');

/**
 * The settings a revision created from these form values carries, normalized
 * the way the submit builds its input, so a draft compares with its source.
 */
export const revisionSettingsOf = (
  values: RevisionSettingsFormValues,
  context: RevisionSettingsContext,
): RevisionSetting[] => {
  const settings: RevisionSetting[] = [];
  // A flag or a variable can repeat: later ones pair by their position.
  const seen = new Map<string, number>();
  const add = (setting: Omit<RevisionSetting, 'key'> & { key?: string }) => {
    const key = setting.key ?? setting.field;
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    settings.push({ ...setting, key: count > 1 ? `${key}#${count}` : key });
  };

  const folderId = values.modelFolderId
    ? (safeDecodeUuid(values.modelFolderId) ?? values.modelFolderId)
    : '';
  add({
    field: 'modelFolder',
    value: context.modelFolderName || folderId,
    compareValue: folderId.toLowerCase(),
  });
  add({
    field: 'modelMountDestination',
    value: text(values.modelMountDestination) || '/models',
  });
  add({ field: 'modelSubpath', value: text(values.modelSubpath) });
  add({
    field: 'runtimeVariant',
    value: context.runtimeVariantName || text(values.runtimeVariantId),
    compareValue: text(values.runtimeVariantId),
  });
  if (context.readsVfolderConfigFiles) {
    // The submit sends a shell and a port only with a command or a port.
    const hasServiceConfig = !!values.startCommand || values.port != null;
    add({ field: 'command', value: text(values.startCommand) });
    add({
      field: 'shell',
      value: hasServiceConfig
        ? (resolveCommandShell({
            execution: values.execution,
            shell: values.shell,
          }) ?? '')
        : '',
    });
    add({
      field: 'port',
      value: hasServiceConfig
        ? String(values.port ?? DEFAULT_MODEL_SERVICE_PORT)
        : '',
    });
  } else {
    for (const arg of context.runtimeArgs) {
      add({
        key: `runtimeArg:${arg.name}`,
        field: 'runtimeArg',
        name: arg.name,
        value: arg.value,
        compareValue: argCompareValue(arg.value, arg.valueType),
        isSecret: looksSecret(arg.name),
      });
    }
  }
  add({
    field: 'image',
    value:
      text(values.environments?.manual) || text(values.environments?.version),
  });

  for (const entry of values.environ ?? []) {
    if (!entry?.variable) continue;
    add({
      key: `environ:${entry.variable}`,
      field: 'environ',
      name: entry.variable,
      value: entry.value ?? '',
      isSecret: isSensitiveEnv(entry.variable),
    });
  }
  const clusterSize = values.cluster_size ?? 1;
  add({
    field: 'clusterMode',
    value:
      values.cluster_mode === 'single-node' || clusterSize === 1
        ? 'SINGLE_NODE'
        : 'MULTI_NODE',
  });
  add({ field: 'clusterSize', value: String(clusterSize) });
  const cpu = Number(values.resource?.cpu ?? 0);
  add({ field: 'cpu', value: Number.isFinite(cpu) ? String(cpu) : '' });
  add({ field: 'mem', ...sizeOf(values.resource?.mem) });
  add({ field: 'shmem', ...sizeOf(values.resource?.shmem) });
  const acceleratorType = values.resource?.acceleratorType;
  const accelerator = Number(values.resource?.accelerator ?? 0);
  if (acceleratorType && accelerator > 0) {
    add({
      key: `accelerator:${acceleratorType}`,
      field: 'accelerator',
      name: acceleratorType,
      value: String(accelerator),
    });
  }

  add({
    field: 'healthCheck',
    value: values.enableHealthCheck ? 'true' : 'false',
  });
  if (values.enableHealthCheck) {
    const check = values.healthCheck;
    add({ field: 'healthCheckPath', value: text(check?.path) });
    add({ field: 'healthCheckInterval', value: text(check?.interval) });
    add({ field: 'healthCheckMaxRetries', value: text(check?.maxRetries) });
    add({ field: 'healthCheckMaxWaitTime', value: text(check?.maxWaitTime) });
    add({
      field: 'healthCheckExpectedStatusCode',
      value: text(check?.expectedStatusCode),
    });
    add({
      field: 'healthCheckInitialDelay',
      value: text(check?.initialDelay),
    });
  }
  add({
    field: 'preStartActions',
    value: preStartActionText(values.preStartActions),
  });
  if (context.readsVfolderConfigFiles && !context.isDefinitionPathHidden) {
    add({ field: 'definitionPath', value: text(values.definitionPath) });
  }
  for (const mount of resolveVFolderMounts(values.extraVFolderMounts)) {
    add({
      key: `extraMount:${mount.vfolderId}`,
      field: 'extraMount',
      name: mount.name,
      value: mount.subpath
        ? `${mount.mountDestination} (${mount.subpath})`
        : mount.mountDestination,
    });
  }
  return settings;
};

/** Every setting of either side, in the order of `after` with removed ones where they were. */
export const diffRevisionSettings = (
  before: ReadonlyArray<RevisionSetting>,
  after: ReadonlyArray<RevisionSetting>,
): RevisionSettingChange[] => {
  const beforeByKey = new Map(before.map((setting) => [setting.key, setting]));
  const afterByKey = new Map(after.map((setting) => [setting.key, setting]));
  const keys = [...after.map((setting) => setting.key)];
  before.forEach((setting, index) => {
    if (afterByKey.has(setting.key)) return;
    const previous = before[index - 1];
    const at = previous ? keys.indexOf(previous.key) + 1 : 0;
    keys.splice(at, 0, setting.key);
  });
  return keys.map((key) => {
    const left = beforeByKey.get(key);
    const right = afterByKey.get(key);
    const setting = (right ?? left) as RevisionSetting;
    // A blank setting shows `-` as a missing one does; an entry's name still shows.
    const isBlankOnBothSides = !setting.name && !left?.value && !right?.value;
    const status: RevisionSettingStatus = isBlankOnBothSides
      ? 'same'
      : !left
        ? 'added'
        : !right
          ? 'removed'
          : (left.compareValue ?? left.value) ===
              (right.compareValue ?? right.value)
            ? 'same'
            : 'changed';
    return {
      key,
      group: FIELD_GROUP[setting.field],
      field: setting.field,
      name: setting.name,
      before: left ? left.value : null,
      after: right ? right.value : null,
      status,
      isSecret: setting.isSecret,
    };
  });
};
