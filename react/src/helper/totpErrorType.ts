/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

export type TotpActivationErrorMessageKey =
  'totp.RegistrationTokenExpired' | 'totp.InvalidTotpCode';

/** The statuses of `login/continue` that say the challenge, not the code, is dead. */
const CHALLENGE_GONE_STATUSES = [400, 404, 409];

/**
 * Tell a dead login challenge apart from a mistyped code: `login/continue`
 * answers 401 for a code that does not verify and 400 for a challenge that is
 * unknown, expired or used.
 */
export const getTotpActivationErrorMessageKey = (
  err: unknown,
): TotpActivationErrorMessageKey => {
  const { statusCode } = (err ?? {}) as { statusCode?: unknown };
  return typeof statusCode === 'number' &&
    CHALLENGE_GONE_STATUSES.includes(statusCode)
    ? 'totp.RegistrationTokenExpired'
    : 'totp.InvalidTotpCode';
};

/** True when the challenge is at fault, so retyping the code is futile. */
export const isTotpRegistrationTokenError = (err: unknown): boolean =>
  getTotpActivationErrorMessageKey(err) === 'totp.RegistrationTokenExpired';
