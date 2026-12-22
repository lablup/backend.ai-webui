import {
  createAdminApiContext,
  createUserViaApi,
  purgeUserViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsCreatedAccount } from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';

// The assistant connection is saved in the account's server-side userConfig,
// so the tests log in as a disposable user that has none, never the shared one.
const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
const FIXTURE_EMAIL = `e2e-webui-assistant-${runId}@lablup.com`;
const FIXTURE_PASSWORD = `e2e-${randomBytes(12).toString('hex')}@Pw`;

// The switch itself is a device-local setting, so a fresh browser context
// starts with it off.
const MOCK_ASSISTANT_BASE_URL = 'https://e2e-webui-assistant.example.com/v1';

// Opened from the user menu, as a user does: closing it then keeps the page's path.
async function setWebUIAssistantEnabled(page: Page, enabled: boolean) {
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('menuitem', { name: 'Preferences' }).click();
  const settingsDialog = page.getByRole('dialog', { name: 'Settings & Logs' });
  await expect(settingsDialog).toBeVisible({ timeout: 30000 });
  const checkbox = settingsDialog
    .getByTestId('items-experimental-webui-assistant')
    .getByRole('checkbox', { name: 'WebUI Assistant' });
  await checkbox.setChecked(enabled);
  await expect(checkbox).toBeChecked({ checked: enabled });
  await settingsDialog.getByRole('button', { name: 'Close' }).click();
  await expect(settingsDialog).toBeHidden();
}

test.describe(
  'WebUI Assistant',
  { tag: ['@regression', '@user-settings', '@functional'] },
  () => {
    // In order in one worker, so a run creates one fixture user; unlike
    // 'serial', a failure does not skip the other test.
    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        await createUserViaApi(api, {
          email: FIXTURE_EMAIL,
          password: FIXTURE_PASSWORD,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
        });
      } finally {
        await api.dispose();
      }
    });

    // Best effort: a cleanup failure must not fail passing tests; the global
    // teardown sweeps leftover `e2e-` users.
    test.afterAll(async () => {
      let api: Awaited<ReturnType<typeof createAdminApiContext>> | undefined;
      try {
        api = await createAdminApiContext();
        await purgeUserViaApi(api, FIXTURE_EMAIL);
      } catch (error) {
        console.warn(
          `[webui-assistant] could not purge ${FIXTURE_EMAIL}:`,
          error,
        );
      } finally {
        await api?.dispose();
      }
    });

    test('User can turn on WebUI Assistant and open the Connect modal from the header button', async ({
      page,
      request,
    }) => {
      await loginAsCreatedAccount(
        page,
        request,
        FIXTURE_EMAIL,
        FIXTURE_PASSWORD,
        { fresh: false },
      );
      // The custom endpoint answers the `/models` probe with 401, so nothing is saved.
      await page.route(`${MOCK_ASSISTANT_BASE_URL}/models`, async (route) => {
        const corsHeaders = {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': 'authorization, content-type',
          'access-control-allow-methods': 'GET, OPTIONS',
        };
        if (route.request().method() === 'OPTIONS') {
          await route.fulfill({ status: 204, headers: corsHeaders });
          return;
        }
        await route.fulfill({
          status: 401,
          headers: corsHeaders,
          contentType: 'application/json',
          body: JSON.stringify({ error: { message: 'Invalid API key' } }),
        });
      });
      // Replaces the header's Dark mode button while the setting is on.
      const assistantButton = page.getByTestId('button-webui-assistant');

      await test.step('turning the setting on shows the header button', async () => {
        await setWebUIAssistantEnabled(page, true);
        await expect(assistantButton).toBeVisible();
        await expect(assistantButton).toHaveAccessibleName(
          'Open WebUI Assistant',
        );
      });

      await test.step('the button opens the Connect modal; a rejected custom endpoint shows an error', async () => {
        const modal = page.getByRole('dialog', {
          name: 'Connect WebUI Assistant',
        });
        const customEndpoint = modal.getByRole('radio', {
          name: 'Custom endpoint',
        });
        await assistantButton.click();
        await expect(
          modal.getByRole('radio', { name: 'Deployment', exact: true }),
        ).toBeVisible();
        await expect(customEndpoint).toBeVisible();
        await customEndpoint.click();
        await expect(customEndpoint).toBeChecked();
        await modal
          .getByRole('textbox', { name: 'Base URL' })
          .fill(MOCK_ASSISTANT_BASE_URL);
        await modal
          .getByLabel('API key', { exact: true })
          .fill('e2e-invalid-api-key');
        await modal
          .getByRole('button', { name: 'Connect', exact: true })
          .click();

        await expect(
          modal.getByRole('alert').filter({
            hasText: 'The endpoint rejected the request (401/403).',
          }),
        ).toBeVisible();

        await modal.getByRole('button', { name: 'Cancel' }).click();
        await expect(modal).toBeHidden();
      });

      await test.step('turning the setting off hides the header button', async () => {
        await setWebUIAssistantEnabled(page, false);
        await expect(assistantButton).toBeHidden();
      });
    });
  },
);
