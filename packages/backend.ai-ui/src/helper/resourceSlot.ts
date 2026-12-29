import { formatNumber } from './formatNumber';
import { convertToBinaryUnit } from './unitConversion';

type ResourceSlotFormats = Record<
  string,
  { display_unit?: string; number_format?: { binary?: boolean } } | undefined
>;

/**
 * Whether the quantity of a slot is a byte count. The slot information decides
 * (`number_format.binary`, set for every slot of the server's `BYTES` type);
 * the name (`mem`, `cuda.mem`) is used only while there is no information.
 */
export const isBytesResourceSlot = (
  slotName: string,
  slots: ResourceSlotFormats | undefined,
): boolean =>
  slots?.[slotName]?.number_format?.binary ??
  (slotName === 'mem' || slotName === 'cuda.mem');

/** A slot quantity as it is shown: a byte count in GiB, anything else as it is. */
export const toResourceSlotAmount = (
  slotName: string,
  quantity: string | number,
  slots: ResourceSlotFormats | undefined,
): number =>
  isBytesResourceSlot(slotName, slots)
    ? (convertToBinaryUnit(String(quantity), 'g')?.number ?? 0)
    : Number(quantity);

/** The quantity the server takes for a shown amount: GiB back to whole bytes. */
export const toResourceSlotQuantity = (
  slotName: string,
  amount: number,
  slots: ResourceSlotFormats | undefined,
): string =>
  String(
    isBytesResourceSlot(slotName, slots)
      ? Math.round(amount * 1024 ** 3)
      : amount,
  );

export const formatResourceSlotAmount = (
  slotName: string,
  quantity: string | number,
  slots: ResourceSlotFormats | undefined,
): string => formatNumber(toResourceSlotAmount(slotName, quantity, slots));

/** The unit that goes with `toResourceSlotAmount`. */
export const resourceSlotUnit = (
  slotName: string,
  slots: ResourceSlotFormats | undefined,
): string =>
  isBytesResourceSlot(slotName, slots)
    ? 'GiB'
    : (slots?.[slotName]?.display_unit ?? '');
