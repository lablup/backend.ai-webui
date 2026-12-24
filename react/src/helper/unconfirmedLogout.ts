/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// localStorage, so every tab and a restarted app see it. Not under
// `backendaiwebui.login.`, which the logout itself clears.
const STORAGE_KEY = 'backendaiwebui.unconfirmed_logout';

/**
 * Whether a logout was requested that the server has not confirmed. Its session
 * may still be active, so a page load must not sign in with it by itself.
 */
export const isLogoutUnconfirmed = () =>
  localStorage.getItem(STORAGE_KEY) === '1';

/** Call before the logout request, so an app that quits meanwhile keeps it. */
export const markLogoutUnconfirmed = () => {
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // A full storage must not stop the logout request itself.
  }
};

/** Call once the server confirmed the logout, or after a new sign-in. */
export const clearUnconfirmedLogout = () =>
  localStorage.removeItem(STORAGE_KEY);
