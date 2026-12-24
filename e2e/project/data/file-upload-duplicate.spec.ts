// spec: Duplicate File Upload Test Plan
import {
  createVFolderViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import {
  FolderExplorerModal,
  openFolderExplorerAsUser,
} from '../../utils/classes/vfolder/FolderExplorerModal';
import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import os from 'os';
import path from 'path';

const OVERWRITE_PROMPT =
  'These items already exist here. Select the ones to overwrite; unselected items are skipped.';

/** Picks files through the explorer's upload menu and returns the confirm dialog. */
const uploadFiles = async (
  page: Page,
  modal: FolderExplorerModal,
  filePaths: Array<string>,
) => {
  const uploadButton = await modal.getUploadButton();
  await uploadButton.click();
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('menuitem', { name: 'Upload Files' }).click(),
  ]);
  await fileChooser.setFiles(filePaths);
  return page.getByRole('dialog').last();
};

test.describe(
  'Duplicate File Upload',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    test.describe.configure({ timeout: 120_000 });
    const testFolderName = 'e2e-test-dup-upload-' + Date.now();
    let folderId: string;
    let tmpDir: string;
    let testFilePath: string;
    // Never uploaded before the mixed pick: one name still free in the folder.
    let freshFilePath: string;

    test.beforeAll(async () => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-dup-upload-'));
      testFilePath = path.join(tmpDir, 'test-duplicate-file.txt');
      fs.writeFileSync(
        testFilePath,
        'This is test file for e2e duplicate upload testing',
      );
      freshFilePath = path.join(tmpDir, 'test-new-file.txt');
      fs.writeFileSync(
        freshFilePath,
        'This is test file for e2e mixed duplicate upload testing',
      );
      folderId = await createVFolderViaApi(testFolderName, { project: true });
    });

    test.afterAll(async () => {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      await purgeFixtureVFoldersViaApi([testFolderName]);
    });

    test('User can cancel, overwrite, or partly skip an upload that collides with existing files', async ({
      page,
      request,
    }) => {
      const fileName = path.basename(testFilePath);
      const freshName = path.basename(freshFilePath);
      const modal = await openFolderExplorerAsUser(page, request, folderId);

      await test.step('upload the baseline file without a confirmation', async () => {
        await uploadFiles(page, modal, [testFilePath]);
        await modal.verifyFileVisible(fileName);
      });

      await test.step('cancel a duplicate upload', async () => {
        const confirmModal = await uploadFiles(page, modal, [testFilePath]);
        await expect(confirmModal).toBeVisible();
        await expect(confirmModal.getByText(OVERWRITE_PROMPT)).toBeVisible();
        await confirmModal.getByRole('button', { name: 'Cancel' }).click();
        await expect(confirmModal.getByText(OVERWRITE_PROMPT)).toBeHidden();
        await modal.verifyFileVisible(fileName);
      });

      await test.step('see the colliding file listed and overwrite it', async () => {
        const confirmModal = await uploadFiles(page, modal, [testFilePath]);
        await expect(confirmModal.getByText(OVERWRITE_PROMPT)).toBeVisible();
        await expect(
          confirmModal.getByRole('row').filter({ hasText: fileName }),
        ).toBeVisible();
        await confirmModal.getByRole('button', { name: 'Upload' }).click();
        await expect(confirmModal.getByText(OVERWRITE_PROMPT)).toBeHidden();
        await modal.verifyFileVisible(fileName);
      });

      await test.step('deselect the collision and still upload the rest', async () => {
        const confirmModal = await uploadFiles(page, modal, [
          testFilePath,
          freshFilePath,
        ]);
        await expect(confirmModal.getByText(OVERWRITE_PROMPT)).toBeVisible();
        const duplicateRow = confirmModal
          .getByRole('row')
          .filter({ hasText: fileName });
        await expect(duplicateRow).toBeVisible();
        await expect(
          confirmModal.getByRole('row').filter({ hasText: freshName }),
        ).toHaveCount(0);
        await expect(
          confirmModal.getByText('1 other item(s) will be uploaded as well.'),
        ).toBeVisible();
        await duplicateRow.getByRole('checkbox').uncheck();
        await confirmModal.getByRole('button', { name: 'Upload' }).click();
        await modal.verifyFileVisible(freshName);
        await modal.verifyFileVisible(fileName);
      });

      await modal.close();
    });
  },
);
