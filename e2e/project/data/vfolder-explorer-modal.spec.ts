// spec: FolderExplorerModal-Test-Plan.md
import { createAccountApiContext, gqlAdmin } from '../../utils/admin-api';
import {
  createVFolderViaApi,
  purgeFixtureVFoldersViaApi,
} from '../../utils/api/vfolder';
import {
  FolderExplorerModal,
  openFolderExplorerAsUser,
} from '../../utils/classes/vfolder/FolderExplorerModal';
import { skipUnlessLabelableEntityType } from '../../utils/feature-gate-util';
import {
  loginAsUser,
  modifyConfigToml,
  selectPropertyFilter,
  userInfo,
} from '../../utils/test-util';
import { test, expect, APIRequestContext, Page } from '@playwright/test';

// The folder default is read-only (#10647), but the manager gives the creator
// of a project folder a read & write mount policy of their own.
const CREATOR_MOUNT_PERMISSION = 'Read & Write';

/** Whether the user can see an installed image that serves File Browser. */
async function hasInstalledFileBrowserImage(): Promise<boolean> {
  const api = await createAccountApiContext(userInfo.user);
  try {
    const { images } = await gqlAdmin<{
      images: Array<{
        labels: Array<{ key: string; value: string }> | null;
      }> | null;
    }>(api, `query { images(is_installed: true) { labels { key value } } }`);
    return (images ?? []).some((image) =>
      (image.labels ?? []).some(
        (label) =>
          label.key === 'ai.backend.service-ports' &&
          label.value.toLowerCase().includes('filebrowser'),
      ),
    );
  } finally {
    await api.dispose();
  }
}

test.describe(
  'VFolder Explorer Modal',
  { tag: ['@critical', '@vfolder', '@functional'] },
  () => {
    const testFolderName = `e2e-test-folder-layout-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let folderId: string;

    test.beforeAll(async () => {
      folderId = await createVFolderViaApi(testFolderName, { project: true });
    });

    test.afterAll(async () => {
      await purgeFixtureVFoldersViaApi([testFolderName]);
    });

    test('User can open a folder they created, see its details and write actions, and close the explorer', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, { path: 'data' });
      await selectPropertyFilter(page, 'Name', testFolderName);
      const folderLink = page
        .getByRole('link', { name: testFolderName })
        .first();
      await expect(folderLink).toBeVisible({ timeout: 15000 });
      await folderLink.click();
      const modal = new FolderExplorerModal(page);
      await modal.waitForOpen();
      await modal.verifyFileExplorerLoaded();
      await modal.verifyFolderName(testFolderName);

      // Ownership decides whether the mount permission row is shown.
      await modal.verifyFolderDetails(
        userInfo.user.email,
        CREATOR_MOUNT_PERMISSION,
      );
      await expect(await modal.getUploadButton()).toBeEnabled();
      await expect(await modal.getCreateFolderButton()).toBeEnabled();

      await modal.clickCloseButton();
      await expect(page.getByRole('dialog').first()).not.toBeVisible({
        timeout: 5000,
      });
      await expect(page).toHaveURL(/\/data\/?($|\?(?!.*folder=))/);
    });

    test('User sees error message when accessing non-existent VFolder', async ({
      page,
      request,
    }) => {
      await loginAsUser(page, request, {
        path: 'data?folder=non-existent-id-12345',
      });
      // The manager answers an unknown id with a field error on `vfolderV2`,
      // reported as "Folder details are unavailable" since #10051.
      const dialog = page
        .getByRole('dialog')
        .filter({ has: page.getByRole('alert') });
      await expect(
        dialog
          .getByRole('alert')
          .filter({ hasText: 'Folder details are unavailable' }),
      ).toBeVisible({ timeout: 30000 });
      await expect(
        dialog.getByRole('columnheader', { name: 'Name' }),
      ).toHaveCount(0);
      // The dev-mode error overlay may cover the button.
      await dialog
        .getByRole('button', { name: 'Close' })
        .click({ force: true });
      await expect(dialog).toBeHidden();
    });

    test('User can access File Browser from VFolder explorer modal', async ({
      page,
      request,
    }) => {
      await modifyConfigToml(page, request, {
        general: {
          defaultFileBrowserImage:
            'cr.backend.ai/stable/python-pytorch:2.1.0-py310-cuda12.1-ubuntu22.04@x86_64s',
        },
      });
      const modal = await openFolderExplorerAsUser(page, request, folderId);
      await expect(await modal.getFileBrowserButton()).toBeEnabled();
      await modal.close();
    });

    test(
      'File Browser button falls back to an installed image when defaultFileBrowserImage is unset',
      { tag: ['@requires-image-filebrowser'] },
      async ({ page, request }) => {
        test.skip(
          !(await hasInstalledFileBrowserImage()),
          "File Browser fallback requires an installed image whose 'ai.backend.service-ports' label includes 'filebrowser' (FR-3119); none on this backend",
        );
        // With the default image unset, `useDefaultFileBrowserImageWithFallback`
        // picks the first installed filebrowser image (FR-3118).
        await modifyConfigToml(page, request, {
          general: { defaultFileBrowserImage: '' },
        });
        const modal = await openFolderExplorerAsUser(page, request, folderId);
        await expect(await modal.getFileBrowserButton()).toBeEnabled({
          timeout: 20000,
        });
        await modal.close();
      },
    );
  },
);

// #10388: the explorer's Metadata tab carries a Labels row whose hover
// action edits the folder's labels. Each test creates its own user folder
// through the API and purges it in afterEach.
test.describe(
  'VFolder Explorer Modal - Labels',
  {
    tag: ['@vfolder', '@functional', '@regression', '@requires-manager-v26.9'],
  },
  () => {
    let folderName: string | undefined;

    const createFolderAndOpenExplorer = async (
      page: Page,
      request: APIRequestContext,
    ) => {
      folderName = `e2e-test-folder-explorer-label-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const folderId = await createVFolderViaApi(folderName);
      await loginAsUser(page, request, { path: `data?folder=${folderId}` });
      await skipUnlessLabelableEntityType(
        page,
        'vfolder',
        'Folder labels require a manager that accepts vfolder labels (#10166)',
      );
      const modal = new FolderExplorerModal(page);
      await modal.waitForOpen();
      await modal.verifyFolderName(folderName);
      // The body (file table, then Metadata) suspends apart from the header.
      await modal.verifyFileExplorerLoaded();
      const dialog = page
        .getByRole('dialog')
        .filter({ has: page.getByRole('heading', { name: folderName }) });
      await expect(
        dialog.getByRole('button', { name: 'Metadata', exact: true }),
      ).toBeVisible();
      await expect(
        dialog.getByRole('term').filter({ hasText: /^Labels$/ }),
      ).toBeVisible({ timeout: 20000 });
      // Edit labels is a hover action of the Labels definition.
      const labelsRow = dialog
        .getByRole('definition')
        .filter({ has: page.getByRole('button', { name: 'Edit labels' }) });
      await labelsRow.hover();
      return {
        labelsRow,
        editButton: labelsRow.getByRole('button', { name: 'Edit labels' }),
      };
    };

    test.afterEach(async () => {
      if (folderName) await purgeFixtureVFoldersViaApi([folderName]);
      folderName = undefined;
    });

    test('User can edit folder labels from the explorer Metadata tab', async ({
      page,
      request,
    }) => {
      const { labelsRow, editButton } = await createFolderAndOpenExplorer(
        page,
        request,
      );
      await expect(labelsRow).toHaveText(/^-/);

      await editButton.click();
      const labelModal = page.getByRole('dialog', { name: 'Edit labels' });
      await expect(labelModal).toBeVisible();
      await labelModal.getByRole('textbox', { name: 'Key' }).fill('env');
      await labelModal.getByRole('textbox', { name: 'Value' }).fill('prod');
      await labelModal.getByRole('button', { name: 'Save' }).click();
      await expect(page.getByText('Labels saved.').first()).toBeVisible();
      await expect(labelModal).toBeHidden({ timeout: 30000 });

      // The tokens are display-only here, not filter buttons.
      await expect(
        labelsRow.getByText('env=prod', { exact: true }),
      ).toBeVisible({ timeout: 30000 });
    });

    test('User cannot edit labels of a folder without update permission in the explorer', async ({
      page,
      request,
    }) => {
      // Report the folder without UPDATE so the explorer treats it as a
      // folder the user may only read; this checks the UI gating only.
      const dropUpdatePermission = (value: unknown): void => {
        if (Array.isArray(value)) {
          value.forEach(dropUpdatePermission);
          return;
        }
        if (!value || typeof value !== 'object') return;
        const node = value as {
          metadata?: { name?: string };
          permissions?: unknown;
        };
        if (
          node.metadata?.name === folderName &&
          Array.isArray(node.permissions)
        ) {
          node.permissions = node.permissions.filter(
            (permission) => permission !== 'UPDATE',
          );
        }
        Object.values(node).forEach(dropUpdatePermission);
      };
      await page.route('**/admin/gql', async (route) => {
        const response = await route.fetch();
        const body = await response.json().catch(() => undefined);
        if (body === undefined) {
          await route.fulfill({ response });
          return;
        }
        dropUpdatePermission(body);
        await route.fulfill({ response, json: body });
      });

      const { editButton } = await createFolderAndOpenExplorer(page, request);
      await expect(editButton).toBeDisabled();
    });
  },
);
