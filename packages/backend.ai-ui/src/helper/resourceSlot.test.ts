import {
  formatResourceSlotAmount,
  resourceSlotUnit,
  toResourceSlotAmount,
} from './resourceSlot';
import { describe, expect, it } from 'vitest';

const slots = {
  'cuda.mem': { display_unit: 'GiB', number_format: { binary: true } },
  'cuda.shares': { display_unit: 'fGPU', number_format: { binary: false } },
};

describe('resource slot amounts', () => {
  it('shows 80 GiB of GPU memory as 80 GiB', () => {
    expect(formatResourceSlotAmount('cuda.mem', '85899345920', slots)).toBe(
      '80',
    );
    expect(resourceSlotUnit('cuda.mem', slots)).toBe('GiB');
  });

  it('leaves an accelerator that is not counted in bytes unchanged', () => {
    expect(toResourceSlotAmount('cuda.shares', 2.5, slots)).toBe(2.5);
    expect(resourceSlotUnit('cuda.shares', slots)).toBe('fGPU');
  });

  it('reads mem as bytes before the server describes the slots', () => {
    expect(toResourceSlotAmount('mem', 1073741824, undefined)).toBe(1);
  });

  it('reads cuda.mem as bytes before the server describes the slots', () => {
    expect(formatResourceSlotAmount('cuda.mem', '85899345920', undefined)).toBe(
      '80',
    );
    expect(resourceSlotUnit('cuda.mem', undefined)).toBe('GiB');
  });
});
