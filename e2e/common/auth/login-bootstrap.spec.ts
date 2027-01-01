/**
 * Login bootstrap (FR-2367)
 *
 * A page load sends one `loginBootstrapQuery` and reads "signed in" or
 * "not signed in" off its answer. These specs pin that contract against the
 * real cluster:
 *   - no v1 webserver request (`/server/*`, `/func/*`) on any path,
 *   - exactly one bootstrap query per page load,
 *   - no `/api/v2/auth/login` call before the user submits the form,
 *   - the app still comes up as the user, and a session the server no
 *     longer holds lands back on the login form.
 */
import {
  fillLoginEndpoint,
  loginAsUser,
  logout,
  seedStoredApiEndpoint,
  userInfo,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, test, type Page } from '@playwright/test';

const GQL = `${webServerEndpoint}/api/admin/gql`;
const LOGIN = `${webServerEndpoint}/api/v2/auth/login`;
const LOGOUT = `${webServerEndpoint}/api/v2/auth/logout`;

type ApiTrace = {
  v1Requests: number;
  bootstraps: number;
  myUserReads: number;
  loginPosts: number;
};

/** Count the login flow's API calls from the moment `trace()` is attached. */
function trace(page: Page): ApiTrace {
  const t: ApiTrace = {
    v1Requests: 0,
    bootstraps: 0,
    myUserReads: 0,
    loginPosts: 0,
  };
  page.on('request', (request) => {
    const url = request.url();
    if (
      url.startsWith(`${webServerEndpoint}/server/`) ||
      url.startsWith(`${webServerEndpoint}/func/`)
    ) {
      t.v1Requests += 1;
    }
    if (url === LOGIN) t.loginPosts += 1;
    if (url === GQL) {
      const body = request.postData() ?? '';
      if (/query loginBootstrapQuery\b/.test(body)) t.bootstraps += 1;
      if (/query loginSessionAuthMyUserQuery\b/.test(body)) {
        t.myUserReads += 1;
      }
    }
  });
  return t;
}

/**
 * Answer `loginBootstrapQuery` the way a manager resolver failure does:
 * `200` with `errors[]` and a null identity. Returns a switch that lets the
 * real bootstrap through again.
 */
async function failBootstrapWithNullIdentity(page: Page) {
  let failing = true;
  await page.route(GQL, async (route) => {
    const isBootstrap = /query loginBootstrapQuery\b/.test(
      route.request().postData() ?? '',
    );
    if (!failing || !isBootstrap) {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: { myUser: null },
        errors: [{ message: 'e2e: mocked bootstrap resolver failure' }],
      }),
    });
  });
  return () => {
    failing = false;
  };
}

function countLogouts(page: Page) {
  const counter = { logouts: 0 };
  page.on('request', (request) => {
    if (request.url() === LOGOUT) {
      counter.logouts += 1;
    }
  });
  return counter;
}

const loginForm = (page: Page) => page.getByLabel('Email or Username');
const accountInfoDialog = (page: Page) =>
  page.getByRole('dialog', { name: "Couldn't load your account information" });
const userMenu = (page: Page) => page.getByTestId('user-dropdown-button');

test.describe(
  'Login bootstrap (FR-2367)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test('guest reaches the login form through one refused bootstrap query, without a v1 request or a login call', async ({
      page,
    }) => {
      await seedStoredApiEndpoint(page);
      const api = trace(page);
      await page.goto(webuiEndpoint);
      await expect(loginForm(page)).toBeVisible({ timeout: 30_000 });
      await expect.poll(() => api.bootstraps, { timeout: 15_000 }).toBe(1);
      expect(api.v1Requests).toBe(0);
      expect(api.loginPosts).toBe(0);
    });

    test('user can sign in with one bootstrap query after the login request and no v1 request', async ({
      page,
      request,
    }) => {
      await seedStoredApiEndpoint(page);
      const api = trace(page);
      await loginAsUser(page, request, { fresh: true });
      await expect(userMenu(page)).toBeVisible();
      // The guest load probes once and pressing Login probes once more before
      // the credentials go out; the accepted login then reads the user once.
      await expect.poll(() => api.myUserReads, { timeout: 15_000 }).toBe(1);
      expect(api.bootstraps).toBe(2);
      expect(api.v1Requests).toBe(0);
    });

    test('signed-in user stays signed in across a reload with a single bootstrap query', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, { fresh: true });
      await expect(userMenu(page)).toBeVisible();

      const api = trace(page);
      await page.reload();
      await expect(userMenu(page)).toBeVisible({ timeout: 30_000 });
      await expect.poll(() => api.bootstraps, { timeout: 15_000 }).toBe(1);
      expect(api.v1Requests).toBe(0);
      expect(api.loginPosts).toBe(0);
    });

    test('user lands on the login form after signing out, without a v1 request', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, { fresh: true });
      await expect(userMenu(page)).toBeVisible();
      await logout(page);
      await expect(loginForm(page)).toBeVisible({ timeout: 30_000 });

      const api = trace(page);
      await page.reload();
      await expect(loginForm(page)).toBeVisible({ timeout: 30_000 });
      await expect.poll(() => api.bootstraps, { timeout: 15_000 }).toBe(1);
      expect(api.v1Requests).toBe(0);
      await expect(userMenu(page)).toHaveCount(0);
    });
  },
);

test.describe(
  'Login bootstrap - Account info load failure',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test('Signed-in user can retry when the account info fails to load', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, { fresh: true });
      await expect(userMenu(page)).toBeVisible();

      const restoreBootstrap = await failBootstrapWithNullIdentity(page);
      const api = countLogouts(page);
      await page.reload();

      const dialog = accountInfoDialog(page);
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      await expect(
        dialog.getByRole('button', { name: 'Log Out', exact: true }),
      ).toBeVisible();
      await expect(
        dialog.getByRole('button', { name: 'Retry', exact: true }),
      ).toBeVisible();
      await expect(loginForm(page)).toBeHidden();
      await expect(userMenu(page)).toHaveCount(0);
      expect(api.logouts).toBe(0);

      restoreBootstrap();
      const retried = trace(page);
      await dialog.getByRole('button', { name: 'Retry', exact: true }).click();
      await expect(dialog).toBeHidden({ timeout: 30_000 });
      await expect(userMenu(page)).toBeVisible({ timeout: 30_000 });
      await expect
        .poll(() => retried.bootstraps, { timeout: 15_000 })
        .toBeGreaterThanOrEqual(1);
      expect(api.logouts).toBe(0);
    });

    test('User can log out from the account info load failure dialog and sign in again', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, { fresh: true });
      await expect(userMenu(page)).toBeVisible();

      const restoreBootstrap = await failBootstrapWithNullIdentity(page);
      await page.reload();

      const dialog = accountInfoDialog(page);
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      const logoutResponse = page.waitForResponse(
        (response) => response.url() === LOGOUT,
      );
      await dialog
        .getByRole('button', { name: 'Log Out', exact: true })
        .click();
      expect((await logoutResponse).ok()).toBe(true);
      await expect(dialog).toBeHidden({ timeout: 30_000 });
      await expect(loginForm(page)).toBeVisible({ timeout: 30_000 });

      restoreBootstrap();
      // After Log Out the form keeps the session's server; this re-asks only if it changed.
      await fillLoginEndpoint(page, webServerEndpoint);
      await loginForm(page).fill(userInfo.user.email);
      await page
        .getByLabel('Password', { exact: true })
        .fill(userInfo.user.password);
      const loginResponse = page.waitForResponse(
        (response) =>
          response.url() === LOGIN &&
          response.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Login', exact: true }).click();
      expect((await loginResponse).status()).toBe(200);
      await expect(userMenu(page)).toBeVisible({ timeout: 30_000 });
    });
  },
);
