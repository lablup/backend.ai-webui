// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 6. Refresh & 7. Sorting
import {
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
  'Admin Model Card Management - Refresh and Sorting',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    // One seed so the table always has a row; no test changes it.
    let seed: ModelCardFixture[] = [];

    test.beforeAll(async () => {
      test.setTimeout(120_000);
      seed = await createModelCardsViaApi(`e2e-test-sort-${Date.now()}`, 1);
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        seed.map((c) => c.name),
        seed.map((c) => c.folderName),
      );
    });

    test('Superadmin can refresh and sort the model card table', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      const rows = adminModelCardPage.getDataRows();

      // 6.1
      await test.step('refresh the table using the fetch key button', async () => {
        const refetch = page.waitForResponse(
          (response) =>
            response.url().includes('/admin/gql') &&
            (response.request().postData() ?? '').includes(
              'AdminModelCardQuery',
            ),
        );
        await adminModelCardPage.getRefreshButton().click();
        expect((await refetch).ok()).toBe(true);
        await expect(rows.first()).toBeVisible({ timeout: 15000 });
      });

      const nameHeader = getSortableColumnHeader(page, 'Name');
      const createdAtHeader = getSortableColumnHeader(page, 'Created At');

      // 7.1, 7.2
      await test.step('sort by Name ascending, then descending', async () => {
        await nameHeader.click();
        await expect(page).toHaveURL(/order=name/);
        await expect(rows.first()).toBeVisible({ timeout: 15000 });
        await nameHeader.click();
        await expect(page).toHaveURL(/order=-name/);
        await expect(rows.first()).toBeVisible({ timeout: 15000 });
      });

      // 7.3, 7.4
      await test.step('switch the sort to Created At and toggle it', async () => {
        await createdAtHeader.click();
        await expect(page).toHaveURL(/order=createdAt/);
        await expect(page).not.toHaveURL(/order=-?name/);
        await createdAtHeader.click();
        await expect(page).toHaveURL(/order=-createdAt/);
        await expect(rows.first()).toBeVisible({ timeout: 15000 });
      });
    });
  },
);
