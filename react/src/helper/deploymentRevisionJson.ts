/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * The JSON fields of a v2 deployment revision and a deployment revision preset
 * (`environ`, `resourceOpts`, `modelDefinition`) arrive as plain JSON values
 * with snake_case keys. These helpers read them into the shapes the screens
 * use and write the form values back.
 */
import { convertToBinaryUnit } from 'backend.ai-ui';
import * as _ from 'lodash-es';

type Maybe<T> = T | null | undefined;

export interface NameValueEntry {
  name: string;
  value: string;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** A JSON object of `name: value` pairs as a list. Non-object values give an empty list. */
export const jsonToEntries = (json: unknown): NameValueEntry[] =>
  isPlainObject(json)
    ? Object.entries(json).map(([name, value]) => ({
        name,
        value: value == null ? '' : String(value),
      }))
    : [];

/** A list of `name: value` pairs as the JSON object the API takes. A later name wins. */
export const entriesToJson = (
  entries: ReadonlyArray<Maybe<{ name: string; value: string }>>,
): Record<string, string> => {
  const record: Record<string, string> = {};
  for (const entry of entries) {
    if (entry?.name) record[entry.name] = entry.value;
  }
  return record;
};

export interface ModelHealthCheck {
  enable?: boolean;
  path?: string;
  interval?: number;
  maxRetries?: number;
  maxWaitTime?: number;
  expectedStatusCode?: number;
  initialDelay?: number;
}

export interface ModelPreStartAction {
  action: string;
  args: unknown;
}

export interface ModelService {
  /** The command as a string, or `undefined` when the definition holds a token list. */
  command?: string;
  /** The command as a token list (the older spelling), when the definition holds one. */
  startCommand?: ReadonlyArray<string>;
  shell?: string;
  port?: number;
  preStartActions: ReadonlyArray<ModelPreStartAction>;
  healthCheck?: ModelHealthCheck;
}

export interface ModelMetadata {
  author?: string;
  title?: string;
  version?: string | number;
  description?: string;
  task?: string;
  category?: string;
  architecture?: string;
  framework?: ReadonlyArray<string>;
  label?: ReadonlyArray<string>;
  license?: string;
}

export interface ModelDefinitionModel {
  name?: string;
  modelPath?: string;
  service?: ModelService;
  metadata?: ModelMetadata;
}

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;
const asNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;
const asStringList = (value: unknown): ReadonlyArray<string> | undefined =>
  Array.isArray(value) ? value.map(String) : undefined;

const parseHealthCheck = (value: unknown): ModelHealthCheck | undefined => {
  if (!isPlainObject(value)) return undefined;
  return _.omitBy(
    {
      enable: typeof value.enable === 'boolean' ? value.enable : undefined,
      path: asString(value.path),
      interval: asNumber(value.interval),
      maxRetries: asNumber(value.max_retries),
      maxWaitTime: asNumber(value.max_wait_time),
      expectedStatusCode: asNumber(value.expected_status_code),
      initialDelay: asNumber(value.initial_delay),
    },
    _.isUndefined,
  );
};

const parseService = (value: unknown): ModelService | undefined => {
  if (!isPlainObject(value)) return undefined;
  const startCommand = value.start_command;
  const preStartActions = Array.isArray(value.pre_start_actions)
    ? value.pre_start_actions.filter(isPlainObject).map((item) => ({
        action: String(item.action ?? ''),
        args: item.args,
      }))
    : [];
  return {
    command: asString(startCommand),
    startCommand: Array.isArray(startCommand)
      ? startCommand.map(String)
      : undefined,
    shell: asString(value.shell),
    port: asNumber(value.port),
    preStartActions,
    healthCheck: parseHealthCheck(value.health_check),
  };
};

const parseMetadata = (value: unknown): ModelMetadata | undefined => {
  if (!isPlainObject(value)) return undefined;
  return {
    author: asString(value.author),
    title: asString(value.title),
    version:
      typeof value.version === 'string' || typeof value.version === 'number'
        ? value.version
        : undefined,
    description: asString(value.description),
    task: asString(value.task),
    category: asString(value.category),
    architecture: asString(value.architecture),
    framework: asStringList(value.framework),
    label: asStringList(value.label),
    license: asString(value.license),
  };
};

/** The `models` of a model definition JSON, with the keys read as camelCase. */
export const parseModelDefinition = (
  json: unknown,
): ReadonlyArray<ModelDefinitionModel> => {
  if (!isPlainObject(json) || !Array.isArray(json.models)) return [];
  return json.models.filter(isPlainObject).map((model) => ({
    name: asString(model.name),
    modelPath: asString(model.model_path),
    service: parseService(model.service),
    metadata: parseMetadata(model.metadata),
  }));
};

/** The model JSON the API takes for one model. Keys with no value are left out. */
export interface ModelDefinitionModelInput {
  name?: string | null;
  modelPath?: string | null;
  service: {
    startCommand?: string | null;
    /** `null` writes an explicit `null` (exec mode); `undefined` leaves the key out. */
    shell?: string | null;
    port?: number | null;
    preStartActions?: ReadonlyArray<{ action: string; args: unknown }>;
    healthCheck?: ModelHealthCheck | null;
  };
  metadata?: { [K in keyof ModelMetadata]: ModelMetadata[K] | null } | null;
}

const NULL_KEPT = Symbol('null kept');

/** Drops keys with no value. A value of `NULL_KEPT` is written as an explicit `null`. */
const compactJson = <T extends object>(value: T): Partial<T> => {
  const compact = _.omitBy(
    value,
    (item) => item === null || item === undefined,
  ) as Record<string, unknown>;
  return _.mapValues(compact, (item) =>
    item === NULL_KEPT ? null : item,
  ) as Partial<T>;
};

/** Writes models as the `modelDefinition` JSON (snake_case). */
export const buildModelDefinitionJson = (
  models: ReadonlyArray<ModelDefinitionModelInput>,
): { models: Array<Record<string, unknown>> } => ({
  models: models.map((model) => {
    const { service, metadata } = model;
    const healthCheck = service.healthCheck;
    return compactJson({
      name: model.name,
      model_path: model.modelPath,
      service: compactJson({
        start_command: service.startCommand,
        // An explicit null turns the shell off (exec mode); the server default
        // is `/bin/bash`, so a missing key still runs the command in a shell.
        shell: service.shell === null ? NULL_KEPT : service.shell,
        port: service.port,
        pre_start_actions: service.preStartActions?.length
          ? service.preStartActions.map((item) => ({
              action: item.action,
              args: item.args,
            }))
          : undefined,
        health_check: healthCheck
          ? compactJson({
              enable: healthCheck.enable,
              path: healthCheck.path,
              interval: healthCheck.interval,
              max_retries: healthCheck.maxRetries,
              max_wait_time: healthCheck.maxWaitTime,
              expected_status_code: healthCheck.expectedStatusCode,
              initial_delay: healthCheck.initialDelay,
            })
          : undefined,
      }),
      metadata: metadata
        ? compactJson({
            author: metadata.author,
            title: metadata.title,
            version: metadata.version,
            description: metadata.description,
            task: metadata.task,
            category: metadata.category,
            architecture: metadata.architecture,
            framework: metadata.framework,
            label: metadata.label,
            license: metadata.license,
          })
        : undefined,
    });
  }),
});

/**
 * A resource slot amount as the plain number text the API takes. A size with a
 * unit, such as `16g`, becomes its number of bytes.
 */
export const toSlotQuantity = (value: string | number): string => {
  const text = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(text)) return text;
  const bytes = convertToBinaryUnit(text, '', 0)?.numberFixed;
  return bytes === undefined ? text : String(bytes);
};
