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
  /** Custom arguments in row order; a name can repeat. */
  customArgs: PresetDraftArg[];
}

interface PresetDraftArg {
  name: string;
  value: string;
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

const toArgList = (value: unknown): PresetDraftArg[] =>
  Array.isArray(value)
    ? value.flatMap((item) =>
        typeof item?.name === 'string' && typeof item?.value === 'string'
          ? [{ name: item.name, value: item.value }]
          : [],
      )
    : [];

/**
 * Values for custom argument names, taken from the first source that has the
 * name. A repeated name takes its sources' values in order.
 */
export const restoreCustomArgValues = (
  names: ReadonlyArray<string>,
  ...sources: ReadonlyArray<ReadonlyArray<PresetDraftArg> | undefined>
): PresetDraftArg[] => {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const occurrence = seen.get(name) ?? 0;
    seen.set(name, occurrence + 1);
    for (const source of sources) {
      const match = source?.filter((arg) => arg.name === name)[occurrence];
      if (match) return { name, value: match.value };
    }
    return { name, value: '' };
  });
};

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
      customArgs: toArgList(parsed?.customArgs),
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
