/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 A number of bytes and the `"2g"` notation of `BAIDynamicUnitInputNumber`, kept
 exact: whole GiB as `g`, anything else as `m` with its fraction.
*/
import { parseValueWithUnit } from 'backend.ai-ui';

const UNITS = ['m', 'g', 't', 'p'];
const MiB = 1024 ** 2;

export const byteSizeToInput = (bytes: number | string) => {
  const value = Number(bytes);
  return value % (MiB * 1024) === 0
    ? `${value / (MiB * 1024)}g`
    : `${value / MiB}m`;
};

/** The bytes as a `BigInt` string; `'0'` for an empty or unknown value. */
export const inputToByteSize = (input: string | null | undefined) => {
  if (!input) return '0';
  const [num, unit] = parseValueWithUnit(input);
  const index = UNITS.indexOf(unit ?? 'm');
  return index < 0 || num === null || num === undefined
    ? '0'
    : String(Math.round(num * MiB * 1024 ** index));
};
