/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppConfigDocument, AppConfigName } from '../hooks/useAppConfig';
import * as _ from 'lodash-es';

/** Where a sub-key's object records its shape version; absent means version 1 (ADR 0067). */
export const SCHEMA_VERSION_KEY = 'schemaVersion';

/** Turns one version of a sub-key into the next. Pure; throws when it cannot. */
type AppConfigMigration = (value: any) => AppConfigDocument;

/**
 * The migrations of each sub-key, oldest first: the entry at index `i` turns
 * version `i + 1` into `i + 2`, so appending one raises the current version.
 */
export const APP_CONFIG_MIGRATIONS: Partial<
  Record<AppConfigName, Record<string, ReadonlyArray<AppConfigMigration>>>
> = {};

// The theme document's own `schemaVersion` is checked by `pickValidAppearanceConfig`.
const SELF_VERSIONED_SUB_KEY = 'publicConfigByDomain.appearance';

const currentVersionOf = (configName: AppConfigName, name: string) =>
  (APP_CONFIG_MIGRATIONS[configName]?.[name]?.length ?? 0) + 1;

/** The path of the versioned sub-key that `path` lies in; `publicConfigByDomain` holds one set per domain. */
const versionedPathOf = (
  configName: AppConfigName,
  path: ReadonlyArray<string>,
): Array<string> =>
  path.slice(0, configName === 'publicConfigByDomain' ? 2 : 1);

type ReadSubKey =
  | { status: 'current' | 'newer'; value: unknown }
  | { status: 'failed'; value: undefined; error: unknown };

const readSubKey = (
  configName: AppConfigName,
  name: string,
  stored: unknown,
): ReadSubKey => {
  if (
    stored === undefined ||
    `${configName}.${name}` === SELF_VERSIONED_SUB_KEY
  ) {
    return { status: 'current', value: stored };
  }
  const current = currentVersionOf(configName, name);
  const version: unknown = _.isPlainObject(stored)
    ? _.get(stored, SCHEMA_VERSION_KEY, 1)
    : 1;
  try {
    if (!Number.isInteger(version) || (version as number) < 1) {
      throw new Error(`invalid ${SCHEMA_VERSION_KEY}: ${String(version)}`);
    }
    if ((version as number) > current) {
      return { status: 'newer', value: stored };
    }
    if (version === current) return { status: 'current', value: stored };
    let value: unknown = _.cloneDeep(stored);
    for (let from = version as number; from < current; from++) {
      const next = APP_CONFIG_MIGRATIONS[configName]![name][from - 1](value);
      if (!_.isPlainObject(next)) {
        throw new Error(`the migration from version ${from} gave no object`);
      }
      value = { ...next, [SCHEMA_VERSION_KEY]: from + 1 };
    }
    return { status: 'current', value };
  } catch (error) {
    return { status: 'failed', value: undefined, error };
  }
};

/** Whether a newer WebUI saved the sub-key `name`, so this one must not write it. */
export const isNewerSubKey = (
  configName: AppConfigName,
  name: string,
  stored: unknown,
): boolean => readSubKey(configName, name, stored).status === 'newer';

export const newerSubKeyError = (
  configName: AppConfigName,
  path: ReadonlyArray<string>,
) =>
  new Error(
    `${configName}.${path.join('.')} was saved by a newer WebUI version, so it is not written`,
  );

export interface AppConfigReadIssue {
  /** `failed`: left out of the document. `newer`: passed on as stored. */
  status: 'failed' | 'newer';
  configName: AppConfigName;
  path: Array<string>;
  error?: unknown;
}

/**
 * `doc` with every sub-key in the shape this release reads, in memory only.
 * Returns `doc` itself when nothing had to be converted.
 */
export const readAppConfigDocument = (
  configName: AppConfigName,
  doc: AppConfigDocument,
): { doc: AppConfigDocument; issues: Array<AppConfigReadIssue> } => {
  const paths =
    configName === 'publicConfigByDomain'
      ? _.keys(doc).flatMap((domain) =>
          _.isPlainObject(doc[domain])
            ? _.keys(doc[domain]).map((name) => [domain, name])
            : [],
        )
      : _.keys(doc).map((name) => [name]);
  const issues: Array<AppConfigReadIssue> = [];
  let converted = doc;
  for (const path of paths) {
    const stored = _.get(doc, path);
    const read = readSubKey(configName, _.last(path)!, stored);
    if (read.status !== 'current') {
      issues.push({
        status: read.status,
        configName,
        path,
        ...(read.status === 'failed' ? { error: read.error } : {}),
      });
    }
    if (read.value === stored) continue;
    if (converted === doc) converted = _.cloneDeep(doc);
    if (read.value === undefined) _.unset(converted, path);
    else _.set(converted, path, read.value);
  }
  return { doc: converted, issues };
};

/**
 * `doc` with `path` set to the result of `update`. Only the sub-key `path` lies
 * in is converted and stamped; one that could not be converted starts empty.
 * Throws for a sub-key a newer WebUI wrote, which stays as stored.
 */
export const updateAppConfigDocument = (
  configName: AppConfigName,
  doc: AppConfigDocument,
  path: ReadonlyArray<string>,
  update: (current: unknown) => unknown,
): AppConfigDocument => {
  const next = _.cloneDeep(doc);
  const versionedPath = versionedPathOf(configName, path);
  const name = _.last(versionedPath)!;
  const stored = _.get(next, versionedPath);
  const { status, value } = readSubKey(configName, name, stored);
  if (status === 'newer') {
    throw newerSubKeyError(configName, versionedPath);
  }
  if (value === undefined) _.unset(next, versionedPath);
  else _.set(next, versionedPath, value);

  const current: unknown = _.get(next, path);
  const isWholeSubKey = path.length === versionedPath.length;
  // Without the version, an updater that finds nothing else left removes the sub-key.
  const nextValue = update(
    isWholeSubKey &&
      _.isPlainObject(current) &&
      `${configName}.${name}` !== SELF_VERSIONED_SUB_KEY
      ? _.omit(current as AppConfigDocument, SCHEMA_VERSION_KEY)
      : current,
  );
  if (nextValue === undefined) _.unset(next, path);
  else _.set(next, path, nextValue);

  const version = currentVersionOf(configName, name);
  if (version > 1 && _.isPlainObject(_.get(next, versionedPath))) {
    _.set(next, [...versionedPath, SCHEMA_VERSION_KEY], version);
  }
  return next;
};
