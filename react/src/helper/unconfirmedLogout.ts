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

// A full or blocked storage must stop neither the logout nor the sign-in.
const tryStorage = (write: () => void) => {
  try {
    write();
    return true;
  } catch {
    return false;
  }
};

/** Call before the logout request, so an app that quits meanwhile keeps it. */
export const markLogoutUnconfirmed = (endpoint: string) => {
  const key = keyOf(endpoint);
  // This tab's sessionStorage keeps the record when localStorage cannot.
  if (!tryStorage(() => localStorage.setItem(key, '1'))) {
    tryStorage(() => sessionStorage.setItem(key, '1'));
  }
};

/** Call once the server confirmed the logout or a new session sign-in. */
export const clearUnconfirmedLogout = (endpoint: string) => {
  const key = keyOf(endpoint);
  tryStorage(() => localStorage.removeItem(key));
  tryStorage(() => sessionStorage.removeItem(key));
};
