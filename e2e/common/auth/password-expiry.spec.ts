// E2E tests for FR-2173: Password change modal blocked by login modal on password expiry.
//
// When a user must change the password, the backend answers
// POST /api/v2/auth/login with:
//   { status: 'password_change_required', challenge: '...' }
//
// The app must display the ResetPasswordRequiredInline modal without it being
// blocked by the login modal's mask or wrapper.
//
// Mock strategy:
//   - POST /api/v2/auth/login → password-change step (mocked in beforeEach)
//   - All other requests hit the real cluster.
//   - The real account test unroutes the mock and drives the real server.
import { createAccount } from '../../utils/scenario-account';
import { apiGql, test } from '../../utils/scenario-api';
import {
  fillLoginEndpoint,
  modifyConfigToml,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const PASSWORD_CHANGE_REQUIRED_RESPONSE = {
  status: 'password_change_required',
  challenge: 'e2e-mocked-challenge',
};

/** Credentials used in tests. The password drives the "same as current" validation check. */
const TEST_EMAIL = 'expired-user@example.com';
const TEST_PASSWORD = 'oldPassword1!';

/**
 * Fill the SESSION login form fields and expand the endpoint section.
 * Mirrors the pattern used in e2e/common/auth/login.spec.ts.
 */
async function fillLoginForm(
  page: Page,
  email = TEST_EMAIL,
  password = TEST_PASSWORD,
): Promise<void> {
  await fillLoginEndpoint(page, webServerEndpoint);
  await page.getByLabel('Email or Username').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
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

  // Mock the login endpoint to ask for a new password.
  // Must be registered before page.goto so the route is in place when the
  // app loads.
  await page.route('**/api/v2/auth/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(PASSWORD_CHANGE_REQUIRED_RESPONSE),
    });
  });

  await page.goto(webuiEndpoint);
});

test(
  'user sees the password change modal when their password has expired',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    await triggerPasswordExpiryModal(page);

    await expect(page.getByRole('button', { name: 'Update' })).toBeVisible();
  },
);

test(
  'the login modal does not block the password change modal when password has expired',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    await triggerPasswordExpiryModal(page);

    // The password change modal must be fully interactive — its form fields accessible.
    await expect(
      page.getByLabel('New Password', { exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel('New password (again)')).toBeVisible();

    // Verify the password change form is not visually blocked by clicking and
    // typing into the new password field. If the login modal's mask were covering
    // it, the click would fail or the field would not accept input.
    const newPasswordInput = page.getByLabel('New Password', { exact: true });
    await newPasswordInput.click();
    await newPasswordInput.fill('TestPassword1!');
    await expect(newPasswordInput).toHaveValue('TestPassword1!');
  },
);

test(
  'user can cancel the password change modal and return to the login form',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    await triggerPasswordExpiryModal(page);

    // Cancel via the modal's X close button
    await page.getByRole('button', { name: 'Close' }).click();

    // Password change modal must disappear
    await expect(page.getByText('Please change your password.')).toBeHidden();

    // Login form must be accessible again (login modal stays open, wrapper restored)
    await expect(page.getByLabel('Email or Username')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  },
);

test(
  'password change form shows a validation error when submitted empty',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    await triggerPasswordExpiryModal(page);

    await page.getByRole('button', { name: 'Update' }).click();

    // Validation error message appears for the required password field.
    // `ChangePasswordView.tsx` renders its fields via `BAIFormItem`, whose
    // error line carries `uic-form-item__explain-error`
    // (`BAIFormItem.tsx`; the same element also has `role="alert"`).
    await expect(
      page.locator('.uic-form-item__explain-error').first(),
    ).toBeVisible();
  },
);

test(
  'password change form rejects a new password that is the same as the current one',
  { tag: ['@regression', '@auth', '@functional'] },
  async ({ page }) => {
    await triggerPasswordExpiryModal(page);

    // Fill the new password fields with the same value as the current password
    await page.getByLabel('New Password', { exact: true }).fill(TEST_PASSWORD);
    await page.getByLabel('New password (again)').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Update' }).click();

    await expect(
      page.getByText(
        'Please enter a password that is different from your current password.',
      ),
    ).toBeVisible();
  },
);

test.describe('real account password change flow', () => {
  const NEW_PASSWORD = 'Changed@456';

  test(
    'user can complete the password change flow with a real account and re-login is attempted',
    { tag: ['@regression', '@auth', '@functional'], timeout: 90_000 },
    async ({ page, cleanup }) => {
      // ── Setup: remove the beforeEach mock and create a real test user ──
      await page.unroute('**/api/v2/auth/login');
      const { email, password, userId } = await createAccount(cleanup);
      await apiGql(
        `mutation($id: UUID!, $input: UpdateUserInput!) {
           updateUser(id: $id, input: $input) { entityId }
         }`,
        { id: userId, input: { needPasswordChange: true } },
      );

      await fillLoginForm(page, email, password);
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      // ── Password change modal appears ──
      await expect(page.getByText('Please change your password.')).toBeVisible({
        timeout: 10_000,
      });

      // ── The new password continues the real login ──
      await page.getByLabel('New Password', { exact: true }).fill(NEW_PASSWORD);
      await page.getByLabel('New password (again)').fill(NEW_PASSWORD);
      await page.getByRole('button', { name: 'Update' }).click();

      // The modal closes and the continued login signs the user in.
      await expect(page.getByText('Please change your password.')).toBeHidden({
        timeout: 10_000,
      });
      await expect(page.getByTestId('user-dropdown-button')).toBeVisible({
        timeout: 20_000,
      });
    },
  );
});
