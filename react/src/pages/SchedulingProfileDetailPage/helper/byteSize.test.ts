/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { byteSizeToInput, inputToByteSize } from './byteSize';

describe('byteSize', () => {
  it('round-trips the stored bytes exactly', () => {
    [2147483648, 536870912, 1000000, 1].forEach((bytes) => {
      expect(inputToByteSize(byteSizeToInput(bytes))).toBe(String(bytes));
    });
    expect(byteSizeToInput(2147483648)).toBe('2g');
  });

  it('counts an empty value as 0 bytes', () => {
    expect(inputToByteSize('')).toBe('0');
    expect(inputToByteSize(null)).toBe('0');
  });
});
