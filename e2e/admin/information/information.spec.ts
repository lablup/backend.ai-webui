// spec: Information page tests
import { exactText, loginAsAdmin } from '../../utils/test-util';
import test, { expect } from '@playwright/test';

test.describe('Information', { tag: ['@functional', '@information'] }, () => {
  test('Admin can see Information page with server details', async ({
    page,
    request,
  }) => {
    await loginAsAdmin(page, request, { path: 'information' });

    // Verify page title in breadcrumb
    await expect(page.getByText('Information').first()).toBeVisible();

    // The lazy page and its version queries land after the shell boots.
    await expect(page.getByText('Core')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Manager version')).toBeVisible();
    await expect(page.getByText('API version')).toBeVisible();

    // Verify Security section
    await expect(page.getByText('Security', { exact: true })).toBeVisible();

    // Verify Component section
    await expect(page.getByText('Component', { exact: true })).toBeVisible();
    await expect(exactText(page, 'Docker version')).toBeVisible();
    await expect(exactText(page, 'PostgreSQL version')).toBeVisible();

    // Verify License section
    await expect(page.getByText('License', { exact: true })).toBeVisible();
    await expect(exactText(page, 'License Type')).toBeVisible();
  });
});
