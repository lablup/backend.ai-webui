/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// The server refuses a longer login check address.
const MAX_LENGTH = 2048;
const APP_LOGIN_PATH = '/api/v2/auth/app-login';

/**
 * The `redirect_to` of `/` as the login may go back to it: the app login check of
 * the API endpoint being signed in to, returned exactly as given; else null.
 */
export function allowedAppLoginReturn(
  value: string | null,
  apiEndpoint: string,
): string | null {
  // eslint-disable-next-line no-control-regex -- control characters are refused
  if (!value || value.length > MAX_LENGTH || /[\s\\\x00-\x1f\x7f]/.test(value))
    return null;
  // Matched on the text: `new URL` resolves `..` and drops an empty userinfo.
  const written = /^https?:\/\/([^/?#]*)([^?#]*)\?[^#]*$/i.exec(value);
  if (!written || written[1].includes('@') || written[2] !== APP_LOGIN_PATH)
    return null;
  try {
    const url = new URL(value);
    const names = Array.from(url.searchParams.keys()).sort().join();
    return url.origin === new URL(apiEndpoint).origin &&
      names === 'host,path,state'
      ? value
      : null;
  } catch {
    return null;
  }
}
