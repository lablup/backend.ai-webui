// spec: Suite 5: Upload to Subdirectory
import {
  createVFolderViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { openFolderExplorerAsUser } from '../../utils/classes/vfolder/FolderExplorerModal';
import { test, expect } from '@playwright/test';
import fs from 'fs';
import os from 'os';
import path from 'path';

test.describe(
  'Upload to Subdirectory',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    test.describe.configure({ timeout: 90_000 });
    const testFolderName = 'e2e-test-subdir-upload-' + Date.now();
    const subfolderName = 'test-subfolder';
    let tmpDir: string;
    let testFilePath: string;
    let folderId: string;

    test.beforeAll(async () => {
      // Create temporary directory and test file
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-subdir-'));

      testFilePath = path.join(tmpDir, 'test-file-in-subfolder.txt');
      fs.writeFileSync(
        testFilePath,
        'This is a test file uploaded to a subdirectory',
      );
      folderId = await createVFolderViaApi(testFolderName, { project: true });
    });

    test.afterAll(async () => {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      await purgeFixtureVFoldersViaApi([testFolderName]);
    });

    test('User can upload a file to a subdirectory', async ({
      page,
      request,
    }) => {
      const modal = await openFolderExplorerAsUser(page, request, folderId);

      // 4. Create a new folder using the "Create" button
      const createButton = await modal.getCreateFolderButton();
      await createButton.click();

      // Wait for create folder dialog to appear (nested dialog)
      const createFolderDialog = page.getByRole('dialog').last();
      await expect(createFolderDialog).toBeVisible();

      // Enter folder name in the input field
      const folderNameInput = createFolderDialog.getByRole('textbox');
      await folderNameInput.fill(subfolderName);

      // Click Create button to create the folder
      await createFolderDialog.getByRole('button', { name: 'Create' }).click();

      // Verify the subfolder appears in the file table (this implicitly waits for folder creation)
      await modal.verifyFileVisible(subfolderName);

      // 5. Navigate into the newly created folder. Clicking the cell itself
      // only selects the row; the folder name renders as a button that
      // navigates into it.
      const explorerDialog = page.getByRole('dialog').first();
      const folderNameButton = explorerDialog.getByRole('button', {
        name: subfolderName,
        exact: true,
      });
      await expect(folderNameButton).toBeVisible({ timeout: 10000 });
      await folderNameButton.click();

      // 6. Verify breadcrumb shows the subdirectory path (waits for navigation)
      const breadcrumb = explorerDialog.getByRole('navigation', {
        name: 'Path',
      });
      await expect(breadcrumb.getByText(subfolderName)).toBeVisible({
        timeout: 10000,
      });

      // 7. Upload a file via Upload button
      const uploadButton = await modal.getUploadButton();
      await uploadButton.click();

      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.getByRole('menuitem', { name: 'Upload Files' }).click(),
      ]);

      await fileChooser.setFiles([testFilePath]);

      // 8. Verify the file appears in the subdirectory's file table
      const fileName = path.basename(testFilePath);
      await modal.verifyFileVisible(fileName);

      // 9. Navigate back to root (click the home item, first in the breadcrumb)
      await breadcrumb.getByRole('listitem').first().click();

      // 10. Verify navigation back to root by checking subfolder is visible again
      await modal.verifyFileVisible(subfolderName);

      // The uploaded file should NOT be visible at the root level
      await expect(
        page.getByRole('cell', { name: fileName, exact: true }),
      ).toHaveCount(0);

      // Close modal
      await modal.close();
    });
  },
);
