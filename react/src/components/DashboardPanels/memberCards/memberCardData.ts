/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isEqual, sortBy, sum, uniq } from 'lodash-es';

/** One donut slice and its legend row. */
export interface DonutRow {
  key: string;
  label: string;
  value: number;
  /** Share of the total, 0-100; 0 for every row when the total is 0. */
  percent: number;
  /** The count was denied, so `value` is 0 and the total is unknown. */
  isUnknown?: boolean;
}

/** Legend rows for manager-counted slices, in the given order. */
export const toDonutRows = (
  slices: ReadonlyArray<{ key: string; label: string; count?: number | null }>,
): Array<DonutRow> => {
  const values = slices.map((slice) => Math.max(0, slice.count ?? 0));
  const total = sum(values);
  return slices.map((slice, index) => ({
    key: slice.key,
    label: slice.label,
    value: values[index],
    percent: total > 0 ? Math.round((values[index] / total) * 100) : 0,
    ...(slice.count === null ? { isUnknown: true } : {}),
  }));
};

type QuantityEntry = {
  readonly resourceType: string;
  readonly quantity?: unknown;
};
type LimitEntry = QuantityEntry & { readonly unlimited: boolean };

/** One slot of the viewer's allocation in one resource group. */
export interface UsageRow {
  resourceType: string;
  used: number;
  /** `used` plus what the manager says is still assignable; null when unlimited. */
  limit: number | null;
}

const toNumber = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const remainingOf = (entry: LimitEntry | undefined) =>
  !entry || entry.unlimited || entry.quantity == null
    ? null
    : toNumber(entry.quantity);

/**
 * Used-vs-limit rows: `used` plus the smallest of the `assignables` per slot
 * (a slot no list limits is unlimited). Slots follow `slotOrder`, then the
 * rest alphabetically; with `dropEmpty`, a slot with nothing used and nothing
 * assignable is left out, and with `slots`, every slot not in it.
 */
export const toUsageRows = (
  used: ReadonlyArray<QuantityEntry>,
  assignables: ReadonlyArray<ReadonlyArray<LimitEntry>>,
  {
    slotOrder = ['cpu', 'mem'],
    dropEmpty = true,
    slots,
  }: {
    slotOrder?: ReadonlyArray<string>;
    dropEmpty?: boolean;
    slots?: ReadonlySet<string>;
  } = {},
): Array<UsageRow> => {
  const usedBySlot = new Map(
    used.map((entry) => [entry.resourceType, toNumber(entry.quantity)]),
  );
  const assignableBySlot = assignables.map(
    (list) => new Map(list.map((entry) => [entry.resourceType, entry])),
  );
  const listed = uniq([
    ...assignableBySlot.flatMap((bySlot) => [...bySlot.keys()]),
    ...usedBySlot.keys(),
  ]).filter((slot) => !slots || slots.has(slot));
  const ordered = sortBy(listed, [
    (slot) => {
      const index = slotOrder.indexOf(slot);
      return index === -1 ? slotOrder.length : index;
    },
    (slot) => slot,
  ]);
  return ordered.flatMap((resourceType) => {
    const usedQuantity = usedBySlot.get(resourceType) ?? 0;
    const remainders = assignableBySlot
      .map((bySlot) => remainingOf(bySlot.get(resourceType)))
      .filter((value): value is number => value !== null);
    const limit = remainders.length
      ? usedQuantity + Math.min(...remainders)
      : null;
    return dropEmpty && limit === 0 && usedQuantity === 0
      ? []
      : [{ resourceType, used: usedQuantity, limit }];
  });
};

/**
 * The slots a resource group offers: cpu and mem always, and every other slot
 * its agents have some capacity of. `null` when the capacity is unknown.
 */
export const offeredSlotsOf = (
  capacity: ReadonlyArray<QuantityEntry> | null | undefined,
): Set<string> | null =>
  capacity
    ? new Set([
        'cpu',
        'mem',
        ...capacity
          .filter((entry) => toNumber(entry.quantity) > 0)
          .map((entry) => entry.resourceType),
      ])
    : null;

/**
 * The slots a usage card shows: the offered slots, cpu and mem when no group
 * offered any, and every slot in use whichever group it runs in.
 */
export const shownSlotsOf = (
  offered: ReadonlySet<string> | null | undefined,
  used: ReadonlyArray<QuantityEntry>,
): Set<string> =>
  new Set([
    ...(offered ?? ['cpu', 'mem']),
    ...used
      .filter((entry) => toNumber(entry.quantity) > 0)
      .map((entry) => entry.resourceType),
  ]);

/** A resource group's free amounts as limits, for {@link toUsageRows}. */
export const freeAsLimits = (
  free: ReadonlyArray<QuantityEntry> | null | undefined,
): Array<LimitEntry> =>
  (free ?? []).map((entry) => ({
    resourceType: entry.resourceType,
    quantity: entry.quantity,
    unlimited: false,
  }));

/**
 * Used-vs-limit rows from a `ScopeResourceUsageV2` (`projectResourceAllocationV2`)
 * or a resource group's used against its capacity, slots ordered as in {@link toUsageRows}.
 */
export const toLimitUsageRows = (
  usage:
    | {
        readonly limits: ReadonlyArray<LimitEntry>;
        readonly used: ReadonlyArray<QuantityEntry>;
      }
    | null
    | undefined,
  slotOrder: ReadonlyArray<string> = ['cpu', 'mem'],
): Array<UsageRow> => {
  if (!usage) return [];
  const used = new Map(
    usage.used.map((entry) => [entry.resourceType, toNumber(entry.quantity)]),
  );
  const limits = new Map(
    usage.limits.map((entry) => [entry.resourceType, entry]),
  );
  const ordered = sortBy(uniq([...limits.keys(), ...used.keys()]), [
    (slot) => {
      const index = slotOrder.indexOf(slot);
      return index === -1 ? slotOrder.length : index;
    },
    (slot) => slot,
  ]);
  return ordered.flatMap((resourceType) => {
    const usedQuantity = used.get(resourceType) ?? 0;
    const entry = limits.get(resourceType);
    const limit =
      !entry || entry.unlimited || entry.quantity == null
        ? null
        : toNumber(entry.quantity);
    return limit === 0 && usedQuantity === 0
      ? []
      : [{ resourceType, used: usedQuantity, limit }];
  });
};

/** One preset row of the presets card. */
export interface PresetRow {
  id: string;
  name: string;
  slots: Array<{ resourceType: string; quantity: string }>;
  available: boolean;
}

/** Preset rows from `checkPresetAvailabilityV2`, slots with a zero quantity left out. */
export const toPresetRows = (
  payload:
    | {
        readonly presets: ReadonlyArray<{
          readonly id: string;
          readonly name: string;
          readonly available: boolean;
          readonly resourceSlots: ReadonlyArray<QuantityEntry>;
        }>;
      }
    | null
    | undefined,
): Array<PresetRow> =>
  (payload?.presets ?? []).map((preset) => ({
    id: preset.id,
    name: preset.name,
    available: preset.available,
    slots: preset.resourceSlots
      .filter((slot) => toNumber(slot.quantity) > 0)
      .map((slot) => ({
        resourceType: slot.resourceType,
        quantity: String(slot.quantity),
      })),
  }));

/** `AuditLogStatus` has no FAILURE: a failed action is recorded as ERROR or DENIED. */
export const AUDIT_FAILURE_STATUSES = ['ERROR', 'DENIED'] as const;

/** Every audit log status with its label key, in the order lists and charts show them. */
export const AUDIT_LOG_STATUSES = [
  ['SUCCESS', 'auditLog.ResultSuccess'],
  ['ERROR', 'auditLog.ResultFailed'],
  ['DENIED', 'auditLog.ResultDenied'],
  ['RUNNING', 'auditLog.ResultRunning'],
  ['UNKNOWN', 'auditLog.ResultUnknown'],
] as const;

/** The activity card's saved filter while "failures only" is on. */
export const FAILURES_ONLY_FILTER = {
  status: { in: [...AUDIT_FAILURE_STATUSES] },
};

export const isFailuresOnlyFilter = (filter: unknown): boolean =>
  isEqual(filter, FAILURES_ONLY_FILTER);
