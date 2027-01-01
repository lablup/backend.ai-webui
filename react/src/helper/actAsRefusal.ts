/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * The server's answers to `X-BackendAI-Act-As`. Its error codes all start with
 * `auth_act_as_`.
 */

/** The answer to a value that is not a UUID: the server reads the header. */
const ACT_AS_BAD_REQUEST_CODE = 'auth_act_as_bad-request';

const ACT_AS_PROBE_VALUE = 'probe';

interface RequestFailure {
  statusCode?: unknown;
  error_code?: unknown;
  description?: unknown;
}

/**
 * An act-as tab that may not open. `reason` is the server's text, or null when
 * the server ignores the header and answered as the admin.
 */
export class ActAsRefusedError extends Error {
  readonly reason: string | null;
  constructor(reason: string | null) {
    super(reason ?? 'The server does not act as another user.');
    this.name = 'ActAsRefusedError';
    this.reason = reason;
  }
}

/** The refusal in a failed request, or null. A 5xx is not a refusal. */
export function toActAsRefusal(err: unknown): ActAsRefusedError | null {
  const { statusCode, error_code, description } = (err ?? {}) as RequestFailure;
  return (statusCode === 400 || statusCode === 403 || statusCode === 404) &&
    typeof error_code === 'string' &&
    error_code.startsWith('auth_act_as_')
    ? new ActAsRefusedError(
        typeof description === 'string' ? description : error_code,
      )
    : null;
}

/**
 * Whether the server reads the header, asked with a value it must reject. The
 * header goes on this request only, never on the client. Throws when there was
 * no answer to remember: a network failure, a timeout or a 5xx.
 */
export async function fetchActAsSupport(client: any): Promise<boolean> {
  const request = client.newSignedRequest('POST', '/admin/gql', {
    query: '{ myUser { entityId } }',
  });
  request.headers.set('X-BackendAI-Act-As', ACT_AS_PROBE_VALUE);
  try {
    await client._wrapWithPromise(request);
    return false;
  } catch (err) {
    const { statusCode, error_code } = (err ?? {}) as RequestFailure;
    if (
      typeof statusCode !== 'number' ||
      statusCode === 408 ||
      statusCode >= 500
    ) {
      throw err;
    }
    return statusCode === 400 && error_code === ACT_AS_BAD_REQUEST_CODE;
  }
}
