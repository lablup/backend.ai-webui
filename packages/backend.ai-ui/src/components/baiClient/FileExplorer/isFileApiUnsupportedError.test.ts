import { isFileApiUnsupportedError } from './hooks';

describe('isFileApiUnsupportedError', () => {
  it('is true for a route-not-found 404', () => {
    expect(
      isFileApiUnsupportedError({
        statusCode: 404,
        error_code: 'route_dispatch_not-found',
      }),
    ).toBe(true);
  });

  it('is false for a missing-folder 404', () => {
    expect(
      isFileApiUnsupportedError({
        statusCode: 404,
        error_code: 'vfolder_get_not-found',
      }),
    ).toBe(false);
  });

  it('is false for a 500', () => {
    expect(isFileApiUnsupportedError({ statusCode: 500 })).toBe(false);
  });
});
