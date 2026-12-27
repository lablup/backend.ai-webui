import { setMaxDecimalPlaces } from './formatNumber';
import {
  DownloadFailedError,
  GBToBytes,
  bytesToGB,
  subNumberWithUnits,
  toFixedWithTypeValidation,
  addNumberWithUnits,
  compareNumberWithUnits,
  convertToBinaryUnit,
  convertToUUID,
  cssLengthToPx,
  convertToDecimalUnit,
  filterOutEmpty,
  filterOutNullAndUndefined,
  DOWNLOAD_PROBE_TIMEOUT_MS,
  initiateDownload,
  omitNullAndUndefinedFields,
  parseValueWithUnit,
  toFixedFloorWithoutTrailingZeros,
  formatBinarySizeExactly,
} from './index';

describe('parseUnit', () => {
  test('parses a number with a unit', () => {
    expect(parseValueWithUnit('123k')).toEqual([123, 'k']);
    expect(parseValueWithUnit('45.67 g')).toEqual([45.67, 'g']);
  });

  test('parses a number without a unit', () => {
    expect(parseValueWithUnit('123')).toEqual([123, '']);
    expect(parseValueWithUnit('45.67')).toEqual([45.67, '']);
  });

  test('handles invalid input gracefully', () => {
    expect(parseValueWithUnit('abc')).toEqual([NaN, undefined]);
    expect(parseValueWithUnit('')).toEqual([NaN, undefined]);
  });

  test('handles edge cases', () => {
    expect(parseValueWithUnit('0')).toEqual([0, '']);
    expect(parseValueWithUnit('.5g')).toEqual([0.5, 'g']);
    expect(parseValueWithUnit('.5 g')).toEqual([0.5, 'g']);
  });
});

describe('surrounding whitespace', () => {
  test.each([' 64m ', ' 64m', '64m ', '\t64m\n', '\u00a064m\u3000'])(
    'reads %j as 64m',
    (input) => {
      expect(parseValueWithUnit(input)).toEqual([64, 'm']);
      expect(convertToBinaryUnit(input, 'auto')).toEqual(
        convertToBinaryUnit('64m', 'auto'),
      );
      expect(compareNumberWithUnits(input, '64m')).toBe(0);
    },
  );
});

describe('convertBinarySizeUnit', () => {
  it('should convert size using binary (1024) base with default fixed value', () => {
    const sizeWithUnit = '1k';
    const result = convertToBinaryUnit(sizeWithUnit, '');
    expect(result).toMatchObject({
      number: 1024,
      numberFixed: '1024',
      unit: '',
      value: '1024',
      displayValue: '1024 BiB',
    });
  });

  it('should convert binary size with fixed value of 0', () => {
    const sizeWithUnit = '1K';
    const fixed = 0;
    const result = convertToBinaryUnit(sizeWithUnit, '', fixed);
    expect(result).toMatchObject({
      number: 1024,
      numberFixed: '1024',
      unit: '',
      displayValue: '1024 BiB',
      value: '1024',
    });
  });

  it('should handle lowercase unit input and convert to uppercase in result', () => {
    const sizeWithUnit = '1m';
    const targetSizeUnit = 'k';
    const result = convertToBinaryUnit(sizeWithUnit, targetSizeUnit);
    expect(result).toMatchObject({
      number: 1024,
      numberFixed: '1024',
      unit: 'k',
      displayValue: '1024 KiB',
      value: '1024k',
    });
  });

  it('should convert from peta to tera bytes correctly', () => {
    const sizeWithUnit = '1P';
    const targetSizeUnit = 't';
    const result = convertToBinaryUnit(sizeWithUnit, targetSizeUnit);
    expect(result).toMatchObject({
      number: 1024,
      numberFixed: '1024',
      unit: 't',
      displayValue: '1024 TiB',
    });
  });

  it('should throw an error for invalid size format', () => {
    const sizeWithUnit = 'invalid';
    expect(() => convertToBinaryUnit(sizeWithUnit, '')).toThrow(
      'Invalid size format',
    );
  });

  it('should return undefined for undefined input', () => {
    const sizeWithUnit = undefined;
    const result = convertToBinaryUnit(sizeWithUnit, '');
    expect(result).toBeUndefined();
  });

  it('should handle zero input correctly', () => {
    const result = convertToBinaryUnit('0g', '');
    expect(result?.number).toBe(0);
    expect(result?.unit).toBe('');
  });
  describe('auto unit selection', () => {
    it('should automatically select appropriate binary units', () => {
      expect(convertToBinaryUnit('1024', 'auto')).toMatchObject({
        number: 1,
        numberFixed: '1',
        unit: 'k',
        value: '1k',
        displayValue: '1 KiB',
      });

      expect(convertToBinaryUnit('1048576', 'auto')).toMatchObject({
        number: 1,
        numberFixed: '1',
        unit: 'm',
        value: '1m',
        displayValue: '1 MiB',
      });

      expect(convertToBinaryUnit('1073741824', 'auto')).toMatchObject({
        number: 1,
        numberFixed: '1',
        unit: 'g',
        value: '1g',
        displayValue: '1 GiB',
      });
    });

    it('should handle small values correctly', () => {
      expect(convertToBinaryUnit('900', 'auto')).toMatchObject({
        number: 900,
        numberFixed: '900',
        unit: '',
        displayValue: '900 BiB',
      });
    });

    it('should handle fractional values correctly', () => {
      expect(convertToBinaryUnit('1536', 'auto')).toMatchObject({
        number: 1.5,
        numberFixed: '1.5',
        unit: 'k',
        displayValue: '1.5 KiB',
      });
    });
  });
});

describe('convertDecimalSizeUnit', () => {
  it('should convert size using decimal (1000) base with default fixed value', () => {
    const sizeWithUnit = '1k';
    const result = convertToDecimalUnit(sizeWithUnit, '');
    expect(result).toEqual({
      number: 1000,
      numberFixed: '1000',
      unit: '',
      displayUnit: 'B',
      value: '1000',
      displayValue: '1000 B',
    });
  });

  it('should convert decimal size with fixed value of 0', () => {
    const sizeWithUnit = '1k';
    const fixed = 0;
    const result = convertToDecimalUnit(sizeWithUnit, '', fixed);
    expect(result).toEqual({
      number: 1000,
      numberFixed: '1000',
      unit: '',
      displayUnit: 'B',
      value: '1000',
      displayValue: '1000 B',
    });
  });

  it('should handle lowercase unit input and convert to uppercase in result', () => {
    const sizeWithUnit = '1m';
    const targetSizeUnit = 'k';
    const result = convertToDecimalUnit(sizeWithUnit, targetSizeUnit);
    expect(result).toEqual({
      number: 1000,
      numberFixed: '1000',
      unit: 'k',
      displayUnit: 'KB',
      value: '1000k',
      displayValue: '1000 KB',
    });
  });

  it('should convert from peta to tera bytes correctly', () => {
    const sizeWithUnit = '1P';
    const targetSizeUnit = 't';
    const result = convertToDecimalUnit(sizeWithUnit, targetSizeUnit);
    expect(result).toEqual({
      number: 1000,
      numberFixed: '1000',
      unit: 't',
      displayUnit: 'TB',
      value: '1000t',
      displayValue: '1000 TB',
    });
  });

  it('should throw an error for invalid size format', () => {
    const sizeWithUnit = 'invalid';
    expect(() => convertToDecimalUnit(sizeWithUnit, '')).toThrow(
      'Invalid size format',
    );
  });

  it('should return undefined for undefined input', () => {
    const sizeWithUnit = undefined;
    const result = convertToDecimalUnit(sizeWithUnit, '');
    expect(result).toBeUndefined();
  });

  it('should handle zero input correctly', () => {
    const result = convertToDecimalUnit('0g', '');
    expect(result?.number).toBe(0);
    expect(result?.unit).toBe('');
  });

  it('should handle fractional numbers correctly', () => {
    const result = convertToDecimalUnit('0.5g', 'm');
    expect(result?.number).toBe(500);
    expect(result?.unit).toBe('m');
  });
});

describe('size unit notation', () => {
  test.each(['64mib', '64mb', '64MiB', '64mi', '64 MB'])(
    'reads %s as 64m',
    (input) => {
      expect(convertToBinaryUnit(input, '')).toEqual(
        convertToBinaryUnit('64m', ''),
      );
    },
  );

  test.each(['64b', '64B'])('reads %s as bytes', (input) => {
    expect(convertToBinaryUnit(input, '')?.number).toBe(64);
  });

  test.each(['64%', 'abc', '64mm', '64bb', '64bi'])(
    'still rejects %s',
    (input) => {
      expect(() => convertToBinaryUnit(input, '')).toThrow(
        'Invalid size format',
      );
    },
  );
});

describe('toFixedFloorWithoutTrailingZeros', () => {
  it('should return the number with trailing zeros', () => {
    expect(toFixedFloorWithoutTrailingZeros(1.1, 2)).toEqual('1.1');
    expect(toFixedFloorWithoutTrailingZeros(1.01, 2)).toEqual('1.01');
    expect(toFixedFloorWithoutTrailingZeros(1.001, 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros(1.0001, 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros(1.0010001, 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros(1.0010001, 3)).toEqual('1.001');
    expect(toFixedFloorWithoutTrailingZeros(1.0010001, 4)).toEqual('1.001');
    expect(toFixedFloorWithoutTrailingZeros(1.006, 2)).toEqual('1.01');
    expect(toFixedFloorWithoutTrailingZeros(1.097, 2)).toEqual('1.1');
  });

  it('should work incase of string type input', () => {
    expect(toFixedFloorWithoutTrailingZeros('1.1', 2)).toEqual('1.1');
    expect(toFixedFloorWithoutTrailingZeros('1.01', 2)).toEqual('1.01');
    expect(toFixedFloorWithoutTrailingZeros('1.001', 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros('1.0001', 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros('1.0010001', 2)).toEqual('1');
    expect(toFixedFloorWithoutTrailingZeros('1.0010001', 3)).toEqual('1.001');
    expect(toFixedFloorWithoutTrailingZeros('1.0010001', 4)).toEqual('1.001');
    expect(toFixedFloorWithoutTrailingZeros('1.006', 2)).toEqual('1.01');
    expect(toFixedFloorWithoutTrailingZeros('1.097', 2)).toEqual('1.1');
  });
});

describe('compareNumberWithUnits', () => {
  it('should return 0 if both sizes are 0', () => {
    expect(compareNumberWithUnits('0', '0')).toBe(0);
  });

  it('should return a negative number if size1 is smaller than size2', () => {
    expect(compareNumberWithUnits('256m', '9007199254740991')).toBeLessThan(0);
  });

  it('should return a positive number if size1 is larger than size2', () => {
    expect(compareNumberWithUnits('9007199254740991', '256m')).toBeGreaterThan(
      0,
    );
  });

  it('should return the correct value when comparing sizes with the same unit', () => {
    expect(compareNumberWithUnits('1k', '1024')).toBe(0);
    expect(compareNumberWithUnits('2m', '2048k')).toBe(0);
    expect(compareNumberWithUnits('3g', '3072m')).toBe(0);
    expect(compareNumberWithUnits('4t', '4096g')).toBe(0);
  });

  it('should return the correct value when comparing sizes with different units', () => {
    expect(compareNumberWithUnits('1k', '1m')).toBeLessThan(0);
    expect(compareNumberWithUnits('1m', '1g')).toBeLessThan(0);
    expect(compareNumberWithUnits('1g', '1t')).toBeLessThan(0);
    expect(compareNumberWithUnits('1t', '1p')).toBeLessThan(0);
  });
});

describe('addNumberWithUnits', () => {
  it('should add two sizes with the same unit', () => {
    expect(addNumberWithUnits('1k', '2k', 'k')).toBe('3k');
    expect(addNumberWithUnits('1m', '2m', 'm')).toBe('3m');
    expect(addNumberWithUnits('1g', '2g', 'g')).toBe('3g');
    expect(addNumberWithUnits('1t', '2t', 't')).toBe('3t');
  });

  it('should add two sizes with the same unit (targetUnit is `m` default Unit)', () => {
    expect(addNumberWithUnits('1g', '2g')).toBe('3072m');
    expect(addNumberWithUnits('1t', '2t')).toBe('3145728m');
  });

  it('should add two sizes with different units', () => {
    expect(addNumberWithUnits('1k', '1m', 'k')).toBe('1025k');
    expect(addNumberWithUnits('1m', '1g', 'm')).toBe('1025m');
    expect(addNumberWithUnits('1g', '1t', 'g')).toBe('1025g');
    expect(addNumberWithUnits('1t', '1p', 't')).toBe('1025t');
  });

  it('should produce the same result even when there is a space between the number and unit', () => {
    expect(addNumberWithUnits('1 k', '1m', 'k')).toBe('1025k');
    expect(addNumberWithUnits('1m', '1 g', 'm')).toBe('1025m');
    expect(addNumberWithUnits('1 g', '1 t', 'g')).toBe('1025g');
    expect(addNumberWithUnits('1 t', '1p', 't')).toBe('1025t');
  });

  it('should handle zero values', () => {
    const result = addNumberWithUnits('0m', '5m');
    expect(result).toBe('5m');
  });
});

describe('convertDecimalSizeUnit auto unit selection', () => {
  it('should automatically select appropriate decimal units', () => {
    expect(convertToDecimalUnit('1000', 'auto')).toEqual({
      number: 1,
      numberFixed: '1',
      unit: 'k',
      displayUnit: 'KB',
      value: '1k',
      displayValue: '1 KB',
    });

    expect(convertToDecimalUnit('1000000', 'auto')).toEqual({
      number: 1,
      numberFixed: '1',
      unit: 'm',
      displayUnit: 'MB',
      value: '1m',
      displayValue: '1 MB',
    });

    expect(convertToDecimalUnit('1000000000', 'auto')).toEqual({
      number: 1,
      numberFixed: '1',
      unit: 'g',
      displayUnit: 'GB',
      value: '1g',
      displayValue: '1 GB',
    });
  });

  it('should handle small values correctly', () => {
    expect(convertToDecimalUnit('900', 'auto')).toEqual({
      number: 900,
      numberFixed: '900',
      unit: '',
      displayUnit: 'B',
      value: '900',
      displayValue: '900 B',
    });
  });

  it('should handle fractional values correctly', () => {
    expect(convertToDecimalUnit('1500', 'auto')).toEqual({
      number: 1.5,
      numberFixed: '1.5',
      unit: 'k',
      displayUnit: 'KB',
      value: '1.5k',
      displayValue: '1.5 KB',
    });
  });
});

describe('GBToBytes', () => {
  it('should convert GB to bytes correctly', () => {
    expect(GBToBytes(1)).toBe(1000000000); // 1 GB = 10^9 bytes
    expect(GBToBytes(2)).toBe(2000000000);
    expect(GBToBytes(0.5)).toBe(500000000);
  });

  it('should handle 0 value', () => {
    expect(GBToBytes(0)).toBe(0);
  });

  it('should use default value of 0 when no argument provided', () => {
    expect(GBToBytes()).toBe(0);
  });

  it('should round the result', () => {
    expect(GBToBytes(1.5555555)).toBe(1555555500);
  });

  it('should handle negative values', () => {
    expect(GBToBytes(-1)).toBe(-1000000000);
  });
});

describe('bytesToGB', () => {
  it('should convert bytes to GB correctly', () => {
    expect(bytesToGB(1000000000)).toBe('1.00'); // 1 GB
    expect(bytesToGB(2000000000)).toBe('2.00'); // 2 GB
    expect(bytesToGB(500000000)).toBe('0.50'); // 0.5 GB
  });

  it('should handle null value', () => {
    expect(bytesToGB(null as any)).toBe('-');
  });

  it('should handle undefined value', () => {
    expect(bytesToGB(undefined as any)).toBe('-');
  });

  it('should handle 0 value', () => {
    expect(bytesToGB(0)).toBe(0);
  });

  it('should use custom decimal points', () => {
    expect(bytesToGB(1500000000, 0)).toBe('2'); // Rounded to 0 decimals
    expect(bytesToGB(1500000000, 1)).toBe('1.5'); // 1 decimal
    expect(bytesToGB(1500000000, 3)).toBe('1.500'); // 3 decimals
  });

  it('should use custom null string', () => {
    expect(bytesToGB(null as any, 2, 'N/A')).toBe('N/A');
    expect(bytesToGB(undefined as any, 2, 'unknown')).toBe('unknown');
  });

  it('should handle large values', () => {
    expect(bytesToGB(1000000000000, 2)).toBe('1000.00'); // 1000 GB = 1 TB
  });
});

describe('toFixedWithTypeValidation', () => {
  it('should return fixed decimal when input is valid number', () => {
    expect(toFixedWithTypeValidation(1.2345, 2)).toBe('1.23');
    expect(toFixedWithTypeValidation(10, 0)).toBe('10');
    expect(toFixedWithTypeValidation(0.123, 1)).toBe('0.1');
  });

  it('should return "NaN" when input is null', () => {
    expect(toFixedWithTypeValidation(null as any, 2)).toBe('NaN');
  });

  it('should return "NaN" when input is undefined', () => {
    expect(toFixedWithTypeValidation(undefined as any, 2)).toBe('NaN');
  });

  it('should handle zero value', () => {
    expect(toFixedWithTypeValidation(0, 2)).toBe('0.00');
  });

  it('should handle negative numbers', () => {
    expect(toFixedWithTypeValidation(-5.678, 2)).toBe('-5.68');
  });

  it('should handle string numbers', () => {
    expect(toFixedWithTypeValidation('3.14159', 2)).toBe('3.14');
    expect(toFixedWithTypeValidation('10', 1)).toBe('10.0');
  });
});

describe('subNumberWithUnits', () => {
  it('should subtract two numbers with same units and return in default unit (m)', () => {
    const result = subNumberWithUnits('5m', '2m');
    expect(result).toBe('3m');
  });

  it('should subtract numbers with different units and convert to default unit', () => {
    const result = subNumberWithUnits('2g', '512m');
    // 2g - 512m = 2048m - 512m = 1536m
    expect(result).toBe('1536m');
  });

  it('should support custom target unit', () => {
    const result = subNumberWithUnits('5g', '2g', 'g');
    expect(result).toBe('3g');
  });

  it('should handle zero values', () => {
    const result = subNumberWithUnits('5m', '0m');
    expect(result).toBe('5m');
  });

  it('should handle negative results', () => {
    const result = subNumberWithUnits('2g', '5g', 'g');
    expect(result).toBe('-3g');
  });
});

describe('filterOutEmpty', () => {
  it('should filter out undefined, null, empty string, false, empty array, and empty object', () => {
    const input = [undefined, null, '', false, [], {}, 'item1', 'item2'];
    const output = filterOutEmpty(input);
    expect(output).toEqual(['item1', 'item2']);
  });

  it('should return an empty array when all items are empty', () => {
    const input = [undefined, null, '', false, [], {}];
    const output = filterOutEmpty(input);
    expect(output).toEqual([]);
  });

  it('should return the same array when no items are empty', () => {
    const input = ['item1', 'item2', 'item3'];
    const output = filterOutEmpty(input);
    expect(output).toEqual(['item1', 'item2', 'item3']);
  });
});

describe('filterOutNullAndUndefined', () => {
  it('should filter out null and undefined values from array', () => {
    const input = [{ id: 1 }, null, { id: 2 }, undefined, { id: 3 }];
    const output = filterOutNullAndUndefined(input);
    expect(output).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
  });

  it('should return empty array when input is null or undefined', () => {
    expect(filterOutNullAndUndefined(null)).toEqual([]);
    expect(filterOutNullAndUndefined(undefined)).toEqual([]);
  });

  it('should return empty array when all items are null or undefined', () => {
    const input = [null, undefined, null, undefined];
    const output = filterOutNullAndUndefined(input);
    expect(output).toEqual([]);
  });

  it('should return the same array when no items are null or undefined', () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const output = filterOutNullAndUndefined(input);
    expect(output).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
  });
});

describe('omitNullAndUndefinedFields', () => {
  it('should omit null and undefined fields from object', () => {
    const input = {
      name: 'test',
      value: null,
      count: 10,
      description: undefined,
      active: true,
    };
    const output = omitNullAndUndefinedFields(input);
    expect(output).toEqual({
      name: 'test',
      count: 10,
      active: true,
    });
  });

  it('should return empty object when all fields are null or undefined', () => {
    const input = {
      value: null,
      description: undefined,
    };
    const output = omitNullAndUndefinedFields(input);
    expect(output).toEqual({});
  });

  it('should return the same object when no fields are null or undefined', () => {
    const input = {
      name: 'test',
      count: 10,
      active: true,
    };
    const output = omitNullAndUndefinedFields(input);
    expect(output).toEqual({
      name: 'test',
      count: 10,
      active: true,
    });
  });

  it('should handle empty object', () => {
    const input = {};
    const output = omitNullAndUndefinedFields(input);
    expect(output).toEqual({});
  });
});

describe('initiateDownload', () => {
  const DOWNLOAD_URL = 'http://10.0.0.1:6021/download?token=jwt';
  let clickSpy: ReturnType<typeof vi.spyOn>;

  const okResponse = () => ({
    ok: true,
    status: 200,
    body: { cancel: vi.fn().mockResolvedValue(undefined) },
  });

  beforeEach(() => {
    clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('probes the URL and then clicks a hidden download link', async () => {
    const response = okResponse();
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);

    await initiateDownload(DOWNLOAD_URL, 'notes.txt');

    expect(fetchMock).toHaveBeenCalledWith(DOWNLOAD_URL, {
      signal: expect.any(AbortSignal),
    });
    expect(clickSpy).toHaveBeenCalledTimes(1);
    // The probe wanted the status line only, so the body is dropped rather
    // than streaming the file a second time.
    expect(response.body.cancel).toHaveBeenCalled();
    expect(document.querySelector('a[download]')).toBeNull();
  });

  it('reports an unreachable proxy instead of starting a download', async () => {
    const cause = new TypeError('Failed to fetch');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(cause));

    const error = await initiateDownload(DOWNLOAD_URL, 'notes.txt').catch(
      (e) => e,
    );

    expect(error).toBeInstanceOf(DownloadFailedError);
    expect(error.reason).toBe('unreachable');
    expect(error.origin).toBe('http://10.0.0.1:6021');
    expect(error.originalError).toBe(cause);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('gives up on a proxy that never answers', async () => {
    vi.useFakeTimers();
    try {
      const fetchMock = vi.fn(
        (_url: string, { signal }: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () =>
              reject(
                new DOMException('The operation was aborted.', 'AbortError'),
              ),
            );
          }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const pending = initiateDownload(DOWNLOAD_URL, 'notes.txt').catch(
        (e) => e,
      );
      await vi.advanceTimersByTimeAsync(DOWNLOAD_PROBE_TIMEOUT_MS - 1);
      expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);

      const error = await pending;
      expect(error).toBeInstanceOf(DownloadFailedError);
      expect(error.reason).toBe('unreachable');
      expect(error.originalError).toBeInstanceOf(DOMException);
      expect(clickSpy).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('reports the status when the proxy refuses the token', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 403, body: null }),
    );

    const error = await initiateDownload(DOWNLOAD_URL, 'notes.txt').catch(
      (e) => e,
    );

    expect(error).toBeInstanceOf(DownloadFailedError);
    expect(error.reason).toBe('rejected');
    expect(error.status).toBe(403);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('reports a blocked pop-up on iOS Safari', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse()));
    vi.stubGlobal('iOSSafari', true);
    const openMock = vi.fn().mockReturnValue(null);
    vi.stubGlobal('open', openMock);

    const error = await initiateDownload(DOWNLOAD_URL, 'notes.txt').catch(
      (e) => e,
    );

    expect(error).toBeInstanceOf(DownloadFailedError);
    expect(error.reason).toBe('popup-blocked');
    expect(openMock).toHaveBeenCalledWith(DOWNLOAD_URL, '_blank');
    expect(clickSpy).not.toHaveBeenCalled();
  });
});

describe('convertToUUID', () => {
  test('returns a dashed uuid unchanged', () => {
    expect(convertToUUID('01234567-89ab-cdef-0123-456789abcdef')).toBe(
      '01234567-89ab-cdef-0123-456789abcdef',
    );
  });

  test('reformats a 32-hex id into a dashed uuid', () => {
    expect(convertToUUID('0123456789abcdef0123456789abcdef')).toBe(
      '01234567-89ab-cdef-0123-456789abcdef',
    );
  });

  test('leaves a non-uuid string alone', () => {
    expect(convertToUUID('not-a-uuid')).toBe('not-a-uuid');
  });
});

describe('cssLengthToPx', () => {
  it('reads px as is and rem against the root font size', () => {
    expect(cssLengthToPx('8px')).toBe(8);
    document.documentElement.style.fontSize = '16px';
    expect(cssLengthToPx('0.5rem')).toBe(8);
    document.documentElement.style.fontSize = '';
  });
});

describe('formatBinarySizeExactly', () => {
  it.each([
    [67108864, '64', 'MiB'],
    [1073741824, '1', 'GiB'],
    [1610612736, '1.5', 'GiB'],
    [268435456, '0.25', 'GiB'],
    ['64m', '64', 'MiB'],
    // Two decimals of a KiB hold any multiple of 256 bytes.
    [100000000, '97656.25', 'KiB'],
    [100000001, '100000001', 'BiB'],
    [0, '0', 'BiB'],
    ['1152921504606846976', '1', 'EiB'],
    ['1152921504606846977', '1152921504606846977', 'BiB'],
    ['1180591620717411303424', '1024', 'EiB'],
    // 1.01 GiB is not a whole number of bytes; its neighbours need KiB.
    [1.25 * 1024 ** 3, '1.25', 'GiB'],
    [1024 ** 3 + 1024 ** 3 / 8, '1152', 'MiB'],
  ])('states %s as %s %s', (size, number, unit) => {
    expect(formatBinarySizeExactly(size)).toEqual({ number, unit });
  });

  it('does not round when the screen shows fewer decimals', () => {
    setMaxDecimalPlaces(1);
    expect(formatBinarySizeExactly(1.25 * 1024 ** 3).number).toBe('1.25');
    setMaxDecimalPlaces(undefined);
  });
});
