// spec: Session Dependency E2E Tests
// Tests for session dependency management via useStartSession (dependencies field).
// Sessions are created via globalThis.backendaiclient API, not through the launcher UI,
// because the session launcher page intentionally has no dependency UI.
import { createAccountApiContext } from '../../utils/admin-api';
import {
  computeSessionBlocker,
  findInstalledSessionImage,
} from '../../utils/api/session';
import { SessionAPIHelper } from '../../utils/classes/session/SessionAPIHelper';
import { loginAsUser, navigateTo, userInfo } from '../../utils/test-util';
import {
  readAccountSettingViaApi,
  waitForAccountSettingsWrite,
  writeAccountSettingViaApi,
} from '../../utils/user-settings-util';
import { test, expect, type Page } from '@playwright/test';

// Scheduling plus image preparation can keep a fresh session in PREPARED past
// two minutes on the nightly target, so the RUNNING waits get a wider bound.
const RUNNING_TIMEOUT = 300000;
const TERMINATE_TIMEOUT = 120000;

// Two tests change the same account setting of the shared user, so the file
// runs in one worker (the config is fullyParallel).
test.describe.configure({ mode: 'default' });

// The session list columns are an account setting of the shared user (ADR 0035).
const COLUMNS_SETTING = 'table_column_overrides.ComputeSessionListPage';

/**
 * Terminates the sessions newest first (dependents before what they depend
 * on), force-terminating (as admin) any that will not go, so a later test or
 * repeat does not compete with them for the same resources. Throws if a
 * session is still left after that.
 */
async function terminateAll(helper: SessionAPIHelper, names: string[]) {
  const failures: unknown[] = [];
  for (const name of [...names].reverse()) {
    try {
      await helper.terminate(name, TERMINATE_TIMEOUT);
    } catch (error) {
      console.log(`Force-terminating session ${name}:`, error);
      await helper
        .forceTerminate(name, TERMINATE_TIMEOUT)
        .catch((forcedError) => failures.push(forcedError));
    }
  }
  if (failures.length > 0) throw failures[0];
}

/**
 * Remembers the shared user's session-list columns and returns a function
 * that writes them back over the API, so a failed run cannot leave a column
 * toggled for the next test.
 */
async function rememberColumns(): Promise<() => Promise<void>> {
  const api = await createAccountApiContext(userInfo.user, 'User');
  let original: unknown;
  try {
    original = await readAccountSettingViaApi(api, COLUMNS_SETTING);
  } catch (error) {
    await api.dispose();
    throw error;
  }
  return async () => {
    try {
      await writeAccountSettingViaApi(api, COLUMNS_SETTING, original);
    } finally {
      await api.dispose();
    }
  };
}

/**
 * Drops settings writes the page still has pending (leaving it flushes them on
 * pagehide) so none can land after `restore`, then runs `restore`.
 */
async function restoreColumnsAfterLeaving(
  page: Page,
  restore: () => Promise<void>,
) {
  await page
    .route('**/admin/gql', (route) =>
      (route.request().postData() ?? '').includes(
        'useAppConfigMyUpsertMutation',
      )
        ? route.abort()
        : route.fallback(),
    )
    .catch(() => undefined);
  await page.goto('about:blank').catch(() => undefined);
  await restore();
}

test.describe(
  'Session Dependency via API',
  { tag: ['@critical', '@session', '@functional', '@requires-session'] },
  () => {
    let createdSessionNames: string[] = [];
    let restoreColumns: (() => Promise<void>) | undefined;

    test.beforeEach(async ({ page, request }) => {
      createdSessionNames = [];
      const blocker = await computeSessionBlocker();
      test.skip(!!blocker, `Needs a session that reaches RUNNING: ${blocker}`);
      await loginAsUser(page, request);
    });

    test.afterEach(async ({ page }) => {
      const restore = restoreColumns;
      restoreColumns = undefined;
      try {
        // Needs the signed-in page, so it runs before the page is left below.
        await terminateAll(new SessionAPIHelper(page), createdSessionNames);
      } finally {
        if (restore) await restoreColumnsAfterLeaving(page, restore);
      }
    });

    test('Creates batch + interactive session with dependency, waits for RUNNING, verifies dependency relationships, then terminates', async ({
      page,
    }) => {
      test.setTimeout(900000);
      const helper = new SessionAPIHelper(page);

      // Navigate to session page first to ensure backendaiclient is ready
      await navigateTo(page, 'session');
      await expect(
        page.getByRole('button', { name: 'Table Settings' }),
      ).toBeVisible({ timeout: 60000 });

      const timestamp = Date.now();
      const batchName = `e2e-dep-batch-${timestamp}`;
      const interactiveName = `e2e-dep-interactive-${timestamp}`;

      const image = await findInstalledSessionImage();

      // ── Step 1: Create a batch session (dependency target) ──────────
      // Batch session auto-terminates when startupCommand finishes,
      // which unblocks the dependent interactive session. It runs longer than
      // the status poll interval (10 s) so the RUNNING step cannot miss it.
      const batchResult = await helper.create({
        sessionName: batchName,
        sessionType: 'batch',
        startupCommand: 'sleep 30',
        image,
      });
      createdSessionNames.push(batchName);
      console.log(`Batch session created: ${batchResult.sessionId}`);

      // ── Step 2: Create interactive session with dependency ──────────
      const interactiveResult = await helper.create({
        sessionName: interactiveName,
        sessionType: 'interactive',
        dependencies: [batchResult.sessionId],
        image,
      });
      createdSessionNames.push(interactiveName);
      console.log(
        `Interactive session created: ${interactiveResult.sessionId}`,
      );

      // ── Step 3: Wait for batch session to reach RUNNING ─────────────
      await helper.waitForStatus(batchName, ['RUNNING'], RUNNING_TIMEOUT);

      // ── Step 4: Wait for batch to auto-terminate ──────────────────
      // Dependent sessions start only after their dependency terminates
      await helper.waitForStatus(batchName, ['TERMINATED'], 120000);

      // ── Step 5: Wait for interactive session to reach RUNNING ───────
      await helper.waitForStatus(interactiveName, ['RUNNING'], RUNNING_TIMEOUT);

      // ── Step 6: Verify dependency display in session detail ─────────
      await navigateTo(page, 'session');
      await expect(
        page.getByRole('button', { name: 'Table Settings' }),
      ).toBeVisible({ timeout: 60000 });

      // Open interactive session detail → verify "Depends on"
      const interactiveRow = page
        .getByRole('row')
        .filter({ hasText: interactiveName });
      await expect(interactiveRow).toBeVisible({ timeout: 10000 });
      await interactiveRow.getByText(interactiveName).click();

      const interactiveDetail = page.getByRole('dialog', {
        name: 'Session Info',
      });
      await expect(interactiveDetail).toBeVisible({ timeout: 10000 });

      const dependsOnLabel = interactiveDetail.getByText('Depends on');
      await expect(dependsOnLabel).toBeVisible({ timeout: 10000 });
      await expect(
        interactiveDetail.getByText(batchName, { exact: false }),
      ).toBeVisible({ timeout: 5000 });

      await interactiveDetail.getByRole('button', { name: 'Close' }).click();
      await expect(interactiveDetail).not.toBeVisible({ timeout: 5000 });

      // ── Step 8: Verify Dependencies column in session list ──────────
      // Toggling the column writes the shared account setting; afterEach
      // writes the original back over the API even if a step below fails.
      restoreColumns = await rememberColumns();

      const settingButton = page.getByRole('button', {
        name: 'Table Settings',
      });
      await settingButton.click();

      const settingModal = page.getByRole('dialog', {
        name: /Table Settings/i,
      });
      await expect(settingModal).toBeVisible({ timeout: 5000 });

      // SessionNodes always defines the column (hidden by default).
      const depCheckbox = settingModal.getByRole('checkbox', {
        name: /Dependencies/i,
      });
      await expect(depCheckbox).toBeVisible({ timeout: 5000 });
      await depCheckbox.check();
      await settingModal.getByRole('button', { name: 'Apply' }).click();
      await expect(settingModal).not.toBeVisible({ timeout: 5000 });

      const dependenciesHeader = page.getByRole('columnheader', {
        name: 'Dependencies',
      });
      await expect(dependenciesHeader).toBeVisible({ timeout: 5000 });

      // Find column index and verify cell content
      const headers = page.getByRole('columnheader');
      const headerCount = await headers.count();
      let depColIndex = -1;
      for (let i = 0; i < headerCount; i++) {
        const text = await headers.nth(i).textContent();
        if (text?.includes('Dependencies')) {
          depColIndex = i;
          break;
        }
      }
      expect(depColIndex).toBeGreaterThanOrEqual(0);

      const depCell = interactiveRow.getByRole('cell').nth(depColIndex);
      await expect(depCell).toContainText(batchName, { timeout: 5000 });

      // Hide it again and wait for the write, so it lands before the restore.
      await settingButton.click();
      await expect(settingModal).toBeVisible({ timeout: 5000 });
      await settingModal
        .getByRole('checkbox', { name: /Dependencies/i })
        .uncheck();
      const hidden = waitForAccountSettingsWrite(page, (settings) => {
        const overrides = settings[COLUMNS_SETTING] as
          Record<string, { hidden?: boolean }> | undefined;
        return !!overrides && overrides.dependencies?.hidden !== false;
      });
      await settingModal.getByRole('button', { name: 'Apply' }).click();
      await expect(settingModal).not.toBeVisible({ timeout: 5000 });
      await hidden;
      await expect(dependenciesHeader).not.toBeVisible();

      // ── Step 9: Terminate sessions ──────────────────────────────────
      // afterEach will handle this via API
    });
  },
);

test.describe(
  'Session Detail - Dependency Display',
  { tag: ['@regression', '@session', '@functional', '@requires-session'] },
  () => {
    let sessionName: string;
    let helper: SessionAPIHelper;

    test.beforeEach(async ({ page, request }) => {
      // Covers the RUNNING wait below plus the test itself.
      test.setTimeout(RUNNING_TIMEOUT + 180000);
      const blocker = await computeSessionBlocker();
      test.skip(!!blocker, `Needs a session that reaches RUNNING: ${blocker}`);
      await loginAsUser(page, request);
      helper = new SessionAPIHelper(page);

      // Create a session so there's always one to click on
      sessionName = `e2e-detail-${Date.now()}`;
      await navigateTo(page, 'session');
      await expect(
        page.getByRole('button', { name: 'Table Settings' }),
      ).toBeVisible({ timeout: 60000 });

      await helper.create({
        sessionName,
        sessionType: 'interactive',
        image: await findInstalledSessionImage(),
      });
      await helper.waitForStatus(sessionName, ['RUNNING'], RUNNING_TIMEOUT);
    });

    test.afterEach(async () => {
      if (helper && sessionName) {
        await terminateAll(helper, [sessionName]);
      }
    });

    test('Session detail drawer renders correctly and shows no dependency info for a session without dependencies', async ({
      page,
    }) => {
      await navigateTo(page, 'session');
      await expect(
        page.getByRole('button', { name: 'Table Settings' }),
      ).toBeVisible({ timeout: 60000 });

      const sessionRow = page.getByRole('row').filter({ hasText: sessionName });
      await expect(sessionRow).toBeVisible({ timeout: 10000 });
      await sessionRow.getByText(sessionName).click();

      const detailDialog = page.getByRole('dialog', {
        name: 'Session Info',
      });
      await expect(detailDialog).toBeVisible({ timeout: 10000 });

      await expect(detailDialog.getByText('Cluster Mode')).toBeVisible({
        timeout: 5000,
      });

      // The dependency rows render only when there are dependencies (the
      // dependent case is covered by the 'Session Dependency via API' test).
      await expect(
        detailDialog.getByText('Depends on', { exact: true }),
      ).toHaveCount(0);
      await expect(
        detailDialog.getByText('Depended on by', { exact: true }),
      ).toHaveCount(0);
    });
  },
);

test.describe(
  'Session List - Dependencies Column',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    let restoreColumns: (() => Promise<void>) | undefined;

    test.beforeEach(async ({ page, request }) => {
      await loginAsUser(page, request, { defer: true });
    });

    test.afterEach(async ({ page }) => {
      if (!restoreColumns) return;
      const restore = restoreColumns;
      restoreColumns = undefined;
      await restoreColumnsAfterLeaving(page, restore);
    });

    test('Dependencies column can be enabled via table settings', async ({
      page,
    }) => {
      const api = await createAccountApiContext(userInfo.user, 'User');
      let original: unknown;
      let read = false;
      restoreColumns = async () => {
        try {
          if (read) {
            await writeAccountSettingViaApi(api, COLUMNS_SETTING, original);
          }
        } finally {
          await api.dispose();
        }
      };
      original = await readAccountSettingViaApi(api, COLUMNS_SETTING);
      read = true;
      // Start from the default columns, where Dependencies is hidden.
      await writeAccountSettingViaApi(api, COLUMNS_SETTING, undefined);

      await navigateTo(page, 'session');
      const settingButton = page.getByRole('button', {
        name: 'Table Settings',
      });
      // The session list's first render waits on many serial queries.
      await expect(settingButton).toBeVisible({ timeout: 60000 });

      const dependenciesHeader = page.getByRole('columnheader', {
        name: 'Dependencies',
      });
      await expect(dependenciesHeader).not.toBeVisible();

      await settingButton.click();

      const settingModal = page
        .getByRole('dialog')
        .filter({ hasText: 'Table Settings' });
      await expect(settingModal).toBeVisible({ timeout: 5000 });

      // SessionNodes always defines the column (hidden by default).
      const dependenciesCheckbox = settingModal.getByRole('checkbox', {
        name: /Dependencies/i,
      });
      await expect(dependenciesCheckbox).toBeVisible({ timeout: 5000 });

      await dependenciesCheckbox.check();

      await settingModal.getByRole('button', { name: 'Apply' }).click();
      await expect(settingModal).not.toBeVisible({ timeout: 5000 });

      await expect(dependenciesHeader).toBeVisible({ timeout: 5000 });

      // Hide it again and wait for the write, so it lands before the restore.
      await settingButton.click();
      await expect(settingModal).toBeVisible({ timeout: 5000 });
      await settingModal
        .getByRole('checkbox', { name: /Dependencies/i })
        .uncheck();
      const hidden = waitForAccountSettingsWrite(page, (settings) => {
        const overrides = settings[COLUMNS_SETTING] as
          Record<string, { hidden?: boolean }> | undefined;
        return !!overrides && overrides.dependencies?.hidden !== false;
      });
      await settingModal.getByRole('button', { name: 'Apply' }).click();
      await expect(settingModal).not.toBeVisible({ timeout: 5000 });
      await hidden;

      await expect(dependenciesHeader).not.toBeVisible();
    });
  },
);
