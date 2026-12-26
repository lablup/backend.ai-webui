/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  APP_CONFIG_MIGRATIONS,
  SCHEMA_VERSION_KEY,
  readAppConfigDocument,
  updateAppConfigDocument,
} from './appConfigMigrations';
import { withForeignWebUISettings } from './webuiSettings';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Test-only shapes: v1 `{ size }`, v2 `{ width }`, v3 `{ box: { width } }`.
const v1ToV2 = ({ size }: any) => {
  if (typeof size !== 'number') throw new Error('no size');
  return { width: size };
};
const v2ToV3 = ({ width }: any) => ({ box: { width } });

const replace = (value: unknown) => () => value;

describe('app config migrations', () => {
  beforeEach(() => {
    APP_CONFIG_MIGRATIONS.userConfig = { dashboard: [v1ToV2, v2ToV3] };
    APP_CONFIG_MIGRATIONS.publicConfigByDomain = { settings: [v1ToV2] };
  });
  afterEach(() => {
    delete APP_CONFIG_MIGRATIONS.userConfig;
    delete APP_CONFIG_MIGRATIONS.publicConfigByDomain;
  });

  describe('readAppConfigDocument', () => {
    it.each([
      ['an unversioned value', { size: 4 }],
      ['version 1', { schemaVersion: 1, size: 4 }],
      ['version 2', { schemaVersion: 2, width: 4 }],
      ['version 3', { schemaVersion: 3, box: { width: 4 } }],
    ])('brings %s to the current shape', (_name, dashboard) => {
      const stored = { dashboard, themeFamily: 'blue' };
      const before = structuredClone(stored);
      expect(readAppConfigDocument('userConfig', stored)).toEqual({
        doc: {
          dashboard: { schemaVersion: 3, box: { width: 4 } },
          themeFamily: 'blue',
        },
        issues: [],
      });
      expect(stored).toEqual(before);
    });

    it('returns the same document when nothing has to be converted', () => {
      const stored = { themeFamily: 'blue', recentSessionHistory: [1] };
      expect(readAppConfigDocument('userConfig', stored).doc).toBe(stored);
    });

    it.each([
      ['a migration that throws', { size: 'wide' }],
      ['a value that is not an object', 'garbage'],
      ['an invalid version', { schemaVersion: 'two', size: 4 }],
      ['a null version', { schemaVersion: null, size: 4 }],
    ])('leaves out %s and reports it', (_name, dashboard) => {
      const { doc, issues } = readAppConfigDocument('userConfig', {
        dashboard,
        themeFamily: 'blue',
      });
      expect(doc).toEqual({ themeFamily: 'blue' });
      expect(issues).toEqual([
        {
          status: 'failed',
          configName: 'userConfig',
          path: ['dashboard'],
          error: expect.any(Error),
        },
      ]);
    });

    it('passes on a newer sub-key as stored and reports it', () => {
      const stored = {
        dashboard: { schemaVersion: 4, boxes: [] },
        settings: { schemaVersion: 2, compact_sidebar: true },
      };
      const { doc, issues } = readAppConfigDocument('userConfig', stored);
      expect(doc).toBe(stored);
      expect(issues.map(({ status, path }) => [status, path])).toEqual([
        ['newer', ['dashboard']],
        ['newer', ['settings']],
      ]);
    });

    it('converts each domain of publicConfigByDomain and leaves appearance alone', () => {
      const appearance = { schemaVersion: 2, theme: {} };
      const { doc, issues } = readAppConfigDocument('publicConfigByDomain', {
        'a.example': { settings: { size: 1 }, appearance },
        b: { settings: { size: 'wide' } },
      });
      expect(doc).toEqual({
        'a.example': { settings: { schemaVersion: 2, width: 1 }, appearance },
        b: {},
      });
      expect(issues.map(({ path }) => path)).toEqual([['b', 'settings']]);
    });
  });

  describe('updateAppConfigDocument', () => {
    it('converts and stamps only the sub-key it changes', () => {
      APP_CONFIG_MIGRATIONS.userConfig!.other = [v1ToV2];
      const stored = { dashboard: { size: 4 }, other: { size: 1 } };
      expect(
        updateAppConfigDocument(
          'userConfig',
          stored,
          ['dashboard', 'box', 'height'],
          replace(2),
        ),
      ).toEqual({
        dashboard: { schemaVersion: 3, box: { width: 4, height: 2 } },
        other: { size: 1 },
      });
    });

    it('stamps a value that replaces the whole sub-key', () => {
      expect(
        updateAppConfigDocument(
          'userConfig',
          {},
          ['dashboard'],
          replace({ box: { width: 1 } }),
        ),
      ).toEqual({ dashboard: { schemaVersion: 3, box: { width: 1 } } });
    });

    it('adds no version to a sub-key without migrations', () => {
      expect(
        updateAppConfigDocument(
          'userConfig',
          { settings: { a: 1 } },
          ['settings', 'b'],
          replace(2),
        ),
      ).toEqual({ settings: { a: 1, b: 2 } });
    });

    it('starts a sub-key that could not be converted from empty', () => {
      let seen: unknown = 'unset';
      const next = updateAppConfigDocument(
        'userConfig',
        { dashboard: { size: 'wide' } },
        ['dashboard'],
        (current) => {
          seen = current;
          return { box: { width: 1 } };
        },
      );
      expect(seen).toBeUndefined();
      expect(next).toEqual({
        dashboard: { schemaVersion: 3, box: { width: 1 } },
      });
    });

    it('hides the version from an updater, so one that keeps nothing removes the sub-key', () => {
      expect(
        updateAppConfigDocument(
          'publicConfigByDomain',
          { default: { settings: { [SCHEMA_VERSION_KEY]: 2 } } },
          ['default', 'settings'],
          (current) => withForeignWebUISettings(current, undefined),
        ),
      ).toEqual({ default: {} });
    });

    it('refuses a sub-key a newer WebUI saved, but not its neighbours', () => {
      const stored = { dashboard: { schemaVersion: 4, boxes: [] } };
      expect(() =>
        updateAppConfigDocument(
          'userConfig',
          stored,
          ['dashboard'],
          replace(undefined),
        ),
      ).toThrow(/newer WebUI/);
      expect(
        updateAppConfigDocument(
          'userConfig',
          stored,
          ['themeFamily'],
          replace('blue'),
        ),
      ).toEqual({ ...stored, themeFamily: 'blue' });
    });

    it('replaces an appearance document, which checks its own version', () => {
      expect(
        updateAppConfigDocument(
          'publicConfigByDomain',
          { default: { appearance: { schemaVersion: 2, theme: {} } } },
          ['default', 'appearance'],
          replace({ schemaVersion: 2 }),
        ),
      ).toEqual({ default: { appearance: { schemaVersion: 2 } } });
    });
  });
});
