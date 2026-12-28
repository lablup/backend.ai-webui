// Scenario tests of the Storage policy feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { apiGql, test } from '../../utils/scenario-api';
import { uniqueName } from '../../utils/scenario-environment';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/resource-policy' };

async function findPolicy(name: string) {
  const { adminStoragePolicies } = await apiGql<{
    adminStoragePolicies: {
      items: {
        entityId: string;
        maxVfolderCount: number | null;
        maxQuotaScopeSize: string | number | null;
        permissions: string[];
      }[];
    };
  }>(
    `query ($name: String!) {
       adminStoragePolicies(filter: { name: { equals: $name } }) {
         items { entityId maxVfolderCount maxQuotaScopeSize permissions }
       }
     }`,
    { name },
  );
  return adminStoragePolicies.items.at(0);
}

const removePolicy = async (name: string) => {
  const policy = await findPolicy(name);
  if (policy) {
    await apiGql(
      `mutation ($id: UUID!) { purgeStoragePolicy(id: $id) { entityId } }`,
      { id: policy.entityId },
    );
  }
};

const createPolicy = (name: string) =>
  apiGql(
    `mutation ($input: CreateStoragePolicyInput!) {
       adminCreateStoragePolicy(input: $input) { entityId }
     }`,
    { input: { name, maxVfolderCount: 3, permissions: ['CREATE'] } },
  );

/** The list narrowed to one policy by the URL the filter writes. */
const openPolicy = (page: Page, name: string) =>
  navigateTo(
    page,
    `admin/resource-policy?${new URLSearchParams({
      tab: 'storage',
      filter: JSON.stringify({ name: { contains: name } }),
    })}`,
  );

test.describe('Storage policy scenarios', { tag: ['@storage-policy'] }, () => {
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );

  test(
    'Admin can create a storage policy',
    { tag: ['@scenario', '@sc:storage-policy.create'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('storage-policy');
      cleanup(() => removePolicy(name));
      await openPolicy(page, name);

      await page.getByRole('button', { name: 'Create', exact: true }).click();
      const modal = page.getByRole('dialog', {
        name: 'Create Storage Policy',
      });
      await modal.getByRole('textbox', { name: 'Name' }).fill(name);
      await modal.getByRole('button', { name: 'Create' }).click();
      await expect(modal).toBeHidden();

      await expect(
        page.getByRole('row').filter({ hasText: name }),
      ).toBeVisible();
      // A new policy has no limit and every permission.
      const policy = await findPolicy(name);
      expect(policy).toMatchObject({
        maxVfolderCount: null,
        maxQuotaScopeSize: null,
      });
      expect(policy?.permissions).toContain('MOUNT_IN_SESSION');
    },
  );

  test(
    'Admin can edit a storage policy',
    { tag: ['@scenario', '@sc:storage-policy.edit'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('storage-policy');
      cleanup(() => removePolicy(name));
      await createPolicy(name);
      await openPolicy(page, name);

      const row = page.getByRole('row').filter({ hasText: name });
      await row.getByRole('button', { name: 'Edit' }).click();
      const modal = page.getByRole('dialog', {
        name: 'Edit Storage Policy',
      });
      await modal
        .getByRole('spinbutton', { name: 'Max Folder Count' })
        .fill('8');
      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toBeHidden();

      await expect(
        row.getByRole('cell', { name: '8', exact: true }),
      ).toBeVisible();
      expect(await findPolicy(name)).toMatchObject({
        maxVfolderCount: 8,
        permissions: ['CREATE'],
      });
    },
  );

  test(
    'Admin can delete a storage policy',
    { tag: ['@scenario', '@sc:storage-policy.delete'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('storage-policy');
      cleanup(() => removePolicy(name));
      await createPolicy(name);
      await openPolicy(page, name);

      const row = page.getByRole('row').filter({ hasText: name });
      await row.getByRole('button', { name: 'Delete' }).click();
      const modal = page.getByRole('dialog');
      const confirm = modal.getByRole('button', { name: 'Delete' });
      await expect(confirm).toBeDisabled();
      await modal.getByRole('textbox').fill(name);
      await confirm.click();

      await expect(row).toHaveCount(0);
      expect(await findPolicy(name)).toBeUndefined();
    },
  );
});
