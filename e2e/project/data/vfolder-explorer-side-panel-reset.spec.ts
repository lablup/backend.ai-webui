// spec: FR-4005 (#9793) — the explorer's side panel starts on Metadata every time it opens
import {
  createVFolderViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import { FolderExplorerModal } from '../../utils/classes/vfolder/FolderExplorerModal';
import {
  loginAsAdmin,
  selectPropertyFilter,
  userInfo,
} from '../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

// The side panel's tab strip is a nav landmark: tabs are buttons and the
// selected one carries `aria-current="true"`.
const getSidePanelTab = (page: Page, name: 'Metadata' | 'Audit Log') =>
  page
    .getByRole('dialog')
    .first()
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name, exact: true });

test.describe(
  'FolderExplorerModal - Side Panel',
  { tag: ['@regression', '@vfolder', '@functional'] },
  () => {
    let folderNames: string[] = [];

    test.afterEach(async () => {
      await Promise.all(
        folderNames.map((name) => purgeFixtureVFoldersViaApi([name])),
      );
      folderNames = [];
    });

    test('User can see the side panel start on Metadata when opening another folder after viewing the Audit Log', async ({
      page,
      request,
    }) => {
      const suffix = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const [firstFolder, secondFolder] = (folderNames = [
        `e2e-side-panel-a-${suffix}`,
        `e2e-side-panel-b-${suffix}`,
      ]);
      // Project folders: a team project's Data page lists only those.
      const [firstId] = await Promise.all(
        folderNames.map((name) =>
          createVFolderViaApi(name, { account: userInfo.admin, project: true }),
        ),
      );

      await loginAsAdmin(page, request, { path: `data?folder=${firstId}` });
      const modal = new FolderExplorerModal(page);

      await test.step('the first folder opens on Metadata; switch to Audit Log', async () => {
        await modal.waitForOpen();
        await modal.verifyFolderName(firstFolder);
        await expect(getSidePanelTab(page, 'Metadata')).toHaveAttribute(
          'aria-current',
          'true',
        );
        await getSidePanelTab(page, 'Audit Log').click();
        await expect(getSidePanelTab(page, 'Audit Log')).toHaveAttribute(
          'aria-current',
          'true',
        );
        await modal.close();
      });

      // In-app open, no reload: a reload would reset the panel on its own.
      await test.step('a different folder opens on Metadata again', async () => {
        await selectPropertyFilter(page, 'Name', secondFolder);
        const folderLink = page
          .getByRole('link', { name: secondFolder })
          .first();
        await expect(folderLink).toBeVisible({ timeout: 15000 });
        await folderLink.click();
        await modal.waitForOpen();
        await modal.verifyFolderName(secondFolder);
        await expect(getSidePanelTab(page, 'Metadata')).toHaveAttribute(
          'aria-current',
          'true',
        );
        await expect(getSidePanelTab(page, 'Audit Log')).not.toHaveAttribute(
          'aria-current',
          'true',
        );
      });
    });
  },
);
