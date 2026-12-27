import { toExactSizeInput } from './toExactSizeInput';
import { describe, expect, it } from 'vitest';

describe('toExactSizeInput', () => {
  it.each([
    ['67108864', '64m'],
    ['134217728', '128m'],
    ['268435456', '0.25g'],
    ['1073741824', '1g'],
    ['1610612736', '1.5g'],
    ['100000000', '95.367431640625m'],
    ['64m', '64m'],
  ])('reads %s as %s', (size, expected) => {
    expect(toExactSizeInput(size)).toBe(expected);
  });
});
