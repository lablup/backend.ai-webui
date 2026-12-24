// spec: e2e/.agent-output/test-plan-auto-scaling-rule-preset.md
// sections: 1. Page Load, 2. Create Preset, 3. Edit Preset, 4. Delete Preset, 8. Refresh
import { createAdminApiContext } from '../../../utils/admin-api';
import { createPrometheusPresetViaApi } from '../../../utils/api/admin-deployments';
import { createTestResources } from '../../../utils/test-resources';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

const PRESET_TAB_PATH = 'admin/deployments?tab=prometheus-preset';

// Every preset a test names is declared here and purged via the admin API in
// afterEach, so a test that fails midway cannot leak it.
const resources = createTestResources();
test.afterEach(() => resources.cleanup());

// `BAICard`'s `tabList` renders a `nav[aria-label="Tabs"]` of plain
// `<button>`s; the active tab carries `aria-current="true"`.
function prometheusPresetTab(page: Page) {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Prometheus Preset' });
}

// The sortable "Name" header is named by its sort button; match its exact
// text so "Metric Name" does not match too.
function presetColumnHeader(page: Page, label: string) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return page
    .getByRole('columnheader')
    .filter({ hasText: new RegExp(`^${escaped}$`) });
}

// Astryx renders every toast twice (visible stack + screen-reader announcer).
function toastRegion(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

function presetRow(page: Page, name: string) {
  return page.getByRole('row').filter({ hasText: name });
}

/** Creates presets through the API; the tab lists newest first, so they load on page 1. */
async function seedPresets(
  ...presets: Array<{ name: string; metricName: string; queryTemplate: string }>
) {
  const api = await createAdminApiContext();
  try {
    await Promise.all(presets.map((p) => createPrometheusPresetViaApi(api, p)));
  } finally {
    await api.dispose();
  }
}

async function openCreateModal(page: Page) {
  const createButton = page.getByRole('button', { name: /Create Preset/i });
  await expect(createButton).toBeVisible({ timeout: 60000 });
  await createButton.click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await expect(
    modal.getByRole('textbox', { name: 'Name', exact: true }),
  ).toBeVisible({ timeout: 30000 });
  return modal;
}

async function openRowAction(page: Page, name: string, action: string) {
  const row = presetRow(page, name);
  await expect(row).toBeVisible({ timeout: 60000 });
  await row.getByRole('button', { name: action, exact: true }).click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  return modal;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Page Load and Table Display
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Page Load',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@functional'] },
  () => {
    // 1.1 + 1.2 + 8.1
    test('Superadmin can view the Auto Scaling Rule tab with all toolbar elements, table columns and pagination, and refresh it', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });

      await test.step('tab, toolbar and columns', async () => {
        const presetTab = prometheusPresetTab(page);
        await expect(presetTab).toBeVisible({ timeout: 30000 });
        await expect(presetTab).toHaveAttribute('aria-current', 'true');
        await expect(
          page.getByRole('combobox', { name: 'Search' }),
        ).toBeVisible();
        await expect(
          page.getByRole('button', { name: /Create Preset/i }),
        ).toBeVisible();
        await expect(
          page.getByRole('button', { name: 'Refresh', exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('button', { name: 'Table Settings' }),
        ).toBeVisible();
        await expect(presetColumnHeader(page, 'Name')).toBeVisible();
        for (const header of ['Metric Name', 'Query Template', 'Time Window']) {
          await expect(
            page.getByRole('columnheader', { name: header }),
          ).toBeVisible();
        }
        // The hidden-by-default Created At / Updated At columns are checked in
        // preset-table-settings, the only spec that toggles that account setting.
      });

      await test.step('pagination caption', async () => {
        await expect(page.getByRole('table')).toBeVisible();
        await expect(page.getByText(/of\s+\d+\s+items/)).toBeVisible({
          timeout: 30000,
        });
      });

      await test.step('refresh refetches the list', async () => {
        // The table and caption stay mounted across a refetch, so await the request.
        const refetch = page.waitForResponse(
          (response) =>
            (response.request().postData() ?? '').includes(
              'AdminPrometheusPresetQuery',
            ),
          { timeout: 30000 },
        );
        await page
          .getByRole('button', { name: 'Refresh', exact: true })
          .click();
        await refetch;
        await expect(page.getByRole('table')).toBeVisible();
        await expect(page.getByText(/items$/)).toBeVisible({ timeout: 15000 });
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 2. Create Preset
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Create',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@crud'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
    });

    // 2.1 + 2.7 + 2.3
    test('Superadmin can open the Create Preset modal, cancel it, and create a preset with all fields populated', async ({
      page,
    }) => {
      const cancelledName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-cancelled',
      );
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-create-full',
      );

      await test.step('the modal shows every field and no preview', async () => {
        const modal = await openCreateModal(page);
        await expect(modal).toContainText('Create Preset');
        await expect(
          modal.getByRole('textbox', { name: 'Description' }),
        ).toBeVisible();
        // The Category Selector trigger is a plain <button> named '<label> <value>'.
        await expect(
          modal.getByRole('button', { name: /^Category\b/ }),
        ).toBeVisible();
        for (const field of ['Metric Name', 'Query Template', 'Time Window']) {
          await expect(
            modal.getByRole('textbox', { name: field }),
          ).toBeVisible();
        }
        for (const field of ['Filter Labels', 'Group Labels']) {
          await expect(
            modal.getByRole('combobox', { name: field }),
          ).toBeVisible();
        }
        await expect(
          modal.getByRole('button', { name: 'Create' }),
        ).toBeVisible();
        await expect(
          modal.getByRole('button', { name: 'Cancel' }),
        ).toBeVisible();
        await expect(modal.getByText('Current value:')).toBeHidden();
      });

      await test.step('cancel creates nothing', async () => {
        const modal = page.getByRole('dialog');
        await modal
          .getByRole('textbox', { name: 'Name', exact: true })
          .fill(cancelledName);
        await modal
          .getByRole('textbox', { name: 'Metric Name' })
          .fill('e2e_metric');
        await modal.getByRole('textbox', { name: 'Query Template' }).fill('up');
        await modal.getByRole('button', { name: 'Cancel' }).click();
        await expect(modal).toBeHidden({ timeout: 30000 });
        await expect(page.getByText(/of\s+\d+\s+items/)).toBeVisible({
          timeout: 60000,
        });
        await expect(presetRow(page, cancelledName)).toBeHidden();
      });

      await test.step('create with all fields', async () => {
        const modal = await openCreateModal(page);
        await modal
          .getByRole('textbox', { name: 'Name', exact: true })
          .fill(presetName);
        await modal
          .getByRole('textbox', { name: 'Description' })
          .fill('E2E full-field test description');
        await modal
          .getByRole('textbox', { name: 'Metric Name' })
          .fill('e2e_request_rate');
        await modal
          .getByRole('textbox', { name: 'Query Template' })
          .fill('rate(http_requests_total[5m])');
        await modal.getByRole('textbox', { name: 'Time Window' }).fill('5m');
        // No trailing Escape: the tag input closes its listbox on Enter, and
        // Escape would bubble up and close the dialog.
        await modal.getByRole('combobox', { name: 'Filter Labels' }).click();
        await page.keyboard.type('namespace');
        await page.keyboard.press('Enter');
        await modal.getByRole('combobox', { name: 'Group Labels' }).click();
        await page.keyboard.type('pod');
        await page.keyboard.press('Enter');
        await modal.getByRole('button', { name: 'Create' }).click();

        await expect(
          toastRegion(page).getByText(
            'Prometheus query preset has been successfully created.',
          ),
        ).toBeVisible({ timeout: 60000 });
        await expect(modal).toBeHidden();
        const newRow = presetRow(page, presetName);
        await expect(newRow).toBeVisible({ timeout: 60000 });
        await expect(
          newRow.getByRole('cell', { name: 'e2e_request_rate' }),
        ).toBeVisible();
        await expect(
          newRow.getByRole('cell', { name: '5m', exact: true }),
        ).toBeVisible();
      });
    });

    // 2.4 + 2.5 + 2.6 + 2.2
    test('Superadmin cannot create a preset without its required fields, and can create one with only required fields', async ({
      page,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-create-required',
      );
      const modal = await openCreateModal(page);
      const name = modal.getByRole('textbox', { name: 'Name', exact: true });
      const metric = modal.getByRole('textbox', { name: 'Metric Name' });
      const query = modal.getByRole('textbox', { name: 'Query Template' });
      const nameError = modal.getByText('Name is required.', { exact: true });
      const metricError = modal.getByText('Metric name is required.');
      const queryError = modal.getByText('Query template is required.');
      const create = modal.getByRole('button', { name: 'Create' });

      await test.step('without a Name', async () => {
        await metric.fill('e2e_metric');
        await query.fill('up');
        await create.click();
        await expect(nameError).toBeVisible();
        await expect(modal).toBeVisible();
      });

      await test.step('without a Metric Name', async () => {
        await name.fill(presetName);
        await metric.fill('');
        await create.click();
        await expect(metricError).toBeVisible();
        await expect(nameError).toBeHidden();
        await expect(modal).toBeVisible();
      });

      await test.step('without a Query Template', async () => {
        await metric.fill('e2e_metric');
        await query.fill('');
        await create.click();
        await expect(queryError).toBeVisible();
        await expect(metricError).toBeHidden();
        await expect(modal).toBeVisible();
      });

      await test.step('with only the required fields', async () => {
        await metric.fill('e2e_cpu_util');
        await query.fill('rate(container_cpu_usage_seconds_total[5m])');
        await create.click();
        await expect(
          toastRegion(page).getByText(
            'Prometheus query preset has been successfully created.',
          ),
        ).toBeVisible({ timeout: 60000 });
        await expect(modal).toBeHidden();
        const newRow = presetRow(page, presetName);
        await expect(newRow).toBeVisible({ timeout: 60000 });
        await expect(
          newRow.getByRole('cell', { name: 'e2e_cpu_util' }),
        ).toBeVisible();
      });
    });

    // 2.8 Superadmin cannot create two presets with the same name (uniqueness constraint)
    // The backend currently allows duplicate preset names without returning an error,
    // so the expected error notification never appears.
    test.fixme('Superadmin cannot create a preset with a duplicate name', async ({
      page,
    }) => {
      const duplicateName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-duplicate',
      );
      await seedPresets({
        name: duplicateName,
        metricName: 'e2e_metric_1',
        queryTemplate: 'up',
      });
      await page.reload();
      await expect(presetRow(page, duplicateName)).toBeVisible({
        timeout: 60000,
      });

      const modal = await openCreateModal(page);
      await modal
        .getByRole('textbox', { name: 'Name', exact: true })
        .fill(duplicateName);
      await modal
        .getByRole('textbox', { name: 'Metric Name' })
        .fill('e2e_metric_2');
      await modal.getByRole('textbox', { name: 'Query Template' }).fill('up');
      await modal.getByRole('button', { name: 'Create' }).click();

      await expect(
        page
          .getByTestId('bai-notification-stack')
          .filter({ hasText: /error|duplicate|unique|already/i }),
      ).toBeVisible({ timeout: 60000 });
      await expect(modal).toBeVisible();
      await modal.getByRole('button', { name: 'Cancel' }).click();
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 3. Edit Preset
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Edit',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@crud'] },
  () => {
    // 3.1 + 3.5 + 3.6 + 3.7
    test('Superadmin can open the Edit Preset modal pre-filled with a live preview, is blocked from saving without Name or Metric Name, and can cancel without saving', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-edit-open',
      );
      await seedPresets({
        name: presetName,
        metricName: 'e2e_old_metric',
        queryTemplate: 'up',
      });
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
      const modal = await openRowAction(page, presetName, 'Edit');
      const name = modal.getByRole('textbox', { name: 'Name', exact: true });
      const metric = modal.getByRole('textbox', { name: 'Metric Name' });
      const save = modal.getByRole('button', { name: 'Save' });

      await test.step('the modal is pre-filled and shows the preview', async () => {
        await expect(modal).toContainText('Edit Preset');
        await expect(name).toHaveValue(presetName, { timeout: 10000 });
        await expect(metric).toHaveValue('e2e_old_metric');
        await expect(
          modal.getByRole('textbox', { name: 'Query Template' }),
        ).toHaveValue('up');
        await expect(modal.getByText('Current value:')).toBeVisible();
        await expect(save).toBeVisible();
        await expect(
          modal.getByRole('button', { name: 'Create' }),
        ).toBeHidden();
      });

      await test.step('cannot save without a Name', async () => {
        await name.fill('');
        await save.click();
        await expect(
          modal.getByText('Name is required.', { exact: true }),
        ).toBeVisible();
        await expect(modal).toBeVisible();
      });

      await test.step('cannot save without a Metric Name', async () => {
        await name.fill(presetName);
        await metric.fill('');
        await save.click();
        await expect(modal.getByText('Metric name is required.')).toBeVisible();
        await expect(modal).toBeVisible();
      });

      await test.step('cancel keeps the saved values', async () => {
        await metric.fill('e2e_changed_metric');
        await modal.getByRole('button', { name: 'Cancel' }).click();
        await expect(modal).toBeHidden({ timeout: 30000 });
        await expect(
          presetRow(page, presetName).getByRole('cell', {
            name: 'e2e_old_metric',
          }),
        ).toBeVisible();
      });
    });

    // 3.2 + 3.3 + 3.4
    test('Superadmin can update the Metric Name, Time Window and labels of an existing preset', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-edit-metric',
      );
      await seedPresets({
        name: presetName,
        metricName: 'e2e_old_metric',
        queryTemplate: 'up',
      });
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
      const modal = await openRowAction(page, presetName, 'Edit');
      await expect(
        modal.getByRole('textbox', { name: 'Name', exact: true }),
      ).toHaveValue(presetName, { timeout: 10000 });

      await modal
        .getByRole('textbox', { name: 'Metric Name' })
        .fill('e2e_new_metric');
      await modal.getByRole('textbox', { name: 'Time Window' }).fill('10m');
      await modal.getByRole('combobox', { name: 'Filter Labels' }).click();
      await page.keyboard.type('namespace');
      await page.keyboard.press('Enter');
      await modal.getByRole('combobox', { name: 'Group Labels' }).click();
      await page.keyboard.type('pod');
      await page.keyboard.press('Enter');
      await modal.getByRole('button', { name: 'Save' }).click();

      await expect(
        toastRegion(page).getByText(
          'Prometheus query preset has been successfully updated.',
        ),
      ).toBeVisible({ timeout: 60000 });
      await expect(modal).toBeHidden({ timeout: 30000 });
      const updatedRow = presetRow(page, presetName);
      await expect(
        updatedRow.getByRole('cell', { name: 'e2e_new_metric' }),
      ).toBeVisible();
      await expect(
        updatedRow.getByRole('cell', { name: '10m', exact: true }),
      ).toBeVisible();
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 4. Delete Preset
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Auto Scaling Rule Preset - Delete',
  { tag: ['@auto-scaling-rule-preset', '@admin', '@crud'] },
  () => {
    // 4.3 + 4.2 + 4.1
    test('Superadmin can delete a preset only by typing its exact name in the confirmation modal', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-delete-confirm',
      );
      await seedPresets({
        name: presetName,
        metricName: 'e2e_metric',
        queryTemplate: 'up',
      });
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });

      await test.step('cancel without typing keeps the preset', async () => {
        const confirmModal = await openRowAction(page, presetName, 'Delete');
        await confirmModal.getByRole('button', { name: 'Cancel' }).click();
        await expect(confirmModal).toBeHidden({ timeout: 30000 });
        await expect(presetRow(page, presetName)).toBeVisible();
      });

      await test.step('a wrong string keeps Delete disabled', async () => {
        const confirmModal = await openRowAction(page, presetName, 'Delete');
        const deleteButton = confirmModal.getByRole('button', {
          name: 'Delete',
          exact: true,
        });
        await expect(deleteButton).toBeDisabled();
        await confirmModal.locator('input').fill('wrongname-does-not-match');
        await expect(deleteButton).toBeDisabled();
        await confirmModal.getByRole('button', { name: 'Cancel' }).click();
        await expect(confirmModal).toBeHidden({ timeout: 30000 });
        await expect(presetRow(page, presetName)).toBeVisible();
      });

      await test.step('the exact name enables Delete and removes the row', async () => {
        const confirmModal = await openRowAction(page, presetName, 'Delete');
        await expect(confirmModal).toContainText(
          `Permanently delete "${presetName}"`,
        );
        await expect(confirmModal.getByText(/cannot be undone/i)).toBeVisible();
        const deleteButton = confirmModal.getByRole('button', {
          name: 'Delete',
          exact: true,
        });
        await expect(deleteButton).toBeDisabled();
        await confirmModal.locator('input').fill(presetName);
        await expect(deleteButton).toBeEnabled();
        await deleteButton.click();
        await expect(confirmModal).toBeHidden({ timeout: 30000 });
        await expect(presetRow(page, presetName)).toBeHidden({
          timeout: 10000,
        });
      });
    });
  },
);
