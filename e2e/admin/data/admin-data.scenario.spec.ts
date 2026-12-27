// Scenario tests of the Admin data feature (rules: e2e/README.md).
import { FolderCreationModal } from '../../utils/classes/vfolder/FolderCreationModal';
import {
  createOwnFolder,
  createProject,
  createUser,
  findFolders,
  openList,
  removeFolders,
  uniqueName,
} from '../../utils/scenario-admin';
import { test } from '../../utils/scenario-api';
import { loginAsAdmin } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const DATA = { type: 'route', description: '/admin/data' };

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const foldersNamed = (
  page: Page,
  name: string,
  statusCategory: 'active' | 'deleted' = 'active',
) =>
  openList(page, 'admin/data', {
    statusCategory,
    filter: { name: { equals: name } },
  });

test.describe('Admin data scenarios', { tag: ['@admin-data'] }, () => {
  test(
    'Admin can create a folder in a chosen project',
    { tag: ['@scenario', '@sc:admin-data.create'], annotation: DATA },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'data');
      const name = uniqueName('folder');
      cleanup(() => removeFolders(name));

      await loginAsAdmin(page, request);
      await foldersNamed(page, name);
      await page.getByRole('button', { name: 'Create Folder' }).click();
      const modal = new FolderCreationModal(page);
      await modal.modalToBeVisible();
      await page.getByTestId('folder-create-project-select').click();
      await page.keyboard.type(project.name);
      await page
        .getByRole('listbox')
        .getByRole('option')
        .filter({ has: page.getByText(project.name, { exact: true }) })
        .click();
      await modal.fillFolderName(name);
      await modal.submit();
      await modal.waitForClosed();

      await expect(rowOf(page, name)).toContainText(project.name);
      await expect
        .poll(async () => (await findFolders(name))[0])
        .toMatchObject({ projectId: project.entityId, state: 'READY' });
    },
  );

  test(
    "Admin can move another user's folder to the trash and restore it",
    { tag: ['@scenario', '@sc:admin-data.trash-restore'], annotation: DATA },
    async ({ page, request, cleanup }) => {
      const owner = await createUser(cleanup, 'owner');
      const name = await createOwnFolder(cleanup, 'trash', owner);

      await loginAsAdmin(page, request);
      await foldersNamed(page, name);
      await clickRowAction(page, rowOf(page, name), 'Move to trash bin');
      await page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: name })
        .getByRole('button', { name: 'Confirm' })
        .click();
      await expect(rowOf(page, name)).toBeHidden();
      await expect
        .poll(async () => (await findFolders(name))[0]?.state)
        .toBe('DELETED');

      await foldersNamed(page, name, 'deleted');
      await clickRowAction(page, rowOf(page, name), 'Restore');
      await page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: name })
        .getByRole('button', { name: 'Confirm' })
        .click();
      await expect(rowOf(page, name)).toBeHidden();
      await expect
        .poll(async () => (await findFolders(name))[0]?.state)
        .toBe('READY');
      await foldersNamed(page, name);
      await expect(rowOf(page, name)).toBeVisible();
    },
  );

  test(
    "Admin can permanently delete another user's folder",
    { tag: ['@scenario', '@sc:admin-data.purge'], annotation: DATA },
    async ({ page, request, cleanup }) => {
      const owner = await createUser(cleanup, 'owner');
      const name = await createOwnFolder(cleanup, 'purge', owner);

      await loginAsAdmin(page, request);
      await foldersNamed(page, name);
      await clickRowAction(page, rowOf(page, name), 'Move to trash bin');
      await page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: name })
        .getByRole('button', { name: 'Confirm' })
        .click();
      await expect(rowOf(page, name)).toBeHidden();

      await foldersNamed(page, name, 'deleted');
      await clickRowAction(page, rowOf(page, name), 'Delete');
      const dialog = page.getByRole('dialog', { name: 'Delete forever' });
      await dialog.getByRole('textbox').fill(name);
      await dialog.getByRole('button', { name: 'Delete forever' }).click();

      await expect(rowOf(page, name)).toBeHidden({ timeout: 30_000 });
      await expect
        .poll(() => findFolders(name), { timeout: 30_000 })
        .toHaveLength(0);
    },
  );
});
