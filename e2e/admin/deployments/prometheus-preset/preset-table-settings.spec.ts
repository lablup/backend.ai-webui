// spec: e2e/.agent-output/test-plan-auto-scaling-rule-preset.md
// sections: 6.3–6.4 Sorting by hidden columns, 7. Column Visibility, 10. Query Template Copy
import { createAdminApiContext } from '../../../utils/admin-api';
import { createPrometheusPresetViaApi } from '../../../utils/api/admin-deployments';
import { createTestResources } from '../../../utils/test-resources';
import { loginAsAdmin } from '../../../utils/test-util';
import { waitForAccountSettingsWrite } from '../../../utils/user-settings-util';
import { test, expect, Page } from '@playwright/test';

const PRESET_TAB_PATH = 'admin/deployments?tab=prometheus-preset';

const resources = createTestResources();
test.afterEach(() => resources.cleanup());

// Sortable headers take their accessible name from the sort button, which
// falls back to the column key ("Sort by createdAt"), so match the header text.
function presetColumnHeader(page: Page, label: string) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return page
    .getByRole('columnheader')
    .filter({ hasText: new RegExp(`^${escaped}$`) });
}

async function applyColumnSettings(
  page: Page,
  columns: Partial<Record<'Created At' | 'Updated At', boolean>>,
  options: { expectTitle?: boolean; waitForRestore?: boolean } = {},
) {
  await page.getByRole('button', { name: 'Table Settings' }).click();
  const settingsModal = page.getByRole('dialog');
  await expect(settingsModal).toBeVisible();
  if (options.expectTitle) {
    await expect(settingsModal).toContainText('Table Settings');
  }
  for (const [name, checked] of Object.entries(columns)) {
    await settingsModal.getByRole('checkbox', { name }).setChecked(checked);
  }
  // The columns are an account setting (ADR 0035): wait for the restore to land.
  const restored = options.waitForRestore
    ? waitForAccountSettingsWrite(page, (settings) => {
        const overrides = settings[
          'table_column_overrides.AdminPrometheusPreset'
        ] as Record<string, { hidden?: boolean }> | undefined;
        return (
          overrides?.createdAt?.hidden !== false &&
          overrides?.updatedAt?.hidden !== false
        );
      })
    : undefined;
  await settingsModal.getByRole('button', { name: 'Apply' }).click();
  await expect(settingsModal).toBeHidden({ timeout: 30000 });
  await restored;
}

async function expectSortCycle(page: Page, label: string) {
  const header = presetColumnHeader(page, label);
  await header.click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending', {
    timeout: 10000,
  });
  await header.click();
  await expect(header).toHaveAttribute('aria-sort', 'descending', {
    timeout: 10000,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Column Visibility (Table Settings) and sorting by the hidden columns
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Column Visibility',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@functional'] },
  () => {
    // 7.1 + 7.2 + 6.3 + 6.4. One test owns the shared column setting, so no
    // parallel test sees it half-toggled.
    test('Superadmin can show the hidden Created At and Updated At columns, sort by them, and hide them again', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
      await expect(page.getByRole('table')).toBeVisible({ timeout: 30000 });
      const createdAt = presetColumnHeader(page, 'Created At');
      const updatedAt = presetColumnHeader(page, 'Updated At');

      await test.step('hidden by default', async () => {
        await expect(createdAt).toBeHidden();
        await expect(updatedAt).toBeHidden();
      });

      try {
        await test.step('show both via Table Settings', async () => {
          await applyColumnSettings(
            page,
            { 'Created At': true, 'Updated At': true },
            { expectTitle: true },
          );
          await expect(createdAt).toBeVisible({ timeout: 10000 });
          await expect(updatedAt).toBeVisible({ timeout: 10000 });
        });

        await test.step('sort by Created At and by Updated At', async () => {
          await expectSortCycle(page, 'Created At');
          await expectSortCycle(page, 'Updated At');
        });

        await test.step('hide them one at a time', async () => {
          await applyColumnSettings(page, { 'Created At': false });
          await expect(createdAt).toBeHidden();
          await expect(updatedAt).toBeVisible();
          await applyColumnSettings(
            page,
            { 'Updated At': false },
            { waitForRestore: true },
          );
          await expect(updatedAt).toBeHidden();
        });
      } catch (error) {
        // Put the shared account setting back for other tests before failing.
        await page.keyboard.press('Escape').catch(() => {});
        await applyColumnSettings(
          page,
          { 'Created At': false, 'Updated At': false },
          { waitForRestore: true },
        ).catch(() => {});
        throw error;
      }
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 10. Query Template Copy Interaction
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Query Template Copy',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@functional'] },
  () => {
    // 10.1 Superadmin can copy the Query Template text from the table row
    test('Superadmin can copy the Query Template text from the table row via copy icon', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-copy',
      );
      const api = await createAdminApiContext();
      try {
        await createPrometheusPresetViaApi(api, {
          name: presetName,
          metricName: 'e2e_metric',
          queryTemplate: 'rate(container_cpu_usage_seconds_total[5m])',
        });
      } finally {
        await api.dispose();
      }
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });

      const row = page.getByRole('row').filter({ hasText: presetName });
      await expect(row).toBeVisible({ timeout: 30000 });
      // The cell text is truncated with CSS, so locate it by position (3rd cell).
      const queryTemplateCell = row.locator('td').nth(2);
      await expect(queryTemplateCell).toBeVisible({ timeout: 15000 });
      // The label flips from "Copy" to "Copied" after a click.
      const copyButton = queryTemplateCell.getByRole('button', {
        name: /^cop(y|ied)$/i,
      });
      await expect(copyButton).toBeVisible();
      await copyButton.click();
      // BAIText's copy button disables itself for 1.5s after a copy.
      await expect(copyButton).toBeDisabled({ timeout: 5000 });
    });
  },
);
