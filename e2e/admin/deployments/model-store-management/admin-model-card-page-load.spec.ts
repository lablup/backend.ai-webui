// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 1. Page Load and Table Display (1.3 lives in admin-model-card-url-state)
import {
  countModelCardsViaApi,
  createModelCardsViaApi,
  deleteModelCardsByNameViaApi,
  type ModelCardFixture,
} from '../../../utils/api/admin-deployments';
import { AdminModelCardPage } from '../../../utils/classes/AdminModelCardPage';
import {
  getSortableColumnHeader,
  loginAsAdmin,
} from '../../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Admin Model Card Management - Page Load and Table Display',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    let seed: ModelCardFixture[] = [];

    test.beforeAll(async () => {
      test.setTimeout(120_000);
      seed = await createModelCardsViaApi(`e2e-test-pageload-${Date.now()}`, 1);
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        seed.map((c) => c.name),
        seed.map((c) => c.folderName),
      );
    });

    test('Superadmin can view the Admin Model Card management page with correct row data', async ({
      page,
      request,
    }) => {
      const [{ name: cardName }] = seed;
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();

      // 1.1
      await test.step('view the page, its toolbar and its columns', async () => {
        await expect(
          page.getByText('Model Store Management').first(),
        ).toBeVisible({ timeout: 15000 });
        await expect(
          adminModelCardPage.getCreateModelCardButton(),
        ).toBeVisible();
        await expect(adminModelCardPage.getRefreshButton()).toBeVisible();
        // Header accessible names embed raw column keys; match visible text.
        for (const column of [
          'Name',
          'Title',
          'Category',
          'Task',
          'Access Level',
          'Project',
          'Created At',
        ]) {
          await expect(getSortableColumnHeader(page, column)).toBeVisible();
        }
      });

      // 1.2
      await test.step('see a model card row with correct data', async () => {
        await adminModelCardPage.applyNameFilter(cardName);
        const row = adminModelCardPage.getRowByName(cardName);
        await expect(row).toBeVisible({ timeout: 15000 });
        await expect(
          row.getByRole('button', { name: 'Edit', exact: true }),
        ).toBeVisible();
        await expect(row.getByRole('button', { name: 'delete' })).toBeVisible();
        // "Private" is the label of the INTERNAL access level.
        await expect(
          row.getByRole('cell', { name: /Public|Private|Internal/ }),
        ).toBeVisible();
        await expect(row.locator('td').last()).toHaveText(
          /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/,
        );
      });
    });
  },
);

test.describe(
  'Admin Model Card Management - Page size',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    // Astryx `Pagination` renders its controls only when the list spans pages; one card is seeded here.
    let pageSeed: ModelCardFixture[] = [];
    test.beforeAll(async () => {
      const total = await countModelCardsViaApi();
      test.skip(
        total + 1 <= 10,
        `Model cards fit on a single page (${total}); pagination controls are not rendered.`,
      );
      test.setTimeout(120_000);
      pageSeed = await createModelCardsViaApi(
        `e2e-test-pagesize-${Date.now()}`,
        1,
      );
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        pageSeed.map((c) => c.name),
        pageSeed.map((c) => c.folderName),
      );
    });

    // 1.4
    test('Superadmin can change page size in the pagination', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      test.skip(
        !(await adminModelCardPage.spansSeveralPages()),
        'The model store cards fit on one page by the time the list loaded.',
      );
      await page.getByRole('combobox', { name: 'Items per page' }).click();
      await page.getByRole('option', { name: '20', exact: true }).click();
      await expect(page).toHaveURL(/pageSize=20/);
    });
  },
);
