/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BackendModule } from 'i18next';

/**
 * Loads `loadPath` (with `{{lng}}` / `{{ns}}`) through `fetch`. Retries a 5xx
 * or network failure as `i18next-http-backend` does; a 4xx is final.
 */
export const createI18nFetchBackend = (
  loadPath: string,
  requestOptions?: RequestInit,
): BackendModule => ({
  type: 'backend',
  init: () => {},
  read: (language, namespace, callback) => {
    const url = loadPath
      .replace('{{lng}}', language)
      .replace('{{ns}}', namespace);
    fetch(url, requestOptions).then(
      async (response) => {
        if (!response.ok) {
          const shouldRetry = response.status >= 500 && response.status < 600;
          callback(
            `failed loading ${url}; status code: ${response.status}`,
            shouldRetry,
          );
          return;
        }
        try {
          callback(null, await response.json());
        } catch {
          callback(`failed parsing ${url} to json`, false);
        }
      },
      (error: unknown) =>
        callback(`failed loading ${url}: ${String(error)}`, true),
    );
  },
});
