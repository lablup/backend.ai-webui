// spec: Credential Keypairs tests
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, Page } from '@playwright/test';

// `role="tab"` is never emitted unless `TabList` is given `role="tablist"`,
// which this app never does. The active tab carries `aria-current="true"`.
function credentialsTab(page: Page) {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Credentials' });
}

// A BAITable column header's accessible NAME is overridden by its sort
// button's aria-label ("Sort by accessKey") for sortable columns; match the
// header's visible TEXT instead (see resource-policy.spec.ts / registry.spec.ts
// for the identical pattern).
function credentialColumnHeader(page: Page, label: string) {
  return page.getByRole('columnheader').filter({ hasText: label });
}

test.describe(
  'Credential Keypairs',
  { tag: ['@critical', '@credential', '@functional'] },
  () => {
    test('Admin can see the credential list, open a keypair and filter by status', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'credential' });
      await credentialsTab(page).click();
      await expect(credentialsTab(page)).toHaveAttribute(
        'aria-current',
        'true',
      );
      const credentialTable = page.locator('table').filter({
        has: credentialColumnHeader(page, 'Access Key'),
      });
      const dataRows = credentialTable.locator('tbody tr');

      await test.step('Admin can see Credential list with expected columns', async () => {
        await expect(credentialColumnHeader(page, 'Access Key')).toBeVisible();
        await expect(credentialColumnHeader(page, 'User ID')).toBeVisible();
        await expect(credentialColumnHeader(page, 'Allocation')).toBeVisible();
        await expect(credentialColumnHeader(page, 'Permission')).toBeVisible();
        await expect(
          credentialColumnHeader(page, 'Resource Policy'),
        ).toBeVisible();
        await expect(dataRows.first()).toBeVisible({ timeout: 10000 });
      });

      await test.step('Admin can view Keypair info modal', async () => {
        // BAINameActionCell names each action button by its title ("Info").
        await dataRows.first().getByRole('button', { name: 'Info' }).click();
        const modal = page.getByRole('dialog', { name: /Keypair Detail/ });
        await expect(modal).toBeVisible();
        await expect(modal.getByText('Information')).toBeVisible();
        await expect(modal.getByText('Allocation')).toBeVisible();
        await modal.getByRole('button', { name: 'Close' }).click();
        await expect(modal).toBeHidden({ timeout: 5000 });
      });

      await test.step('Admin can see Active/Inactive radio filter', async () => {
        const radioGroup = page.getByRole('radiogroup');
        await expect(radioGroup).toBeVisible();
        await expect(
          radioGroup.getByText('Active', { exact: true }),
        ).toBeVisible();
        await expect(radioGroup.getByText('Inactive')).toBeVisible();
        await radioGroup.getByText('Inactive').click();
        await expect(credentialColumnHeader(page, 'Access Key')).toBeVisible();
        await radioGroup.getByText('Active', { exact: true }).click();
        await expect(credentialColumnHeader(page, 'Access Key')).toBeVisible();
      });
    });
  },
);
