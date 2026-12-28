// Scenario tests of the Header feature (rules: e2e/README.md).
import {
  createAccount,
  signIn,
  uniqueName,
} from '../../utils/scenario-account';
import { apiGql, test } from '../../utils/scenario-api';
import {
  loginAsUser,
  navigateTo,
  webServerEndpoint,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};

const openUserMenu = (page: Page, item: string) =>
  page
    .getByTestId('user-dropdown-button')
    .click()
    .then(() => page.getByRole('menuitem', { name: item }).click());

test.describe('Header scenarios', { tag: ['@header'] }, () => {
  test(
    'A user can switch the project from the header',
    {
      tag: ['@scenario', '@sc:header.switch-project'],
      annotation: [
        ROUTE,
        { type: 'route', description: '/project/:projectName/data' },
      ],
    },
    async ({ page, request, cleanup }) => {
      // A second project of the account, with a folder only it has.
      const { myUser } = await apiGql<{
        myUser: { domain: { entityId: string } };
      }>(`{ myUser { domain { entityId } } }`);
      const projectName = uniqueName('project');
      const { createProject } = await apiGql<{
        createProject: { entityId: string };
      }>(
        `mutation ($input: CreateProjectInput!) {
           createProject(input: $input) { entityId }
         }`,
        {
          input: { domainId: myUser.domain.entityId, name: projectName },
        },
      );
      const projectId = createProject.entityId;
      cleanup(async () => {
        const id = { id: projectId };
        await apiGql(
          `mutation ($id: UUID!) { deleteProject(id: $id) { entityId } }`,
          id,
        );
        await apiGql(
          `mutation ($id: UUID!) { purgeProject(id: $id) { entityId } }`,
          id,
        );
      });
      const account = await createAccount(cleanup, {
        extraProjectIds: [projectId],
      });
      const folderName = uniqueName('folder');
      const { myStorageVolumePermissions } = await apiGql<{
        myStorageVolumePermissions: {
          storageVolumeId: string;
          permissions: string[];
        }[];
      }>(`{ myStorageVolumePermissions { storageVolumeId permissions } }`);
      const volume = myStorageVolumePermissions.find((v) =>
        v.permissions.includes('CREATE'),
      );
      const { createVFolder } = await apiGql<{
        createVFolder: { entityId: string };
      }>(
        `mutation ($input: CreateVFolderInput!) {
           createVFolder(input: $input) { entityId }
         }`,
        {
          input: {
            name: folderName,
            projectId,
            storageVolumeId: volume!.storageVolumeId,
          },
        },
      );
      const folder = { id: createVFolder.entityId };
      cleanup(async () => {
        await apiGql(
          `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
          folder,
        );
        await apiGql(
          `mutation ($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
          folder,
        );
      });

      await signIn(page, request, account);
      await navigateTo(page, 'project/default/data');
      const table = page.getByRole('table');
      await expect(table).toBeVisible();
      await expect(table.getByText(folderName)).toHaveCount(0);

      await page
        .getByTestId('webui-header')
        .getByRole('button', { name: 'Select Project' })
        .click();
      await page
        .getByRole('listbox', { name: 'Select Project' })
        .getByRole('option', { name: projectName })
        .click();

      await expect(page).toHaveURL(new RegExp(`/project/${projectName}/data`));
      await expect(
        page
          .getByTestId('webui-header')
          .getByRole('button', { name: 'Select Project' }),
      ).toContainText(projectName);
      await expect(table.getByText(folderName)).toBeVisible();
    },
  );

  test(
    'A user can view the notification list',
    {
      tag: ['@scenario', '@sc:header.view-notifications'],
      annotation: [
        ROUTE,
        { type: 'route', description: '/project/:projectName/data' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const account = await createAccount(cleanup);
      const folderName = uniqueName('noti');
      cleanup(async () => {
        const { adminVFolders } = await apiGql<{
          adminVFolders: { items: { entityId: string }[] };
        }>(
          `query ($name: String!) {
             adminVFolders(filter: { name: { equals: $name } }) {
               items { entityId }
             }
           }`,
          { name: folderName },
        );
        for (const { entityId } of adminVFolders.items) {
          const id = { id: entityId };
          await apiGql(
            `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
            id,
          );
          await apiGql(
            `mutation ($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
            id,
          );
        }
      });

      await signIn(page, request, account);
      // Creating a folder is what puts an entry in the list.
      await navigateTo(page, 'project/default/data');
      await page
        .getByRole('button', { name: 'Create Folder', exact: true })
        .click();
      const dialog = page.getByRole('dialog', {
        name: 'Create a new storage folder',
      });
      await dialog
        .getByRole('textbox', { name: 'Folder name' })
        .fill(folderName);
      // The storage host is filled in once the list is read.
      const { myStorageVolumePermissions } = await apiGql<{
        myStorageVolumePermissions: { name: string; permissions: string[] }[];
      }>(`{ myStorageVolumePermissions { name permissions } }`);
      await expect(dialog).toContainText(
        myStorageVolumePermissions.find((volume) =>
          volume.permissions.includes('CREATE'),
        )!.name,
      );
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      // A project folder is shared with the members: confirm that.
      const confirm = page.getByTestId('shared-folder-confirm-modal');
      await confirm
        .getByRole('button', { name: 'Create', exact: true })
        .click();
      await expect(confirm).toBeHidden();

      // The list is kept by the app, so it still holds the entry on another page.
      await page
        .getByRole('navigation', { name: 'Side navigation' })
        .getByRole('link', { name: 'Dashboard' })
        .click();
      await page
        .getByTestId('webui-header')
        .getByRole('button', { name: 'Notifications' })
        .click();
      const drawer = page.getByRole('dialog', { name: 'Notifications' });
      await expect(drawer).toContainText(`Folder: ${folderName}`);
      await expect(drawer).toContainText('Folder created');
    },
  );

  test(
    'A user can switch between the light and dark themes',
    {
      tag: ['@scenario', '@sc:header.change-theme'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      // The theme is stored in this browser only, not on the account.
      await page.emulateMedia({ colorScheme: 'light' });
      await loginAsUser(page, request);
      const header = page.getByTestId('webui-header');
      const background = () =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const body = page.locator('body');
      await expect(body).not.toHaveClass(/dark-theme/);
      const light = await background();

      await header.getByRole('button', { name: 'Dark Mode' }).click();
      await expect(body).toHaveClass(/dark-theme/);
      expect(await background()).not.toBe(light);

      await page.reload();
      // A reload boots the whole app again.
      await expect(body).toHaveClass(/dark-theme/, { timeout: 30_000 });

      await header.getByRole('button', { name: 'Light Mode' }).click();
      await expect(body).not.toHaveClass(/dark-theme/);
      await expect.poll(background).toBe(light);
    },
  );

  test(
    'A user can view the product information, terms and privacy policy',
    {
      tag: ['@scenario', '@sc:header.view-about'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      // The page's version, as the app reads it.
      const version = await page.evaluate(
        () => (globalThis as any).packageVersion as string,
      );

      await openUserMenu(page, 'About Backend.AI');
      const about = page.getByRole('dialog').filter({ hasText: 'Edition' });
      await expect(about).toContainText(`Backend.AI Web UI ${version}`);
      await expect(about.getByRole('link', { name: 'License' })).toBeVisible();
      await about.getByRole('button', { name: 'Close' }).click();
      await expect(about).toBeHidden();

      // The terms and the privacy policy are at the foot of the side menu.
      for (const [link, title, file] of [
        ['button-terms-of-service', 'Terms of Service', 'terms-of-service'],
        ['button-privacy-policy', 'Privacy Policy', 'privacy-policy'],
      ]) {
        const answer = page.waitForResponse((response) =>
          response.url().endsWith(`/resources/documents/${file}.en.html`),
        );
        await page.getByTestId(link).click();
        const dialog = page.getByRole('dialog', { name: title });
        // The heading of the fetched document itself.
        const heading = /<h\d[^>]*>([^<]+)</.exec(await (await answer).text());
        await expect(dialog).toContainText(heading![1].trim());
        await dialog.getByRole('button', { name: 'Close' }).click();
        await expect(dialog).toBeHidden();
      }
    },
  );

  test(
    'A user can view the download list',
    {
      tag: ['@scenario', '@sc:header.view-downloads'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      // The download addresses are external: record them instead of opening.
      await page.evaluate(() => {
        const opened: string[] = [];
        (globalThis as any).__opened = opened;
        window.open = (url) => {
          opened.push(String(url));
          return null;
        };
      });
      const version = await page.evaluate(
        () => (globalThis as any).packageVersion as string,
      );

      await openUserMenu(page, 'Downloads');
      const dialog = page.getByRole('dialog', { name: 'Downloads' });
      await dialog.getByRole('button', { name: 'ARM64' }).click();
      await expect
        .poll(() => page.evaluate(() => (globalThis as any).__opened.at(-1)))
        .toContain(`backend.ai-desktop-${version}-`);

      await dialog
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'CLI' })
        .click();
      await expect(dialog).toContainText(
        `export BACKEND_ENDPOINT='${webServerEndpoint}'`,
      );
    },
  );
});
