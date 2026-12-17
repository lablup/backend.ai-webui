import { CliError } from './errors.js';
import { CLI_NAME, cliVersion } from './meta.js';

/** The v2 manager serves GraphQL at `POST /api/admin/gql` (ADR 0055). */
export const GQL_PATH = '/api/admin/gql';

/**
 * The login session cookie.
 * TODO(needs-backend): the v2 manager has not fixed the cookie name; the
 * session id the login flow stores is sent under this one.
 */
export const SESSION_COOKIE_NAME = 'session_id';

/** The v2 requests carry the session as a cookie, never a header (ADR 0055). */
function sessionHeaders(session: ManagerSession): Record<string, string> {
  return session.sessionId
    ? { Cookie: `${SESSION_COOKIE_NAME}=${session.sessionId}` }
    : {};
}

export const WHOAMI_QUERY =
  'query { myUser { email role fullName state domain { name } } }';

export interface ManagerSession {
  endpoint: string;
  /** Empty for a session-less call; a manager may refuse the version path then. */
  sessionId: string;
}

export interface GqlRequest {
  query: string;
  variables?: Record<string, unknown>;
}

export interface ManagerRequestOptions {
  fetchImpl?: typeof fetch;
}

/** The webserver's marker for "this session is not (or no longer) valid". */
const AUTH_ERROR_CODE = 'user_auth_unauthorized';
const AUTH_PROBLEM_TYPE = 'auth-failed';

/**
 * A dead session comes back as HTTP 200 whose GraphQL `errors[]` wrap the
 * manager's 401 body, so status alone is not enough.
 */
export function isAuthFailure(status: number, body: unknown): boolean {
  if (status === 401) return true;
  if (!body || typeof body !== 'object') return false;
  const payload = body as Record<string, unknown>;
  if (payload.error_code === AUTH_ERROR_CODE) return true;
  if (
    typeof payload.type === 'string' &&
    payload.type.includes(AUTH_PROBLEM_TYPE)
  ) {
    return true;
  }
  const errors = Array.isArray(payload.errors) ? payload.errors : [];
  return errors.some((entry) => {
    const serialized = JSON.stringify(entry ?? null);
    return (
      serialized.includes(AUTH_ERROR_CODE) ||
      serialized.includes(AUTH_PROBLEM_TYPE)
    );
  });
}

export function authRequiredError(endpoint: string): CliError {
  return new CliError(
    'auth_required',
    `The session for ${endpoint} is not valid (the manager rejected it).`,
    { hint: `${CLI_NAME} login --endpoint ${endpoint}` },
  );
}

function graphQlErrorMessage(body: unknown): string | undefined {
  if (!body || typeof body !== 'object') return undefined;
  const errors = (body as { errors?: unknown }).errors;
  if (!Array.isArray(errors) || errors.length === 0) return undefined;
  const first = errors[0] as { message?: unknown };
  return typeof first?.message === 'string'
    ? first.message
    : JSON.stringify(errors[0]);
}

/**
 * One authenticated GraphQL call against `<endpoint>/api/admin/gql`, with the
 * session cookie.
 */
export async function gqlRequest<T = unknown>(
  session: ManagerSession,
  request: GqlRequest,
  options: ManagerRequestOptions = {},
): Promise<T> {
  const doFetch = options.fetchImpl ?? fetch;
  const url = `${session.endpoint}${GQL_PATH}`;

  let response: Response;
  try {
    response = await doFetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': `Backend.AI ${CLI_NAME}/${cliVersion()}`,
        ...sessionHeaders(session),
      },
      body: JSON.stringify({
        query: request.query,
        variables: request.variables ?? {},
      }),
    });
  } catch (error) {
    throw new CliError(
      'internal',
      `Cannot reach the manager at ${session.endpoint}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { hint: `${CLI_NAME} doctor`, cause: error },
    );
  }

  const raw = await response.text();
  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    body = undefined;
  }

  if (isAuthFailure(response.status, body)) {
    throw authRequiredError(session.endpoint);
  }
  if (!response.ok) {
    throw new CliError(
      'internal',
      `Manager returned HTTP ${response.status} for ${GQL_PATH}.`,
      { hint: `${CLI_NAME} doctor` },
    );
  }

  const message = graphQlErrorMessage(body);
  if (message) {
    throw new CliError('internal', `GraphQL error: ${message}`, {
      hint: `${CLI_NAME} doctor`,
    });
  }

  return (body as { data?: T }).data as T;
}

export interface WhoAmI {
  email: string;
  role: string;
  domainName: string;
  fullName?: string;
  status?: string;
}

export async function fetchWhoAmI(
  session: ManagerSession,
  options: ManagerRequestOptions = {},
): Promise<WhoAmI> {
  const data = await gqlRequest<{
    myUser?: {
      email?: string;
      role?: string;
      fullName?: string | null;
      state?: string;
      domain?: { name?: string } | null;
    } | null;
  }>(session, { query: WHOAMI_QUERY }, options);

  const user = data?.myUser;
  if (!user?.email) {
    throw authRequiredError(session.endpoint);
  }
  return {
    email: user.email,
    role: user.role ?? 'unknown',
    domainName: user.domain?.name ?? 'unknown',
    fullName: user.fullName ?? undefined,
    status: user.state ?? undefined,
  };
}

/* -------------------------------------------------------------------------- */
/* Manager version                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Where the manager version is read from.
 * TODO(needs-backend): the v2 manager documents no version endpoint, so this
 * path is a placeholder; a manager that does not answer it reports no version
 * and the alignment gate stays silent.
 */
export const VERSION_PATHS = ['/api/v2/version'] as const;

/** Reachability probe only; the SDL is never rebuilt from introspection. */
export const INTROSPECTION_PROBE = '{ __schema { queryType { name } } }';

export interface ManagerVersion {
  /** e.g. `26.4.10`. */
  manager: string;
  /** The API version the manager advertises, e.g. `v8.20240915`. */
  apiVersion?: string;
  /** The path the answer came from. */
  source: string;
}

const VERSION_CACHE = new Map<string, ManagerVersion>();

export function clearManagerVersionCache(): void {
  VERSION_CACHE.clear();
}

function readVersionPayload(
  body: unknown,
  source: string,
): ManagerVersion | undefined {
  if (!body || typeof body !== 'object') return undefined;
  const payload = body as { manager?: unknown; version?: unknown };
  if (typeof payload.manager !== 'string' || payload.manager.length === 0) {
    return undefined;
  }
  return {
    manager: payload.manager,
    ...(typeof payload.version === 'string'
      ? { apiVersion: payload.version }
      : {}),
    source,
  };
}

/**
 * The manager version behind `session.endpoint`, cached per process so a run
 * asks once however many commands consult it.
 */
export async function fetchManagerVersion(
  session: ManagerSession,
  options: ManagerRequestOptions = {},
): Promise<ManagerVersion> {
  const cached = VERSION_CACHE.get(session.endpoint);
  if (cached) return cached;

  const doFetch = options.fetchImpl ?? fetch;
  let lastError: unknown;
  let refused = false;
  for (const path of VERSION_PATHS) {
    const url = `${session.endpoint}${path}`;
    try {
      const response = await doFetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': `Backend.AI ${CLI_NAME}/${cliVersion()}`,
          ...sessionHeaders(session),
        },
      });
      if (response.status === 401) refused = true;
      if (!response.ok) continue;
      const version = readVersionPayload(await response.json(), path);
      if (version) {
        VERSION_CACHE.set(session.endpoint, version);
        return version;
      }
    } catch (error) {
      lastError = error;
    }
  }

  if (refused) {
    if (session.sessionId) throw authRequiredError(session.endpoint);
    throw new CliError(
      'auth_required',
      `The manager at ${session.endpoint} tells its version only to a signed-in session.`,
      { hint: `${CLI_NAME} login --endpoint ${session.endpoint}` },
    );
  }
  throw new CliError(
    'internal',
    `Cannot read the manager version from ${session.endpoint} (tried ${VERSION_PATHS.join(', ')}).`,
    { hint: `${CLI_NAME} doctor`, cause: lastError },
  );
}

/**
 * The manager version with no session at all, which lets `init` pick a data
 * ref before anyone has logged in. A manager that refuses it (401) needs a
 * login first.
 */
export function fetchPublicManagerVersion(
  endpoint: string,
  options: ManagerRequestOptions = {},
): Promise<ManagerVersion> {
  return fetchManagerVersion({ endpoint, sessionId: '' }, options);
}

/**
 * One opportunistic introspection call, used only to confirm the GraphQL
 * endpoint answers. A manager with introspection disabled returns `undefined`
 * and nothing is reported — the schema always comes from the committed SDL.
 */
export async function probeIntrospection(
  session: ManagerSession,
  options: ManagerRequestOptions = {},
): Promise<boolean | undefined> {
  try {
    const data = await gqlRequest<{ __schema?: { queryType?: unknown } }>(
      session,
      { query: INTROSPECTION_PROBE },
      options,
    );
    return Boolean(data?.__schema?.queryType);
  } catch {
    return undefined;
  }
}
