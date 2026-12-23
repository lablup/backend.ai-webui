// spec: e2e/.agent-output/test-plan-auto-scaling-rule-preset.md
// sections: 5. Filter by Name, 6.1–6.2 Sorting (6.3–6.4 live in preset-table-settings)
import { createAdminApiContext } from '../../../utils/admin-api';
import { createPrometheusPresetViaApi } from '../../../utils/api/admin-deployments';
import { createTestResources } from '../../../utils/test-resources';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

const PRESET_TAB_PATH = 'admin/deployments?tab=prometheus-preset';

const resources = createTestResources();
test.afterEach(() => resources.cleanup());

// Astryx `Table` renders native <table><tbody><tr role="row">; a plain
// getByRole('row') also matches the header row, so exclude it.
function presetDataRows(page: Page) {
  return page
    .getByRole('row')
    .filter({ hasNot: page.getByRole('columnheader') });
}

// The sortable "Name" header is named by its sort button; match its exact
// text so "Metric Name" does not match too.
function presetColumnHeader(page: Page, label: string) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return page
    .getByRole('columnheader')
    .filter({ hasText: new RegExp(`^${escaped}$`) });
}

/**
 * Apply a "Name" filter using BAIPropertyFilter (Astryx PowerSearch): pick the
 * "Name" field, fill the Value in its edit popover, then Apply.
 */
async function applyNameFilter(page: Page, searchValue: string): Promise<void> {
  const searchBar = page.getByRole('combobox', { name: 'Search filters' });
  await searchBar.click();
  await page.getByRole('option', { name: 'Name', exact: true }).click();
  await page.getByRole('textbox', { name: 'Value' }).fill(searchValue);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  // The remove button is "Remove <field>: <operator> <value>" with a
  // truncated value, so match the field and operator.
  await expect(
    page.getByRole('button', { name: /^Remove Name: contains / }),
  ).toBeVisible({ timeout: 5000 });
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Filter by Name
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Filter',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@functional'] },
  () => {
    // 5.1 + 5.2 + 5.3
    test('Superadmin can filter presets by name, sees an empty table when nothing matches, and can clear the filter to restore the list', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-filter-target',
      );
      // The unique `<timestamp>` suffix the registry appended to the name.
      const filterKey = presetName.split('-').pop()!;
      const api = await createAdminApiContext();
      try {
        await createPrometheusPresetViaApi(api, {
          name: presetName,
          metricName: 'e2e_metric',
          queryTemplate: 'up',
        });
      } finally {
        await api.dispose();
      }
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
      await expect(
        page.getByRole('button', { name: /Create Preset/i }),
      ).toBeVisible({ timeout: 60000 });
      const filterGroup = page.getByRole('group', { name: 'Search filters' });
      const removeFilter = page.getByRole('button', {
        name: /^Remove Name: contains /,
      });
      const emptyState = page.getByRole('heading', {
        name: 'No data to display',
      });

      await test.step('a matching filter shows the preset', async () => {
        await applyNameFilter(page, filterKey);
        await expect(filterGroup.getByText(filterKey)).toBeVisible({
          timeout: 5000,
        });
        await expect(
          page.getByRole('row').filter({ hasText: presetName }),
        ).toBeVisible({ timeout: 15000 });
        await removeFilter.click();
        await expect(filterGroup.getByText(filterKey)).toBeHidden({
          timeout: 10000,
        });
      });

      await test.step('a non-matching filter shows the empty state', async () => {
        await applyNameFilter(page, `zzz-e2e-nonexistent-xyz-${Date.now()}`);
        await expect(
          filterGroup.getByText(/zzz-e2e-nonexistent-xyz-/),
        ).toBeVisible({ timeout: 5000 });
        await expect(emptyState).toBeVisible({ timeout: 30000 });
      });

      await test.step('removing the filter restores the list', async () => {
        await removeFilter.click();
        await expect(
          filterGroup.getByText(/zzz-e2e-nonexistent-xyz-/),
        ).toBeHidden({ timeout: 10000 });
        // Parallel tests change the total, so check for rows, not a count.
        await expect(emptyState).toBeHidden({ timeout: 15000 });
        await expect(presetDataRows(page).first()).toBeVisible({
          timeout: 15000,
        });
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 6. Sorting
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Sorting',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@functional'] },
  () => {
    // 6.1 + 6.2
    test('Superadmin can sort presets by Name in ascending and descending order', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
      await expect(page.getByRole('table')).toBeVisible({ timeout: 60000 });
      const nameHeader = presetColumnHeader(page, 'Name');
      await nameHeader.click();
      await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending', {
        timeout: 10000,
      });
      await expect(page.getByRole('table')).toBeVisible();
      await nameHeader.click();
      await expect(nameHeader).toHaveAttribute('aria-sort', 'descending', {
        timeout: 10000,
      });
      await expect(page.getByRole('table')).toBeVisible();
    });
  },
);
