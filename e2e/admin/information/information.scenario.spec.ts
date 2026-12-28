// Scenario tests of the Information feature (rules: e2e/README.md).
import {
  loginAsAdmin,
  navigateTo,
  webServerEndpoint,
} from '../../utils/test-util';
import { expect, test } from '@playwright/test';

test.describe('Information scenarios', { tag: ['@information'] }, () => {
  test(
    'Admin can view the security information of the server',
    {
      tag: ['@scenario', '@sc:information.view'],
      annotation: [{ type: 'route', description: '/admin/information' }],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/information');

      await expect(page.getByText('Security', { exact: true })).toBeVisible();
      await expect(
        page.getByText('Default administrator account changed'),
      ).toBeVisible();
      await expect(page.getByText('Uses SSL')).toBeVisible();
      // "No" is the SSL item of a server reached over plain HTTP.
      await expect(
        page.getByRole('img', { name: 'No', exact: true }),
      ).toHaveCount(webServerEndpoint.startsWith('https:') ? 0 : 1);
      // The v2 server reports no version, so the page shows none (ADR 0052).
      await expect(page.getByText('Manager version')).toHaveCount(0);
    },
  );
});
