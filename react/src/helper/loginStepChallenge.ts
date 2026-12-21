/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

const STEP_TYPES = [
  'password-expired',
  'require-totp-registration',
  'require-totp-authentication',
  'active-login-session-exists',
];

/**
 * The challenge the login screen keeps after a login error. A step carries a
 * new one. A wrong code leaves the challenge usable (the server keeps it), so a
 * redirect login retries the code without starting over. Any other error keeps
 * what is held.
 */
export function challengeAfterLoginError(
  errorType: string,
  data: { challenge?: string },
  held: string | null,
): string | null {
  return STEP_TYPES.includes(errorType) ? (data.challenge ?? null) : held;
}
