/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit } from './index';
import * as _ from 'lodash-es';

const MIN_LABEL_PREFIX = 'ai.backend.resource.min.';

export interface ImageResourceLimit {
  slotName: string;
  min: string | null;
  max: string | null;
}

/**
 * The slots of an image: the minimums its `ai.backend.resource.min.<slot>`
 * labels declare, with the limits an administrator set on top. A value the
 * administrator set wins over the label.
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
      min: min ?? label?.min ?? null,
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
