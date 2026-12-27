/**
 * The v2 API for scenario tests (rules: e2e/README.md). The session cookie is
 * `Secure`, so neither `page.request` nor a request context sends it to a plain
 * HTTP server: the signed-in page asks with its own `fetch`, and another
 * account asks from Node with the cookie in the header.
 */
import {
  accountLabel,
  extendTestTimeout,
  isAnonymousRateLimit,
  loginProblem,
  rateLimitWaitMs,
} from './login-state';
import { userInfo, webServerEndpoint } from './test-util';
import { expect, type Page, test as base } from '@playwright/test';

type Variables = Record<string, unknown>;
type Account = { email: string; password: string };

/** A request with no answer must not hold up the cleanups behind it. */
const REQUEST_TIMEOUT_MS = 30_000;

/** A GraphQL answer of the account signed in on the page; fails on errors. */
export async function gql<T>(
  page: Page,
  query: string,
  variables?: Variables,
): Promise<T> {
  const body = await page.evaluate(
    async ([url, payload, timeout]) => {
      const response = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: AbortSignal.timeout(timeout),
      });
      return response.json();
    },
    [
      `${webServerEndpoint}/api/admin/gql`,
      JSON.stringify({ query, variables }),
      REQUEST_TIMEOUT_MS,
    ] as const,
  );
  expect(body.errors ?? body.error_code).toBeUndefined();
  return body.data as T;
}

const post = (path: string, data: unknown, cookie?: string) =>
  fetch(`${webServerEndpoint}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie && { Cookie: cookie }),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

/** One login per account in a worker: the manager limits login requests. */
const sessions = new Map<string, Promise<string>>();

async function logIn({ email, password }: Account): Promise<string> {
  const submit = () =>
    post('/api/v2/auth/login', {
      slug: 'password',
      username: email,
      password,
    });
  let response = await submit();
  let body = await response.json().catch(() => ({}));
  const problem = loginProblem(body);
  if (isAnonymousRateLimit(response.status, problem.type, problem.title)) {
    const waitMs = rateLimitWaitMs(Object.fromEntries(response.headers));
    extendTestTimeout(waitMs);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    response = await submit();
    body = await response.json().catch(() => ({}));
  }
  const cookie = response.headers
    .getSetCookie()
    .find((value) => value.startsWith('bai_session='))
    ?.split(';')[0];
  if (body?.status !== 'authenticated' || !cookie) {
    throw new Error(
      `API login of account ${accountLabel(email)} failed (status=${response.status}, step=${body?.status ?? loginProblem(body).type})`,
    );
  }
  return cookie;
}

function session(account: Account): Promise<string> {
  const key = `${account.email}\n${account.password}`;
  let cookie = sessions.get(key);
  if (!cookie) {
    cookie = logIn(account);
    sessions.set(key, cookie);
    cookie.catch(() => sessions.delete(key));
  }
  return cookie;
}

/**
 * A GraphQL answer of `account` (the superadmin by default), whoever is signed
 * in on the page, also after the page has closed: what a test prepares and
 * cleans up with. Throws on errors.
 */
export async function apiGql<T>(
  query: string,
  variables?: Variables,
  account: Account = userInfo.admin,
): Promise<T> {
  const ask = async () =>
    post('/api/admin/gql', { query, variables }, await session(account));
  let response = await ask();
  if (response.status === 401) {
    sessions.delete(`${account.email}\n${account.password}`);
    response = await ask();
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.errors || !body.data) {
    throw new Error(
      `GraphQL error (${response.status}): ${JSON.stringify(body.errors ?? body).slice(0, 300)}`,
    );
  }
  return body.data as T;
}

/** Removes a user a test made: the server purges only a deleted one. */
export async function purgeUser(id: string): Promise<void> {
  for (const removal of ['deleteUser', 'purgeUser']) {
    await apiGql(`mutation ($id: UUID!) { ${removal}(id: $id) { entityId } }`, {
      id,
    });
  }
}

/**
 * `test` with `cleanup`: register the removal of a resource right after it is
 * made. The removals run newest first once the test ends, also when it failed
 * or timed out.
 */
export const test = base.extend<{
  cleanup: (remove: () => Promise<unknown>) => void;
}>({
  cleanup: async ({}, use) => {
    const removals: (() => Promise<unknown>)[] = [];
    await use((remove) => removals.push(remove));
    const failures: unknown[] = [];
    for (const remove of removals.reverse()) {
      try {
        await remove();
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length) {
      throw new AggregateError(failures, `Cleanup failed: ${failures[0]}`);
    }
  },
});
