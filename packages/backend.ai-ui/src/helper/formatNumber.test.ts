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

describe('formatNumber with a rounding direction', () => {
  it.each([
    [15.6658, 'floor', '15.66'],
    [15.6612, 'ceil', '15.67'],
    [1.1, 'floor', '1.1'],
    [1.1, 'ceil', '1.1'],
    [2.3, 'floor', '2.3'],
    [2.3, 'ceil', '2.3'],
    [0.57, 'floor', '0.57'],
    [0.07, 'ceil', '0.07'],
    [0.004, 'ceil', '0.01'],
    [0.004, 'floor', '<0.01'],
    [0, 'ceil', '0'],
  ] as const)('shows %s by %s as %s', (value, rounding, expected) => {
    expect(formatNumber(value, { rounding })).toBe(expected);
  });
});
