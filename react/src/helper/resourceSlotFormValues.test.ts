/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  toResourceSlotFormValue,
  toResourceSlotQuantityInput,
  toSharedMemoryBytes,
  toSharedMemoryFormValue,
} from './resourceSlotFormValues';
import { describe, expect, it } from 'vitest';

const slots = {
  mem: { number_format: { binary: true } },
  'cuda.mem': { number_format: { binary: true } },
  'cuda.shares': { number_format: { binary: false } },
  'cuda.device': { number_format: { binary: false } },
};

const roundTrip = (slotName: string, quantity: string) =>
  toResourceSlotQuantityInput(
    slotName,
    toResourceSlotFormValue({ slotName, quantity }, slots),
    slots,
  );

describe('resource slot form values', () => {
  it.each([
    ['mem', '1651267441664'],
    ['mem', '100000000'],
    ['mem', '0'],
    ['cuda.mem', '100000000'],
    ['cuda.shares', '0.5'],
    ['cuda.device', '2'],
  ])('keeps the stored quantity of %s %s', (slotName, quantity) => {
    expect(roundTrip(slotName, quantity)).toEqual({ slotName, quantity });
  });

  it.each([
    ['mem', '1073741824', '1g'],
    ['cuda.mem', '17179869184', 16],
    ['cuda.shares', '0.5', 0.5],
    ['cuda.device', '2', 2],
  ])('reads %s %s as %s', (slotName, quantity, formValue) => {
    expect(toResourceSlotFormValue({ slotName, quantity }, slots)).toBe(
      formValue,
    );
  });

  it('writes a GiB amount of a byte slot as bytes', () => {
    expect(toResourceSlotQuantityInput('cuda.mem', 16, slots)).toEqual({
      slotName: 'cuda.mem',
      quantity: '17179869184',
    });
  });

  it.each(['mem', 'cuda.mem', 'cuda.shares'])(
    'gives no value for an absent or non-numeric %s',
    (slotName) => {
      for (const value of [undefined, null, '', '  ', 'abc', NaN]) {
        expect(
          toResourceSlotFormValue({ slotName, quantity: value }, slots),
        ).toBeNull();
        expect(toResourceSlotQuantityInput(slotName, value, slots)).toBeNull();
      }
    },
  );

  it.each(['Infinity', '1,024m', '-1', '-1g'])(
    'gives no value for %s as a size',
    (text) => {
      for (const slotName of ['mem', 'cuda.mem']) {
        expect(
          toResourceSlotFormValue({ slotName, quantity: text }, slots),
        ).toBeNull();
      }
      expect(toResourceSlotQuantityInput('mem', text, slots)).toBeNull();
      expect(toSharedMemoryBytes(text)).toBeNull();
    },
  );

  it('reads a byte count the server writes with an exponent', () => {
    expect(
      toResourceSlotFormValue(
        { slotName: 'cuda.mem', quantity: '1E+9' },
        slots,
      ),
    ).toBe(0.931322574615478515625);
  });

  it('converts a shared memory size both ways', () => {
    expect(toSharedMemoryFormValue(67108864)).toBe('64m');
    expect(toSharedMemoryBytes('64m')).toBe(67108864);
    expect(toSharedMemoryBytes(toSharedMemoryFormValue(100000000))).toBe(
      100000000,
    );
    for (const value of [undefined, null, '', 'abc']) {
      expect(toSharedMemoryFormValue(value)).toBeNull();
      expect(toSharedMemoryBytes(value)).toBeNull();
    }
  });
});
