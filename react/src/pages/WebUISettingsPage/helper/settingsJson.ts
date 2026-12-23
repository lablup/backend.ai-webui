/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isValidPluginPath } from '../../../helper/pluginPath';
import {
  isValidWebUISetting,
  restrictToOptions,
  WEBUI_SETTING_DEFINITIONS,
  type WebUISettingDefinition,
  type WebUISettingScope,
} from '../../../helper/webuiSettings';
import * as _ from 'lodash-es';

/** The settings as the three app config documents hold them (ADR 0028, 0062). */
export type SettingsJson = Record<WebUISettingScope, Record<string, unknown>>;

const SCOPES: ReadonlyArray<WebUISettingScope> = ['public', 'domain', 'global'];

/** Every setting under its scope, with the value `valueOf` gives (saved, else the default). */
export const toSettingsJson = (
  valueOf: (definition: WebUISettingDefinition) => unknown,
): SettingsJson => {
  const json: SettingsJson = { public: {}, domain: {}, global: {} };
  for (const definition of WEBUI_SETTING_DEFINITIONS) {
    json[definition.scope][definition.key] = valueOf(definition);
  }
  return json;
};

/** Whether `value` can be set; plugin paths follow the page's path input. */
export const isApplicableSettingValue = (
  definition: WebUISettingDefinition,
  value: unknown,
): boolean => {
  if (!isValidWebUISetting(definition, value)) return false;
  if (definition.key === 'pluginLogin') {
    return value === '' || isValidPluginPath(value as string);
  }
  if (definition.key === 'pluginPage') {
    return (value as string[]).every(isValidPluginPath);
  }
  return true;
};

export interface SettingsJsonIssue {
  /** `scope.key`, or the scope alone when the whole entry is wrong. */
  path: string;
  reason: 'unknown' | 'invalid' | 'notInteger';
}

const isFractionForIntegerRow = (
  definition: WebUISettingDefinition,
  value: unknown,
) =>
  !!definition.isInteger &&
  typeof value === 'number' &&
  Number.isFinite(value) &&
  !Number.isInteger(value);

export type SettingsJsonParse =
  | {
      ok: true;
      values: Array<{ definition: WebUISettingDefinition; value: unknown }>;
      /** Unknown entries left out, e.g. `public.debug` from an older export. */
      skipped: string[];
    }
  | { ok: false; error: string }
  | { ok: false; issues: SettingsJsonIssue[] };

/**
 * The settings a JSON document of `toSettingsJson`'s shape sets. A key left
 * out keeps its value. Unknown entries alone are skipped; an invalid value
 * blocks the document and every entry that cannot be applied is reported.
 */
export const parseSettingsJson = (text: string): SettingsJsonParse => {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  if (!_.isPlainObject(doc)) {
    return { ok: false, issues: [{ path: '(root)', reason: 'invalid' }] };
  }
  const values: Array<{ definition: WebUISettingDefinition; value: unknown }> =
    [];
  const issues: SettingsJsonIssue[] = [];
  for (const [scope, entries] of Object.entries(doc as object)) {
    if (!SCOPES.includes(scope as WebUISettingScope)) {
      issues.push({ path: scope, reason: 'unknown' });
      continue;
    }
    if (!_.isPlainObject(entries)) {
      issues.push({ path: scope, reason: 'invalid' });
      continue;
    }
    for (const [key, raw] of Object.entries(entries as object)) {
      const definition = WEBUI_SETTING_DEFINITIONS.find(
        (d) => d.key === key && d.scope === scope,
      );
      if (!definition) {
        issues.push({ path: `${scope}.${key}`, reason: 'unknown' });
        continue;
      }
      const value = restrictToOptions(definition, raw);
      if (!isApplicableSettingValue(definition, value)) {
        issues.push({
          path: `${scope}.${key}`,
          reason: isFractionForIntegerRow(definition, value)
            ? 'notInteger'
            : 'invalid',
        });
        continue;
      }
      values.push({ definition, value });
    }
  }
  if (issues.some(({ reason }) => reason !== 'unknown')) {
    return { ok: false, issues };
  }
  return { ok: true, values, skipped: issues.map(({ path }) => path) };
};
