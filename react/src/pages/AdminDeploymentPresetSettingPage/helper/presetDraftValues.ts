/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * Values of the preset create form that may hold a secret. The URL keeps only
 * their names; the values live in `sessionStorage`, so they survive a reload
 * in the same tab and are never part of a shared link.
 */
export interface PresetDraftValues {
  /** Environment variable values, by variable name. */
  environ: Record<string, string>;
  /** Runtime parameter values, by preset id. */
  runtimeParams: Record<string, string>;
  /** Custom argument values, by argument name. */
  customArgs: Record<string, string>;
}

const STORAGE_KEY = 'backendaiwebui.adminDeploymentPresetDraft';

const toStringRecord = (value: unknown): Record<string, string> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      )
    : {};

export const readPresetDraftValues = (): PresetDraftValues | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<
      Record<keyof PresetDraftValues, unknown>
    >;
    return {
      environ: toStringRecord(parsed?.environ),
      runtimeParams: toStringRecord(parsed?.runtimeParams),
      customArgs: toStringRecord(parsed?.customArgs),
    };
  } catch {
    return null;
  }
};

// Storage can be unavailable (private mode, quota); the draft is then lost on
// reload, which is what happened before it was stored at all.
export const writePresetDraftValues = (values: PresetDraftValues): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    return;
  }
};

export const clearPresetDraftValues = (): void => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
};
