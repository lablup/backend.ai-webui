import { formatNumber, formatNumberWithUnit } from './formatNumber';

describe('formatNumber', () => {
  it.each([
    [0.123456789, '0.12'],
    ['1.50', '1.5'],
    [0.004, '<0.01'],
    [-0.004, '>-0.01'],
    [0.01, '0.01'],
    [0, '0'],
    [32, '32'],
    [Infinity, 'Infinity'],
    ['', ''],
  ])('shows %s as %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });

  it('keeps the unit of a size string', () => {
    expect(formatNumberWithUnit('15.66360855102539g')).toBe('15.66g');
    expect(formatNumberWithUnit('256m')).toBe('256m');
    expect(formatNumberWithUnit('')).toBe('');
  });
});
