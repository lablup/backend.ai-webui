// Covers FR-3476: Category / Display Name / UI Option (slider, number,
// select, checkbox, text) on the Runtime Parameter admin create/update
// modal. These fields require manager >= 26.9.0.
import { deleteRuntimeVariantPresetsByNameViaApi } from '../../../utils/api/admin-deployments';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

// The canonical path: the legacy `/admin-deployments` alias adds a redirect hop.
const PRESET_TAB_PATH = 'admin/deployments?tab=runtime-variant-presets';

// Names of the presets a test may have created, deleted through the API.
const created: string[] = [];
test.afterEach(async () => {
  await deleteRuntimeVariantPresetsByNameViaApi(created.splice(0));
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Opens the Create Parameter modal, selects the first runtime variant and
 * fills the required fields. Retried once: a dev-server HMR reload can drop the modal.
 */
async function openCreateModalWithRequiredFields(
  page: Page,
  name: string,
  key: string,
): Promise<ReturnType<Page['getByRole']>> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      if (attempt > 1) await page.reload();
      await expect(
        page.getByRole('button', { name: /Create Parameter/i }),
      ).toBeVisible({ timeout: 60000 });
      await page.getByRole('button', { name: /Create Parameter/i }).click();
      const modal = page.getByRole('dialog');
      await expect(modal).toBeVisible();

      // Runtime Variant is a `BAIComplexSelect`: a combobox trigger named by
      // the field label opening a `role="dialog"` popup of options.
      const runtimeVariantSelect = modal.getByRole('combobox', {
        name: 'Runtime Variant',
        exact: true,
      });
      await expect(runtimeVariantSelect).toBeVisible({ timeout: 30000 });
      await runtimeVariantSelect.click();
      const variantPopup = page.getByRole('dialog', {
        name: 'Runtime Variant',
        exact: true,
      });
      const variantOption = variantPopup.getByRole('option').first();
      await expect(variantOption).toBeVisible({ timeout: 15000 });
      await variantOption.click();
      await expect(variantPopup).toBeHidden({ timeout: 10000 });

      // Astryx 0.7.0 doubles a Form.Item input's accessible name ("Name
      // Name"), so match by label rather than by role name.
      await modal.getByLabel('Name', { exact: true }).fill(name);
      await modal.getByLabel('Key', { exact: true }).fill(key);
      await expect(modal.getByLabel('Name', { exact: true })).toHaveValue(name);

      return modal;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function selectValueType(
  page: Page,
  modal: ReturnType<Page['getByRole']>,
  label: string,
): Promise<void> {
  await modal.getByRole('button', { name: /^Value Type/ }).click();
  await page.getByRole('option', { name: label, exact: true }).click();
}

// ─────────────────────────────────────────────────────────────────────────────
// Category / Display Name / UI Option, created and reopened for edit
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Runtime Parameter - UI Metadata',
  {
    tag: [
      '@runtime-variant-preset',
      '@admin',
      '@crud',
      '@requires-manager-v26.9',
    ],
  },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { path: PRESET_TAB_PATH });
    });

    // Former "create with Category, Display Name, SELECT" + "Editing a SELECT
    // preset re-populates category, display name and every choice row".
    test('Superadmin can create a SELECT preset with Category and Display Name, and editing it re-populates every field and choice row', async ({
      page,
    }) => {
      const presetName = `e2e-preset-select-${Date.now()}`;
      created.push(presetName);
      const modal = await openCreateModalWithRequiredFields(
        page,
        presetName,
        `E2E_KEY_${Date.now()}`,
      );

      await modal.getByLabel('Category', { exact: true }).fill('e2e_category');
      await modal
        .getByLabel('Display Name', { exact: true })
        .fill('E2E Display Name');
      await modal.getByRole('button', { name: /^UI Type/ }).click();
      await page.getByRole('option', { name: 'Select', exact: true }).click();

      const choiceRows = modal.locator('input[placeholder="e.g., fp16"]');
      const labelRows = modal.locator('input[placeholder="e.g., FP16"]');
      await test.step('add three choice rows and remove the third', async () => {
        await modal.getByRole('button', { name: /Add Choice/i }).click();
        await modal.getByRole('button', { name: /Add Choice/i }).click();
        await choiceRows.nth(0).fill('fp16');
        await labelRows.nth(0).fill('FP16');
        await choiceRows.nth(1).fill('bf16');
        await labelRows.nth(1).fill('BF16');
        // Removing a third row checks that `remove()` targets the right index.
        await modal.getByRole('button', { name: /Add Choice/i }).click();
        await choiceRows.nth(2).fill('int8');
        await labelRows.nth(2).fill('INT8');
        await expect(choiceRows).toHaveCount(3);
        await modal
          .getByRole('button', { name: 'Remove', exact: true })
          .nth(2)
          .click();
        await expect(choiceRows).toHaveCount(2);
        await expect(choiceRows.nth(0)).toHaveValue('fp16');
        await expect(choiceRows.nth(1)).toHaveValue('bf16');
      });

      await test.step('create', async () => {
        await modal.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByText('Runtime parameter has been created.').first(),
        ).toBeVisible({ timeout: 60000 });
        await expect(modal).toBeHidden({ timeout: 30000 });
      });

      await test.step('edit re-populates every field and choice row', async () => {
        const row = page.getByRole('row').filter({ hasText: presetName });
        await expect(row).toBeVisible({ timeout: 60000 });
        await row.getByRole('button', { name: 'Edit', exact: true }).click();
        const editModal = page.getByRole('dialog');
        await expect(editModal).toBeVisible();
        await expect(editModal).toContainText('Edit Parameter');
        await expect(
          editModal.getByLabel('Category', { exact: true }),
        ).toHaveValue('e2e_category');
        await expect(
          editModal.getByLabel('Display Name', { exact: true }),
        ).toHaveValue('E2E Display Name');
        // The regression: the row count was right but the inputs came back empty.
        const editChoiceRows = editModal.locator(
          'input[placeholder="e.g., fp16"]',
        );
        const editLabelRows = editModal.locator(
          'input[placeholder="e.g., FP16"]',
        );
        await expect(editChoiceRows).toHaveCount(2);
        await expect(editChoiceRows.nth(0)).toHaveValue('fp16');
        await expect(editLabelRows.nth(0)).toHaveValue('FP16');
        await expect(editChoiceRows.nth(1)).toHaveValue('bf16');
        await expect(editLabelRows.nth(1)).toHaveValue('BF16');
        await editModal.getByRole('button', { name: 'Cancel' }).click();
      });
    });

    // Former "cannot save SLIDER without Minimum/Maximum", "cannot save SLIDER
    // with a negative Step" and "create a preset with a SLIDER UI option".
    test('Superadmin cannot save a SLIDER UI option without Minimum/Maximum or with a negative Step, and can create a valid one', async ({
      page,
    }) => {
      // Registered before any submit: a broken rule would create the preset.
      const presetName = `e2e-preset-slider-${Date.now()}`;
      created.push(presetName);
      const modal = await openCreateModalWithRequiredFields(
        page,
        presetName,
        `E2E_KEY_${Date.now()}`,
      );
      // Slider is offered only for a numeric value type; create mode defaults to String.
      await selectValueType(page, modal, 'Integer');
      await modal.getByRole('button', { name: /^UI Type/ }).click();
      await page.getByRole('option', { name: 'Slider', exact: true }).click();
      const minimum = modal.getByRole('spinbutton', { name: 'Minimum' });
      const maximum = modal.getByRole('spinbutton', { name: 'Maximum' });
      const step = modal.getByRole('spinbutton', { name: 'Step' });
      const create = modal.getByRole('button', { name: 'Create' });

      await test.step('Minimum and Maximum are required', async () => {
        await create.click();
        await expect(
          modal.getByText('Minimum value is required.'),
        ).toBeVisible();
        await expect(
          modal.getByText('Maximum value is required.'),
        ).toBeVisible();
      });

      await test.step('Step must be positive', async () => {
        await minimum.fill('0');
        await maximum.fill('8');
        await step.fill('-1');
        await create.click();
        await expect(
          modal.getByText('Step must be greater than 0.'),
        ).toBeVisible();
        await expect(modal).toBeVisible();
      });

      await test.step('a valid slider is created and round-trips', async () => {
        await step.fill('1');
        await create.click();
        await expect(
          page.getByText('Runtime parameter has been created.').first(),
        ).toBeVisible({ timeout: 60000 });
        await expect(modal).toBeHidden({ timeout: 30000 });
        // The fields render only for uiType SLIDER, so this also proves the type.
        const row = page.getByRole('row').filter({ hasText: presetName });
        await expect(row).toBeVisible({ timeout: 60000 });
        await row.getByRole('button', { name: 'Edit', exact: true }).click();
        const editModal = page.getByRole('dialog');
        await expect(editModal).toBeVisible();
        await expect(
          editModal.getByRole('spinbutton', { name: 'Minimum' }),
        ).toHaveValue('0');
        await expect(
          editModal.getByRole('spinbutton', { name: 'Maximum' }),
        ).toHaveValue('8');
        await expect(
          editModal.getByRole('spinbutton', { name: 'Step' }),
        ).toHaveValue('1');
        await editModal.getByRole('button', { name: 'Cancel' }).click();
      });
    });
  },
);
