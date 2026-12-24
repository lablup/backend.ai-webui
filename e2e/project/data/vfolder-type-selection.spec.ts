import {
  findVFolderIdViaApi,
  listVFolderAutoMountsViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { FolderCreationModal } from '../../utils/classes/vfolder/FolderCreationModal';
import {
  getVFolderRow,
  loginAsUser,
  navigateTo,
  selectPropertyFilter,
} from '../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

/**
 * The folder creation modal has no Type (User/Project) radio: every folder is
 * created as a project folder of the page's project (#10501).
 */

/** Picks a project in the header project selector and returns its URL slug. */
async function switchProject(
  page: Page,
  group: 'General' | 'Personal',
  projectName?: string,
): Promise<string> {
  const selector = page.getByRole('button', { name: 'Select Project' });
  await expect(selector).toBeVisible({ timeout: 15000 });
  const previousSlug = new URL(page.url()).pathname.split('/')[2];
  await selector.click();
  const options = page
    .getByRole('listbox', { name: 'Select Project' })
    .getByRole('group', { name: group })
    .getByRole('option', projectName ? { name: projectName, exact: true } : {});
  await expect(options.first()).toBeVisible({ timeout: 15000 });
  const optionName = (await options.first().innerText()).trim();
  await options.first().click();
  await expect(selector).toHaveText(optionName);
  // The header label updates before navigation commits; wait for the URL to
  // reach the other project's Data page.
  await expect(page).toHaveURL((url) => {
    const [, segment, slug, subPath] = url.pathname.split('/');
    return segment === 'project' && subPath === 'data' && slug !== previousSlug;
  });
  return new URL(page.url()).pathname.split('/')[2];
}

test.describe(
  'VFolder ownership by page context',
  { tag: ['@vfolder', '@functional'] },
  () => {
    // A folder created in the personal project can auto-mount into every
    // session of the user (USER scope); in a general project, PROJECT scope.
    test.describe(
      'Auto-mount scope by project (Data page)',
      { tag: ['@regression', '@requires-manager-v26.9'] },
      () => {
        let folderName: string;
        let sharedProject: string;

        test.beforeEach(async ({ page, request }, testInfo) => {
          folderName = `e2e-test-personal-automount-${Date.now()}-${testInfo.workerIndex}`;
          sharedProject = '';
          await loginAsUser(page, request, { path: 'data' });
          sharedProject = (
            await page
              .getByRole('button', { name: 'Select Project' })
              .innerText()
          ).trim();
        });

        test.afterEach(async ({ page }) => {
          await purgeFixtureVFoldersViaApi([folderName]);
          // The selected project is stored per user; restore the shared one.
          if (sharedProject) {
            await navigateTo(page, `project/${sharedProject}/data`);
          }
        });

        test('User is offered project auto-mount in a general project and can create an Auto Mount folder in the personal project', async ({
          page,
        }) => {
          await test.step('a general project offers auto-mount at project scope', async () => {
            const permissionCheck = page.waitForResponse((res) => {
              const body = res.request().postDataJSON?.() ?? null;
              return (
                /query\s+FolderCreateModalAutoMountPermissionQuery\b/.test(
                  body?.query ?? '',
                ) && body?.variables?.scopeType === 'project'
              );
            });
            await page
              .getByRole('button', { name: 'Create Folder' })
              .first()
              .click();
            const createDialog = page
              .getByRole('dialog', { name: 'Create a new storage folder' })
              .filter({ has: page.getByTestId('create-folder-button') });
            await expect(createDialog).toBeVisible();
            const permissions: string[] =
              (await (await permissionCheck).json()).data?.myScopePermissions
                ?.item?.permissions ?? [];
            // Not checked: a project auto-mount would mount into other specs' sessions.
            const autoMountSwitch = createDialog.getByRole('switch', {
              name: 'Auto-mount settings',
            });
            await expect(autoMountSwitch).toBeVisible();
            if (permissions.includes('CREATE')) {
              await expect(autoMountSwitch).toBeEnabled({ timeout: 15000 });
            } else {
              await expect(autoMountSwitch).toBeDisabled();
            }
            await createDialog.getByRole('button', { name: 'Cancel' }).click();
            await expect(createDialog).toBeHidden();
          });

          await switchProject(page, 'Personal');
          await page
            .getByRole('button', { name: 'Create Folder' })
            .first()
            .click();
          const modal = new FolderCreationModal(page);
          await modal.modalToBeVisible();
          await modal.fillFolderName(folderName);
          const createDialog = page
            .getByRole('dialog', { name: 'Create a new storage folder' })
            .filter({ has: page.getByTestId('create-folder-button') });
          const autoMountSwitch = createDialog.getByRole('switch', {
            name: 'Auto-mount settings',
          });
          await expect(autoMountSwitch).toBeEnabled({ timeout: 15000 });
          await autoMountSwitch.check();
          await expect(autoMountSwitch).toBeChecked();
          const mountPath = `/home/work/${folderName}`;
          await createDialog
            .getByRole('textbox', { name: 'Mount path' })
            .fill(mountPath);
          await modal.submit();
          await expect(createDialog).toBeHidden({ timeout: 30000 });

          await selectPropertyFilter(page, 'Name', folderName);
          await expect(getVFolderRow(page, folderName)).toBeVisible({
            timeout: 20000,
          });
          const folderId = await findVFolderIdViaApi(folderName);
          expect(folderId).toBeTruthy();
          await expect
            .poll(() => listVFolderAutoMountsViaApi(folderId!), {
              timeout: 30000,
            })
            .toEqual([{ scopeType: 'USER', mountDestination: mountPath }]);
        });
      },
    );
  },
);
