/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { tEn } from '../../../__test__/i18nBundles';
import { buildHits, fillProjectName, toMenuSources } from './buildHits';
import type { MenuHitSource } from './buildHits';
import { getSearchIndex } from './searchIndex.types';
import {
  compact,
  every,
  filter,
  find,
  includes,
  map,
  sumBy,
  uniq,
} from 'lodash-es';
import { describe, expect, it } from 'vitest';

const index = getSearchIndex();
const indexedEntries = filter(
  index.entries,
  (entry) => !!entry.menuKey && !!entry.labelKey,
);

/**
 * Production puts these admin pages in the same group. A per-key group label
 * would hand the fixture a uniqueness the app does not have.
 */
const SHARED_ADMIN_GROUP = 'Administration › Operations';
const SHARED_GROUP_KEYS = ['admin-data', 'admin-session'];

/** A menu that shows every indexed page, so buildHits is the only filter. */
const fullMenu: Array<MenuHitSource> = map(
  uniq(compact(map(indexedEntries, 'menuKey'))),
  (key) => ({
    key,
    labelText: key,
    groupLabel: includes(SHARED_GROUP_KEYS, key)
      ? SHARED_ADMIN_GROUP
      : `group:${key}`,
  }),
);

const build = (menuSources: Array<MenuHitSource> = fullMenu) =>
  buildHits({ menuSources, projectName: 'my project', t: tEn });

describe('buildHits', () => {
  it('emits one page hit per indexed entry whose menu key is shown', () => {
    const pages = filter(build(), (hit) => hit.kind === 'page');
    expect(pages).toHaveLength(indexedEntries.length);
    expect(uniq(map(pages, 'id'))).toHaveLength(pages.length);
  });

  it('emits a tab hit only for tabs the extractor could label', () => {
    const tabs = filter(build(), (hit) => hit.kind === 'tab');
    const labelledTabs = sumBy(
      indexedEntries,
      (entry) => filter(entry.tabs, (tab) => !!tab.labelKey).length,
    );
    expect(tabs).toHaveLength(labelledTabs);
    expect(labelledTabs).toBeGreaterThanOrEqual(24);
  });

  it('emits one setting hit per indexed setting item', () => {
    const settings = filter(build(), (hit) => hit.kind === 'settingItem');
    expect(settings).toHaveLength(
      sumBy(indexedEntries, (e) => e.settings.length),
    );
    expect(settings.length).toBeGreaterThanOrEqual(54);
  });

  it('drops pages the menu does not show, but keeps whitelisted /usersettings', () => {
    const hits = build([]);
    expect(uniq(map(hits, 'menuKey'))).toEqual(['usersettings']);
    expect(find(hits, { kind: 'page' })?.target?.path).toBe('/usersettings');
  });

  it('keeps twin pages apart by scope, not by their sidebar group', () => {
    const dataPages = filter(
      build(),
      (hit) => hit.kind === 'page' && hit.labelKey === 'webui.menu.Data',
    );
    expect(map(dataPages, 'menuKey').sort()).toEqual(['admin-data', 'data']);
    expect(uniq(map(dataPages, 'scope')).sort()).toEqual(['admin', 'project']);
    expect(uniq(map(dataPages, 'id'))).toHaveLength(2);
    // The trailing scope marker the palette renders tells them apart: the admin
    // twin carries its own, and the project page (where the palette runs) none.
    expect(map(dataPages, 'breadcrumbKeys')).toEqual([[], []]);
    expect(compact(map(dataPages, 'scopeText'))).toEqual(['Administration']);
    expect(find(dataPages, { scope: 'project' })?.scopeText).toBeUndefined();
  });

  it('marks the admin twins only, with or without an active project', () => {
    const hits = build();
    expect(find(hits, { id: 'page:/admin/session' })?.scopeText).toBe(
      'Administration',
    );
    expect(
      find(hits, { id: 'page:/project/:projectName/admin/session' })?.scopeText,
    ).toBe('Project administration');
    expect(
      find(hits, { id: 'page:/project/:projectName/session' })?.scopeText,
    ).toBeUndefined();
    const withoutProject = buildHits({ menuSources: fullMenu, t: tEn });
    expect(
      find(withoutProject, { id: 'page:/project/:projectName/session' })
        ?.scopeText,
    ).toBeUndefined();
  });

  it('fills :projectName into project-scoped targets', () => {
    const sessions = find(build(), {
      id: 'page:/project/:projectName/session',
    });
    expect(sessions?.target?.path).toBe('/project/my%20project/session');
    expect(fillProjectName('/project/:projectName/data', null)).toBe(
      '/project//data',
    );
  });

  it('targets a tab through its own query param', () => {
    const hit = find(build(), {
      id: 'tab:/project/:projectName/statistics?tab=user-session-history',
    });
    expect(hit?.target?.search).toEqual({ tab: 'user-session-history' });
    expect(hit?.tab).toEqual({ param: 'tab', key: 'user-session-history' });
    expect(hit?.breadcrumbKeys).toEqual(['webui.menu.Statistics']);
    expect(hit?.label).toBe('User Session History');
  });

  it("targets a setting item through its page's tab param and ?setting=", () => {
    const hit = find(build(), {
      id: 'setting:/usersettings#userSettings.MyKeypairInfo',
    });
    // The settings modal's categories are `?settings=`, not `?tab=` (FR-3903).
    expect(hit?.target).toEqual({
      path: '/usersettings',
      search: { settings: 'general', setting: 'userSettings.MyKeypairInfo' },
    });
    expect(hit?.breadcrumbKeys).toEqual([
      'webui.menu.Settings&Logs',
      'userSettings.General',
      'userSettings.Preferences',
    ]);
    expect(hit?.bodyKeys).toContain('userSettings.DescMyKeypairInfo');
  });

  it('carries the group on auxiliaryData so Astryx can auto-group', () => {
    const hits = build();
    expect(every(hits, (hit) => hit.auxiliaryData?.group === hit.group)).toBe(
      true,
    );
  });
});

describe('toMenuSources', () => {
  const grouped = [
    { key: 'start', labelText: 'Start' },
    {
      type: 'group' as const,
      labelText: 'Workload',
      children: [{ key: 'session', labelText: 'Sessions', disabled: true }],
    },
  ];

  it('flattens grouped menus in sidebar order and keeps the group label', () => {
    expect(toMenuSources(grouped)).toEqual([
      {
        key: 'start',
        labelText: 'Start',
        groupLabel: '',
        disabled: undefined,
      },
      {
        key: 'session',
        labelText: 'Sessions',
        groupLabel: 'Workload',
        disabled: true,
      },
    ]);
  });

  it('prefixes admin groups with the scope label', () => {
    expect(
      map(
        toMenuSources(grouped, { scopeLabel: 'Administration' }),
        'groupLabel',
      ),
    ).toEqual(['Administration', 'Administration › Workload']);
  });
});
