/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// A Python stack, or Relay's prose for a response without data.
const isReason = (text: unknown): text is string =>
  typeof text === 'string' &&
  text !== '' &&
  !text.includes('Traceback') &&
  !text.startsWith('No data returned for operation');

/**
 * The server's reason for a refused mutation, or `fallback` when it gave none.
 * Takes a `PayloadError[]`, Relay's error (the server's errors sit on `source`)
 * or the plain object the client rejects a failed request with.
 */
export const reasonMessage = (reason: unknown, fallback: string): string => {
  const { response, source, msg, message } = (reason ?? {}) as {
    response?: { errors?: unknown };
    source?: { errors?: unknown };
    msg?: unknown;
    message?: unknown;
  };
  const texts = [reason, response?.errors, source?.errors]
    .flatMap((errors) => (Array.isArray(errors) ? errors : []))
    .map((error) => error?.message)
    .filter(isReason);
  if (texts.length > 0) return texts.join('\n');
  return [msg, message].find(isReason) ?? fallback;
};
