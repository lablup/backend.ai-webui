/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Super-admin "use as this user" (X-BackendAI-Act-As, BA-6781).
 *
 * The state is tab-scoped: it lives in `sessionStorage`, so it survives reloads
 * in the act-as tab and disappears when the tab closes, while every other tab
 * keeps the super-admin view. The opener hands the target over through a
 * one-time nonce in `localStorage`, so a crafted link alone cannot turn it on.
 */
import { generateUUID } from '../uuid';
import { isActAsSupported } from './actAsSupport';
import { updateDocumentTitle } from './documentTitle';

export interface ActAsTarget {
  userId: string;
  email: string;
  name: string;
  /** Debug mode for this act-as tab only; never written to any app config. */
  debug?: boolean;
}

// index.html's theme-family bootstrap repeats these three names and the target check.
export const ACT_AS_HANDOFF_PARAM = 'actAsHandoff';
const SESSION_KEY = 'backendaiwebui.actAs';
const HANDOFF_KEY_PREFIX = 'backendaiwebui.actAs.handoff.';
const HANDOFF_TTL_MS = 60_000;

interface Handoff {
  target: ActAsTarget;
  createdAt: number;
}

const isActAsTarget = (value: unknown): value is ActAsTarget => {
  const v = value as Partial<ActAsTarget> | null;
  return (
    typeof v?.userId === 'string' &&
    v.userId.length > 0 &&
    typeof v.email === 'string' &&
    typeof v.name === 'string' &&
    (v.debug === undefined || typeof v.debug === 'boolean')
  );
};

const parseJSON = (raw: string | null): unknown => {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const sweepExpiredHandoffs = (now: number) => {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key?.startsWith(HANDOFF_KEY_PREFIX)) continue;
      const handoff = parseJSON(localStorage.getItem(key)) as Handoff | null;
      if (!handoff || now - handoff.createdAt > HANDOFF_TTL_MS) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Storage unavailable: nothing to sweep.
  }
};

// The Electron build serves the app from `file://`, where only the initial
// index.html resolves; `/` would point at the filesystem root.
const appEntryURL = () =>
  new URL(
    globalThis.isElectron ? globalThis.electronInitialHref : '/',
    window.location.href,
  );

// The i18n post-processor reads this on every `t()`, so parse only on change.
let cachedRaw: string | null | undefined;
let cachedTarget: ActAsTarget | null = null;

export const getActAsTarget = (): ActAsTarget | null => {
  if (!isActAsSupported()) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw !== cachedRaw) {
      const value = parseJSON(raw);
      cachedRaw = raw;
      cachedTarget = isActAsTarget(value) ? value : null;
    }
    return cachedTarget;
  } catch {
    return null;
  }
};

/**
 * Debug mode (i18n key markers, raw errors, app-launcher proxy options, error
 * details) is on only in an act-as tab opened with it checked.
 */
export const isActAsDebugMode = (): boolean => getActAsTarget()?.debug === true;

/**
 * Opens a new tab that acts as `target`. Returns false if act-as is not
 * supported, storage is unavailable or the browser blocked the tab.
 */
export const openActAsTab = (target: ActAsTarget): boolean => {
  if (!isActAsSupported()) return false;
  const now = Date.now();
  sweepExpiredHandoffs(now);
  const nonce = generateUUID();
  const key = HANDOFF_KEY_PREFIX + nonce;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ target, createdAt: now } satisfies Handoff),
    );
  } catch {
    return false;
  }
  const url = appEntryURL();
  url.hash = '';
  url.searchParams.set(ACT_AS_HANDOFF_PARAM, nonce);
  // Not `noopener`: with it `window.open` always returns null, so a blocked
  // popup would be indistinguishable from success.
  const tab = window.open(url.href, '_blank');
  if (!tab) {
    try {
      localStorage.removeItem(key);
    } catch {
      // The sweep drops it once it expires.
    }
    return false;
  }
  tab.opener = null;
  return true;
};

/**
 * Run once before the app renders: moves a pending hand-off into this tab's
 * `sessionStorage` and strips the nonce from the URL. While act-as is not
 * supported, it drops the stored target and the hand-off instead.
 */
export const adoptActAsHandoff = () => {
  if (!isActAsSupported()) {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage unavailable: nothing is stored.
    }
  }
  const url = new URL(window.location.href);
  const nonce = url.searchParams.get(ACT_AS_HANDOFF_PARAM);
  if (!nonce) return;
  url.searchParams.delete(ACT_AS_HANDOFF_PARAM);
  window.history.replaceState(window.history.state, '', url.href);
  // index.html captured it with the nonce; later reloads must not carry it.
  if (globalThis.isElectron) globalThis.electronInitialHref = url.href;

  const key = HANDOFF_KEY_PREFIX + nonce;
  try {
    const handoff = parseJSON(localStorage.getItem(key)) as Handoff | null;
    localStorage.removeItem(key);
    if (
      isActAsSupported() &&
      handoff &&
      Date.now() - handoff.createdAt <= HANDOFF_TTL_MS &&
      isActAsTarget(handoff.target)
    ) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(handoff.target));
    }
  } catch {
    // Storage unavailable: the tab opens in the normal view.
  }
};

export const applyActAsTitle = (target: ActAsTarget) => {
  updateDocumentTitle({ actAsName: target.name || target.email });
};

/** Leaves act-as: closes the tab, or falls back to the super-admin view. */
export const exitActAs = () => {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing stored; the reload below still drops the in-memory header.
  }
  window.close();
  // `window.close()` is ignored for tabs the script did not open.
  setTimeout(() => {
    window.location.replace(appEntryURL().href);
  }, 200);
};
