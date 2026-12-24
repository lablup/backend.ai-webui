// spec: Button-Based File Upload Test Plan
import {
  createVFolderViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { openFolderExplorerAsUser } from '../../utils/classes/vfolder/FolderExplorerModal';
import { test, Locator, Page } from '@playwright/test';
import fs from 'fs';
import os from 'os';
import path from 'path';

const pickFilesToUpload = async (
  page: Page,
  uploadButton: Locator,
  filePaths: string[],
) => {
  await uploadButton.click();
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('menuitem', { name: 'Upload Files' }).click(),
  ]);
  await fileChooser.setFiles(filePaths);
};

test.describe(
  'Button-Based File Upload',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    test.describe.configure({ timeout: 90_000 });
    const testFolderName = 'e2e-test-upload-' + Date.now();
    let folderId: string;
    let tmpDir: string;
    let filePaths: string[];

    test.beforeAll(async () => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-upload-'));
      filePaths = [1, 2, 3].map((n) => {
        const filePath = path.join(tmpDir, `test-upload-file-${n}.txt`);
        fs.writeFileSync(
          filePath,
          `This is test file ${n} for e2e upload testing`,
        );
        return filePath;
      });
      folderId = await createVFolderViaApi(testFolderName, { project: true });
    });

    test.afterAll(async () => {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      await purgeFixtureVFoldersViaApi([testFolderName]);
    });

    test('User can upload a single file and then several files via Upload button', async ({
      page,
      request,
    }) => {
      const modal = await openFolderExplorerAsUser(page, request, folderId);

      await test.step('upload one file', async () => {
        await pickFilesToUpload(page, await modal.getUploadButton(), [
          filePaths[0],
        ]);
        await modal.verifyFileVisible(path.basename(filePaths[0]));
      });

      await test.step('upload two files at once', async () => {
        await pickFilesToUpload(
          page,
          await modal.getUploadButton(),
          filePaths.slice(1),
        );
        for (const filePath of filePaths.slice(1)) {
          await modal.verifyFileVisible(path.basename(filePath));
        }
      });

      await modal.close();
    });
  },
);
