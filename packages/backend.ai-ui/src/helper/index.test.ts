import {
  DownloadFailedError,
  convertToUUID,
  cssLengthToPx,
  filterOutEmpty,
  filterOutNullAndUndefined,
  DOWNLOAD_PROBE_TIMEOUT_MS,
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
