import {
  DownloadPopupBlockedError,
  convertToUUID,
  cssLengthToPx,
  filterOutEmpty,
  filterOutNullAndUndefined,
  initiateDownload,
  omitNullAndUndefinedFields,
} from './index';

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
  const DOWNLOAD_URL = 'https://proxy.example.com/v1/archives?path=a';
  let clicked: Array<HTMLAnchorElement>;

  beforeEach(() => {
    clicked = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('clicks a hidden download link and leaves the name to the server', () => {
    initiateDownload(DOWNLOAD_URL);

    expect(clicked.map((link) => [link.href, link.download])).toEqual([
      [DOWNLOAD_URL, ''],
    ]);
    expect(clicked[0].hasAttribute('download')).toBe(true);
    // The address carries a token, so it does not stay in the page.
    expect(document.querySelector('a[download]')).toBeNull();
  });

  it('opens a new window on iOS Safari', () => {
    vi.stubGlobal('iOSSafari', true);
    const openMock = vi.fn().mockReturnValue({});
    vi.stubGlobal('open', openMock);

    initiateDownload(DOWNLOAD_URL);

    expect(openMock).toHaveBeenCalledWith(DOWNLOAD_URL, '_blank');
    expect(clicked).toHaveLength(0);
  });

  it('reports a blocked pop-up on iOS Safari without the address', () => {
    vi.stubGlobal('iOSSafari', true);
    vi.stubGlobal('open', vi.fn().mockReturnValue(null));

    let error: unknown;
    try {
      initiateDownload(DOWNLOAD_URL);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(DownloadPopupBlockedError);
    expect(JSON.stringify(error)).not.toContain('proxy.example.com');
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
