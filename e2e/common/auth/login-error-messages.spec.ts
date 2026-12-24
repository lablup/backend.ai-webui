/**
 * E2E tests for FR-2377: Distinct error messages for each login failure type
 *
 * Tests verify that the correct notification message is shown for each
 * login error scenario handled by `handleLoginError` in LoginView.tsx.
 *
 * Mock strategy:
 *   - GET  /func/health, /func/ -> mock reachability probe / server version
 *   - POST /func/admin/gql   -> mock 401 auth-failed (no session; show login form)
 *   - POST /server/login       -> per-test mock response (envelope cases)
 *   - POST /admin/gql          -> gateway-wrapped 401 for the keypair query
 *                                 (FR-3998)
 *   - GET  /func/ with a version below the supported line, for the
 *     unsupported-manager notice (#11879)
 *   - `BackendAIClient.prototype.login` is stubbed to throw an `isError`
 *     payload directly for server-error cases (429, 400). This is needed
 *     because `_wrapWithPromise` normalizes `err.type` to
 *     `.../server-error` on any non-2xx response, which would otherwise
 *     bypass the `too-many-requests` / `invalid-api-params` branches in
 *     `handleLoginError`.
 */
import { MIN_SUPPORTED_MANAGER_LINE } from '../../../packages/backend.ai-client/src/manager-compat';
import {
  fillLoginEndpoint,
  modifyConfigToml,
  seedStoredApiEndpoint,
  userInfo,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from '@playwright/test';

// ---------------------------------------------------------------------------
// Mock response fixtures
// ---------------------------------------------------------------------------

// The sign-in stops on a manager below the supported line (ADR 0052).
const SUPPORTED_MANAGER_VERSION = `${MIN_SUPPORTED_MANAGER_LINE}.0`;

const MOCK_SERVER_VERSION = {
  manager: SUPPORTED_MANAGER_VERSION,
  version: 'v6.20220615',
  'backend.ai': SUPPORTED_MANAGER_VERSION,
};

const TEST_EMAIL = userInfo.admin.email;
const TEST_PASSWORD = userInfo.admin.password;

// ---------------------------------------------------------------------------
// Helpers (fully-mocked login page)
// ---------------------------------------------------------------------------

async function setupBaseMocks(page: Page): Promise<void> {
  await page.route(/\/func\/(health)?$/, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_SERVER_VERSION),
      });
    } else {
      await route.continue();
    }
  });

  await page.route('**/func/admin/gql', async (route) => {
    await route.fulfill({
      status: 401,
      contentType: 'application/problem+json',
      body: JSON.stringify({
        type: 'https://api.backend.ai/probs/auth-failed',
        title: 'Unauthorized access',
      }),
    });
  });
}

async function fillLoginForm(page: Page): Promise<void> {
  await fillLoginEndpoint(page, webServerEndpoint);
  await page.getByLabel('Email or Username').fill(TEST_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(TEST_PASSWORD);
}

async function gotoLoginPage(
  page: Page,
  request: APIRequestContext,
): Promise<void> {
  await modifyConfigToml(page, request, {
    general: {
      connectionMode: 'SESSION',
      apiEndpoint: '',
      apiEndpointText: '',
    },
  });
  await setupBaseMocks(page);
  await seedStoredApiEndpoint(page);
  // The app attempts a silent re-login on load; let that request finish
  // before a test installs its own /server/login mock or spy.
  const silentLogin = page.waitForResponse(
    (response) =>
      response.url().endsWith('/server/login') &&
      response.request().method() === 'POST',
    { timeout: 30_000 },
  );
  await page.goto(webuiEndpoint);
  await page
    .evaluate(() => {
      document.getElementById('webpack-dev-server-client-overlay')?.remove();
    })
    .catch(() => {});
  await silentLogin;
}

/**
 * Mock POST /server/login to return a 401 envelope (isLoginError path).
 * The client.login() catch block detects `authenticated` + `data` in the
 * response body and re-throws as `{ isLoginError: true, data }`.
 */
function mockLoginEnvelope(
  page: Page,
  envelope: {
    type: string;
    title?: string;
    details?: string;
    [key: string]: unknown;
  },
  status = 401,
): Promise<void> {
  return page.route('**/server/login', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({
          authenticated: false,
          data: {
            type: `https://api.backend.ai/probs/${envelope.type}`,
            title: envelope.title || '',
            details: envelope.details || '',
            ...Object.fromEntries(
              Object.entries(envelope).filter(
                ([k]) => !['type', 'title', 'details'].includes(k),
              ),
            ),
          },
        }),
      });
    } else {
      await route.continue();
    }
  });
}

/**
 * Stub `BackendAIClient.prototype.login` to throw an `isError`-shaped
 * payload directly, matching what `_wrapWithPromise` would produce for a
 * server error — but with the original `type` preserved so that the
 * `too-many-requests` / `invalid-api-params` branches in
 * `handleLoginError` are actually exercised.
 *
 * Uses `page.evaluate` so this must be called AFTER `gotoLoginPage`, when
 * `globalThis.BackendAIClient` is available on the page.
 */
async function stubLoginServerError(
  page: Page,
  statusCode: number,
  errorType: string,
  title: string,
): Promise<void> {
  await page.evaluate(
    ({ statusCode, errorType, title }) => {
      const proto = (globalThis as any).BackendAIClient?.prototype;
      if (!proto) return;
      proto.login = async function () {
        throw {
          isError: true,
          timestamp: new Date().toUTCString(),
          type: `https://api.backend.ai/probs/${errorType}`,
          statusCode,
          statusText: '',
          title,
          message: title,
          description: title,
        };
      };
    },
    { statusCode, errorType, title },
  );
}

// ---------------------------------------------------------------------------
// Phase 1: Web proxy errors (HTTP 4xx/5xx)
// ---------------------------------------------------------------------------

test.describe(
  'Login error messages — proxy errors (FR-2377)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await gotoLoginPage(page, request);
    });

    test('invalid API params (missing username) shows login failed notification', async ({
      page,
    }) => {
      await stubLoginServerError(
        page,
        400,
        'invalid-api-params',
        'Missing required parameter: username',
      );

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Missing required parameter: username'),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('invalid API params (missing password) shows login failed notification', async ({
      page,
    }) => {
      await stubLoginServerError(
        page,
        400,
        'invalid-api-params',
        'Missing required parameter: password',
      );

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Missing required parameter: password'),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('too many login failures shows brute-force block notification', async ({
      page,
    }) => {
      await stubLoginServerError(
        page,
        429,
        'too-many-requests',
        'Too many login attempts.',
      );

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText(
          'There have been too many login failures in a short time',
        ),
      ).toBeVisible({ timeout: 10_000 });
    });
  },
);

// ---------------------------------------------------------------------------
// Phase 2: Manager authorize errors (login envelope)
// ---------------------------------------------------------------------------

test.describe(
  'Login error messages — auth errors (FR-2377)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await gotoLoginPage(page, request);
    });

    test('credential mismatch shows login information mismatch notification', async ({
      page,
    }) => {
      await mockLoginEnvelope(page, {
        type: 'auth-failed',
        title: 'Authentication failed.',
        details: 'User credential mismatch.',
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Login information mismatch. Check your information'),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('inactive account shows login information mismatch notification', async ({
      page,
    }) => {
      await mockLoginEnvelope(page, {
        type: 'auth-failed',
        title: 'Authentication failed.',
        details: 'User is inactive.',
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Login information mismatch. Check your information'),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('email verification required shows email verification notification', async ({
      page,
    }) => {
      await mockLoginEnvelope(page, {
        type: 'auth-failed',
        title: 'Authentication failed.',
        details:
          'Email verification is required. Please verify your email first.',
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText(
          'Email verification is required. Please check your inbox and verify your email address.',
        ),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('missing keypair shows login information mismatch notification', async ({
      page,
    }) => {
      await mockLoginEnvelope(page, {
        type: 'auth-failed',
        title: 'Authentication failed.',
        details: 'No keypair found for the user.',
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Login information mismatch. Check your information'),
      ).toBeVisible({ timeout: 10_000 });
    });

    test('active login session exists shows session exists notification', async ({
      page,
    }) => {
      await mockLoginEnvelope(
        page,
        {
          type: 'active-login-session-exists',
          title: 'Active login session exists.',
          details: 'You already have an active login session.',
        },
        200,
      );

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByRole('alertdialog', { name: 'Logged in elsewhere' }),
      ).toBeVisible({ timeout: 10_000 });
    });
  },
);

// ---------------------------------------------------------------------------
// Phase 3: Monitor role (fully mocked)
// ---------------------------------------------------------------------------

test.describe(
  'Login error messages — monitor role (FR-2377)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await gotoLoginPage(page, request);
    });

    test('monitor role user sees login forbidden notification', async ({
      page,
    }) => {
      // `/server/login` returns authenticated=true with role=monitor.
      // The client then calls `/server/logout` and throws an
      // `isLoginError` with `data.type = 'monitor-role-login-forbidden'`,
      // which `handleLoginError` renders as the forbidden notification.
      await page.route('**/server/login', async (route) => {
        if (route.request().method() === 'POST') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              authenticated: true,
              data: { role: 'monitor' },
            }),
          });
        } else {
          await route.continue();
        }
      });

      await page.route('**/server/logout', async (route) => {
        if (route.request().method() === 'POST') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({}),
          });
        } else {
          await route.continue();
        }
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(
        page.getByText('Monitor role users are not allowed to log in.'),
      ).toBeVisible({ timeout: 10_000 });
    });
  },
);

// ---------------------------------------------------------------------------
// Phase 4: Gateway-wrapped GraphQL errors after login (FR-3998)
// ---------------------------------------------------------------------------

// A GraphQL gateway reports the manager's 401 as an HTTP 200 with `errors`
// and null data; `client.query()` must throw it instead of returning null.
const DISALLOWED_IP_MSG = "'10.42.22.120' is not allowed IP address";
const GATEWAY_IP_REJECTION = {
  errors: [
    {
      message:
        'Unexpected empty "data" and "errors" fields in result: {"type": "https://api.backend.ai/probs/auth-failed"}',
      path: ['myUserV2'],
      extensions: {
        response: {
          status: 401,
          statusText: 'Unauthorized',
          body: {
            type: 'https://api.backend.ai/probs/auth-failed',
            title: 'Credential/signature mismatch.',
            error_code: 'user_auth_unauthorized',
            msg: DISALLOWED_IP_MSG,
          },
        },
        code: 'RESPONSE_VALIDATION_FAILED',
        serviceName: 'graphene',
      },
    },
  ],
  data: { myUserV2: null },
};

test.describe(
  'Login error messages — gateway-wrapped GraphQL errors (FR-3998)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await gotoLoginPage(page, request);
    });

    test('User cannot log in from a disallowed client IP and sees the server reason', async ({
      page,
    }) => {
      await page.route('**/server/login', async (route) => {
        if (route.request().method() === 'POST') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              authenticated: true,
              data: { role: 'user' },
            }),
          });
        } else {
          await route.continue();
        }
      });

      let logoutCalled = false;
      await page.route('**/server/logout', async (route) => {
        logoutCalled = true;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({}),
        });
      });

      await page.route('**/admin/gql', async (route) => {
        if (
          route.request().postData()?.includes('loginSessionAuthMyUserQuery')
        ) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(GATEWAY_IP_REJECTION),
          });
        } else {
          await route.continue();
        }
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      // #10202 titles a refused post-login query with error.LoginFailed and
      // keeps the manager's reason as the description.
      await expect(
        page.getByText('Login failed. Check login information.'),
      ).toBeVisible({ timeout: 10_000 });
      await expect(page.getByText(DISALLOWED_IP_MSG)).toBeVisible();
      await expect(
        page.getByText('Keypair information is missing.'),
      ).toHaveCount(0);
      await expect(
        page.getByRole('button', { name: 'Login', exact: true }),
      ).toBeVisible();
      expect(logoutCalled).toBe(true);
    });
  },
);

// ---------------------------------------------------------------------------
// Manager below the supported version (#11879, ADR 0052)
// ---------------------------------------------------------------------------

const UNSUPPORTED_MANAGER_VERSION = '20.3.0';

test.describe(
  'Login error messages — manager below the supported version (#11879)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await gotoLoginPage(page, request);
    });

    test('User cannot sign in to a manager below the supported version and can only change the endpoint', async ({
      page,
    }) => {
      // Registered after setupBaseMocks, so this answers the version read.
      await page.route(/\/func\/$/, async (route) => {
        if (route.request().method() === 'GET') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              ...MOCK_SERVER_VERSION,
              manager: UNSUPPORTED_MANAGER_VERSION,
              'backend.ai': UNSUPPORTED_MANAGER_VERSION,
            }),
          });
        } else {
          await route.continue();
        }
      });

      await page.route('**/server/login', async (route) => {
        if (route.request().method() === 'POST') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              authenticated: true,
              data: { role: 'user' },
            }),
          });
        } else {
          await route.continue();
        }
      });

      let logoutCalled = false;
      await page.route('**/server/logout', async (route) => {
        logoutCalled = true;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({}),
        });
      });

      let userQueried = false;
      await page.route('**/admin/gql', async (route) => {
        if (
          route.request().postData()?.includes('loginSessionAuthMyUserQuery')
        ) {
          userQueried = true;
        }
        await route.fallback();
      });

      // The signed-in app's code must not load on this manager.
      const shellRequests: string[] = [];
      page.on('request', (request) => {
        if (/MainLayout|DashboardPage/.test(request.url())) {
          shellRequests.push(request.url());
        }
      });

      await fillLoginForm(page);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      const notice = page.getByRole('dialog', {
        name: 'Unsupported Backend.AI version',
      });
      await expect(notice).toBeVisible({ timeout: 10_000 });
      await expect(notice).toContainText(UNSUPPORTED_MANAGER_VERSION);
      await expect(notice).toContainText(MIN_SUPPORTED_MANAGER_LINE);
      expect(logoutCalled).toBe(true);
      expect(userQueried).toBe(false);
      expect(shellRequests).toEqual([]);

      await notice.getByRole('button', { name: 'Change endpoint' }).click();
      await expect(notice).toBeHidden();
      await expect(page.getByTestId('login-endpoint-step-input')).toBeVisible();
    });
  },
);

// ---------------------------------------------------------------------------
// Phase 5: OpenID login failure reported back as `?bai_error=` (FR-4126)
// ---------------------------------------------------------------------------

async function gotoLoginPageWithOpenIDError(
  page: Page,
  request: APIRequestContext,
  errorCode: string,
): Promise<void> {
  // Unlike gotoLoginPage, no later /server/login mock needs the silent login to settle.
  // An empty realm name pins the banner title to the `OpenID` default.
  await modifyConfigToml(page, request, {
    general: {
      connectionMode: 'SESSION',
      apiEndpoint: '',
      apiEndpointText: '',
      ssoRealmName: '',
    },
  });
  await setupBaseMocks(page);
  await seedStoredApiEndpoint(page);
  await page.goto(
    `${webuiEndpoint}/?bai_error=${encodeURIComponent(errorCode)}`,
  );
  await page
    .evaluate(() => {
      document.getElementById('webpack-dev-server-client-overlay')?.remove();
    })
    .catch(() => {});
}

test.describe(
  'Login error messages — OpenID login failure (FR-4126)',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test('User sees an OpenID login failure banner that does not come back after a reload', async ({
      page,
      request,
    }) => {
      await gotoLoginPageWithOpenIDError(page, request, 'openid-access-denied');

      const banner = page
        .getByRole('alert')
        .filter({ hasText: 'Login with OpenID failed' });
      await expect(banner).toBeVisible({ timeout: 30_000 });
      await expect(banner).toContainText(
        'Login was canceled, or the requested permissions were not granted.',
      );
      await expect(page).not.toHaveURL(/bai_error=/);

      await page.reload();
      await expect(
        page.getByRole('button', { name: 'Login', exact: true }),
      ).toBeVisible({ timeout: 30_000 });
      await expect(banner).toHaveCount(0);
    });

    test('User sees the error code in a generic banner for an unknown OpenID error', async ({
      page,
      request,
    }) => {
      await gotoLoginPageWithOpenIDError(page, request, 'e2e-unknown-code');

      const banner = page
        .getByRole('alert')
        .filter({ hasText: 'Login with OpenID failed' });
      await expect(banner).toBeVisible({ timeout: 30_000 });
      await expect(banner).toContainText(
        'An unexpected error occurred while logging in (error code: e2e-unknown-code).',
      );
      await expect(page).not.toHaveURL(/bai_error=/);
    });
  },
);
