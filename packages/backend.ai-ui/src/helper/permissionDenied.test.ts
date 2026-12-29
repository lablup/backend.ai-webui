/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  PermissionDeniedError,
  isPermissionDenied,
  isPermissionDeniedCode,
  thrownPermissionDeniedCode,
} from './permissionDenied';
import { describe, expect, it } from 'vitest';

const denied = (code: string) => ({
  path: ['adminUsersV2'],
  extensions: { code },
});

describe('isPermissionDenied', () => {
  it('matches the RBAC, admin-only and v2 forbidden codes only', () => {
    expect(isPermissionDenied([denied('permission_access_forbidden')])).toBe(
      true,
    );
    expect(isPermissionDenied([denied('user_auth_forbidden')])).toBe(true);
    expect(isPermissionDenied([denied('session_search_forbidden')])).toBe(true);
    expect(isPermissionDenied([denied('session_search_unauthorized')])).toBe(
      false,
    );
    expect(isPermissionDenied([denied('internal_server_error')])).toBe(false);
    expect(isPermissionDenied([{ message: 'boom' }])).toBe(false);
    expect(isPermissionDenied(null)).toBe(false);
  });
});

describe('thrownPermissionDeniedCode', () => {
  it('reads a whole-request denial and never a 401', () => {
    expect(
      thrownPermissionDeniedCode({
        isError: true,
        error_code: 'user_auth_forbidden',
        statusCode: 400,
      }),
    ).toBe('user_auth_forbidden');
    expect(thrownPermissionDeniedCode({ isError: true, statusCode: 403 })).toBe(
      'forbidden',
    );
    expect(
      thrownPermissionDeniedCode({
        isError: true,
        error_code: 'user_auth_forbidden',
        statusCode: 401,
      }),
    ).toBeNull();
    expect(
      thrownPermissionDeniedCode({
        name: 'AuthorizationError',
        statusCode: 403,
      }),
    ).toBeNull();
    expect(thrownPermissionDeniedCode(new Error('boom'))).toBeNull();
    expect(
      thrownPermissionDeniedCode(
        new PermissionDeniedError('user_auth_forbidden'),
      ),
    ).toBe('user_auth_forbidden');
  });
});

describe('a denial on every path', () => {
  const code = 'image_read_forbidden';

  it.each([
    [
      'a GraphQL error',
      { source: { errors: [{ extensions: { code } }] } },
      code,
    ],
    [
      'a REST error',
      { isError: true, statusCode: 403, error_code: code },
      code,
    ],
    ['a 403 without a code', { isError: true, statusCode: 403 }, 'forbidden'],
    ['a 401', { isError: true, statusCode: 401, error_code: code }, null],
  ])('reads %s', (_name, error, expected) => {
    expect(thrownPermissionDeniedCode(error)).toBe(expected);
  });

  it('reads the same code among the errors of a field', () => {
    expect(isPermissionDenied([{ extensions: { code } }])).toBe(true);
    expect(isPermissionDeniedCode(code)).toBe(true);
    expect(isPermissionDeniedCode(undefined)).toBe(false);
  });
});
