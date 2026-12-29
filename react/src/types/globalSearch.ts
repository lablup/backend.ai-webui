/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** The four things v1 can honestly deep-link to. */
export type SearchHitKind = 'page' | 'tab' | 'settingItem' | 'action';

/** Persisted shape of a recently selected hit (`UserSettings`). Entries written
 * before v1 shipped also carry a `labelKey`; it is read from the live hit now. */
export interface RecentSearchHit {
  id: string;
  kind: SearchHitKind;
  selectedAt: string;
}
