/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { compareNumberWithUnits, convertToBinaryUnit } from 'backend.ai-ui';
import * as _ from 'lodash-es';

const MIN_LABEL_PREFIX = 'ai.backend.resource.min.';

export interface ImageResourceLimit {
  slotName: string;
  min: string | null;
  max: string | null;
}

/** Compares two minimums of a slot; `mem` carries units, `cpu` is a number. */
const compareMin = (slotName: string, a: string, b: string): number => {
  try {
    return slotName === 'mem'
      ? compareNumberWithUnits(a, b)
      : Number(a) - Number(b);
  } catch {
    return 0;
  }
};

/**
 * The minimum of a slot. `cpu` and `mem` take the larger of the administrator's
 * value and the label's, as the manager does; any other slot takes the
 * administrator's value first.
 */
const pickMin = (
  slotName: string,
  admin: string | null | undefined,
  label: string | null | undefined,
): string | null => {
  if (admin == null) return label ?? null;
  if (label == null) return admin;
  if (slotName === 'cpu' || slotName === 'mem') {
    return compareMin(slotName, admin, label) >= 0 ? admin : label;
  }
  return admin;
};

/**
 * The slots of an image: the minimums its `ai.backend.resource.min.<slot>`
 * labels declare, with the limits an administrator set on top (see `pickMin`).
 */
export const mergeImageResourceLimits = (
  labels: ReadonlyArray<{ key: string; value: string }> | null | undefined,
  resourceLimits:
    | ReadonlyArray<{
        slotName: string;
        min?: string | null;
        max?: string | null;
      }>
    | null
    | undefined,
): Array<ImageResourceLimit> => {
  const merged = new Map<string, ImageResourceLimit>();
  for (const { key, value } of labels ?? []) {
    if (_.startsWith(key, MIN_LABEL_PREFIX) && value) {
      const slotName = key.slice(MIN_LABEL_PREFIX.length);
      merged.set(slotName, { slotName, min: value, max: null });
    }
  }
  for (const { slotName, min, max } of resourceLimits ?? []) {
    const label = merged.get(slotName);
    merged.set(slotName, {
      slotName,
      min: pickMin(slotName, min, label?.min),
      max: max ?? label?.max ?? null,
    });
  }
  return Array.from(merged.values());
};

/** The decimal bytes string the v2 API takes for `mem`; other slots are sent as they are. */
export const toLimitValue = (slotName: string, value: string): string => {
  if (slotName !== 'mem') return value;
  try {
    const bytes = convertToBinaryUnit(value, '', 0)?.numberFixed;
    return bytes ?? value;
  } catch {
    return value;
  }
};

/** The labels of an image with the administrator's overrides applied; an override of `null` removes the label. */
export const applyLabelOverrides = (
  labels: ReadonlyArray<{ key: string; value: string }>,
  overrides:
    ReadonlyArray<{ key: string; value?: string | null }> | null | undefined,
): Array<{ key: string; value: string }> => {
  const merged = new Map(labels.map(({ key, value }) => [key, value]));
  for (const { key, value } of overrides ?? []) {
    if (value == null) merged.delete(key);
    else merged.set(key, value);
  }
  return Array.from(merged, ([key, value]) => ({ key, value }));
};

/**
 * A value for the form: `mem` arrives as decimal bytes (`"1073741824"`) from the
 * API and is shown with a unit (`"1g"`); other slots are shown as they are.
 */
export const toInputValue = (
  slotName: string,
  value: string | null | undefined,
): string | null | undefined => {
  if (slotName !== 'mem' || !value) return value;
  try {
    return convertToBinaryUnit(value, 'auto')?.value ?? value;
  } catch {
    return value;
  }
};
