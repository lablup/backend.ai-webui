/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  shownSlotsOf,
  toLimitUsageRows,
  type UsageRow,
} from '../memberCards/memberCardData';
import { Big } from 'big.js';

interface AllocationGroup {
  readonly key: { readonly slotName: string | null | undefined };
  readonly reserved: { readonly sum: string | null | undefined };
  readonly used: { readonly sum: string | null | undefined };
}

export interface DomainPolicy {
  readonly defaultForUnspecified: string;
  readonly totalResourceSlots: ReadonlyArray<{
    readonly slotName: string;
    readonly quantity?: unknown;
  }>;
}

const amountOf = (group: AllocationGroup) =>
  new Big(group.reserved.sum ?? 0).plus(group.used.sum ?? 0);

/**
 * What unfinished allocations hold per slot: all allocations minus the freed ones.
 * Subtracted as decimals, since the sums of bytes over history can exceed 2^53.
 */
export const heldQuantities = (
  all: ReadonlyArray<AllocationGroup>,
  freed: ReadonlyArray<AllocationGroup>,
): Array<{ slotName: string; quantity: number }> => {
  const freedBySlot = new Map(
    freed.map((group) => [group.key.slotName, amountOf(group)]),
  );
  return all.flatMap((group) => {
    const { slotName } = group.key;
    if (!slotName) return [];
    const held = amountOf(group).minus(freedBySlot.get(slotName) ?? 0);
    return [{ slotName, quantity: held.gt(0) ? Number(held.toString()) : 0 }];
  });
};

/**
 * Used-vs-limit rows of a domain under its resource policy. `null` is no policy
 * (nothing limited); `undefined` is a policy that could not be read.
 */
export const toDomainUsageRows = (
  used: ReadonlyArray<{ slotName: string; quantity: number }>,
  policy: DomainPolicy | null | undefined,
  offeredSlots: ReadonlySet<string> | null | undefined,
): Array<UsageRow> => {
  const listed = new Map(
    policy?.totalResourceSlots.map((entry) => [entry.slotName, entry]),
  );
  const limits = [
    ...new Set([...shownSlotsOf(offeredSlots, used), ...listed.keys()]),
  ].map(
    (slotName) =>
      listed.get(slotName) ?? {
        slotName,
        quantity: policy?.defaultForUnspecified === 'LIMITED' ? 0 : null,
      },
  );
  const rows = toLimitUsageRows({ limits, used });
  return policy === undefined
    ? rows.map((row) => ({ ...row, isLimitUnknown: true }))
    : rows;
};
