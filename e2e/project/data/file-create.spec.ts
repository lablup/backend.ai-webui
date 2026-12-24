import {
  createVFolderViaApi,
  purgeOwnVFoldersViaApi,
} from '../../utils/api/vfolder';
import { openFolderExplorerAsUser } from '../../utils/classes/vfolder/FolderExplorerModal';
import { test, expect, Page } from '@playwright/test';

const openCreateFileModal = async (page: Page) => {
  await page
    .getByRole('dialog')
    .first()
    .getByRole('button', { name: 'Create File', exact: true })
    .click();
  const createFileModal = page.getByRole('dialog').filter({
    hasText: 'Create a new file',
  });
  await expect(createFileModal).toBeVisible();
  return createFileModal;
};

test.describe(
  'File Creation in VFolder Explorer',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    const testFolderName = 'e2e-test-file-create-' + Date.now();
    let folderId: string;

    test.beforeAll(async () => {
      // A personal folder: a `@smoke-user` run has no admin credentials.
      folderId = await createVFolderViaApi(testFolderName);
    });

    test.afterAll(async () => {
      if (folderId) await purgeOwnVFoldersViaApi([folderId]);
    });

    test(
      'User can create text and yaml files in the file explorer',
      { tag: ['@smoke', '@smoke-user'] },
      async ({ page, request }) => {
        const modal = await openFolderExplorerAsUser(page, request, folderId);
        await expect(await modal.getCreateFileButton()).toBeEnabled();

        for (const fileName of [
          `test-file-${Date.now()}.txt`,
          `model-definition-${Date.now()}.yaml`,
        ]) {
          await test.step(`create ${fileName}`, async () => {
            const createFileModal = await openCreateFileModal(page);
            await createFileModal.getByRole('textbox').fill(fileName);
            await createFileModal
              .getByRole('button', { name: 'Create' })
              .click();
            await modal.verifyFileVisible(fileName);
          });
        }
        await modal.close();
      },
    );

    test('User cannot create a file with an empty name or a path separator in it', async ({
      page,
      request,
    }) => {
      const modal = await openFolderExplorerAsUser(page, request, folderId);
      const createFileModal = await openCreateFileModal(page);
      const createButton = createFileModal.getByRole('button', {
        name: 'Create',
      });

      await createButton.click();
      await expect(
        createFileModal.getByText('Please enter the file name.'),
      ).toBeVisible();
      await expect(createFileModal).toBeVisible();

      for (const invalidName of ['invalid/file.txt', 'invalid\\file.txt']) {
        await createFileModal.getByRole('textbox').fill(invalidName);
        await createButton.click();
        await expect(
          createFileModal.getByText(
            'File name must not contain path separators',
          ),
        ).toBeVisible();
        await expect(createFileModal).toBeVisible();
      }

      await createFileModal.getByRole('button', { name: 'Cancel' }).click();
      await modal.close();
    });
  },
);
