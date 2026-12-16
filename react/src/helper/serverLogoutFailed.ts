/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * localStorage key set when a logout could not end the server session. While
 * it is set, page loads open the login panel instead of re-logging in from
 * the cookie; a successful login removes it (#10667).
 */
export const SERVER_LOGOUT_FAILED_KEY = 'backendaiwebui.server-logout-failed';
