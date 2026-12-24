/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { tEn } from '../../../__test__/i18nBundles';
import { buildHits } from './buildHits';
import type { MenuHitSource } from './buildHits';
import { getSearchIndex } from './searchIndex.types';
import type { SearchContext, SearchHit } from './types';
import {
  ALWAYS_VISIBLE_MENU_KEYS,
  TAB_GATES,
  isHitVisible,
} from './visibility';
import * as _ from 'lodash-es';
import { describe, expect, it } from 'vitest';

const allMenuKeys = _.uniq(
  _.compact(_.map(getSearchIndex().entries, 'menuKey')),
);
const fullMenu: Array<MenuHitSource> = _.map(allMenuKeys, (key) => ({
  key,
  labelText: key,
  groupLabel: '',
}));
const hits = buildHits({
  menuSources: fullMenu,
  projectName: 'default',
  t: tEn,
});

const makeCtx = (overrides: Partial<SearchContext> = {}): SearchContext => ({
  isSuperAdmin: false,
  isManagerVersionCompatibleWith: () => false,
  config: { fasttrackEndpoint: null, isHelpHidden: false },
  visibleMenuKeys: new Set(allMenuKeys),
  disabledMenuKeys: new Set(),
  blockedMenuKeys: new Set(),
  t: tEn,
  tEn,
  ...overrides,
});

const hitById = (id: string): SearchHit => {
  const hit = _.find(hits, { id });
  if (!hit) throw new Error(`missing fixture hit: ${id}`);
  return hit;
};

const makeAction = (): SearchHit => ({
  id: 'action:test',
  label: 'Test',
  kind: 'action',
  menuKey: null,
  scope: null,
  labelKey: 'button.Confirm',
  breadcrumbKeys: [],
  group: '',
  target: { path: '/' },
  keywords: [],
  bodyKeys: [],
});

describe('isHitVisible', () => {
  it('hides a page whose menu key the menu did not emit', () => {
    const hit = hitById('page:/admin/reservoir');
    expect(isHitVisible(hit, makeCtx())).toBe(true);
    expect(
      isHitVisible(
        hit,
        makeCtx({
          visibleMenuKeys: new Set(_.without(allMenuKeys, 'reservoir')),
        }),
      ),
    ).toBe(false);
  });

  it('keeps /usersettings visible without a menu entry', () => {
    expect(ALWAYS_VISIBLE_MENU_KEYS.has('usersettings')).toBe(true);
    expect(
      isHitVisible(
        hitById('page:/usersettings'),
        makeCtx({ visibleMenuKeys: new Set() }),
      ),
    ).toBe(true);
  });

  it('hides a whitelisted page — and its setting items — when blockList names it', () => {
    const ctx = makeCtx({
      visibleMenuKeys: new Set(_.without(allMenuKeys, 'usersettings')),
      blockedMenuKeys: new Set(['usersettings']),
    });
    expect(isHitVisible(hitById('page:/usersettings'), ctx)).toBe(false);
    expect(
      isHitVisible(
        hitById('setting:/usersettings#userSettings.AutomaticUpdateCheck'),
        ctx,
      ),
    ).toBe(false);
  });

  it('hides inactiveList pages instead of disabling them', () => {
    const ctx = makeCtx({ disabledMenuKeys: new Set(['statistics']) });
    expect(
      isHitVisible(hitById('page:/project/:projectName/statistics'), ctx),
    ).toBe(false);
    expect(
      isHitVisible(
        hitById('tab:/project/:projectName/statistics?tab=allocation-history'),
        ctx,
      ),
    ).toBe(false);
  });

  it('makes tabs and setting items inherit the page gate', () => {
    const ctx = makeCtx({
      visibleMenuKeys: new Set(_.without(allMenuKeys, 'usersettings')),
    });
    const settingHit = hitById(
      'setting:/usersettings#userSettings.AutomaticUpdateCheck',
    );
    // Whitelisted globally, so the page gate is not what hides it.
    expect(isHitVisible(settingHit, ctx)).toBe(true);
    expect(
      isHitVisible(
        settingHit,
        makeCtx({ disabledMenuKeys: new Set(['usersettings']) }),
      ),
    ).toBe(false);
  });

  it.each([
    'tab:/admin/deployments?tab=prometheus-preset',
    'tab:/admin/deployments?tab=deployment-presets',
  ])('does not gate %s on the manager version', (id) => {
    expect(isHitVisible(hitById(id), makeCtx())).toBe(true);
  });

  it('does not gate the user session history tab', () => {
    expect(
      isHitVisible(
        hitById(
          'tab:/project/:projectName/statistics?tab=user-session-history',
        ),
        makeCtx(),
      ),
    ).toBe(true);
  });

  it('gates the container registry tab on superadmin', () => {
    const hit = hitById('tab:/admin/environment?tab=registry');
    expect(isHitVisible(hit, makeCtx())).toBe(false);
    expect(isHitVisible(hit, makeCtx({ isSuperAdmin: true }))).toBe(true);
  });

  it('leaves ungated sibling tabs alone', () => {
    expect(
      isHitVisible(hitById('tab:/admin/environment?tab=image'), makeCtx()),
    ).toBe(true);
    expect(_.size(TAB_GATES)).toBe(2);
  });

  it.each([
    'tab:/admin/system-settings?tab=configurations',
    'setting:/admin/system-settings#settings.Scheduler',
  ])('gates %s on superadmin and the `settings` menu key', (id) => {
    const hit = hitById(id);
    const superadmin = (overrides: Partial<SearchContext> = {}) =>
      makeCtx({ isSuperAdmin: true, ...overrides });
    expect(isHitVisible(hit, makeCtx())).toBe(false);
    expect(isHitVisible(hit, superadmin())).toBe(true);
    expect(
      isHitVisible(hit, superadmin({ blockedMenuKeys: new Set(['settings']) })),
    ).toBe(false);
    expect(
      isHitVisible(
        hit,
        superadmin({ disabledMenuKeys: new Set(['settings']) }),
      ),
    ).toBe(false);
  });

  it('keeps the setting of the other System Settings tab when `settings` is blocked', () => {
    expect(
      isHitVisible(
        hitById(
          'setting:/admin/system-settings#maintenance.SystemAnnouncement',
        ),
        makeCtx({
          isSuperAdmin: true,
          blockedMenuKeys: new Set(['settings']),
        }),
      ),
    ).toBe(true);
  });

  it('lets actions bring their own gate', () => {
    expect(isHitVisible(makeAction(), makeCtx())).toBe(true);
    expect(
      isHitVisible(
        { ...makeAction(), gate: (ctx) => ctx.isSuperAdmin },
        makeCtx(),
      ),
    ).toBe(false);
  });

  it('makes an action inherit the visibility of the page it acts on', () => {
    const action = { ...makeAction(), menuKey: 'data' };
    expect(isHitVisible(action, makeCtx())).toBe(true);
    // blockList removes the key outright …
    expect(
      isHitVisible(
        action,
        makeCtx({ visibleMenuKeys: new Set(_.without(allMenuKeys, 'data')) }),
      ),
    ).toBe(false);
    // … and inactiveList only disables it, which must hide the action too.
    expect(
      isHitVisible(action, makeCtx({ disabledMenuKeys: new Set(['data']) })),
    ).toBe(false);
  });
});
