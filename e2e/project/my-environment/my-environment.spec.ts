// spec: My Environment page tests
import { getSortableColumnHeader, loginAsAdmin } from '../../utils/test-util';
import test, { expect } from '@playwright/test';

test.describe(
  'My Environment',
  { tag: ['@functional', '@my-environment'] },
  () => {
    test('User can see the custom image list with expected columns and search it', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'my-environment' });

      // `BAITabList` renders plain `<button>`s in `nav[aria-label="Tabs"]` and
      // marks the active one with `aria-current="true"` (no `role="tab"`).
      const imagesTab = page
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Images' });
      // A cold dev server can hold the page on "Loading components..." for a while.
      await expect(imagesTab).toBeVisible({ timeout: 30_000 });
      await expect(imagesTab).toHaveAttribute('aria-current', 'true');

      // Sortable headers are named by their sort button, so match their text.
      await expect(
        getSortableColumnHeader(page, 'Full image path'),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Control' }),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Registry' }),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Architecture' }),
      ).toBeVisible();
      await expect(
        getSortableColumnHeader(page, 'Base image name'),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Version' }),
      ).toBeVisible();

      const imagesTable = page.locator('table').filter({
        has: getSortableColumnHeader(page, 'Full image path'),
      });
      const dataRows = imagesTable.locator(
        'tbody tr:not(.ant-table-measure-row)',
      );
      await expect(dataRows.first()).toBeVisible({ timeout: 10000 });

      await test.step('search by a word of the first row', async () => {
        const initialRowCount = await dataRows.count();
        const firstRowText = (await dataRows.first().innerText()).trim();
        const searchTerm =
          firstRowText.split(/\s+/).find((word) => word.length >= 3) ||
          firstRowText.slice(0, 6);

        const searchInput = page.getByRole('textbox', {
          name: 'Search images',
        });
        await expect(searchInput).toBeVisible();
        await searchInput.fill(searchTerm);

        // The row the term came from must survive its own filter.
        await expect(
          dataRows.filter({ hasText: firstRowText.split(/\s+/)[0] }).first(),
        ).toBeVisible({ timeout: 10000 });
        const filteredCount = await dataRows.count();
        expect(filteredCount).toBeGreaterThan(0);
        expect(filteredCount).toBeLessThanOrEqual(initialRowCount);
      });
    });
  },
);
