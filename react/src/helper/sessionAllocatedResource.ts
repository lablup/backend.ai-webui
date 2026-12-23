/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceNumbersOfSession } from '../components/ResourceNumbersOfSession';
import { getUnifiedSlotNameFromTag } from './unifiedAcceleratorSlot';
import * as _ from 'lodash-es';

type ResourceNumbersResource = React.ComponentProps<
  typeof ResourceNumbersOfSession
>['resource'];

type SlotQuantity = {
  readonly slotName: string;
  readonly quantity: string | number;
};

/** A slot list as a `{ slotName: quantity }` map. */
const slotsToMap = (slots?: ReadonlyArray<SlotQuantity> | null) =>
  _.fromPairs(
    _.map(slots, (slot) => [slot.slotName, String(slot.quantity)]),
  ) as Record<string, string>;

// When a session is tagged as using a unified-memory accelerator slot, its
// quantity is auto-allocated and not meaningfully stored in the requested
// slots. Surface that slot as the accelerator type so
// `ResourceNumbersOfSession` renders it as the device description, and drop it
// from the numeric slot map to avoid showing it twice.
export const buildResourceWithUnifiedSlot = (
  slots?: ReadonlyArray<SlotQuantity> | null,
  tag?: string | null,
) => {
  const slotMap = slotsToMap(slots);
  const unifiedSlotName = getUnifiedSlotNameFromTag(tag);
  return (unifiedSlotName
    ? { ..._.omit(slotMap, unifiedSlotName), acceleratorType: unifiedSlotName }
    : slotMap) as unknown as ResourceNumbersResource;
};

// Parse a slot list into a numeric map, dropping zero-valued slots so that
// requested vs. allocated slots compare equal when they only differ by
// absent/zero entries.
export const parseSlotsToNumbers = (
  slots?: ReadonlyArray<SlotQuantity> | null,
) =>
  _.omitBy(
    _.mapValues(slotsToMap(slots), (value) => _.toNumber(value)),
    (value) => value === 0,
  );

/**
 * The `ResourceNumbersOfSession` props of a session: the allocated slots against
 * the requested ones, or the requested ones while nothing is allocated.
 */
export const selectAllocatedResource = (
  requested?: ReadonlyArray<SlotQuantity> | null,
  used?: ReadonlyArray<SlotQuantity> | null,
  tag?: string | null,
) => {
  const requestedResource = buildResourceWithUnifiedSlot(requested, tag);
  return _.isEmpty(parseSlotsToNumbers(used))
    ? { resource: requestedResource, comparedResource: undefined }
    : {
        resource: buildResourceWithUnifiedSlot(used, tag),
        comparedResource: requestedResource,
      };
};
