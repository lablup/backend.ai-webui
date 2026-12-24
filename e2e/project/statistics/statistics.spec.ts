// spec: Statistics page tests
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, Page } from '@playwright/test';

// `role="tab"` is never emitted unless `TabList` is given `role="tablist"`,
// which this app never does. The active tab carries `aria-current="true"`.
function statisticsTab(page: Page, name: string) {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name });
}

test.describe('Statistics', { tag: ['@functional', '@statistics'] }, () => {
  test(
    'Admin can see the Allocation History tab and switch to User Session History',
    // FR-655: the User Session History tab ships with manager 25.6.
    { tag: ['@requires-manager-v25.6'] },
    async ({ page, request }) => {
      await loginAsAdmin(page, request, { path: 'statistics' });

      const allocationHistoryTab = statisticsTab(page, 'Allocation History');
      // A cold dev server can hold the page on "Loading components..." for a while.
      await expect(allocationHistoryTab).toBeVisible({ timeout: 30_000 });
      await expect(allocationHistoryTab).toHaveAttribute(
        'aria-current',
        'true',
      );

      // The control itself, not the Form.Item label of the same text.
      await expect(
        page.getByRole('combobox', { name: 'Period' }),
      ).toBeVisible();

      await expect(page.getByText('Sessions').first()).toBeVisible();
      await expect(page.getByText('CPU').first()).toBeVisible();
      await expect(page.getByText('Memory').first()).toBeVisible();

      await test.step('switch to User Session History', async () => {
        const userSessionTab = statisticsTab(page, 'User Session History');
        await expect(userSessionTab).toBeVisible();
        await userSessionTab.click();
        await expect(userSessionTab).toHaveAttribute('aria-current', 'true');
      });
    },
  );
});
