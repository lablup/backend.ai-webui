// Scenario tests of the Resource group feature (rules: e2e/README.md).
import { uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import {
  adminPartOnly,
  createResourceGroup,
  findResourceGroup,
  removeResourceGroup,
  toast,
} from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const AGENTS = { type: 'route', description: '/admin/agent' };
const LIST = 'admin/agent?tab=resourceGroup';

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

async function openGroup(page: Page, name: string) {
  await rowOf(page, name).getByText(name, { exact: true }).click();
  const drawer = page
    .getByRole('dialog')
    .filter({ hasText: 'Resource Group Info' });
  await expect(drawer).toBeVisible();
  return drawer;
}

test.describe('Resource group scenarios', { tag: ['@resource-group'] }, () => {
  test.beforeEach(async ({ page, request }) => {
    await suppressAdminViewSwitchTour(page);
    await loginAsAdmin(page, request);
  });

  test(
    'Admin can create a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.create'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      // The page links the new group to a domain of the server.
      adminPartOnly();
      const name = uniqueName('rg-create');
      cleanup(() => removeResourceGroup(name));
      await navigateTo(page, LIST);

      await page.getByRole('button', { name: 'Create Resource Group' }).click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Create Resource Group' });
      await modal.getByRole('textbox', { name: 'Name' }).fill(name);
      await modal
        .getByRole('textbox', { name: 'Description' })
        .fill('made by a scenario');
      await modal.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(modal).toBeHidden();

      await expect(rowOf(page, name)).toContainText('made by a scenario');
      expect(await findResourceGroup(name)).toMatchObject({
        description: 'made by a scenario',
        isActive: true,
      });
    },
  );

  test(
    'Admin can edit a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.edit'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      const group = await createResourceGroup(cleanup, 'rg-edit', {
        description: 'before the edit',
        isPublic: true,
      });
      await navigateTo(page, LIST);

      const drawer = await openGroup(page, group.name);
      await drawer.getByRole('button', { name: 'Edit Resource Group' }).click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Edit Resource Group' });
      await modal
        .getByRole('textbox', { name: 'Description' })
        .fill('after the edit');
      await modal.getByRole('switch', { name: 'Public' }).click();
      await modal.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(modal).toBeHidden();

      await expect(drawer).toContainText('after the edit');
      expect(await findResourceGroup(group.name)).toMatchObject({
        description: 'after the edit',
        isPublic: false,
      });
    },
  );

  test(
    'Admin can change the default session options of a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.edit-session-defaults'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      // A new group has no session profile, and the panel edits only a linked one.
      const profile = uniqueName('rg-session');
      const { adminCreateSessionProfile } = await apiGql<{
        adminCreateSessionProfile: { entityId: string };
      }>(
        `mutation ($input: CreateSessionProfileInput!) {
           adminCreateSessionProfile(input: $input) { entityId }
         }`,
        { input: { name: profile, clusterMode: 'SINGLE_NODE' } },
      );
      // Registered before the group, so the group is purged first.
      cleanup(() =>
        apiGql(
          `mutation ($id: UUID!) { purgeSessionProfile(id: $id) { entityId } }`,
          { id: adminCreateSessionProfile.entityId },
        ),
      );
      const group = await createResourceGroup(cleanup, 'rg-defaults', {
        sessionProfileId: adminCreateSessionProfile.entityId,
      });
      await navigateTo(page, LIST);

      const drawer = await openGroup(page, group.name);
      await expect(drawer).toContainText(`Session Profile: ${profile}`);
      await expect(drawer).toContainText('Single Node');
      await drawer
        .locator('.bai-rg-options-section')
        .filter({ hasText: `Session Profile: ${profile}` })
        .getByRole('button', { name: 'Edit', exact: true })
        .click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Edit Default Session Options' });
      await modal
        .getByRole('combobox', { name: 'Cluster mode' })
        .or(modal.getByRole('button', { name: /^Cluster mode/i }))
        .click();
      await page.getByRole('option', { name: 'Multi Node' }).click();
      await modal.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(toast(page, 'Default options saved.')).toBeVisible();

      await expect(drawer).toContainText('Multi Node');
      expect(
        (await findResourceGroup(group.name)).sessionProfile?.clusterMode,
      ).toBe('MULTI_NODE');
    },
  );

  test(
    'Admin can delete a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.delete'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      const group = await createResourceGroup(cleanup, 'rg-delete');
      await navigateTo(page, LIST);

      await rowOf(page, group.name)
        .getByRole('button', { name: 'Deactivate', exact: true })
        .click();
      await page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: 'Deactivate resource group' })
        .getByRole('button', { name: 'Deactivate', exact: true })
        .click();
      await expect(rowOf(page, group.name)).toBeHidden();

      await page.getByRole('radio', { name: 'Inactive' }).click();
      await rowOf(page, group.name)
        .getByRole('button', { name: 'Delete', exact: true })
        .click();
      const modal = page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: 'Delete Resource Group' });
      await modal.getByRole('textbox').fill(group.name);
      await modal.getByRole('button', { name: 'Delete', exact: true }).click();
      await expect(modal).toBeHidden();

      await expect(rowOf(page, group.name)).toBeHidden();
      expect(await findResourceGroup(group.name)).toBeUndefined();
    },
  );
});
