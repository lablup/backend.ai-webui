/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/** The error codes a field or request the viewer may not read comes back with. */
export const PERMISSION_DENIED_CODES: ReadonlyArray<string> = [
  'permission_access_forbidden',
  'user_auth_forbidden',
];

/** A v2 code is `{domain}_{operation}_{detail}`; `forbidden` as the detail is a denial. */
const isDeniedCode = (code: unknown): code is string =>
  typeof code === 'string' &&
  (PERMISSION_DENIED_CODES.includes(code) || code.endsWith('_forbidden'));

const deniedCodeOf = (error: unknown): string | null => {
  const code = (error as { extensions?: { code?: unknown } } | null)?.extensions
    ?.code;
  return isDeniedCode(code) ? code : null;
};

/** The permission code among a field's errors (`@catch(to: RESULT)`), or null. */
export const permissionDeniedCode = (
  errors: ReadonlyArray<unknown> | null | undefined,
): string | null => {
  for (const error of errors ?? []) {
    const code = deniedCodeOf(error);
    if (code) return code;
  }
  return null;
};

export const isPermissionDenied = (
  errors: ReadonlyArray<unknown> | null | undefined,
): boolean => permissionDeniedCode(errors) !== null;

/** Thrown by a card whose primary field is denied, for its permission boundary. */
export class PermissionDeniedError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(`Permission denied: ${code}`);
    this.name = 'PermissionDeniedError';
    this.code = code;
  }
}

/**
 * The permission code of a thrown error: a card's {@link PermissionDeniedError},
 * a whole-request failure `RelayEnvironment` throws (`{ isError, error_code,
 * statusCode }`), or a Relay "No data returned" error whose `source.errors` hold the code. A 401 is a lost session, never a denial.
 */
export const thrownPermissionDeniedCode = (error: unknown): string | null => {
  if (error instanceof PermissionDeniedError) return error.code;
  if (!error || typeof error !== 'object') return null;
  const { statusCode, error_code, name } = error as {
    statusCode?: unknown;
    error_code?: unknown;
    name?: unknown;
  };
  if (statusCode === 401 || name === 'AuthorizationError') return null;
  if (isDeniedCode(error_code)) return error_code;
  if (statusCode === 403) return 'forbidden';
  // A resolver error answers HTTP 200 with `errors[]` and null data; Relay
  // throws "No data returned" and keeps the response errors on `source`.
  const sourceErrors = (error as { source?: { errors?: unknown } }).source
    ?.errors;
  return permissionDeniedCode(
    Array.isArray(sourceErrors) ? sourceErrors : undefined,
  );
};
