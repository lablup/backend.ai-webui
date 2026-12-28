/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAILogger } from 'backend.ai-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Read and clear the sToken URL query parameter using nuqs.
 *
 * The `STokenLoginBoundary` component (Epic FR-2616) intentionally does not
 * read from `window.location` on its own — callers must source `sToken` via
 * nuqs and pass it as a prop. This hook centralizes that lookup so the two
 * call sites (LoginView route wrapper, EduAppLauncher route wrapper) and any
 * future token URL entry point share the same canonical-vs-deprecated
 * handling.
 *
 * Resolution:
 *   1. `?sToken=...` (canonical key) takes precedence.
 *   2. `?stoken=...` (deprecated lowercase alias) is accepted as a fallback.
 *      A single deprecation warning is logged per hook instance when only
 *      `stoken` is present.
 *
 * The returned setter writes the canonical `sToken` key and always nulls
 * the deprecated `stoken` fallback. Passing `null` therefore clears both
 * keys (the common case, called from `STokenLoginBoundary`'s `onSuccess`
 * to strip the token from the URL); passing a non-null value overwrites
 * the canonical key while still erasing the lowercase alias, which keeps
 * `stoken`-only query strings from lingering alongside the canonical form.
 */

export const useSToken = (): [
  string | null,
  (next: string | null) => Promise<URLSearchParams>,
] => {
  'use memo';
  const { logger } = useBAILogger();
  const [sToken, setSToken] = useQueryState('sToken', parseAsString);
  const [stoken, setStoken] = useQueryState('stoken', parseAsString);
  const hasWarnedRef = useRef(false);

  const logDeprecationIfNeeded = useEffectEvent(() => {
    if (stoken && !sToken && !hasWarnedRef.current) {
      hasWarnedRef.current = true;
      logger.warn(
        'Query parameter `stoken` (lowercase) is deprecated; use `sToken`.',
      );
    }
  });

  useEffect(() => {
    logDeprecationIfNeeded();
  }, [sToken, stoken]);

  // React Compiler ('use memo') memoizes the returned tuple; no manual
  // useCallback wrapper is required. Callers typically pass `null` after a
  // successful login to strip the token from the URL.
  const clear = async (next: string | null) => {
    await setSToken(next);
    return setStoken(null);
  };

  const effective = sToken ?? stoken;
  return [effective, clear];
};

const HISTORY_STATE_KEY = 'baiSTokenFingerprint';
// On http pages only (ADR 0065): this tab's copy of the token, and the
// fingerprint of the browser's last sToken login, which a logout or a login with
// a password clears.
const TOKEN_COPY_KEY = 'backendaiwebui.launcher_stoken';
const LAST_LOGIN_KEY = 'backendaiwebui.login.stoken_fingerprint';

// FNV-1a: a short fingerprint, so history.state never holds the token itself.
const fingerprint = (token: string) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < token.length; i++) {
    hash = Math.imul(hash ^ token.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(16);
};

const readSTokenCookie = () => {
  const value = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith('sToken='))
    ?.slice('sToken='.length);
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
};

// A full or blocked storage must not stop the login; only a reload then has no
// token. Opening a blocked storage throws too, so it happens inside the `try`.
const writeQuietly = (
  openStorage: () => Storage,
  key: string,
  value: string,
) => {
  try {
    const storage = openStorage();
    // First, so a write that fails leaves no older value.
    storage.removeItem(key);
    storage.setItem(key, value);
  } catch {
    return;
  }
};

/** Called after a successful sToken login; an http page cannot store the login cookie. */
export const recordSTokenLogin = (sToken: string) => {
  if (window.location.protocol !== 'http:') return;
  writeQuietly(() => localStorage, LAST_LOGIN_KEY, fingerprint(sToken));
};

const readSTokenCopy = () => {
  try {
    const copy = sessionStorage.getItem(TOKEN_COPY_KEY);
    return copy && fingerprint(copy) === localStorage.getItem(LAST_LOGIN_KEY)
      ? copy
      : null;
  } catch {
    return null;
  }
};

/** Called after a login with a password or an API key and on a logout: the stored token belongs to an earlier login. */
export const forgetSTokenLogin = () => {
  // Same name and path as STokenLoginBoundary sets it with.
  document.cookie = 'sToken=; path=/; max-age=0';
  try {
    localStorage.removeItem(LAST_LOGIN_KEY);
    sessionStorage.removeItem(TOKEN_COPY_KEY);
  } catch {
    return;
  }
};

/**
 * The stored sToken (sessionStorage on http, else the cookie), but only on a
 * reload or Back/Forward of a history entry whose URL carried that same token
 * (marked by `useLauncherSToken`); `null` otherwise.
 */
export const readSTokenOnReload = (): string | null => {
  const navigation = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'reload' && navigation?.type !== 'back_forward') {
    return null;
  }
  const marked = window.history.state?.[HISTORY_STATE_KEY];
  const token = readSTokenCopy() ?? readSTokenCookie();
  return marked && token && fingerprint(token) === marked ? token : null;
};

/**
 * The launcher routes' token (ADR 0057): read once from the URL, or on a reload
 * from the login cookie (sessionStorage on http). Once the URL no longer carries
 * it, the history entry is marked with its fingerprint so a reload of this entry
 * can read it back.
 */
export const useLauncherSToken = (): [
  string | null,
  (next: string | null) => Promise<URLSearchParams>,
] => {
  'use memo';
  const [urlSToken, setSToken] = useSToken();
  const [sToken] = useState(() => urlSToken ?? readSTokenOnReload());
  // Changes on every router navigation, each of which overwrites history.state.
  const { key: locationKey } = useLocation();

  useEffect(() => {
    if (!sToken || urlSToken) return;
    window.history.replaceState(
      { ...window.history.state, [HISTORY_STATE_KEY]: fingerprint(sToken) },
      '',
    );
  }, [sToken, urlSToken, locationKey]);

  useEffect(() => {
    if (!sToken || urlSToken) return;
    if (window.location.protocol !== 'http:') return;
    // Browsers store the boundary's `Secure` cookie on http://localhost.
    if (readSTokenCookie() === sToken) return;
    writeQuietly(() => sessionStorage, TOKEN_COPY_KEY, sToken);
  }, [sToken, urlSToken]);

  return [sToken, setSToken];
};
