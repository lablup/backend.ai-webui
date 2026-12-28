// Scenario tests of the Model card feature (rules: e2e/README.md). The model
// card and its model folder are made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import {
  domainId,
  findFolders,
  removeFolders,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/deployments' };

type Cleanup = (remove: () => Promise<unknown>) => void;

type ServerCard = {
  entityId: string;
  name: string;
  title: string | null;
  description: string | null;
  accessLevel: string;
  projectId: string;
  vfolderId: string;
};

async function findCard(name: string): Promise<ServerCard | undefined> {
  const { adminModelCards } = await apiGql<{
    adminModelCards: { items: ServerCard[] };
  }>(
    `query ($filter: AdminModelCardFilter) {
       adminModelCards(filter: $filter, limit: 1) {
         items {
           entityId name title description accessLevel projectId vfolderId
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminModelCards.items[0];
}

async function removeCard(name: string) {
  const card = await findCard(name);
  if (!card) return;
  await apiGql(
    `mutation ($id: UUID!) { purgeModelCard(id: $id) { entityId } }`,
    { id: card.entityId },
  );
}

/** A model folder of the model store project the page makes cards in. */
async function createModelFolder(cleanup: Cleanup) {
  const name = uniqueName('model');
  const { scopedProjects } = await apiGql<{
    scopedProjects: { items: { entityId: string }[] };
  }>(
    `query ($domainIds: [UUID!]) {
       scopedProjects(
         scope: { domainIds: $domainIds }
         filter: { type: { equals: MODEL_STORE } }
         limit: 1
       ) { items { entityId } }
     }`,
    { domainIds: [await domainId()] },
  );
  const projectId = scopedProjects.items[0]?.entityId;
  test.skip(
    !projectId,
    'the server has no model store project, and the v2 API cannot create one',
  );
  const { myStorageVolumePermissions } = await apiGql<{
    myStorageVolumePermissions: { storageVolumeId: string }[];
  }>(`{ myStorageVolumePermissions { storageVolumeId } }`);
  cleanup(() => removeFolders(name));
  const { createVFolder } = await apiGql<{
    createVFolder: { entityId: string };
  }>(
    `mutation ($input: CreateVFolderInput!) {
       createVFolder(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        projectId,
        usageMode: 'MODEL',
        storageVolumeId: myStorageVolumePermissions[0]?.storageVolumeId,
      },
    },
  );
  await expect
    .poll(async () => (await findFolders(name))[0]?.state, { timeout: 30_000 })
    .toBe('READY');
  return { entityId: createVFolder.entityId, name, projectId };
}

/** A card on a folder of its own, made through the API. */
async function createCard(cleanup: Cleanup) {
  const folder = await createModelFolder(cleanup);
  const name = uniqueName('card');
  cleanup(() => removeCard(name));
  await apiGql(
    `mutation ($input: CreateModelCardInput!) {
       createModelCard(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        title: 'Before',
        projectId: folder.projectId,
        vfolderId: folder.entityId,
      },
    },
  );
  return { name, folder };
}

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, name: string) => {
  await navigateTo(
    page,
    `admin/deployments?${new URLSearchParams({
      tab: 'model-store-management',
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

// A mutation on a loaded server answers later than `expect` waits.
const toast = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text).first();

test.describe('Model card scenarios', { tag: ['@model-card'] }, () => {
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'makes model cards and folders; runs only with E2E_PART=admin',
  );

  test(
    'Admin can create a model card',
    {
      tag: ['@scenario', '@sc:model-card.create'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const folder = await createModelFolder(cleanup);
      const name = uniqueName('card');
      cleanup(() => removeCard(name));

      await loginAsAdmin(page, request);
      await openList(page, name);
      await page.getByRole('button', { name: 'Create Model Card' }).click();
      const modal = page.getByRole('dialog', { name: 'Create Model Card' });
      await modal
        .getByRole('textbox', { name: 'Name', exact: true })
        .fill(name);
      await modal
        .getByRole('combobox', { name: 'Model Storage Folder' })
        .click();
      await page
        .getByRole('combobox', { name: 'Search options' })
        .fill(folder.name);
      // Picked before the server search answers, an option moves under the pointer.
      await expect(page.getByRole('option')).toHaveCount(1, {
        timeout: 20_000,
      });
      await page.getByRole('option', { name: folder.name }).click();
      await modal
        .getByRole('textbox', { name: 'Title', exact: true })
        .fill('Scenario model');
      await modal
        .getByRole('textbox', { name: 'Description', exact: true })
        .fill('Created by a scenario');
      await modal.getByRole('button', { name: 'Create' }).click();

      await expect(toast(page, 'Model card has been created.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(modal).toBeHidden();
      await expect(rowOf(page, name)).toContainText('Scenario model');
      expect(await findCard(name)).toMatchObject({
        title: 'Scenario model',
        description: 'Created by a scenario',
        accessLevel: 'INTERNAL',
        projectId: folder.projectId,
        vfolderId: folder.entityId,
      });
    },
  );

  test(
    'Admin can edit a model card',
    {
      tag: ['@scenario', '@sc:model-card.edit'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const { name } = await createCard(cleanup);

      await loginAsAdmin(page, request);
      await openList(page, name);
      await clickRowAction(page, rowOf(page, name), 'Edit');
      const modal = page.getByRole('dialog', { name: 'Edit Model Card' });
      const title = modal.getByRole('textbox', { name: 'Title', exact: true });
      await expect(title).toHaveValue('Before');
      await title.fill('After');
      await modal
        .getByRole('textbox', { name: 'Description', exact: true })
        .fill('Edited by a scenario');
      await modal.getByRole('button', { name: 'Save' }).click();

      await expect(toast(page, 'Model card has been updated.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(rowOf(page, name)).toContainText('After');
      expect(await findCard(name)).toMatchObject({
        title: 'After',
        description: 'Edited by a scenario',
      });
    },
  );

  test(
    'Admin can delete a model card',
    {
      tag: ['@scenario', '@sc:model-card.delete'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const { name, folder } = await createCard(cleanup);

      await loginAsAdmin(page, request);
      await openList(page, name);
      await clickRowAction(page, rowOf(page, name), 'Delete');
      const modal = page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: name });
      const remove = modal.getByRole('button', {
        name: 'Delete',
        exact: true,
      });
      await expect(remove).toBeDisabled();
      await modal.getByRole('textbox').fill(name);
      await remove.click();

      await expect(
        toast(
          page,
          'Model card has been deleted. The model folder was not deleted.',
        ),
      ).toBeVisible({ timeout: 20_000 });
      await expect(rowOf(page, name)).toHaveCount(0);
      expect(await findCard(name)).toBeUndefined();
      expect(await findFolders(folder.name)).toMatchObject([
        { state: 'READY' },
      ]);
    },
  );
});
