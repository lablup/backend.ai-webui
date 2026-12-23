/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

const DEFAULT_MAX_DECIMAL_PLACES = 2;

/** The one place the number of decimals shown on screen is read from. */
export const getMaxDecimalPlaces = (): number => DEFAULT_MAX_DECIMAL_PLACES;

/**
 * Formats a number for display only, never for an input value or a request:
 * rounds to at most `maxDecimalPlaces`, drops trailing zeros, and shows a
 * non-zero value below the smallest step as `<0.01` (`>-0.01` when negative).
 * A value that is not a finite number (`Infinity`, `''`) comes back as it is.
 */
export const formatNumber = (
  value: number | string,
  maxDecimalPlaces: number = getMaxDecimalPlaces(),
): string => {
  const number = typeof value === 'number' ? value : parseFloat(value);
  if (!Number.isFinite(number)) return String(value);
  const step = 1 / 10 ** maxDecimalPlaces;
  if (number !== 0 && Math.abs(number) < step) {
    return `${number > 0 ? '<' : '>-'}${step.toFixed(maxDecimalPlaces)}`;
  }
  return String(Number(number.toFixed(maxDecimalPlaces)));
};

/** `formatNumber` for a size string with a unit suffix (`15.6636g` -> `15.66g`). */
export const formatNumberWithUnit = (size: string): string => {
  const [, number, unit] = size.match(/^(-?\d*\.?\d+)([a-z]*)$/i) ?? [];
  return number === undefined ? size : `${formatNumber(number)}${unit}`;
};
