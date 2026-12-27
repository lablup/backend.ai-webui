// Scenario tests of the Search feature (rules: e2e/README.md).
import { loginAsUser } from '../../utils/test-util';
import { expect, test } from '@playwright/test';

test.describe('Search scenarios', { tag: ['@search'] }, () => {
  test(
    'A user can find a screen or a setting with the global search and go to it',
    {
      tag: ['@scenario', '@sc:search.open-page'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      const palette = page.getByRole('dialog', { name: 'Search' });
      const search = async (text: string) => {
        await page.getByTestId('button-global-search').click();
        await palette.getByRole('combobox').fill(text);
        // Body matches repeat a page's title under "Found in".
        await palette
          .getByRole('option')
          .filter({ hasText: text })
          .filter({ hasNotText: 'Found in' })
          .first()
          .click();
        await expect(palette).toBeHidden();
      };

      await search('Statistics');
      await expect(page).toHaveURL(/\/project\/[^/]+\/statistics$/);
      await expect(
        page.getByTestId('webui-breadcrumb').getByText('Statistics'),
      ).toBeVisible();

      await search('Automatic Update Check');
      await expect(
        page.getByTestId('items-automatic-update-check'),
      ).toHaveAttribute('data-arrival', 'true');
    },
  );
});
