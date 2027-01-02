// Scenario tests of the Data feature (rules: e2e/README.md).
// Folders are made by the everyday user and removed for good by the superadmin;
// sharing is checked by a second account in a browser context of its own.
import { apiGql, test } from '../../utils/scenario-api';
import {
  createSession,
  waitForSessionState,
} from '../../utils/scenario-project';
import {
  getVFolderRow,
  loginAsUser,
  loginAsUser2,
  navigateTo,
  selectPropertyFilter,
  userInfo,
} from '../../utils/test-util';
import {
  type APIRequestContext,
  type Browser,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';

const ROUTE = { type: 'route', description: '/project/:projectName/data' };

// A page's first load can take longer than an assertion waits.
const PAGE_LOAD = { timeout: 30_000 };

type Cleanup = (remove: () => Promise<unknown>) => void;
type Folder = { id: string; name: string; volumeName: string };

const uniqueName = (label: string) =>
  `e2e-scn-${label}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

/** The entity ID and the personal project of an account. */
async function accountOf(account = userInfo.user) {
  const { myUser, myProjects } = await apiGql<{
    myUser: { entityId: string; email: string };
    myProjects: {
      items: { entityId: string; name: string; type: string }[];
    };
  }>(
    `{ myUser { entityId email }
       myProjects { items { entityId name type } } }`,
    {},
    account,
  );
  const project = (match: (p: { name: string; type: string }) => boolean) =>
    myProjects.items.find(match)!;
  return {
    id: myUser.entityId,
    email: myUser.email,
    personal: project((p) => p.type === 'PERSONAL'),
    shared: project((p) => p.name === 'default'),
  };
}

type ServerFolder = {
  entityId: string;
  name: string;
  state: string;
  desiredState: string | null;
  projectId: string;
  defaultMountPermission: string;
};

/** The folders of this name on the server, in any state. */
async function serverFolders(name: string): Promise<ServerFolder[]> {
  const { adminVFolders } = await apiGql<{
    adminVFolders: { items: ServerFolder[] };
  }>(
    `query ($filter: AdminVFolderFilter) {
       adminVFolders(filter: $filter, limit: 10) {
         items { entityId name state desiredState projectId defaultMountPermission }
       }
     }`,
    {
      filter: {
        name: { equals: name },
        state: { in: ['CREATING', 'READY', 'FAILED', 'DELETED', 'PURGING'] },
      },
    },
  );
  return adminVFolders.items;
}

/** The only folder of this name, once it is there. */
async function serverFolder(name: string): Promise<ServerFolder> {
  await expect
    .poll(async () => (await serverFolders(name)).map((f) => f.state))
    .toEqual(['READY']);
  return (await serverFolders(name))[0];
}

/** Deletes every folder of this name for good. */
async function purgeFolders(name: string) {
  await expect
    .poll(async () => (await serverFolders(name)).map((f) => f.state))
    .not.toContain('CREATING');
  for (const folder of await serverFolders(name)) {
    if (folder.state === 'PURGING' || folder.desiredState === 'PURGED')
      continue;
    if (folder.state !== 'DELETED') {
      await apiGql(
        `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
        { id: folder.entityId },
      );
    }
    await apiGql(
      `mutation ($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
      { id: folder.entityId },
    );
  }
}

/** A folder in the everyday user's personal project. */
async function createFolder(
  cleanup: Cleanup,
  {
    name = uniqueName('folder'),
    usageMode = 'GENERAL',
  }: { name?: string; usageMode?: 'GENERAL' | 'MODEL' } = {},
): Promise<Folder> {
  const { myStorageVolumePermissions } = await apiGql<{
    myStorageVolumePermissions: {
      storageVolumeId: string;
      name: string;
      permissions: string[];
    }[];
  }>(
    `{ myStorageVolumePermissions { storageVolumeId name permissions } }`,
    {},
    userInfo.user,
  );
  const volume = myStorageVolumePermissions.find((v) =>
    v.permissions.includes('CREATE'),
  )!;
  cleanup(() => purgeFolders(name));
  const { createVFolder } = await apiGql<{
    createVFolder: { entityId: string };
  }>(
    `mutation ($input: CreateVFolderInput!) {
       createVFolder(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        usageMode,
        storageVolumeId: volume.storageVolumeId,
        defaultMountPermission: 'READ_ONLY',
      },
    },
    userInfo.user,
  );
  await serverFolder(name);
  return { id: createVFolder.entityId, name, volumeName: volume.name };
}

/** Offers the folder to the second account; returns the share ID. */
async function offerShare(folder: Folder): Promise<string> {
  const invitee = await accountOf(userInfo.user2);
  const { createEntityShare } = await apiGql<{
    createEntityShare: { entityId: string };
  }>(
    `mutation ($input: CreateEntityShareInput!) {
       createEntityShare(input: $input) { entityId }
     }`,
    {
      input: {
        targetEntityType: 'vfolder',
        targetEntityId: folder.id,
        recipient: { userId: invitee.id },
        permissions: ['READ'],
      },
    },
    userInfo.user,
  );
  return createEntityShare.entityId;
}

async function acceptShare(shareId: string) {
  await apiGql(
    `mutation ($id: UUID!) { acceptEntityShare(id: $id) { entityId } }`,
    { id: shareId },
    userInfo.user2,
  );
}

/** The statuses of the shares of the folder, as its owner sees them. */
async function shareStatuses(folder: Folder): Promise<string[]> {
  const { scopedEntityShares } = await apiGql<{
    scopedEntityShares: { items: { status: string }[] };
  }>(
    `query ($scope: EntityShareScope!) {
       scopedEntityShares(scope: $scope, limit: 10) { items { status } }
     }`,
    { scope: { targets: [{ entityType: 'vfolder', entityId: folder.id }] } },
    userInfo.user,
  );
  return scopedEntityShares.items.map((s) => s.status);
}

async function mountPolicyOf(folder: Folder, account = userInfo.user2) {
  const { vfolder } = await apiGql<{ vfolder: { mountPermission: string } }>(
    `query ($id: UUID!) { vfolder(id: $id) { mountPermission } }`,
    { id: folder.id },
    account,
  );
  return vfolder.mountPermission;
}

/** The data page of a project, filtered down to names containing `name`. */
const dataPage = (project: string, name: string, extra = '') =>
  `project/${project}/data?filter=${encodeURIComponent(
    JSON.stringify({ name: { iContains: name } }),
  )}${extra}`;

/** Signs the everyday user in; returns the account. */
async function signIn(page: Page, request: APIRequestContext) {
  await loginAsUser(page, request);
  return accountOf();
}

/** The second account in a browser context of its own. */
async function secondAccount(
  browser: Browser,
  request: APIRequestContext,
  cleanup: Cleanup,
) {
  const context = await browser.newContext();
  cleanup(() => context.close());
  const page = await context.newPage();
  await loginAsUser2(page, request);
  return { page, ...(await accountOf(userInfo.user2)) };
}

async function openFolder(page: Page, project: string, folder: Folder) {
  await navigateTo(page, `project/${project}/data?folder=${folder.id}`);
  const explorer = page.getByTestId('folder-explorer-header');
  await expect(explorer).toContainText(folder.name, PAGE_LOAD);
  return page.getByRole('dialog').filter({ has: explorer });
}

async function openShareModal(page: Page, project: string, folder: Folder) {
  await navigateTo(page, dataPage(project, folder.name));
  await getVFolderRow(page, folder.name)
    .getByRole('button', { name: 'Share' })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Share Folder' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** The invitation to the folder in the "Invited Folders" window. */
function invitationOf(page: Page, folderName: string) {
  return page
    .getByRole('dialog', { name: 'Invited Folders' })
    .locator('div')
    .filter({ hasText: folderName })
    .filter({ has: page.getByRole('button', { name: 'Accept' }) })
    .last();
}

/** The edit button of the labels shows once the pointer is on them. */
async function editLabels(explorer: Locator) {
  const button = explorer.getByTestId('bai-name-action-edit-labels');
  await explorer
    .locator('.bai-nac-hover-wrapper')
    .filter({
      has: explorer.page().getByTestId('bai-name-action-edit-labels'),
    })
    .hover();
  await button.click();
}

/** Opens the create window and types the name; the caller submits. */
async function fillCreateFolderWindow(page: Page, name: string) {
  await page.getByRole('button', { name: 'Create Folder' }).click();
  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByTestId('create-folder-button') });
  await dialog.getByRole('textbox', { name: 'Folder name' }).fill(name);
  return dialog;
}

test.describe('Data scenarios', { tag: ['@data'] }, () => {
  test(
    'A user can create a folder in a project',
    { tag: ['@scenario', '@sc:data.create'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const name = uniqueName('create');
      cleanup(() => purgeFolders(name));
      await navigateTo(page, dataPage(account.shared.name, name));

      const dialog = await fillCreateFolderWindow(page, name);
      await dialog.getByTestId('create-folder-button').click();
      // Members of the project see the folder, so the user confirms.
      await page
        .getByTestId('shared-folder-confirm-modal')
        .getByRole('button', { name: 'Create' })
        .click();

      await expect(getVFolderRow(page, name)).toContainText('READY');
      expect((await serverFolder(name)).projectId).toBe(
        account.shared.entityId,
      );
    },
  );

  test(
    'A user can create a folder in the personal project',
    { tag: ['@scenario', '@sc:data.create-personal'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const name = uniqueName('personal');
      cleanup(() => purgeFolders(name));
      await navigateTo(page, dataPage(account.personal.name, name));

      const dialog = await fillCreateFolderWindow(page, name);
      await dialog.getByTestId('create-folder-button').click();

      await expect(getVFolderRow(page, name)).toContainText('READY');
      expect((await serverFolder(name)).projectId).toBe(
        account.personal.entityId,
      );
    },
  );

  test(
    'A user can create an auto mount folder',
    { tag: ['@scenario', '@sc:data.create-auto-mount'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const name = uniqueName('automount');
      const destination = `/home/work/${name}`;
      // Removing the folder right after also ends the auto mount.
      cleanup(() => purgeFolders(name));
      await navigateTo(page, dataPage(account.personal.name, name));

      const dialog = await fillCreateFolderWindow(page, name);
      await dialog.getByRole('switch', { name: 'Auto-mount settings' }).check();
      await dialog
        .getByRole('textbox', { name: 'Mount path' })
        .fill(destination);
      await dialog.getByTestId('create-folder-button').click();

      await expect(getVFolderRow(page, name)).toContainText('Configured');
      const folder = await serverFolder(name);
      await expect
        .poll(() => autoMountsOf(folder.entityId))
        .toEqual([
          {
            userId: account.id,
            mountDestination: destination,
            mountPermission: 'READ_WRITE',
          },
        ]);
    },
  );

  test(
    'A user can add, change and remove the auto mount of a folder',
    { tag: ['@scenario', '@sc:data.edit-auto-mount'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const first = `/home/work/${folder.name}-a`;
      const second = `/home/work/${folder.name}-b`;
      const explorer = await openFolder(page, account.personal.name, folder);
      const autoMountValue = (path: string) =>
        explorer.getByRole('definition').filter({ hasText: path });

      await explorer.getByRole('button', { name: 'Add auto-mount' }).click();
      let dialog = page.getByRole('dialog', { name: 'Add auto-mount' });
      await dialog.getByRole('textbox', { name: 'Mount path' }).fill(first);
      await dialog.getByRole('button', { name: 'Add' }).click();
      await expect(autoMountValue(first)).toBeVisible();
      await expect
        .poll(() => autoMountsOf(folder.id))
        .toEqual([
          {
            userId: account.id,
            mountDestination: first,
            mountPermission: 'READ_WRITE',
          },
        ]);

      await explorer.getByRole('button', { name: 'Edit auto-mount' }).click();
      dialog = page.getByRole('dialog', { name: 'Edit auto-mount' });
      await dialog.getByRole('textbox', { name: 'Mount path' }).fill(second);
      await dialog.getByRole('combobox', { name: 'Mount permission' }).click();
      await page.getByRole('option', { name: 'Read only' }).click();
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(autoMountValue(second)).toBeVisible();
      await expect(autoMountValue(first)).toHaveCount(0);
      await expect
        .poll(() => autoMountsOf(folder.id))
        .toEqual([
          {
            userId: account.id,
            mountDestination: second,
            mountPermission: 'READ_ONLY',
          },
        ]);

      await explorer.getByRole('button', { name: 'Remove auto-mount' }).click();
      await page
        .getByRole('dialog', { name: 'Remove auto-mount' })
        .getByRole('button', { name: 'Remove' })
        .click();
      await expect(
        explorer.getByRole('button', { name: 'Add auto-mount' }),
      ).toBeVisible();
      await expect.poll(() => autoMountsOf(folder.id)).toEqual([]);
    },
  );

  test(
    'A user can find folders by type and name',
    { tag: ['@scenario', '@sc:data.list'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const prefix = uniqueName('find');
      const general = await createFolder(cleanup, { name: `${prefix}-plain` });
      const model = await createFolder(cleanup, {
        name: `${prefix}-model`,
        usageMode: 'MODEL',
      });
      await navigateTo(page, `project/${account.personal.name}/data`);
      const generalRow = getVFolderRow(page, general.name);
      const modelRow = getVFolderRow(page, model.name);

      await selectPropertyFilter(page, 'Name', prefix);
      await expect(generalRow).toBeVisible();
      await expect(modelRow).toBeVisible();

      await page.getByRole('radio', { name: 'Models' }).click();
      await expect(modelRow).toBeVisible();
      await expect(generalRow).toHaveCount(0);

      await page.getByRole('radio', { name: 'General' }).click();
      await expect(generalRow).toBeVisible();
      await expect(modelRow).toHaveCount(0);

      await page.getByRole('radio', { name: 'All' }).click();
      await page
        .getByRole('button', { name: `Remove Name: contains ${prefix}` })
        .click();
      await selectPropertyFilter(page, 'Name', model.name);
      await expect(modelRow).toBeVisible();
      await expect(generalRow).toHaveCount(0);
    },
  );

  test(
    'A user can rename a folder',
    { tag: ['@scenario', '@sc:data.rename'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const renamed = `${folder.name}-renamed`;
      cleanup(() => purgeFolders(renamed));
      const explorer = await openFolder(page, account.personal.name, folder);

      await explorer
        .getByTestId('folder-explorer-title')
        .getByRole('button', { name: 'Edit' })
        .click();
      const input = explorer.getByRole('textbox', { name: 'Folder name' });
      await input.fill(renamed);
      await input.press('Enter');

      await expect(explorer.getByTestId('folder-explorer-title')).toContainText(
        renamed,
      );
      expect((await serverFolder(renamed)).entityId).toBe(folder.id);
      await navigateTo(page, dataPage(account.personal.name, folder.name));
      await expect(getVFolderRow(page, renamed)).toBeVisible();
    },
  );

  test(
    'A user can edit the labels of a folder',
    { tag: ['@scenario', '@sc:data.edit-labels'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const explorer = await openFolder(page, account.personal.name, folder);

      await editLabels(explorer);
      let dialog = page.getByRole('dialog', { name: 'Edit labels' });
      await dialog.getByRole('textbox', { name: 'Key' }).fill('e2e-team');
      await dialog.getByRole('textbox', { name: 'Value' }).fill('research');
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();
      await expect(explorer).toContainText('research');
      await expect
        .poll(() => labelsOf(folder.id))
        .toEqual([{ key: 'e2e-team', value: 'research' }]);

      await editLabels(explorer);
      dialog = page.getByRole('dialog', { name: 'Edit labels' });
      await dialog.getByRole('textbox', { name: 'Value' }).fill('serving');
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();
      await expect(explorer).toContainText('serving');
      await expect(explorer).not.toContainText('research');
      await expect
        .poll(() => labelsOf(folder.id))
        .toEqual([{ key: 'e2e-team', value: 'serving' }]);
    },
  );

  test(
    'A user can change the default mount permission of a folder',
    {
      tag: ['@scenario', '@sc:data.edit-default-permission'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const dialog = await openShareModal(page, account.personal.name, folder);
      const shown = dialog.getByTestId('default-mount-permission');
      await expect(shown).toHaveText('Read only');

      await dialog.getByTestId('edit-default-mount-permission').click();
      const editor = page.getByRole('dialog', {
        name: /Edit default mount permission/,
      });
      await editor
        .getByRole('combobox', { name: 'Default mount permission' })
        .click();
      await page.getByRole('option', { name: 'Read & Write' }).click();
      await editor.getByRole('button', { name: 'Save' }).click();

      await expect(shown).toHaveText('Read & Write');
      await expect
        .poll(
          async () => (await serverFolder(folder.name)).defaultMountPermission,
        )
        .toBe('READ_WRITE');
    },
  );

  test(
    'A user can invite another user to a folder',
    { tag: ['@scenario', '@sc:data.invite'], annotation: ROUTE },
    async ({ page, request, browser, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const other = await secondAccount(browser, request, cleanup);
      const dialog = await openShareModal(page, account.personal.name, folder);

      await dialog.getByRole('combobox', { name: 'Email' }).click();
      await page
        .getByRole('combobox', { name: 'Search options' })
        .fill(other.email);
      await page.getByRole('option', { name: other.email }).click();
      await dialog.getByRole('button', { name: 'Invite' }).click();

      await expect(
        dialog.getByRole('row').filter({ hasText: other.email }),
      ).toContainText('Pending');
      await expect.poll(() => shareStatuses(folder)).toEqual(['PENDING']);
      await navigateTo(
        other.page,
        `project/${other.personal.name}/data?invitation=true`,
      );
      await expect(invitationOf(other.page, folder.name)).toContainText(
        account.email,
        PAGE_LOAD,
      );
    },
  );

  test(
    'A user can accept an invitation and sees the shared folder in the list',
    { tag: ['@scenario', '@sc:data.accept-invitation'], annotation: ROUTE },
    async ({ request, browser, cleanup }) => {
      const folder = await createFolder(cleanup);
      await offerShare(folder);
      const other = await secondAccount(browser, request, cleanup);
      await navigateTo(
        other.page,
        `${dataPage(other.personal.name, folder.name)}&invitation=true`,
      );

      await invitationOf(other.page, folder.name)
        .getByRole('button', { name: 'Accept' })
        .click();
      await expect(invitationOf(other.page, folder.name)).toHaveCount(0);
      await other.page
        .getByRole('dialog', { name: 'Invited Folders' })
        .getByRole('button', { name: 'Close', exact: true })
        .click();

      await expect(getVFolderRow(other.page, folder.name)).toBeVisible();
      await expect.poll(() => shareStatuses(folder)).toEqual(['ACCEPTED']);
    },
  );

  test(
    'A user can decline an invitation',
    { tag: ['@scenario', '@sc:data.decline-invitation'], annotation: ROUTE },
    async ({ request, browser, cleanup }) => {
      const folder = await createFolder(cleanup);
      await offerShare(folder);
      const other = await secondAccount(browser, request, cleanup);
      await navigateTo(
        other.page,
        `${dataPage(other.personal.name, folder.name)}&invitation=true`,
      );

      await invitationOf(other.page, folder.name)
        .getByRole('button', { name: 'Decline' })
        .click();
      await expect(invitationOf(other.page, folder.name)).toHaveCount(0);
      await other.page.reload();

      const invitations = other.page.getByRole('dialog', {
        name: 'Invited Folders',
      });
      await expect(
        invitations
          .getByRole('button', { name: 'Accept' })
          .first()
          .or(invitations.getByText('There are no invitations to review.')),
      ).toBeVisible(PAGE_LOAD);
      await expect(invitationOf(other.page, folder.name)).toHaveCount(0);
      await navigateTo(other.page, dataPage(other.personal.name, folder.name));
      await expect(
        other.page.getByRole('heading', { name: 'No data to display' }),
      ).toBeVisible(PAGE_LOAD);
      await expect.poll(() => shareStatuses(folder)).toEqual(['REJECTED']);
    },
  );

  test(
    'A user can change the mount permission of a user a folder is shared with',
    {
      tag: ['@scenario', '@sc:data.edit-share-permission'],
      annotation: ROUTE,
    },
    async ({ page, request, browser, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      await acceptShare(await offerShare(folder));
      const other = await secondAccount(browser, request, cleanup);
      const dialog = await openShareModal(page, account.personal.name, folder);
      const row = dialog.getByRole('row').filter({ hasText: other.email });

      await row.getByRole('combobox', { name: 'Mount Permission' }).click();
      await page.getByRole('option', { name: 'Read & Write' }).click();

      await expect(
        row.getByRole('combobox', { name: 'Mount Permission' }),
      ).toContainText('Read & Write');
      await expect.poll(() => mountPolicyOf(folder)).toBe('READ_WRITE');
      const explorer = await openFolder(
        other.page,
        other.personal.name,
        folder,
      );
      await expect(explorer).toContainText('Read & Write');
    },
  );

  test(
    'A user can stop sharing a folder and cancel a sent invitation',
    { tag: ['@scenario', '@sc:data.stop-sharing'], annotation: ROUTE },
    async ({ page, request, browser, cleanup }) => {
      const account = await signIn(page, request);
      const shared = await createFolder(cleanup);
      const invited = await createFolder(cleanup);
      await acceptShare(await offerShare(shared));
      await offerShare(invited);
      const other = await secondAccount(browser, request, cleanup);
      await navigateTo(other.page, dataPage(other.personal.name, shared.name));
      await expect(getVFolderRow(other.page, shared.name)).toBeVisible(
        PAGE_LOAD,
      );

      let dialog = await openShareModal(page, account.personal.name, shared);
      let row = dialog.getByRole('row').filter({ hasText: other.email });
      await row.getByRole('button', { name: 'Stop sharing' }).click();
      await page.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(row).toHaveCount(0);
      await expect.poll(() => shareStatuses(shared)).toEqual(['REVOKED']);

      dialog = await openShareModal(page, account.personal.name, invited);
      row = dialog.getByRole('row').filter({ hasText: other.email });
      await row.getByRole('button', { name: 'Cancel invitation' }).click();
      await page.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(row).toHaveCount(0);
      await expect.poll(() => shareStatuses(invited)).toEqual(['CANCELED']);

      await other.page.reload();
      await expect(
        other.page.getByRole('heading', { name: 'No data to display' }),
      ).toBeVisible(PAGE_LOAD);
      await expect(getVFolderRow(other.page, shared.name)).toHaveCount(0);
      await navigateTo(
        other.page,
        `project/${other.personal.name}/data?invitation=true`,
      );
      const invitations = other.page.getByRole('dialog', {
        name: 'Invited Folders',
      });
      await expect(
        invitations
          .getByRole('button', { name: 'Accept' })
          .first()
          .or(invitations.getByText('There are no invitations to review.')),
      ).toBeVisible(PAGE_LOAD);
      await expect(invitationOf(other.page, invited.name)).toHaveCount(0);
    },
  );

  test(
    'A user can leave a folder shared with them',
    { tag: ['@scenario', '@sc:data.leave-shared'], annotation: ROUTE },
    async ({ request, browser, cleanup }) => {
      const folder = await createFolder(cleanup);
      await acceptShare(await offerShare(folder));
      const other = await secondAccount(browser, request, cleanup);
      await navigateTo(other.page, dataPage(other.personal.name, folder.name));
      const row = getVFolderRow(other.page, folder.name);

      await row.getByRole('button', { name: 'Share' }).click();
      const dialog = other.page.getByRole('dialog', {
        name: 'Shared Folder Permission',
      });
      await dialog
        .getByRole('button', { name: 'Leave the shared folder' })
        .click();
      await other.page
        .getByRole('button', { name: 'Confirm', exact: true })
        .click();

      await expect(dialog).toBeHidden();
      await expect(row).toHaveCount(0);
      await expect
        .poll(async () =>
          (await shareStatuses(folder)).filter((s) => s === 'ACCEPTED'),
        )
        .toEqual([]);
    },
  );

  test.fixme(
    'A user can share a folder with a project',
    {
      tag: ['@scenario', '@sc:data.share-project'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'fixme',
          description:
            'Cannot run: The v2 folder list does not show project shared folders.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can move a folder to the trash and restore it',
    { tag: ['@scenario', '@sc:data.trash-restore'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const row = getVFolderRow(page, folder.name);
      const states = async () =>
        (await serverFolders(folder.name)).map((f) => f.state);
      await navigateTo(page, dataPage(account.personal.name, folder.name));

      await row.getByRole('button', { name: 'Move to trash bin' }).click();
      await page.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(row).toHaveCount(0);
      await expect.poll(states).toEqual(['DELETED']);

      await navigateTo(
        page,
        dataPage(account.personal.name, folder.name, '&statusCategory=deleted'),
      );
      await row.getByRole('button', { name: 'Restore' }).click();
      await page.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(row).toHaveCount(0);
      await expect.poll(states).toEqual(['READY']);

      await navigateTo(page, dataPage(account.personal.name, folder.name));
      await expect(row).toContainText('READY', PAGE_LOAD);
    },
  );

  test(
    'A user can permanently delete a folder',
    { tag: ['@scenario', '@sc:data.purge'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      await apiGql(
        `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
        { id: folder.id },
        userInfo.user,
      );
      const row = getVFolderRow(page, folder.name);
      await navigateTo(
        page,
        dataPage(account.personal.name, folder.name, '&statusCategory=deleted'),
      );

      await row.getByRole('button', { name: 'Delete' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('textbox').fill(folder.name);
      await dialog.getByRole('button', { name: 'Delete forever' }).click();

      await expect(dialog).toBeHidden();
      await expect.poll(() => serverFolders(folder.name)).toEqual([]);
      await page.reload();
      await expect(
        page.getByRole('heading', { name: 'No data to display' }),
      ).toBeVisible(PAGE_LOAD);
      await expect(row).toHaveCount(0);
    },
  );

  test(
    'A user can view the information and audit log of a folder',
    { tag: ['@scenario', '@sc:data.view-detail'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const explorer = await openFolder(page, account.personal.name, folder);

      await expect(explorer).toContainText('READY');
      await expect(explorer).toContainText('General');
      await expect(explorer).toContainText(account.email);
      await expect(explorer).toContainText(folder.volumeName);

      const { scopedAuditLogs } = await apiGql<{
        scopedAuditLogs: { totalCount: number };
      }>(
        `query ($target: AuditLogTargetInput!) {
           scopedAuditLogs(target: $target) { totalCount }
         }`,
        { target: { entity: { type: 'vfolder', id: folder.id } } },
        userInfo.user,
      );
      expect(scopedAuditLogs.totalCount).toBeGreaterThan(0);
      await explorer.getByRole('button', { name: 'Audit Log' }).click();
      // The record of making the folder.
      await expect(
        explorer
          .getByRole('row')
          .filter({ hasText: /create/i })
          .filter({ hasText: 'Success' })
          .first(),
      ).toBeVisible();
    },
  );
  test.fixme(
    'A user can create a directory and a file in a folder',
    {
      tag: ['@scenario', '@sc:data.create-file'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'fixme',
          description: 'Cannot run: File operations are turned off on v2.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can upload a file',
    { tag: ['@scenario', '@sc:data.upload-file'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await signIn(page, request);
      const folder = await createFolder(cleanup);
      const fileName = 'upload.txt';
      const lines = [`uploaded to ${folder.name}`, 'the second line'];
      const explorer = await openFolder(page, account.personal.name, folder);

      await explorer
        .getByRole('button', { name: 'Upload', exact: true })
        .click();
      const chooser = page.waitForEvent('filechooser');
      await page.getByRole('menuitem', { name: 'Upload Files' }).click();
      await (
        await chooser
      ).setFiles({
        name: fileName,
        mimeType: 'text/plain',
        buffer: Buffer.from(`${lines.join('\n')}\n`),
      });
      await expect(
        explorer.getByRole('cell', { name: new RegExp(`^${fileName}`) }),
      ).toBeVisible(PAGE_LOAD);

      // A session prints the file between two marks, apart from what else it logs.
      const [begin, end] = [`begin ${folder.name}`, `end ${folder.name}`];
      const session = await createSession(
        cleanup,
        account.shared.entityId,
        'upload',
        {
          sessionType: 'BATCH',
          batch: {
            startupCommand: `echo '${begin}'; cat /home/work/uploaded/${fileName}; echo '${end}'`,
          },
          mounts: [
            {
              vfolderId: folder.id,
              mountDestination: '/home/work/uploaded',
              mountPermission: 'READ_ONLY',
            },
          ],
        },
      );
      await waitForSessionState(session.entityId, 'TERMINATED');
      await expect
        .poll(
          async () => {
            const output = await stdoutOf(session.entityId);
            return output.slice(output.indexOf(begin) + 1, output.indexOf(end));
          },
          { timeout: 60_000 },
        )
        .toEqual(lines);
    },
  );
});

/** The auto mounts of a folder, as its owner reads them. */
async function autoMountsOf(folderId: string) {
  const { vfolder } = await apiGql<{
    vfolder: {
      autoMounts: {
        items: {
          userId: string;
          mountDestination: string;
          mountPermission: string;
        }[];
      };
    };
  }>(
    `query ($id: UUID!) {
       vfolder(id: $id) {
         autoMounts { items { userId mountDestination mountPermission } }
       }
     }`,
    { id: folderId },
    userInfo.user,
  );
  return vfolder.autoMounts.items;
}

async function labelsOf(folderId: string) {
  const { vfolder } = await apiGql<{
    vfolder: { entityLabels: { items: { key: string; value: string }[] } };
  }>(
    `query ($id: UUID!) {
       vfolder(id: $id) { entityLabels { items { key value } } }
     }`,
    { id: folderId },
    userInfo.user,
  );
  return vfolder.entityLabels.items;
}

/** The standard output lines of a session, oldest first. */
async function stdoutOf(sessionId: string) {
  const { scopedSessionLogConnection } = await apiGql<{
    scopedSessionLogConnection: { edges: { node: { body: string } }[] };
  }>(
    `query ($scope: SessionLogScope!) {
       scopedSessionLogConnection(scope: $scope, stream: STDOUT) {
         edges { node { body } }
       }
     }`,
    { scope: { sessionId } },
  );
  return scopedSessionLogConnection.edges.map((edge) => edge.node.body);
}
