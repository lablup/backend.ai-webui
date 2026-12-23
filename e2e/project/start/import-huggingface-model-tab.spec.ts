// Verifies the experimental "Import Hugging Face Model" tab in the
// Start From URL modal (FR-3390):
// - hidden by default (experimental user setting off)
// - first tab and active by default when the setting is on
// - hidden when the deployments feature is disabled via menu blocklist
// - client-side validation of the model URL/ID input
// The setting is read live (off -> on in one boot) and again at boot (reload).
import {
  createAccountApiContext,
  createAdminApiContext,
  createUserViaApi,
  purgeUserViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsCreatedAccount, modifyConfigToml } from '../../utils/test-util';
import {
  waitForAccountSettingsSync,
  waitForAccountSettingWrite,
  writeAccountSettingViaApi,
} from '../../utils/user-settings-util';
import { test, expect, Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';

const HF_TAB_NAME = /Import Hugging Face Model/i;
const HF_SETTING = 'experimental_import_from_huggingface';

// The flag lives in the account's userConfig; on the shared admin it would
// add the tab to start-page.spec.ts's modal, so a disposable user holds it.
const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
const FIXTURE = {
  email: `e2e-hf-import-${runId}@lablup.com`,
  password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
};

const openStartFromURLModal = async (page: Page) => {
  const card = page
    .locator('.uic-board-item')
    .filter({ hasText: 'Start From URL' });
  await card.getByRole('button', { name: 'Start Now' }).click();
  await expect(
    page.getByRole('dialog').filter({ hasText: 'Start From URL' }),
  ).toBeVisible();
};

const closeStartFromURLModal = async (page: Page) => {
  const modal = page.getByRole('dialog').filter({ hasText: 'Start From URL' });
  await modal.getByRole('button', { name: 'close' }).click();
  await expect(modal).toBeHidden();
};

// `BAITabs`/`BAITabList` renders Astryx `TabList` items as plain `<button>`s
// (class `astryx-tab`) inside a `navigation "Tabs"` landmark, not
// `role="tab"` (see `start-page.spec.ts`). The active tab carries
// `aria-current="true"` (no `aria-selected`).
const getTabs = (page: Page) =>
  page
    .getByRole('dialog')
    .filter({ hasText: 'Start From URL' })
    .getByRole('navigation', { name: 'Tabs' });

// The flag is an account setting (ADR 0035) held in memory after sign-in, so
// set it in the page and wait until userConfig stored it; `undefined` removes it.
const setHuggingFaceImportSetting = async (
  page: Page,
  value: boolean | undefined,
) => {
  const name = HF_SETTING;
  await waitForAccountSettingsSync(page);
  // An account that already holds the value sends no write.
  const saved = waitForAccountSettingWrite(page, name, value, 5_000).catch(
    (error: Error) => {
      if (error.name !== 'TimeoutError') throw error;
    },
  );
  await page.evaluate(
    ({ name, next }) => {
      document.dispatchEvent(
        new CustomEvent('backendaiwebui.settings:set', {
          detail: { namespace: 'user', name, value: next },
        }),
      );
    },
    { name, next: value },
  );
  await saved;
};

test.describe(
  'Start From URL Modal - Hugging Face Import Tab',
  { tag: ['@regression', '@start', '@functional'] },
  () => {
    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        await createUserViaApi(api, {
          ...FIXTURE,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
        });
      } finally {
        await api.dispose();
      }
    });

    // Best effort: the global teardown sweeps leftover `e2e-` users.
    test.afterAll(async () => {
      const api = await createAdminApiContext();
      try {
        await purgeUserViaApi(api, FIXTURE.email);
      } catch (error) {
        console.warn(`[hf-import] could not purge ${FIXTURE.email}:`, error);
      } finally {
        await api.dispose();
      }
    });

    test('User sees the Hugging Face import tab only after enabling the experimental setting, and its URL is validated', async ({
      page,
      request,
    }) => {
      await loginAsCreatedAccount(
        page,
        request,
        FIXTURE.email,
        FIXTURE.password,
        { fresh: false, path: 'dashboard' },
      );
      await setHuggingFaceImportSetting(page, undefined);

      await test.step('the tab is hidden by default', async () => {
        await openStartFromURLModal(page);
        const tabs = getTabs(page);
        await expect(
          tabs.getByRole('button', { name: HF_TAB_NAME }),
        ).toHaveCount(0);
        await expect(
          tabs.getByRole('button', { name: /Import Notebook/i }),
        ).toHaveAttribute('aria-current', 'true');
        await closeStartFromURLModal(page);
      });

      await setHuggingFaceImportSetting(page, true);

      await test.step('the tab is first and active once enabled', async () => {
        await openStartFromURLModal(page);
        const tabs = getTabs(page).getByRole('button');
        await expect(tabs.first()).toHaveText(HF_TAB_NAME);
        await expect(tabs.first()).toHaveAttribute('aria-current', 'true');
        await expect(
          page.getByLabel(/Hugging Face Model URL or ID/i),
        ).toBeVisible();
        await expect(
          page.getByRole('button', { name: /Download Model To Folder/i }),
        ).toBeVisible();
      });

      await test.step('an invalid model URL is rejected', async () => {
        await page
          .getByLabel(/Hugging Face Model URL or ID/i)
          .fill('https://github.com/owner/repo');
        await page
          .getByRole('button', { name: /Download Model To Folder/i })
          .click();
        await expect(
          page.getByText(/Invalid Hugging Face model/i),
        ).toBeVisible();
      });

      await test.step('the stored setting still shows the tab after a reload', async () => {
        await page.reload();
        await expect(page.getByTestId('user-dropdown-button')).toBeVisible({
          timeout: 30_000,
        });
        await openStartFromURLModal(page);
        const tabs = getTabs(page).getByRole('button');
        await expect(tabs.first()).toHaveText(HF_TAB_NAME);
        await expect(tabs.first()).toHaveAttribute('aria-current', 'true');
      });
    });

    test('User cannot see the Hugging Face import tab when deployments are disabled', async ({
      page,
      request,
    }) => {
      // Blocklist the deployments menu before the app boots so the feature
      // is disabled for the whole session.
      await modifyConfigToml(page, request, {
        menu: { blocklist: 'deployments' },
      });
      const api = await createAccountApiContext(FIXTURE);
      try {
        await writeAccountSettingViaApi(api, HF_SETTING, true);
      } finally {
        await api.dispose();
      }
      await loginAsCreatedAccount(
        page,
        request,
        FIXTURE.email,
        FIXTURE.password,
        { fresh: false, path: 'dashboard' },
      );

      // Proves this boot holds the flag, so the hidden tab below is the blocklist's doing.
      await page.getByTestId('user-dropdown-button').click();
      await page.getByRole('menuitem', { name: 'Preferences' }).click();
      const settingsDialog = page.getByRole('dialog', {
        name: 'Settings & Logs',
      });
      await expect(
        settingsDialog
          .getByTestId('items-experimental-import-from-huggingface')
          .getByRole('checkbox'),
      ).toBeChecked({ timeout: 30_000 });
      await settingsDialog.getByRole('button', { name: 'Close' }).click();
      await expect(settingsDialog).toBeHidden();
      await openStartFromURLModal(page);

      const tabs = getTabs(page);
      await expect(tabs.getByRole('button', { name: HF_TAB_NAME })).toHaveCount(
        0,
      );
      await expect(
        tabs.getByRole('button', { name: /Import Notebook/i }),
      ).toBeVisible();
    });
  },
);
