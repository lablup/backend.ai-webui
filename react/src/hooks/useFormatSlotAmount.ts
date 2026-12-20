/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit, useBAIResourceSlots } from 'backend.ai-ui';

/** Formats a raw slot amount (cores, bytes, devices) with the slot's display unit. */
export const useFormatSlotAmount = () => {
  'use memo';
  const { mergedResourceSlots } = useBAIResourceSlots();
  return (resourceType: string, value: number | string) => {
    const slot = mergedResourceSlots[resourceType];
    if (slot?.number_format.binary) {
      return `${Number(convertToBinaryUnit(String(value), 'g', 2, true)?.numberFixed ?? 0)} GiB`;
    }
    const roundLength = slot?.number_format.round_length ?? 0;
    const amount =
      roundLength > 0 ? Number(value).toFixed(roundLength) : String(value);
    return slot?.display_unit ? `${amount} ${slot.display_unit}` : amount;
  };
};
