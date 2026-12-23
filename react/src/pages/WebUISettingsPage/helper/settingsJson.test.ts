/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getDefaultLoginConfig } from '../../../helper/loginConfig';
import {
  readWebUISettingFromState,
  WEBUI_SETTING_DEFINITIONS,
} from '../../../helper/webuiSettings';
import { parseSettingsJson, toSettingsJson } from './settingsJson';
import { describe, expect, it } from 'vitest';

const sample = (key: string): unknown => {
  const definition = WEBUI_SETTING_DEFINITIONS.find((d) => d.key === key)!;
  switch (definition.type) {
    case 'boolean':
      return true;
    case 'number':
      return Math.min(7, definition.max ?? 7);
    case 'stringList':
      return definition.options ? [definition.options[0].value] : ['a'];
    default:
      return 'x';
  }
};

describe('toSettingsJson', () => {
  it('puts every setting under its own scope', () => {
    const json = toSettingsJson((d) => sample(d.key));
    for (const definition of WEBUI_SETTING_DEFINITIONS) {
      expect(json[definition.scope][definition.key]).toEqual(
        sample(definition.key),
      );
    }
  });
});

describe('parseSettingsJson', () => {
  it('reads back what toSettingsJson wrote', () => {
    const text = JSON.stringify(toSettingsJson((d) => sample(d.key)));
    const result = parseSettingsJson(text);
    if (!result.ok) throw new Error(JSON.stringify(result));
    expect(result.values).toHaveLength(WEBUI_SETTING_DEFINITIONS.length);
    for (const { definition, value } of result.values) {
      expect(value).toEqual(sample(definition.key));
    }
  });

  it('reads back the defaults, as the page shows them with nothing saved', () => {
    const defaults = getDefaultLoginConfig();
    const text = JSON.stringify(
      toSettingsJson((d) => readWebUISettingFromState(defaults, d)),
    );
    const result = parseSettingsJson(text);
    if (!result.ok) throw new Error(JSON.stringify(result));
    expect(result.skipped).toEqual([]);
    for (const { definition, value } of result.values) {
      expect(value).toEqual(readWebUISettingFromState(defaults, definition));
    }
  });

  it('takes null only for a setting that can be unset', () => {
    const result = parseSettingsJson('{"public": {"manualUrl": null}}');
    if (!result.ok) throw new Error(JSON.stringify(result));
    expect(result.values.map((v) => [v.definition.key, v.value])).toEqual([
      ['manualUrl', null],
    ]);
    expect(parseSettingsJson('{"public": {"ssoRealmName": null}}')).toEqual({
      ok: false,
      issues: [{ path: 'public.ssoRealmName', reason: 'invalid' }],
    });
  });

  it('sets only the keys the document names', () => {
    const result = parseSettingsJson('{"public": {"autoLogout": true}}');
    if (!result.ok) throw new Error(JSON.stringify(result));
    expect(result.values.map((v) => [v.definition.key, v.value])).toEqual([
      ['autoLogout', true],
    ]);
  });

  it('reports unknown keys, a key under the wrong scope and wrong types', () => {
    const result = parseSettingsJson(
      JSON.stringify({
        public: { force2FA: true, autoLogout: 'yes' },
        domain: { autoLogout: true },
        other: {},
      }),
    );
    expect(result).toEqual({
      ok: false,
      issues: [
        { path: 'public.force2FA', reason: 'unknown' },
        { path: 'public.autoLogout', reason: 'invalid' },
        { path: 'domain.autoLogout', reason: 'unknown' },
        { path: 'other', reason: 'unknown' },
      ],
    });
  });

  it('skips unknown entries when nothing else is wrong', () => {
    const result = parseSettingsJson(
      JSON.stringify({
        public: { autoLogout: true, debug: true },
        other: {},
      }),
    );
    if (!result.ok) throw new Error(JSON.stringify(result));
    expect(result.values.map((v) => [v.definition.key, v.value])).toEqual([
      ['autoLogout', true],
    ]);
    expect(result.skipped).toEqual(['public.debug', 'other']);
  });

  it('rejects plugin paths the page would reject', () => {
    const result = parseSettingsJson('{"public": {"pluginLogin": "../x"}}');
    expect(result).toEqual({
      ok: false,
      issues: [{ path: 'public.pluginLogin', reason: 'invalid' }],
    });
  });

  it('rejects a number outside the setting range', () => {
    const result = parseSettingsJson(
      '{"domain": {"maxCPUCoresPerContainer": -2, "maxFileUploadSize": -1}}',
    );
    expect(result).toEqual({
      ok: false,
      issues: [{ path: 'domain.maxCPUCoresPerContainer', reason: 'invalid' }],
    });
  });

  it('names a fraction given to a whole-number setting', () => {
    const result = parseSettingsJson(
      '{"domain": {"fileUploadChunkSize": 32.5, "maxMemoryPerContainer": 1.5}}',
    );
    expect(result).toEqual({
      ok: false,
      issues: [{ path: 'domain.fileUploadChunkSize', reason: 'notInteger' }],
    });
  });

  it('blocks the document on a fraction even with only unknown keys beside it', () => {
    const result = parseSettingsJson(
      '{"domain": {"maxCountForPreopenPorts": 2.5, "noSuchKey": 1}}',
    );
    expect(result).toEqual({
      ok: false,
      issues: [
        { path: 'domain.maxCountForPreopenPorts', reason: 'notInteger' },
        { path: 'domain.noSuchKey', reason: 'unknown' },
      ],
    });
  });

  it('returns the parse error of a document that is not JSON', () => {
    const result = parseSettingsJson('{ nope');
    expect(result.ok).toBe(false);
    expect(result).toHaveProperty('error');
  });
});
