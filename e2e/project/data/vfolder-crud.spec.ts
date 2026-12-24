import {
  cancelPendingVFolderSharesViaApi,
  createProjectVFoldersViaApi,
  createVFolderViaApi,
  getPersonalProjectNameViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { FolderCreationModal } from '../../utils/classes/vfolder/FolderCreationModal';
import { getE2EVFolderHost } from '../../utils/e2e-scope';
import { skipUnlessLabelableEntityType } from '../../utils/feature-gate-util';
import {
  acceptAllInvitationAndVerifySpecificFolder,
  createVFolderAndVerify,
  deleteForeverAndVerifyFromTrash,
  getVFolderRow,
  leaveSharedFolderAndVerify,
  loginAsUser,
  loginAsUser2,
  moveToTrashAndVerify,
  navigateTo,
  restoreVFolderAndVerify,
  selectPropertyFilter,
  shareVFolderAndVerify,
  userInfo,
} from '../../utils/test-util';
import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

// The Labels column on the Data page starts hidden; turn it on through Table
// Settings.
async function showLabelsColumn(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Table Settings' }).click();
  const settings = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('checkbox', { name: 'Labels' }) });
  await expect(settings).toBeVisible();
  await settings.getByRole('checkbox', { name: 'Labels' }).setChecked(true);
  await settings.getByRole('button', { name: 'Apply' }).click();
  await expect(settings).toBeHidden({ timeout: 30000 });
}

async function fillLabelAndSave(
  page: Page,
  dialogTitle: string | RegExp,
  key: string,
  value: string,
): Promise<void> {
  const modal = page.getByRole('dialog', { name: dialogTitle });
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Key' }).fill(key);
  await modal.getByRole('textbox', { name: 'Value' }).fill(value);
  // The toast follows the upsert's answer, which a loaded server gives late.
  const saved = page.waitForResponse(
    (response) =>
      (response.request().postData() ?? '').includes(
        'BAIEntityLabelSettingModalUpsertMutation',
      ),
    { timeout: 60_000 },
  );
  await modal.getByRole('button', { name: 'Save' }).click();
  await saved;
  await expect(page.getByText('Labels saved.').first()).toBeVisible();
  await expect(modal).toBeHidden({ timeout: 30000 });
}

// Waits for the folder list query `action` triggers and for the grid to
// leave its busy state, since the page keeps showing the previous rows while
// the deferred refetch is in flight.
async function settleFolderListAfter(
  page: Page,
  action: () => Promise<void>,
): Promise<void> {
  const refetch = page.waitForResponse(
    (response) =>
      (response.request().postData() ?? '').includes(
        'VFolderNodeListPageQuery',
      ),
    { timeout: 20000 },
  );
  await action();
  await refetch;
  await expect(
    page.locator('.uic-data-grid__body[aria-busy="true"]'),
  ).toHaveCount(0, { timeout: 20000 });
}

const uniqueSuffix = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

async function openCreateFolderModal(page: Page): Promise<FolderCreationModal> {
  await navigateTo(page, 'data');
  await page.getByRole('button', { name: 'Create Folder' }).first().click();
  const modal = new FolderCreationModal(page);
  await modal.modalToBeVisible();
  return modal;
}

test.describe(
  'VFolder CRUD',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    let createdFolderName: string | undefined;
    test.beforeEach(async ({ page, request }) => {
      createdFolderName = undefined;
      await loginAsUser(page, request, { defer: true });
    });
    test.afterEach(async () => {
      if (createdFolderName) {
        await purgeFixtureVFoldersViaApi([createdFolderName]);
      }
    });
    const newFolderName = () =>
      (createdFolderName = `e2e-test-folder-user-creation-${uniqueSuffix()}`);

    test.describe('vFolder Creation', () => {
      test('User can create a vFolder by selecting a specific location', async ({
        page,
      }) => {
        const folderCreationModal = await openCreateFolderModal(page);
        await folderCreationModal.fillFolderName(newFolderName());
        // A host the user is actually allowed (not `local` on every cluster).
        const host = await getE2EVFolderHost(userInfo.user);
        // A click on the selector's disabled Suspense fallback opens nothing.
        await expect(async () => {
          await folderCreationModal.fillLocationSelector(host);
        }).toPass({ timeout: 20_000 });
        await folderCreationModal.selectLocationOptionByText(host);
        await folderCreationModal.submit();
        await folderCreationModal.waitForClosed();
      });
      test('User can create cloneable Model vFolder', async ({ page }) => {
        const folderCreationModal = await openCreateFolderModal(page);
        await folderCreationModal.fillFolderName(newFolderName());
        await (await folderCreationModal.getModelUsageModeRadio()).check();
        await expect(
          await folderCreationModal.getModelUsageModeRadio(),
        ).toBeChecked();
        await (await folderCreationModal.getCloneableSwitchButton()).click();
        await expect(
          await folderCreationModal.getCloneableSwitchButton(),
        ).toBeChecked();
        await folderCreationModal.submit();
        await folderCreationModal.waitForClosed();
      });
      // #10501: a folder created in a general project is a project folder its
      // members can see, so creation asks for confirmation first.
      test('User can create a project folder in a general project after confirming its visibility', async ({
        page,
      }) => {
        // A saved "Don't ask again" on the shared account would skip the
        // confirm modal; report it unset without touching the stored value.
        await page.route('**/admin/gql', async (route) => {
          if (
            !(route.request().postData() ?? '').includes(
              'loginSessionAuthMyUserQuery',
            )
          ) {
            await route.fallback();
            return;
          }
          const response = await route.fetch();
          const body = await response.json();
          for (const entry of body?.data?.myAppConfigs ?? []) {
            if (entry?.configName !== 'userConfig') continue;
            const isString = typeof entry.config === 'string';
            const config = isString
              ? JSON.parse(entry.config || '{}')
              : (entry.config ?? {});
            config.skip_project_folder_confirm = false;
            entry.config = isString ? JSON.stringify(config) : config;
          }
          await route.fulfill({ response, json: body });
        });
        // The notice waits for this permission check, slow on a loaded server.
        const permissionChecked = page.waitForResponse(
          (response) =>
            (response.request().postData() ?? '').includes(
              'FolderCreateModalPermissionQuery',
            ),
          { timeout: 60_000 },
        );
        const folderCreationModal = await openCreateFolderModal(page);
        await permissionChecked;
        const folderName = newFolderName();
        const currentProject = (
          await page.getByRole('button', { name: 'Select Project' }).innerText()
        ).trim();
        const creationDialog = page
          .getByRole('dialog', { name: 'Create a new storage folder' })
          .filter({ has: page.getByTestId('create-folder-button') });
        // With the Target Project choice shown, the visibility notice is the
        // choice's help text rather than a status banner.
        await expect(
          creationDialog.getByText(
            `can be seen by other members of this project (${currentProject})`,
          ),
        ).toBeVisible();
        await folderCreationModal.fillFolderName(folderName);
        await (await folderCreationModal.getCreateButton()).click();

        const confirmModal = page.getByTestId('shared-folder-confirm-modal');
        await expect(confirmModal).toBeVisible();
        await expect(confirmModal).toContainText(
          `Other members of this project (${currentProject}) will also be able to see this folder.`,
        );
        await expect(
          confirmModal.getByRole('checkbox', { name: "Don't ask again" }),
        ).not.toBeChecked();
        await confirmModal
          .getByRole('button', { name: 'Create', exact: true })
          .click();
        await expect(confirmModal).toBeHidden();
        await expect(creationDialog).toBeHidden({ timeout: 30000 });

        const folderRow = getVFolderRow(page, folderName);
        await expect(folderRow).toBeVisible({ timeout: 20000 });
        // The explorer's heading renders from this query.
        const detailAnswered = page.waitForResponse(
          (response) =>
            (response.request().postData() ?? '').includes(
              'FolderExplorerModalV2Query',
            ),
          { timeout: 60_000 },
        );
        await folderRow
          .getByRole('link', { name: folderName, exact: true })
          .click();
        await detailAnswered;
        const folderInfo = page.getByRole('dialog').filter({
          has: page.getByRole('heading', { name: folderName }),
        });
        await expect(folderInfo).toBeVisible();
        const definitionOf = (term: string) =>
          folderInfo
            .getByRole('term')
            .filter({ hasText: new RegExp(`^${term}$`) })
            .locator('xpath=following-sibling::*[1]');
        await expect(definitionOf('Ownership')).toHaveText('Project');
        await expect(definitionOf('Project')).toHaveText(currentProject);
        await page.keyboard.press('Escape');
        await expect(folderInfo).toBeHidden();
      });
      test('User can reopen the folder creation modal with an empty form after canceling', async ({
        page,
      }) => {
        const folderCreationModal = await openCreateFolderModal(page);
        await folderCreationModal.fillFolderName(
          `e2e-test-folder-cancel-${uniqueSuffix()}`,
        );
        await (await folderCreationModal.getCancelButton()).click();
        await expect(
          page.getByRole('dialog', { name: 'Create a new storage folder' }),
        ).toBeHidden();

        await page
          .getByRole('button', { name: 'Create Folder' })
          .first()
          .click();
        await folderCreationModal.modalToBeVisible();
        await expect(
          await folderCreationModal.getFolderNameInput(),
        ).toHaveValue('');
        await (await folderCreationModal.getCancelButton()).click();
      });
    });

    test('User can create, delete(move to trash), restore, delete forever vFolder', async ({
      page,
    }) => {
      test.setTimeout(180_000);
      const folderName = newFolderName();
      await createVFolderAndVerify(page, folderName);
      await moveToTrashAndVerify(page, folderName);
      await restoreVFolderAndVerify(page, folderName);
      await moveToTrashAndVerify(page, folderName);
      await deleteForeverAndVerifyFromTrash(page, folderName);
    });
  },
);

test.describe(
  'VFolder Sharing',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    test.setTimeout(180_000);
    let sharingFolderName: string;
    let sharingFolderId: string;
    test.beforeEach(async ({ page, request }) => {
      sharingFolderName = `e2e-test-folder-sharing-${uniqueSuffix()}`;
      // Only a folder the user owns opens the Share Folder modal.
      sharingFolderId = await createVFolderViaApi(sharingFolderName);
      await loginAsUser(page, request, { defer: true });
    });
    test.afterEach(async () => {
      await cancelPendingVFolderSharesViaApi(sharingFolderId).catch((error) =>
        console.warn(`[vfolder sharing cleanup] ${String(error)}`),
      );
      await purgeFixtureVFoldersViaApi([sharingFolderName]);
    });

    test('Invitee can accept a shared vFolder and leave it', async ({
      page,
      browser,
      request,
    }) => {
      const [userDataPath, user2DataPath] = (
        await Promise.all([
          getPersonalProjectNameViaApi(userInfo.user),
          getPersonalProjectNameViaApi(userInfo.user2),
        ])
      ).map((project) => `project/${encodeURIComponent(project)}/data`);
      await shareVFolderAndVerify(
        page,
        sharingFolderName,
        userInfo.user2.email,
        userDataPath,
      );
      const user2Context = await browser.newContext();
      try {
        const user2Page = await user2Context.newPage();
        await loginAsUser2(user2Page, request, { defer: true });
        await acceptAllInvitationAndVerifySpecificFolder(
          user2Page,
          sharingFolderName,
          userInfo.user.email,
          { dataPath: user2DataPath, folderId: sharingFolderId },
        );
        await leaveSharedFolderAndVerify(
          user2Page,
          sharingFolderName,
          user2DataPath,
        );
      } finally {
        await user2Context.close();
      }
    });
  },
);

// Entity labels on the Data page added in #10166: editing a folder's labels,
// filtering by a label token, and the bulk Add labels action.
test.describe(
  'VFolder Labels',
  {
    tag: ['@vfolder', '@functional', '@regression', '@requires-manager-v26.9'],
  },
  () => {
    test.setTimeout(240_000);
    let labelFolderNames: string[] = [];

    // The folders exist before the Data page loads, so it lists them at once.
    const createFoldersAndOpenDataPage = async (
      page: Page,
      request: APIRequestContext,
      names: string[],
    ) => {
      labelFolderNames.push(...names);
      await createProjectVFoldersViaApi(names);
      await loginAsUser(page, request, { path: 'data' });
      await skipUnlessLabelableEntityType(
        page,
        'vfolder',
        'Folder labels require a manager that accepts vfolder labels (#10166)',
      );
      await showLabelsColumn(page);
    };

    test.afterEach(async () => {
      await purgeFixtureVFoldersViaApi(labelFolderNames.splice(0));
    });

    test('User can edit labels on a folder and filter the list by a label', async ({
      page,
      request,
    }) => {
      const folderName = `e2e-test-folder-label-${uniqueSuffix()}`;
      await createFoldersAndOpenDataPage(page, request, [folderName]);
      await selectPropertyFilter(page, 'Name', folderName);
      const row = getVFolderRow(page, folderName);
      await expect(row).toBeVisible({ timeout: 30000 });

      // Act: Edit labels is a hover action whose area has no width until its
      // cell is hovered.
      await row
        .getByRole('cell')
        .filter({ has: page.getByRole('button', { name: 'Edit labels' }) })
        .hover();
      await row.getByRole('button', { name: 'Edit labels' }).click();
      await fillLabelAndSave(page, 'Edit labels', 'env', 'prod');

      const labelToken = row.getByRole('button', {
        name: 'env=prod',
        exact: true,
      });
      await expect(labelToken).toBeVisible({ timeout: 30000 });

      // Clicking the token filters the list by that label.
      await settleFolderListAfter(page, () => labelToken.click());
      const filterGroup = page
        .getByRole('group', { name: 'Search filters' })
        .first();
      await expect(
        filterGroup.getByRole('button', { name: /^Label key/ }),
      ).toBeVisible();
      await expect(
        filterGroup.getByRole('button', { name: /^Label value/ }),
      ).toBeVisible();
      await expect(row).toBeVisible({ timeout: 30000 });
      const rows = page.locator('tbody tr').filter({ hasText: /\S/ });
      await expect(async () => {
        const texts = await rows.allTextContents();
        expect(texts.length).toBeGreaterThan(0);
        for (const text of texts) {
          expect(text).toContain('env=prod');
        }
      }).toPass({ timeout: 30000 });
    });

    test('User can add labels to multiple selected folders', async ({
      page,
      request,
    }) => {
      const suffix = uniqueSuffix();
      const prefix = `e2e-test-folder-bulk-label-${suffix}`;
      const names = [`${prefix}-a`, `${prefix}-b`];
      await createFoldersAndOpenDataPage(page, request, names);
      const labelValue = suffix.slice(-11);

      await selectPropertyFilter(page, 'Name', prefix);
      const rows = names.map((name) => getVFolderRow(page, name));
      for (const row of rows) {
        await expect(row).toBeVisible({ timeout: 30000 });
        await row.getByRole('checkbox').check();
      }

      // Act: add one label to both through the selection toolbar.
      await page.getByRole('button', { name: 'Add labels' }).click();
      await fillLabelAndSave(
        page,
        'Add labels (2 selected)',
        'e2e-bulk',
        labelValue,
      );

      for (const row of rows) {
        await expect(
          row.getByRole('button', {
            name: `e2e-bulk=${labelValue}`,
            exact: true,
          }),
        ).toBeVisible({ timeout: 30000 });
      }
    });
  },
);
