// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 5. Delete Model Card
import {
  createModelCardsViaApi,
  deleteModelCardsByNameViaApi,
  type ModelCardFixture,
} from '../../../utils/api/admin-deployments';
import { AdminModelCardPage } from '../../../utils/classes/AdminModelCardPage';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

test.describe(
  'Admin Model Card Management - Delete',
  { tag: ['@admin-model-card', '@admin', '@crud'] },
  () => {
    test.setTimeout(150000);
    let cards: ModelCardFixture[] = [];

    test.afterEach(async () => {
      await deleteModelCardsByNameViaApi(
        cards.map((c) => c.name),
        [...new Set(cards.map((c) => c.folderName))],
      );
      cards = [];
    });

    // Seeds the cards through the API while the app boots, then filters to them.
    async function openWithCards(
      page: Page,
      request: Parameters<typeof loginAsAdmin>[1],
      prefix: string,
      count: number,
      options?: { sharedFolder?: boolean },
    ): Promise<AdminModelCardPage> {
      const adminModelCardPage = new AdminModelCardPage(page);
      const name = `${prefix}-${Date.now()}`;
      const [seeded] = await Promise.all([
        createModelCardsViaApi(name, count, options),
        loginAsAdmin(page, request, { defer: true }),
      ]);
      cards = seeded;
      await adminModelCardPage.goto();
      await adminModelCardPage.applyNameFilter(name);
      await expect(adminModelCardPage.getDataRows()).toHaveCount(count, {
        timeout: 30000,
      });
      return adminModelCardPage;
    }

    // 5.5, 5.6, 5.2, 5.1, 5.8
    test('Superadmin can select and deselect a model card, cancel its deletion, and delete the card only', async ({
      page,
      request,
    }) => {
      const adminModelCardPage = await openWithCards(
        page,
        request,
        'e2e-test-delete-single',
        1,
      );
      const [{ name: cardName }] = cards;
      const selectionLabel = adminModelCardPage.getSelectionLabel();

      await test.step('clear a row selection with Deselect all', async () => {
        const rowCheckbox = adminModelCardPage.getRowCheckbox(cardName);
        await rowCheckbox.check();
        await expect(selectionLabel).toBeVisible();
        await page.getByRole('button', { name: 'Deselect all' }).click();
        await expect(rowCheckbox).not.toBeChecked();
        await expect(selectionLabel).toBeHidden();
      });

      await test.step('select all rows with the header checkbox', async () => {
        // click(), not check(): the header box can start indeterminate.
        await adminModelCardPage.getHeaderCheckbox().click();
        await expect(selectionLabel).toBeVisible();
        const selected = Number(
          (await selectionLabel.textContent())?.match(/(\d+) selected/)?.[1] ??
            0,
        );
        expect(selected).toBeGreaterThan(0);
        await page.getByRole('button', { name: 'Deselect all' }).click();
        await expect(selectionLabel).toBeHidden();
      });

      await test.step('cancel a single-delete confirmation', async () => {
        await adminModelCardPage.clickDeleteForRow(cardName);
        await adminModelCardPage.getDeleteCancelButton().click();
        await expect(adminModelCardPage.getDeleteConfirmDialog()).toBeHidden();
        await expect(adminModelCardPage.getRowByName(cardName)).toBeVisible();
      });

      await test.step('delete the card only, with typed confirmation', async () => {
        await adminModelCardPage.clickDeleteForRow(cardName);
        const confirmDialog = adminModelCardPage.getDeleteConfirmDialog();
        await expect(
          confirmDialog.getByText(/Are you sure you want to delete/),
        ).toBeVisible();
        await expect(
          confirmDialog.getByText(cardName, { exact: true }).first(),
        ).toBeVisible();
        await expect(
          confirmDialog.getByText('This action cannot be undone.'),
        ).toBeVisible();
        await expect(adminModelCardPage.getDeleteConfirmButton()).toBeVisible();
        await expect(adminModelCardPage.getDeleteCancelButton()).toBeVisible();
        await expect(
          adminModelCardPage.getAlsoDeleteFolderCheckbox(),
        ).toBeVisible();
        await expect(
          adminModelCardPage.getAlsoDeleteFolderCheckbox(),
        ).not.toBeChecked();
        await adminModelCardPage.getDeleteConfirmInput().fill(cardName);
        await adminModelCardPage.getDeleteConfirmButton().click();
        // Card-only deletion is a plain toast with no trash link.
        await expect(
          adminModelCardPage
            .getToastRegion()
            .getByText(
              'Model card has been deleted. The model folder was not deleted.',
            ),
        ).toBeVisible({ timeout: 30000 });
        await expect(adminModelCardPage.getPaginationInfo()).toContainText(
          '0 items',
        );
      });
    });

    // 5.7
    test('Superadmin can delete a model card and its associated folder, and navigate to trash with folder filter', async ({
      page,
      request,
    }) => {
      const adminModelCardPage = await openWithCards(
        page,
        request,
        'e2e-test-delete-with-folder',
        1,
      );
      const [{ name: cardName, folderName }] = cards;

      await adminModelCardPage.clickDeleteForRow(cardName);
      const alsoDelete = adminModelCardPage.getAlsoDeleteFolderCheckbox();
      await expect(alsoDelete).toBeVisible();
      const folderLink = adminModelCardPage.getFolderNameLinkInDeleteDialog();
      await expect(folderLink).toHaveText(folderName);
      await alsoDelete.check();
      await expect(alsoDelete).toBeChecked();
      await adminModelCardPage.getDeleteConfirmInput().fill(cardName);
      await adminModelCardPage.getDeleteConfirmButton().click();

      // A link-bearing notice, so it lives in the notification stack.
      const stack = adminModelCardPage.getNotificationStack();
      await expect(
        stack.getByText(
          'Model card and its associated folder have been moved to trash.',
        ),
      ).toBeVisible({ timeout: 30000 });
      const goToTrashLink = stack.getByText('Go to Data > Trash');
      await expect(goToTrashLink).toBeVisible();
      await goToTrashLink.click();
      await page.waitForURL(
        (url) =>
          url.pathname === '/admin/data' &&
          url.searchParams.get('statusCategory') === 'deleted' &&
          (url.searchParams.get('filter') ?? '') === `name == "${folderName}"`,
        { timeout: 30000 },
      );
    });

    async function openBulkDeleteDialog(
      adminModelCardPage: AdminModelCardPage,
    ) {
      await adminModelCardPage.getHeaderCheckbox().click();
      await expect(adminModelCardPage.getSelectionLabel()).toBeVisible();
      await adminModelCardPage.getBulkDeleteButton().click();
      const bulkDialog = adminModelCardPage.getBulkDeleteConfirmDialog();
      await expect(bulkDialog).toBeVisible();
      return bulkDialog;
    }

    async function confirmBulkDelete(
      bulkDialog: ReturnType<AdminModelCardPage['getBulkDeleteConfirmDialog']>,
    ) {
      await bulkDialog.getByRole('textbox').fill('Delete');
      // `exact`: the input's clear button also matches 'Delete'.
      const deleteButton = bulkDialog.getByRole('button', {
        name: 'Delete',
        exact: true,
      });
      await expect(deleteButton).toBeEnabled({ timeout: 5000 });
      await deleteButton.click();
    }

    // 5.3, 5.4, 5.10
    test('Superadmin can cancel bulk deletion and bulk delete model cards without moving their folders to trash', async ({
      page,
      request,
    }) => {
      // Two cards on one folder, as the old UI-created fixture had.
      const adminModelCardPage = await openWithCards(
        page,
        request,
        'e2e-test-bulk-notrash',
        2,
        { sharedFolder: true },
      );
      const cardNames = cards.map((c) => c.name);

      await test.step('cancel a bulk deletion', async () => {
        const bulkDialog = await openBulkDeleteDialog(adminModelCardPage);
        for (const name of cardNames) {
          await expect(bulkDialog.getByText(name)).toBeVisible();
        }
        await bulkDialog.getByRole('button', { name: 'Cancel' }).click();
        await expect(bulkDialog).toBeHidden();
        for (const name of cardNames) {
          await expect(adminModelCardPage.getRowByName(name)).toBeVisible({
            timeout: 15000,
          });
        }
        await page.getByRole('button', { name: 'Deselect all' }).click();
      });

      await test.step('bulk delete, keeping the folders', async () => {
        const bulkDialog = await openBulkDeleteDialog(adminModelCardPage);
        await expect(
          bulkDialog.getByText(/Are you sure you want to delete/),
        ).toBeVisible();
        await expect(
          bulkDialog.getByText('This action cannot be undone.'),
        ).toBeVisible();
        for (const name of cardNames) {
          await expect(bulkDialog.getByText(name)).toBeVisible();
        }
        const alsoDelete =
          adminModelCardPage.getAlsoDeleteFoldersBulkCheckbox();
        await expect(alsoDelete).toBeVisible();
        await expect(alsoDelete).not.toBeChecked();
        await confirmBulkDelete(bulkDialog);
        await expect(
          adminModelCardPage
            .getToastRegion()
            .getByText(/\d+ model card\(s\) have been deleted\./i),
        ).toBeVisible({ timeout: 120000 });
        await expect(bulkDialog).toBeHidden();
        await expect(
          adminModelCardPage
            .getNotificationStack()
            .getByText('Go to Data > Trash'),
        ).toBeHidden();
        await expect(adminModelCardPage.getSelectionLabel()).toBeHidden();
      });
    });

    // 5.9
    test('Superadmin can bulk delete model cards and move their associated folders to trash', async ({
      page,
      request,
    }) => {
      const adminModelCardPage = await openWithCards(
        page,
        request,
        'e2e-test-bulk-trash',
        2,
      );
      const bulkDialog = await openBulkDeleteDialog(adminModelCardPage);
      const alsoDelete = adminModelCardPage.getAlsoDeleteFoldersBulkCheckbox();
      await expect(alsoDelete).toBeVisible();
      await expect(alsoDelete).not.toBeChecked();
      await alsoDelete.check();
      await expect(alsoDelete).toBeChecked();
      await confirmBulkDelete(bulkDialog);

      const stack = adminModelCardPage.getNotificationStack();
      await expect(
        stack.getByText(
          /model card\(s\) and their folders have been moved to trash/i,
        ),
      ).toBeVisible({ timeout: 120000 });
      await expect(bulkDialog).toBeHidden();
      const goToTrashLink = stack.getByText('Go to Data > Trash');
      await expect(goToTrashLink).toBeVisible();
      await goToTrashLink.click();
      await page.waitForURL(
        (url) =>
          url.pathname === '/admin/data' &&
          url.searchParams.get('statusCategory') === 'deleted',
        { timeout: 30000 },
      );
    });
  },
);
