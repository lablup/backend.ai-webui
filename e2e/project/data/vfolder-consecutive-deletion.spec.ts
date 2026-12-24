// Consecutive permanent deletions must clear the name filter between folders.
import {
  createProjectVFoldersViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { NotificationHandler } from '../../utils/classes/common/NotificationHandler';
import {
  loginAsUser,
  moveToTrashAndVerify,
  deleteForeverAndVerifyFromTrash,
} from '../../utils/test-util';
import { test } from '@playwright/test';

test.describe(
  'VFolder Consecutive Deletion - User Operations',
  { tag: ['@regression', '@vfolder', '@functional'] },
  () => {
    let folderNames: string[] = [];

    test.beforeEach(async ({ page, request }) => {
      const suffix = Date.now();
      folderNames = [1, 2, 3].map((n) => `e2e-test-consecutive-${n}-${suffix}`);
      await createProjectVFoldersViaApi(folderNames);
      await loginAsUser(page, request, { defer: true });
    });

    test.afterEach(async () => {
      await purgeFixtureVFoldersViaApi(folderNames);
    });

    test('User can permanently delete multiple VFolders consecutively', async ({
      page,
    }) => {
      test.setTimeout(180_000);
      const notification = new NotificationHandler(page);
      for (const name of folderNames) {
        await moveToTrashAndVerify(page, name);
        await notification.closeAllNotifications();
      }
      for (const name of folderNames) {
        await deleteForeverAndVerifyFromTrash(page, name);
        await notification.closeAllNotifications();
      }
    });
  },
);
