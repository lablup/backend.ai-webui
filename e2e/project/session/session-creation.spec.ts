import {
  createAdminApiContext,
  createKeypairResourcePolicyViaApi,
  createUserViaApi,
  deleteKeypairResourcePolicyViaApi,
  purgeUserViaApi,
  sweepStaleKeypairResourcePoliciesViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsAdmin, loginAsCreatedAccount } from '../../utils/test-util';
import { test, expect } from '@playwright/test';
import { randomBytes } from 'node:crypto';

// The launcher's first render waits on a dozen serial queries (~20 s here).
const LAUNCHER_RENDER_TIMEOUT = 60_000;

test.describe(
  'Session Launcher',
  { tag: ['@critical', '@session', '@functional'] },
  () => {
    test('Sensitive environment variables are cleared when the browser is reloaded.', async ({
      page,
      request,
    }) => {
      // loginAsUser makes the launcher hit BAIErrorBoundary; "User" names the actor.
      await loginAsAdmin(page, request, { path: 'session/start' });
      await page
        .getByRole('button', {
          name: 'Go to step 2: Environments & Resource Allocation',
        })
        .click({ timeout: LAUNCHER_RENDER_TIMEOUT });
      await page
        .getByRole('button', { name: 'Add environment variables' })
        .click();
      await page.locator('#envvars_0_variable').fill('abc');
      await page.locator('#envvars_0_variable').press('Tab');
      await page.locator('#envvars_0_value').fill('123');
      await page
        .getByRole('button', { name: 'Add environment variables' })
        .click();
      await page.locator('#envvars_1_variable').fill('password');
      await page.locator('#envvars_1_variable').press('Tab');
      await page.locator('#envvars_1_value').fill('hello');
      await page
        .getByRole('button', { name: 'Add environment variables' })
        .click();
      await page.locator('#envvars_2_variable').fill('api_key');
      await page.locator('#envvars_2_variable').press('Tab');
      await page.locator('#envvars_2_value').fill('secret');

      await page.waitForFunction(() => {
        // Wait for the form state to be saved as query param.
        return window.location.search.includes('variable');
      });

      await page.reload();
      // After reload, ensure we're on the Environments & Resource step where
      // envvars are rendered. The page may restore to step 1 first.
      await page
        .getByRole('button', {
          name: 'Go to step 2: Environments & Resource Allocation',
        })
        .click({ timeout: LAUNCHER_RENDER_TIMEOUT });
      // Wait for the envvars Form.List to be restored from query params.
      await expect(page.locator('#envvars_1_variable')).toHaveValue(
        'password',
        {
          timeout: 10_000,
        },
      );
      await expect(page.locator('#envvars_2_variable')).toHaveValue('api_key');
      // Sensitive values are cleared on restore. Trigger onBlur validation
      // explicitly so the required-field message is rendered deterministically
      // instead of relying on the page's auto-validate timing.
      await page.locator('#envvars_1_value').focus();
      await page.locator('#envvars_1_value').blur();
      await page.locator('#envvars_2_value').focus();
      await page.locator('#envvars_2_value').blur();
      await expect(
        page
          .locator('#envvars_1_value_help')
          .getByText('Please enter a value.'),
      ).toBeVisible();
      await expect(
        page
          .locator('#envvars_2_value_help')
          .getByText('Please enter a value.'),
      ).toBeVisible();
    });
  },
);

test.describe(
  'Session Launcher - Resource Policy Limits',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
    const policyName = `e2e-zero-slots-${runId}`;
    const email = `e2e-zero-slots-${runId}@lablup.com`;
    const password = `e2e-${randomBytes(12).toString('hex')}@Pw`;

    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        // Leftovers of a killed run; best effort, never blocks the setup.
        await sweepStaleKeypairResourcePoliciesViaApi(
          api,
          /^e2e-zero-slots-/,
        ).catch((error) =>
          console.warn('[session-creation] stale policy sweep failed:', error),
        );
        await createKeypairResourcePolicyViaApi(api, policyName, {
          cpu: '0',
          mem: '0',
        });
        await createUserViaApi(api, {
          email,
          password,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
          keypairResourcePolicy: policyName,
        });
      } finally {
        await api.dispose();
      }
    });

    // The user's keypair references the policy, so the user goes first.
    test.afterAll(async () => {
      const api = await createAdminApiContext();
      try {
        await purgeUserViaApi(api, email).catch((error) =>
          console.warn(`[session-creation] could not purge ${email}:`, error),
        );
        await deleteKeypairResourcePolicyViaApi(api, policyName);
      } finally {
        await api.dispose();
      }
    });

    test('User can see the insufficient-resources warning when the keypair resource policy allows no CPU or memory', async ({
      page,
      request,
    }) => {
      await loginAsCreatedAccount(page, request, email, password, {
        fresh: false,
        path: 'session/start',
      });
      await page
        .getByRole('button', { name: 'Next' })
        .click({ timeout: LAUNCHER_RENDER_TIMEOUT });
      await expect(
        page
          .getByText(
            'Allocatable resources falls below the minimum resource required in the selected image.',
          )
          .filter({ visible: true })
          .first(),
      ).toBeVisible({ timeout: 15000 });
    });
  },
);
