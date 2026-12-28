// Scenario tests of the Storage feature (rules: e2e/README.md).
import { createUser, uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { toast } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Locator, type Page } from '@playwright/test';

const AGENTS = { type: 'route', description: '/admin/agent' };

type Cleanup = (remove: () => Promise<unknown>) => void;

async function theVolume() {
  const { adminStorageVolumes } = await apiGql<{
    adminStorageVolumes: {
      items: {
        entityId: string;
        name: string;
        storageGroupId: string | null;
      }[];
    };
  }>(
    `{ adminStorageVolumes(limit: 1) {
         items { entityId name storageGroupId }
       } }`,
  );
  return adminStorageVolumes.items[0];
}

async function createStoragePolicy(cleanup: Cleanup, label: string) {
  const name = uniqueName(label);
  const { adminCreateStoragePolicy } = await apiGql<{
    adminCreateStoragePolicy: { entityId: string };
  }>(
    `mutation ($input: CreateStoragePolicyInput!) {
       adminCreateStoragePolicy(input: $input) { entityId }
     }`,
    { input: { name, permissions: ['CREATE'] } },
  );
  const id = adminCreateStoragePolicy.entityId;
  cleanup(() =>
    apiGql(
      `mutation ($id: UUID!) { purgeStoragePolicy(id: $id) { entityId } }`,
      { id },
    ),
  );
  return { entityId: id, name };
}

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

async function openVolume(page: Page, name: string) {
  await navigateTo(page, 'admin/agent?tab=storages');
  await rowOf(page, name).getByText(name, { exact: true }).click();
  const drawer = page
    .getByRole('dialog')
    .filter({ hasText: 'Storage Host Info' });
  await expect(drawer).toBeVisible();
  return drawer;
}

/** Narrows the policy table of the drawer to one name, as a user does. */
async function filterByName(page: Page, drawer: Locator, name: string) {
  await drawer
    .getByRole('group', { name: 'Search filters' })
    .getByRole('combobox')
    .click();
  await page.getByRole('option', { name: 'Name', exact: true }).click();
  await page.getByRole('textbox', { name: 'Value', exact: true }).fill(name);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  // The typeahead reopens over the rows. A click elsewhere closes it, and
  // Escape could reach the drawer.
  await drawer.getByText('Storage Host Info').click();
}

const dialogWith = (page: Page, text: string) =>
  page.getByRole('dialog').filter({ hasText: text });

/** Picks an option of the single select labelled `label` in the dialog. */
async function pick(
  page: Page,
  dialog: Locator,
  label: string,
  option: string,
) {
  await dialog
    .getByRole('combobox', { name: label })
    .or(dialog.getByRole('button', { name: new RegExp(`^${label}`) }))
    .click();
  await page.getByRole('option', { name: option }).click();
}

test.describe('Storage scenarios', { tag: ['@storage'] }, () => {
  test.beforeEach(async ({ page, request }) => {
    await suppressAdminViewSwitchTour(page);
    await loginAsAdmin(page, request);
  });

  test(
    'Admin can view a storage proxy and its detail',
    {
      tag: ['@scenario', '@sc:storage.view-detail'],
      annotation: [AGENTS],
    },
    async ({ page }) => {
      const volume = await theVolume();
      const drawer = await openVolume(page, volume.name);

      await expect(
        drawer.getByRole('heading', { name: volume.name }),
      ).toBeVisible();
      await expect(drawer).toContainText('Storage Backend');
      await expect(drawer).toContainText('Capabilities');
      await expect(
        drawer.getByRole('button', { name: 'Project Folder Permissions' }),
      ).toBeVisible();
    },
  );

  // The domain and project tabs assign a policy to the storage group of the
  // volume. The server refuses to put this cluster's volume into a group
  // (`permission-graph_create_not-found` of `updateStorageVolume`), so only the
  // permissions of a policy are covered.
  test(
    'Admin can change the folder permissions of a storage policy',
    {
      tag: ['@scenario', '@sc:storage.edit-permissions'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      const policy = await createStoragePolicy(cleanup, 'permissions');
      const volume = await theVolume();
      const drawer = await openVolume(page, volume.name);

      await drawer
        .getByRole('button', { name: 'User Folder Permissions' })
        .click();
      await filterByName(page, drawer, policy.name);
      await rowOf(page, policy.name)
        .getByRole('button', { name: 'Edit Permissions', exact: true })
        .click();
      const modal = dialogWith(page, 'Edit Permissions').filter({
        hasText: policy.name,
      });
      await modal.getByRole('checkbox', { name: 'Modify' }).click();
      await modal.getByRole('checkbox', { name: 'Delete' }).click();
      await modal.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(modal).toBeHidden();

      await rowOf(page, policy.name)
        .getByRole('button', { name: 'Edit Permissions', exact: true })
        .click();
      await expect(
        modal.getByRole('checkbox', { name: 'Modify' }),
      ).toBeChecked();
      await expect(
        modal.getByRole('checkbox', { name: 'Delete' }),
      ).toBeChecked();

      const { adminStoragePolicies } = await apiGql<{
        adminStoragePolicies: { items: { permissions: string[] }[] };
      }>(
        `query ($filter: AdminStoragePolicyFilter) {
           adminStoragePolicies(filter: $filter) { items { permissions } }
         }`,
        { filter: { name: { equals: policy.name } } },
      );
      expect([...adminStoragePolicies.items[0].permissions].sort()).toEqual([
        'CREATE',
        'DELETE',
        'MODIFY',
      ]);
    },
  );

  test(
    'Admin can change the storage policy of a user or project',
    {
      tag: ['@scenario', '@sc:storage.change-policy'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      const policy = await createStoragePolicy(cleanup, 'change');
      const user = await createUser(cleanup, 'storage-policy');
      const volume = await theVolume();
      const drawer = await openVolume(page, volume.name);

      await drawer.getByRole('button', { name: 'Capacity' }).click();
      await drawer.getByRole('combobox', { name: 'For User' }).click();
      await page
        .getByRole('combobox', { name: 'Search options' })
        .fill(user.email);
      await page.getByRole('option', { name: user.email }).click();
      await rowOf(page, user.email)
        .getByRole('button', { name: 'Edit', exact: true })
        .click();
      const modal = dialogWith(page, 'Quota Settings');
      await pick(page, modal, 'Storage Policy', policy.name);
      await modal.getByRole('button', { name: 'OK', exact: true }).click();
      await expect(toast(page, 'Updated Quota Scope')).toBeVisible();

      await expect(rowOf(page, user.email)).toContainText(policy.name);
      const { adminUsers } = await apiGql<{
        adminUsers: { items: { storagePolicy: { name: string } | null }[] };
      }>(
        `query ($filter: AdminUserFilter) {
           adminUsers(filter: $filter) { items { storagePolicy { name } } }
         }`,
        { filter: { email: { equals: user.email } } },
      );
      expect(adminUsers.items[0].storagePolicy?.name).toBe(policy.name);
    },
  );
});
