// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 4. Edit Model Card
import { createAdminApiContext } from '../../../utils/admin-api';
import {
  createModelCardViaApi,
  deleteModelCardsByNameViaApi,
} from '../../../utils/api/admin-deployments';
import { AdminModelCardPage } from '../../../utils/classes/AdminModelCardPage';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Admin Model Card Management - Edit',
  { tag: ['@admin-model-card', '@admin', '@crud'] },
  () => {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const cardName = `e2e-test-edit-${suffix}`;
    const folderName = `e2e-test-edit-folder-${suffix}`;

    test.beforeAll(async () => {
      test.setTimeout(120_000);
      const api = await createAdminApiContext();
      try {
        await createModelCardViaApi(api, {
          name: cardName,
          folderName,
          title: 'Original Title',
        });
      } finally {
        await api.dispose();
      }
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi([cardName], [folderName]);
    });

    // The edit modal steps share one card; the only save runs last.
    test('Superadmin can open the Edit Model Card modal, is stopped by validation, can cancel, and can update metadata', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      await adminModelCardPage.applyNameFilter(cardName);
      const row = adminModelCardPage.getRowByName(cardName);
      await expect(row).toBeVisible({ timeout: 15000 });
      const modal = adminModelCardPage.getEditModal();
      const titleInput = modal
        .locator('.uic-form-item')
        .filter({ hasText: 'Title' })
        .getByRole('textbox');

      // 4.1
      await test.step('open the Edit modal from the table row', async () => {
        await adminModelCardPage.openEditModal(cardName);
        await expect(modal.getByText('Edit Model Card')).toBeVisible();
        await expect(adminModelCardPage.getEditModalNameInput()).toHaveValue(
          cardName,
        );
        // The folder is a read-only link, not a select.
        await expect(modal.getByRole('link')).toBeVisible();
        await expect(adminModelCardPage.getEditModalSaveButton()).toBeVisible();
      });

      // 4.3
      await test.step('cannot save with the Name cleared', async () => {
        await adminModelCardPage.getEditModalNameInput().clear();
        await adminModelCardPage.getEditModalSaveButton().click();
        await expect(modal.getByText('Name is required.')).toBeVisible();
        await expect(modal).toBeVisible();
        await adminModelCardPage.getEditModalCancelButton().click();
        await expect(modal).toBeHidden();
      });

      // 4.4
      await test.step('cancel the Edit modal without saving', async () => {
        await adminModelCardPage.openEditModal(cardName);
        await titleInput.clear();
        await titleInput.fill('Should Not Save');
        await adminModelCardPage.getEditModalCancelButton().click();
        await expect(modal).toBeHidden();
        await expect(
          row.getByRole('cell', { name: 'Should Not Save' }),
        ).toBeHidden();
        await expect(
          row.getByRole('cell', { name: 'Original Title' }),
        ).toBeVisible();
      });

      // 4.2
      await test.step("update the model card's metadata", async () => {
        await adminModelCardPage.openEditModal(cardName);
        await expect(adminModelCardPage.getEditModalNameInput()).toHaveValue(
          cardName,
        );
        await titleInput.clear();
        await titleInput.fill('Updated Title');
        const accessLevelFormItem = modal
          .locator('.uic-form-item')
          .filter({ hasText: 'Access Level' });
        await accessLevelFormItem.scrollIntoViewIfNeeded();
        await accessLevelFormItem.getByRole('combobox').click();
        const publicOption = page.getByRole('option', {
          name: 'Public',
          exact: true,
        });
        await publicOption.scrollIntoViewIfNeeded();
        await publicOption.click();
        await adminModelCardPage.getEditModalSaveButton().click();
        await expect(
          adminModelCardPage
            .getToastRegion()
            .getByText('Model card has been updated.'),
        ).toBeVisible({ timeout: 15000 });
        await expect(modal).toBeHidden();
        await expect(
          row.getByRole('cell', { name: 'Updated Title' }),
        ).toBeVisible({ timeout: 15000 });
        await expect(row.getByRole('cell', { name: 'Public' })).toBeVisible({
          timeout: 15000,
        });
      });
    });
  },
);
