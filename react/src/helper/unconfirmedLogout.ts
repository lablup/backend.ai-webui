/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// One key per server, in localStorage, so every tab and a restarted app see it.
// Not under `backendaiwebui.login.`, which the logout itself clears.
const keyOf = (endpoint: string) =>
  `backendaiwebui.unconfirmed_logout.${endpoint.trim().replace(/\/+$/, '')}`;

/**
 * Whether a session logout was requested that `endpoint` has not confirmed. Its
 * session may still be active, so the app must not sign in with it by itself.
 */
export const isLogoutUnconfirmed = (endpoint: string) => {
  const isRecordedIn = (getStorage: () => Storage) => {
    try {
      return getStorage().getItem(keyOf(endpoint)) === '1';
    } catch {
      return false;
    }
  };
  return isRecordedIn(() => localStorage) || isRecordedIn(() => sessionStorage);
};

// A full or blocked storage must stop neither the logout nor the sign-in. This
// tab's sessionStorage keeps the record when localStorage cannot.

/** Call before the logout request, so an app that quits meanwhile keeps it. */
export const markLogoutUnconfirmed = (endpoint: string) => {
  try {
    localStorage.setItem(keyOf(endpoint), '1');
  } catch {
    try {
      sessionStorage.setItem(keyOf(endpoint), '1');
    } catch {}
  }
};

/** Call once the server confirmed the logout or a new session sign-in. */
export const clearUnconfirmedLogout = (endpoint: string) => {
  try {
    localStorage.removeItem(keyOf(endpoint));
  } catch {}
  try {
    sessionStorage.removeItem(keyOf(endpoint));
  } catch {}
};
