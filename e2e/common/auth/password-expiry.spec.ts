// E2E tests for FR-2173: Password change modal blocked by login modal on password expiry.
//
// When a user's password has expired, the backend responds to POST /server/login with:
//   { authenticated: false, data: { details: "Password expired on ..." } }
//
// The app must display the ResetPasswordRequiredInline modal without it being
// blocked by the login modal's mask or wrapper.
//
// Mock strategy:
//   - POST /server/login → password-expired response (mocked in beforeEach)
//   - POST /server/update-password-no-auth → success response (mocked per-test when needed)
//   - GET /func/ → mocked version
//   - All other requests (the bootstrap POST /func/admin/gql) hit the real cluster.
import { MIN_SUPPORTED_MANAGER_LINE } from '../../../packages/backend.ai-client/src/manager-compat';
import {
  fillLoginEndpoint,
  modifyConfigToml,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

const EXPIRED_PASSWORD_RESPONSE = {
  authenticated: false,
  data: {
    type: 'https://api.backend.ai/probs/password-expired',
    title: 'Password has expired.',
    details: 'Password expired on 2026-01-30 04:46:00.309306+00:00.',
  },
};

// The sign-in stops on a manager below the supported line (ADR 0052).
const SUPPORTED_MANAGER_VERSION = `${MIN_SUPPORTED_MANAGER_LINE}.0`;

/** Answer for the mocked version read. */
const MOCK_SERVER_VERSION_RESPONSE = {
  manager: SUPPORTED_MANAGER_VERSION,
  version: 'v6.20220615',
  'backend.ai': SUPPORTED_MANAGER_VERSION,
};

/** Credentials used in tests. The password drives the "same as current" validation check. */
const TEST_EMAIL = 'expired-user@example.com';
const TEST_PASSWORD = 'oldPassword1!';

/**
 * Fill the SESSION login form fields and expand the endpoint section.
 * Mirrors the pattern used in e2e/common/auth/login.spec.ts.
 */
async function fillLoginForm(page: Page): Promise<void> {
  await fillLoginEndpoint(page, webServerEndpoint);
  await page.getByLabel('Email or Username').fill(TEST_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(TEST_PASSWORD);
}

/**
 * Fill login form, submit, and wait for the password change modal to appear.
 * The modal can take up to ~3s to appear (2s block timer + network latency).
 */
async function triggerPasswordExpiryModal(page: Page): Promise<void> {
  await fillLoginForm(page);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByText('Please change your password.')).toBeVisible({
    timeout: 10_000,
  });
}

test.beforeEach(async ({ page, request }) => {
  await modifyConfigToml(page, request, {
    general: {
      connectionMode: 'SESSION',
      apiEndpoint: '',
      apiEndpointText: '',
    },
  });

  // Mock the manager version read (GET /func/).
  await page.route(/\/func\/$/, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_SERVER_VERSION_RESPONSE),
      });
    } else {
      await route.continue();
    }
  });

  // Mock the login endpoint to return a password-expired response.
  // Must be registered before page.goto so the route is in place when the
  // app probes the session with the bootstrap GraphQL query on load.
  await page.route('**/server/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(EXPIRED_PASSWORD_RESPONSE),
    });
  });

  await page.goto(webuiEndpoint);
});

test(
  'user sees an interactive password change modal on expiry, with validation, and can cancel back to the login form',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    const newPasswordInput = page.getByLabel('New Password', { exact: true });

    await test.step('the password change modal appears', async () => {
      await triggerPasswordExpiryModal(page);
      await expect(page.getByRole('button', { name: 'Update' })).toBeVisible();
      await expect(newPasswordInput).toBeVisible();
      await expect(page.getByLabel('New password (again)')).toBeVisible();
    });

    await test.step('an empty submit shows a validation error', async () => {
      await page.getByRole('button', { name: 'Update' }).click();
      // `ChangePasswordView.tsx` renders its fields through `BAIFormItem`.
      await expect(
        page.locator('.uic-form-item__explain-error').first(),
      ).toBeVisible();
    });

    await test.step('a new password equal to the current one is rejected', async () => {
      await newPasswordInput.fill(TEST_PASSWORD);
      await page.getByLabel('New password (again)').fill(TEST_PASSWORD);
      await page.getByRole('button', { name: 'Update' }).click();
      await expect(
        page.getByText(
          'Please enter a password that is different from your current password.',
        ),
      ).toBeVisible();
    });

    await test.step('the login modal does not block the form', async () => {
      // A login-modal mask over it would make the click or the typing fail.
      await newPasswordInput.click();
      await newPasswordInput.fill('TestPassword1!');
      await expect(newPasswordInput).toHaveValue('TestPassword1!');
    });

    await test.step('cancel returns to the login form', async () => {
      await page.getByRole('button', { name: 'Close' }).click();
      await expect(page.getByText('Please change your password.')).toBeHidden();
      await expect(page.getByLabel('Email or Username')).toBeVisible();
      await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    });
  },
);

test(
  'user can complete the password change flow and the re-login is sent to the server',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    // An unknown account: the real server rejects the re-login, as it rejected
    // the new password of the disposable account this test used to create.
    const email = `e2e-pw-expiry-${Date.now().toString(36)}@example.com`;
    const newPassword = 'Changed@456';
    await fillLoginEndpoint(page, webServerEndpoint);
    await page.getByLabel('Email or Username').fill(email);
    await page.getByLabel('Password', { exact: true }).fill('Testing@123');

    // First user-initiated call: expired; the re-login goes to the server.
    const loginBodies: string[] = [];
    await page.unroute('**/server/login');
    await page.route('**/server/login', async (route) => {
      loginBodies.push(route.request().postData() ?? '');
      if (loginBodies.length === 1) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(EXPIRED_PASSWORD_RESPONSE),
        });
      } else {
        await route.continue();
      }
    });
    // The real endpoint answers "Malformed body" to an anonymous signed request.
    await page.route('**/server/update-password-no-auth', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ result: 'ok' }),
      });
    });

    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page.getByText('Please change your password.')).toBeVisible({
      timeout: 10_000,
    });
    await page.getByLabel('New Password', { exact: true }).fill(newPassword);
    await page.getByLabel('New password (again)').fill(newPassword);
    await page.getByRole('button', { name: 'Update' }).click();

    // The update closes the modal and signs in again with the new password.
    await expect(page.getByText('Please change your password.')).toBeHidden({
      timeout: 10_000,
    });
    await expect.poll(() => loginBodies.length, { timeout: 10_000 }).toBe(2);
    await expect(page.getByLabel('Email or Username')).toBeVisible({
      timeout: 10_000,
    });
  },
);
