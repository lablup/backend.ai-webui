/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

const DEFAULT_MAX_DECIMAL_PLACES = 2;

let maxDecimalPlacesSetting = DEFAULT_MAX_DECIMAL_PLACES;

/** The one place the number of decimals shown on screen is read from. */
export const getMaxDecimalPlaces = (): number => maxDecimalPlacesSetting;

/** Set by the host from the saved setting; `undefined` restores the default. */
export const setMaxDecimalPlaces = (value: number | undefined): void => {
  maxDecimalPlacesSetting = value ?? DEFAULT_MAX_DECIMAL_PLACES;
};

export interface FormatNumberOptions {
  maxDecimalPlaces?: number;
  /** `floor` for a maximum and `ceil` for a minimum the user may type back. */
  rounding?: 'round' | 'floor' | 'ceil';
}

const roundTo = (
  number: number,
  maxDecimalPlaces: number,
  rounding: NonNullable<FormatNumberOptions['rounding']>,
): number => {
  if (rounding === 'round') return Number(number.toFixed(maxDecimalPlaces));
  const factor = 10 ** maxDecimalPlaces;
  const scaled = number * factor;
  // `2.3 * 100` is 229.99999999999997: a float error must not move a step.
  const tolerance = Math.max(1, Math.abs(scaled)) * Number.EPSILON * 8;
  const nearest = Math.round(scaled);
  return (
    (Math.abs(scaled - nearest) <= tolerance
      ? nearest
      : Math[rounding](scaled)) / factor
  );
};

/**
 * Formats a number for display only, never for an input value or a request:
 * rounds to at most `maxDecimalPlaces`, drops trailing zeros, and shows a
 * non-zero value below the smallest step as `<0.01` (`>-0.01` when negative),
 * except with `ceil`, which reaches the step itself.
 * A value that is not a finite number (`Infinity`, `''`) comes back as it is.
 */
export const formatNumber = (
  value: number | string,
  {
    maxDecimalPlaces = getMaxDecimalPlaces(),
    rounding = 'round',
  }: FormatNumberOptions = {},
): string => {
  const number = typeof value === 'number' ? value : parseFloat(value);
  if (!Number.isFinite(number)) return String(value);
  const step = 1 / 10 ** maxDecimalPlaces;
  if (rounding !== 'ceil' && number !== 0 && Math.abs(number) < step) {
    return `${number > 0 ? '<' : '>-'}${step.toFixed(maxDecimalPlaces)}`;
  }
  return String(roundTo(number, maxDecimalPlaces, rounding));
};

/** `formatNumber` for a size string with a unit suffix (`15.6636g` -> `15.66g`). */
export const formatNumberWithUnit = (
  size: string,
  options?: FormatNumberOptions,
): string => {
  const [, number, unit] = size.match(/^(-?\d*\.?\d+)([a-z]*)$/i) ?? [];
  return number === undefined
    ? size
    : `${formatNumber(number, options)}${unit}`;
};
