/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SearchableItem } from '@lablup/ui-common/Typeahead';
import type { ReactNode } from 'react';
import type { To } from 'react-router-dom';

/** The four things v1 can honestly deep-link to. */
export type SearchHitKind = 'page' | 'tab' | 'settingItem' | 'action';

/** Resolves an i18n key in one locale. Never stores strings in the index. */
export type HitTranslator = (key: string) => string;

interface SearchHitTarget {
  /** Router path with `:projectName` already filled in. */
  path: string;
  /** Query params the arrival contract needs (`tab`, `setting`, …). */
  search?: Record<string, string>;
}

interface SearchHitAuxiliaryData {
  /** Astryx `CommandPalette` auto-groups rows by this string. */
  group: string;
}

/**
 * One row of the palette. Extends Astryx `SearchableItem` so the hit array can
 * be handed to a `SearchSource` unchanged; `label` is the current-locale text,
 * every other text is a KEY resolved at query time.
 */
export interface SearchHit extends SearchableItem<SearchHitAuxiliaryData> {
  id: string;
  label: string;
  kind: SearchHitKind;
  menuKey: string | null;
  scope: string | null;
  labelKey: string;
  /** Ancestor label keys, outermost first (page › tab › group). */
  breadcrumbKeys: Array<string>;
  /** Actions carry their glyph; page rows resolve theirs from the live menu
   * by `menuKey` at render time (`GlobalSearchSource.getIcon`). */
  icon?: ReactNode;
  /** Sidebar group label; admin groups are prefixed "Administration › ". */
  group: string;
  /** Admin twins share a page's label, so an admin page row carries its
   * scope as a trailing marker; project-scoped rows carry none. */
  scopeText?: string;
  /** Where the hit navigates. Actions run instead, so they carry none. */
  target?: SearchHitTarget;
  /** Set on a body-key match: the page hit gains a "found in" line. */
  matchedIn?: { key: string; kind: 'body' };
  /** Literal terms (menu key, tab key, testid) matched verbatim. */
  keywords: Array<string>;
  /** Page/item body keys — resolved only while ranking, never displayed. */
  bodyKeys: Array<string>;
  /** The tab this hit addresses or sits in, for the `TAB_GATES` override map. */
  tab?: { param: string; key: string };
  /** Actions declare their own runtime gate. */
  gate?: (ctx: SearchContext) => boolean;
  /** Action hits do this instead of navigating. */
  run?: (ctx: PaletteActionContext) => void | Promise<void>;
}

export interface SearchConfigFlags {
  fasttrackEndpoint: string | null;
  /** System Settings `manualUrl` is empty, so help is hidden. */
  isHelpHidden: boolean;
}

type ThemeModeValue = 'system' | 'light' | 'dark';

/** The handles an action's `run` may use, assembled by the palette. */
export interface PaletteActionContext {
  navigate: (to: To) => void;
  projectName: string | null;
  config: SearchConfigFlags;
  setThemeMode: (mode: ThemeModeValue) => void;
  openNotifications: () => void;
  toggleSider: () => void;
  openHelp: () => void;
}

/** Everything `isHitVisible` and the ranker need that is not in the index. */
export interface SearchContext {
  isSuperAdmin: boolean;
  isManagerVersionCompatibleWith: (version: string) => boolean;
  config: SearchConfigFlags;
  /** Menu keys `useWebUIMenuItems()` emitted. */
  visibleMenuKeys: ReadonlySet<string>;
  /** Disabled by the `inactiveList` setting — hidden from search. Holds the
   * list's own keys too: `settings` disables a tab, not a menu entry. */
  disabledMenuKeys: ReadonlySet<string>;
  /** The `blockList` setting: removed from the menu outright, so a whitelisted
   * page has to be checked against it separately. */
  blockedMenuKeys: ReadonlySet<string>;
  t: HitTranslator;
  tEn: HitTranslator;
}

/** Persisted shape of a recently selected hit (`UserSettings`). Entries written
 * before v1 shipped also carry a `labelKey`; it is read from the live hit now. */
export interface RecentSearchHit {
  id: string;
  kind: SearchHitKind;
  selectedAt: string;
}
