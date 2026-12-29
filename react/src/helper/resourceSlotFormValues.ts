/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toSlotQuantity } from './deploymentRevisionJson';
import { toExactSizeInput } from './toExactSizeInput';
import {
  convertToBinaryUnit,
  isBytesResourceSlot,
  toResourceSlotAmount,
  toResourceSlotQuantity,
} from 'backend.ai-ui';

type ResourceSlotFormats = Parameters<typeof isBytesResourceSlot>[1];

// Stricter than `convertToBinaryUnit`, which reads `1,024m` as 1 byte.
const SIZE_TEXT = /^(\d+(\.\d*)?|\.\d+)(\s*[a-z]*|e\+?\d+)$/i;

// A size in bytes or with a unit; `null` when it is absent or not a number.
const toSizeText = (value: unknown): string | null => {
  const text = String(value ?? '').trim();
  try {
    return SIZE_TEXT.test(text) &&
      Number.isFinite(convertToBinaryUnit(text, '')?.number)
      ? text
      : null;
  } catch {
    return null;
  }
};

/**
 * The form value of a stored slot: `mem` as a size with a unit, another byte
 * slot in GiB, any other as its number. `null` when there is no number.
 */
export const toResourceSlotFormValue = (
  { slotName, quantity }: { slotName: string; quantity?: unknown },
  slots: ResourceSlotFormats,
): string | number | null => {
  if (slotName === 'mem') {
    const size = toSizeText(quantity);
    return size === null ? null : toExactSizeInput(size);
  }
  const text = isBytesResourceSlot(slotName, slots)
    ? toSizeText(quantity)
    : String(quantity ?? '').trim();
  if (!text) return null;
  const amount = toResourceSlotAmount(slotName, text, slots);
  return Number.isFinite(amount) ? amount : null;
};

/** The reverse of `toResourceSlotFormValue`. `null` when there is no number. */
export const toResourceSlotQuantityInput = (
  slotName: string,
  formValue: unknown,
  slots: ResourceSlotFormats,
): { slotName: string; quantity: string } | null => {
  if (slotName === 'mem') {
    const size = toSizeText(formValue);
    return size === null ? null : { slotName, quantity: toSlotQuantity(size) };
  }
  const text = String(formValue ?? '').trim();
  const amount = Number(text);
  return text && Number.isFinite(amount)
    ? { slotName, quantity: toResourceSlotQuantity(slotName, amount, slots) }
    : null;
};

/** The form value of a stored shared memory size. */
export const toSharedMemoryFormValue = (stored: unknown): string | null => {
  const size = toSizeText(stored);
  return size === null ? null : toExactSizeInput(size);
};

/** The bytes of a shared memory form value. */
export const toSharedMemoryBytes = (formValue: unknown): number | null => {
  const size = toSizeText(formValue);
  return size === null ? null : Number(toSlotQuantity(size));
};
