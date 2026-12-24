// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 2. Filtering (2.1 is covered by admin-model-card-url-state 10.1)
import {
  createModelCardsViaApi,
  deleteModelCardsByNameViaApi,
  type ModelCardFixture,
} from '../../../utils/api/admin-deployments';
import { AdminModelCardPage } from '../../../utils/classes/AdminModelCardPage';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Admin Model Card Management - Filtering',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    // Guarantees a non-empty unfiltered list.
    let seed: ModelCardFixture[] = [];

    test.beforeAll(async () => {
      test.setTimeout(120_000);
      seed = await createModelCardsViaApi(
        `e2e-test-filter-seed-${Date.now()}`,
        1,
      );
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        seed.map((c) => c.name),
        seed.map((c) => c.folderName),
      );
    });

    // 2.3, 2.2
    test('Superadmin sees an empty table for a non-matching filter and can clear it to restore the full list', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      const paginationInfo = adminModelCardPage.getPaginationInfo();

      await adminModelCardPage.applyNameFilter('zzz_nonexistent_name_xyz');
      await expect(paginationInfo).toContainText('0 items');
      await expect(adminModelCardPage.getDataRows()).toHaveCount(0);

      await adminModelCardPage.clearFilter();
      await expect(page).not.toHaveURL(/filter=/);
      // Other workers add and remove cards; only the seed is guaranteed.
      await expect
        .poll(async () => {
          const text = (await paginationInfo.textContent()) ?? '';
          return Number(text.match(/of (\d+) items/)?.[1] ?? 0);
        })
        .toBeGreaterThanOrEqual(1);
      await expect(adminModelCardPage.getDataRows().first()).toBeVisible();
    });
  },
);
