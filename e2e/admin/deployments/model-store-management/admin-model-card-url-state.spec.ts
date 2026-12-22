// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 10. URL State Persistence (and 1.3 pagination controls)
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
  'Admin Model Card Management - URL State Persistence',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    let seed: ModelCardFixture[] = [];

    test.beforeAll(async () => {
      test.setTimeout(120_000);
      seed = await createModelCardsViaApi(`e2e-test-url-${Date.now()}`, 1);
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        seed.map((c) => c.name),
        seed.map((c) => c.folderName),
      );
    });

    test('Superadmin can persist filter and sort state in the URL query parameters', async ({
      page,
      request,
    }) => {
      const [{ name: cardName }] = seed;
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.gotoViaLegacyUrl();

      // 10.1
      await test.step('filter state survives a reload', async () => {
        await adminModelCardPage.applyNameFilter(cardName);
        await expect(page).toHaveURL(/filter=/);
        await page.goto(page.url());
        await adminModelCardPage.waitForTableLoad();

        // The chip's remove button is named "Remove <Field>: <operator>" only;
        // the value is a sibling, so assert the enclosing pill.
        const filterChipRemove = page.getByRole('button', {
          name: 'Remove Name: contains',
        });
        await expect(filterChipRemove).toBeVisible();
        await expect(filterChipRemove.locator('xpath=..')).toContainText(
          cardName,
        );
        await expect(adminModelCardPage.getRowByName(cardName)).toBeVisible();
        await expect(adminModelCardPage.getDataRows()).toHaveCount(1);
      });

      // 10.2
      await test.step('sort order survives a reload', async () => {
        await getSortableColumnHeader(page, 'Name').click();
        await expect(page).toHaveURL(/order=name/);
        await page.goto(page.url());
        await adminModelCardPage.waitForTableLoad();
        await expect(page).toHaveURL(/order=name/);
        await expect(adminModelCardPage.getDataRows().first()).toBeVisible({
          timeout: 15000,
        });
      });
    });
  },
);

test.describe(
  'Admin Model Card Management - URL State Persistence (pagination)',
  {
    tag: [
      '@admin-model-card',
      '@admin',
      '@functional',
      '@requires-seeded-data',
    ],
  },
  () => {
    // FR-3114: needs more than one page (10) of model store cards; one is seeded here.
    let pageSeed: ModelCardFixture[] = [];
    test.beforeAll(async () => {
      const total = await countModelCardsViaApi();
      test.skip(
        total + 1 <= 10,
        `Pagination needs more than one page of model store cards on the target cluster; it has ${total} (@requires-seeded-data)`,
      );
      test.setTimeout(120_000);
      pageSeed = await createModelCardsViaApi(
        `e2e-test-url-page-${Date.now()}`,
        1,
      );
    });

    test.afterAll(async () => {
      await deleteModelCardsByNameViaApi(
        pageSeed.map((c) => c.name),
        pageSeed.map((c) => c.folderName),
      );
    });

    // 10.3, 1.3
    test('Superadmin can navigate pages and persist pagination state in the URL query parameters', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { defer: true });
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      // Other workers' cards can vanish between the count and the page load.
      test.skip(
        !(await adminModelCardPage.spansSeveralPages()),
        'The model store cards fit on one page by the time the list loaded (@requires-seeded-data)',
      );

      await expect(adminModelCardPage.getPaginationInfo()).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Go to previous page' }),
      ).toBeVisible();
      const nextButton = page.getByRole('button', { name: 'Go to next page' });
      await expect(nextButton).toBeEnabled();

      await nextButton.click();
      await expect(page).toHaveURL(/current=2/);
      const currentPage = page
        .getByRole('navigation', { name: 'Pagination' })
        .locator('[aria-current="page"]');
      await expect(currentPage).toHaveText('2');

      await page.goto(page.url());
      await adminModelCardPage.waitForTableLoad();
      await expect(page).toHaveURL(/current=2/);
      await expect(currentPage).toHaveText('2');
    });
  },
);
