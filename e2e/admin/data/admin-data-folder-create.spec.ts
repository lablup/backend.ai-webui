// FR-3414 smoke (ADR-0001): on the admin Data page there is no ambient
// project context (the header selector is hidden), so the folder-creation
// modal embeds its own required "Target Project" selector — the created
// folder must land in exactly the project chosen inside the modal.
import { createAdminApiContext, gqlAdmin } from '../../utils/admin-api';
import { FolderCreationModal } from '../../utils/classes/vfolder/FolderCreationModal';
import { getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsAdmin } from '../../utils/test-util';
import { test, expect } from '@playwright/test';

// The project chosen inside the modal. Without an override, the admin's own
// project in its domain (`getE2EProjectName`): the first option the selector
// offers can be a project with no storage host allowed, and the admin's domain
// is not 'default' on every cluster.
const TARGET_PROJECT_OVERRIDE = process.env.E2E_ADMIN_PROJECT_NAME;

test.describe(
  'Admin Data page folder creation targets the in-modal project',
  { tag: ['@admin', '@vfolder', '@functional'] },
  () => {
    let folderName: string;

    test.beforeEach(async ({ page, request }) => {
      folderName =
        'e2e-test-admin-data-create-' +
        Date.now() +
        '-' +
        Math.random().toString(36).slice(2, 6);
      await loginAsAdmin(page, request, { path: 'admin/data' });
    });

    // Over REST: the row's trash action can be disabled for project folders (lts).
    test.afterEach(async () => {
      let api: Awaited<ReturnType<typeof createAdminApiContext>> | undefined;
      try {
        api = await createAdminApiContext();
        const { vfolder_list } = await gqlAdmin<{
          vfolder_list: { items: Array<{ id: string; status: string }> };
        }>(
          api,
          `query($filter: String) {
            vfolder_list(limit: 10, offset: 0, filter: $filter) { items { id status } }
          }`,
          { filter: `name == "${folderName}"` },
        );
        for (const { id, status } of vfolder_list.items) {
          if (status === 'delete-complete') continue;
          await api.delete('/func/folders', { data: { vfolder_id: id } });
          await api.post('/func/folders/delete-from-trash-bin', {
            data: { vfolder_id: id },
          });
        }
      } catch (error) {
        console.warn(`could not purge "${folderName}" over REST:`, error);
      } finally {
        await api?.dispose().catch(() => {});
      }
    });

    test('folder created from the admin Data page lands in the project chosen in the modal', async ({
      page,
    }) => {
      // The header project selector must be absent — the modal is the only
      // place a project can be (and must be) chosen.
      await expect(page.getByTestId('selector-project')).toHaveCount(0);

      // The selector suspends on its own network-only project query.
      const projectsAnswered = page.waitForResponse(
        (response) =>
          (response.request().postData() ?? '').includes(
            'query useAccessibleProjectsQuery(',
          ) && response.ok(),
      );
      await page.getByRole('button', { name: 'Create Folder' }).click();

      const folderCreationModal = new FolderCreationModal(page);
      await folderCreationModal.modalToBeVisible();

      // The in-modal Target Project selector is required on the admin page.
      // It is a plain Astryx `Selector` (role="combobox" trigger,
      // role="listbox"/"option" popup) — no `.ant-select-dropdown` wrapper
      // exists any more.
      const projectSelect = page.getByTestId('folder-create-project-select');
      await projectsAnswered;
      await expect(projectSelect).toBeVisible();
      await projectSelect.click();
      const targetProject =
        TARGET_PROJECT_OVERRIDE ?? (await getE2EProjectName());
      // Match on the name text, not the accessible name: a project the admin
      // administers adds the Project Admin shield's label to the option's name.
      const targetOption = page
        .getByRole('listbox')
        .getByRole('option')
        .filter({ has: page.getByText(targetProject, { exact: true }) });
      await targetOption.click();
      await expect(projectSelect).toContainText(targetProject);

      await folderCreationModal.fillFolderName(folderName);
      await folderCreationModal.submit();

      // Modal closes on success.
      await page
        .getByRole('dialog')
        .filter({ hasText: 'Create a new storage folder' })
        .waitFor({ state: 'hidden' });

      // The created folder's row shows the chosen project as its owner
      // (admin Data page creates project folders; the Owner column renders
      // the owning project's name).
      const row = page.getByRole('row').filter({ hasText: folderName });
      await expect(row).toBeVisible({ timeout: 15000 });
      await expect(row).toContainText(targetProject);
    });
  },
);
