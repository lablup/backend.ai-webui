// spec: e2e/.agent-output/test-plan-my-keypair-management.md
import {
  createAdminApiContext,
  createUserViaApi,
  purgeUserViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import {
  getSortableColumnHeader,
  loginAsCreatedAccount,
} from '../../utils/test-util';
import test, {
  expect,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test';
import { randomUUID } from 'node:crypto';

// `usersettings` redirects into the settings modal.
async function openKeypairModal(page: Page) {
  await loginAsCreatedAccount(
    page,
    page.context().request,
    FIXTURE_EMAIL,
    FIXTURE_PASSWORD,
    {
      fresh: false,
      path: 'usersettings',
    },
  );
  await page
    .getByTestId('items-my-keypair-info')
    .getByRole('button', { name: /Config/i })
    .click();
  const modal = page.getByRole('dialog', { name: 'My Keypair Management' });
  await expect(modal).toBeVisible();
  return modal;
}

// The main access key banner is an info `Banner` with role="status"; the modal
// also holds other role="status" elements (button spinners), so match its text.
function getMainAccessKeyBanner(modal: Locator) {
  return modal.getByRole('status').filter({ hasText: 'Main Access Key:' });
}

// Reads the key from its own text node: the banner's textContent also carries
// the Copy button's text, which the key pattern would swallow.
async function getMainAccessKey(modal: Locator): Promise<string> {
  const keyText = await getMainAccessKeyBanner(modal)
    .getByText(/^AKIA[A-Z0-9]+$/)
    .textContent();
  return keyText?.trim() ?? '';
}

// Toasts render in the "Notifications" region; outside it, ToastViewport's
// visually-hidden live region mirrors the same text.
function toastViewport(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

// The shared server can take well over the 5 s default to answer a mutation.
const MUTATION_TIMEOUT = 20_000;

// A row action's anchored confirm popover is a dialog named after the action.
function confirmIn(page: Page, action: string) {
  return page
    .getByRole('dialog', { name: action })
    .getByRole('button', { name: 'Confirm', exact: true });
}

// The keypair table rows; the empty state is also a <tr> in tbody.
function getKeypairTableRows(page: import('@playwright/test').Page) {
  const modal = page.getByRole('dialog', { name: 'My Keypair Management' });
  return modal.locator('tbody tr');
}

// Helper to issue a new keypair and close the credential dialog
// Returns the access key of the created keypair
async function issueNewKeypair(
  page: import('@playwright/test').Page,
): Promise<string> {
  const modal = page.getByRole('dialog', { name: 'My Keypair Management' });
  await modal.getByRole('button', { name: 'Issue New Keypair' }).click();
  const credDialog = page.getByRole('dialog', {
    name: 'Keypair Credential Information',
  });
  await expect(credDialog).toBeVisible({ timeout: MUTATION_TIMEOUT });
  const accessKeyText = await credDialog
    .getByText(/^AKIA[A-Z0-9]+$/)
    .textContent();
  const accessKey = accessKeyText?.trim() ?? '';
  await credDialog.getByRole('button', { name: 'Close' }).click();
  await expect(credDialog).toBeHidden();
  return accessKey;
}

async function switchKeypairTab(modal: Locator, tab: 'Active' | 'Inactive') {
  const radio = modal.getByRole('radio', { name: tab, exact: true });
  await radio.click();
  await expect(radio).toBeChecked();
  const mainKeyControl = modal.getByRole('button', {
    name: 'Cannot deactivate the main access key. Switch to another key first.',
  });
  if (tab === 'Active') {
    await expect(mainKeyControl).toBeVisible({ timeout: 10000 });
  } else {
    await expect(mainKeyControl).toBeHidden({ timeout: 10000 });
  }
}

// Helper to deactivate a keypair by its access key (must be in Active tab)
async function deactivateKeypair(
  page: import('@playwright/test').Page,
  accessKey: string,
) {
  const modal = page.getByRole('dialog', { name: 'My Keypair Management' });
  // Make sure we're on the Active tab. `BAISegmentedControl` (the
  // Active/Inactive toggle) renders a real `<button role="radio">`, not antd's
  // `<label>`-wrapped radio.
  await switchKeypairTab(modal, 'Active');
  const row = modal.locator('tbody tr').filter({ hasText: accessKey });
  await expect(row).toBeVisible();
  // Click the Deactivate button in that row (`IconButton` with
  // `label={t('credential.Deactivate')}`, `variant="destructive"` —
  // `MyKeypairManagementModal.tsx`).
  await row.getByRole('button', { name: 'Deactivate' }).click();
  await expect(
    page.getByText('Are you sure you want to deactivate this keypair?'),
  ).toBeVisible();
  await confirmIn(page, 'Deactivate').click();
  await expect(row.getByRole('button', { name: 'Restore' })).toBeVisible({
    timeout: MUTATION_TIMEOUT,
  });
}

// Helper to delete an inactive keypair by its access key (must be in Inactive tab)
async function deleteInactiveKeypair(
  page: import('@playwright/test').Page,
  accessKey: string,
) {
  const modal = page.getByRole('dialog', { name: 'My Keypair Management' });
  // Make sure we're on the Inactive tab
  await switchKeypairTab(modal, 'Inactive');
  const row = modal.locator('tbody tr').filter({ hasText: accessKey });
  await expect(row).toBeVisible();
  // Click the Delete Keypair button in the Controls cell of that row
  // (`IconButton` with `label={t('credential.DeleteKeypair')}` —
  // `MyKeypairManagementModal.tsx`).
  await row.getByRole('button', { name: 'Delete Keypair' }).click();
  const deleteDialog = page.getByRole('dialog', { name: /Delete Keypair/ });
  await expect(deleteDialog).toBeVisible();
  await deleteDialog
    .getByRole('textbox', { name: 'Type Permanently Delete to confirm.' })
    .fill('Permanently Delete');
  await deleteDialog
    .getByRole('button', { name: 'Delete', exact: true })
    .click();
  await expect(toastViewport(page).getByText('Keypair deleted.')).toBeVisible({
    timeout: MUTATION_TIMEOUT,
  });
}

// Keypairs are issued, deactivated and deleted, so the tests act as a
// disposable user, never the shared `user@lablup.com`.
const TEST_RUN_ID = Date.now().toString(36) + randomUUID().slice(0, 4);
const FIXTURE_EMAIL = `e2e-mykeypair-${TEST_RUN_ID}@lablup.com`;
const FIXTURE_PASSWORD = 'testing@123';

test.describe(
  'My Keypair Management',
  { tag: ['@critical', '@credential', '@functional'] },
  () => {
    // In order in one worker, so a run creates one fixture user; unlike
    // 'serial', a failure does not skip the other tests.
    test.describe.configure({ mode: 'default' });

    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        await createUserViaApi(api, {
          email: FIXTURE_EMAIL,
          password: FIXTURE_PASSWORD,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
        });
      } finally {
        await api.dispose();
      }
    });

    // Never throws: the global teardown also sweeps leaked `e2e-` accounts.
    test.afterAll(async () => {
      let api: APIRequestContext | undefined;
      try {
        api = await createAdminApiContext();
        await purgeUserViaApi(api, FIXTURE_EMAIL);
      } catch (error) {
        console.warn(
          `[my-keypair-management] failed to purge fixture user ${FIXTURE_EMAIL}:`,
          error,
        );
      } finally {
        await api?.dispose();
      }
    });

    test('User can view, filter, refresh, page and configure the My Keypair Management modal', async ({
      page,
    }) => {
      const modal = await openKeypairModal(page);
      const rows = getKeypairTableRows(page);
      const activeRadio = modal.getByRole('radio', {
        name: 'Active',
        exact: true,
      });
      const inactiveRadio = modal.getByRole('radio', { name: 'Inactive' });

      await test.step('banner, default Active filter and columns', async () => {
        const banner = getMainAccessKeyBanner(modal);
        await expect(banner).toContainText('Main Access Key:');
        await expect(
          banner.getByRole('button', { name: 'Copy' }),
        ).toBeVisible();
        await expect(activeRadio).toBeChecked();
        // Sortable headers are named by their sort button; match the visible text.
        await expect(
          getSortableColumnHeader(modal, 'Access Key'),
        ).toBeVisible();
        await expect(
          modal.getByRole('columnheader', { name: 'Controls' }),
        ).toBeVisible();
        await expect(
          getSortableColumnHeader(modal, 'Resource Policy'),
        ).toBeVisible();
        await expect(
          getSortableColumnHeader(modal, 'Created At'),
        ).toBeVisible();
        await expect(getSortableColumnHeader(modal, 'Last Used')).toBeVisible();
        await expect(rows.first()).toBeVisible({ timeout: 10000 });
      });

      await test.step('the main keypair row cannot be deactivated or set as main', async () => {
        const mainAccessKey = await getMainAccessKey(modal);
        expect(mainAccessKey).toBeTruthy();
        await getSortableColumnHeader(modal, 'Access Key').click();
        const mainKeyRow = rows.filter({ hasText: mainAccessKey }).first();
        await expect(mainKeyRow).toBeVisible({ timeout: 10000 });
        await expect(
          mainKeyRow.locator('td').nth(1).locator('button').first(),
        ).toBeDisabled();
      });

      await test.step('active rows offer no Delete Keypair control', async () => {
        const rowCount = await rows.count();
        // Non-main rows: Set as Main + Deactivate; the main row: one disabled button.
        for (let i = 0; i < rowCount; i++) {
          const buttonCount = await rows
            .nth(i)
            .locator('td')
            .nth(1)
            .locator('button')
            .count();
          expect(buttonCount).toBeLessThanOrEqual(2);
        }
      });

      await test.step('switch to Inactive and back to Active', async () => {
        await inactiveRadio.click();
        await expect(inactiveRadio).toBeChecked();
        await expect(
          getSortableColumnHeader(modal, 'Access Key'),
        ).toBeVisible();
        await activeRadio.click();
        await expect(activeRadio).toBeChecked();
        await expect(rows.first()).toBeVisible({ timeout: 10000 });
      });

      await test.step('refresh keeps the list', async () => {
        await modal
          .getByRole('button', { name: 'Refresh', exact: true })
          .click();
        await expect(rows.first()).toBeVisible({ timeout: 10000 });
        await expect(modal).toBeVisible();
      });

      await test.step('change the page size to 20', async () => {
        const pageSizeSelect = modal.getByRole('combobox', {
          name: 'Items per page',
        });
        await expect(pageSizeSelect).toBeVisible();
        await pageSizeSelect.click();
        await page.getByRole('option', { name: '20', exact: true }).click();
        await expect(pageSizeSelect).toContainText('20');
      });

      const settingsDialog = page.getByRole('dialog', {
        name: 'Table Settings',
      });
      await test.step('cancelling Table Settings applies nothing', async () => {
        await modal.getByRole('button', { name: 'Table Settings' }).click();
        await expect(settingsDialog).toBeVisible();
        await settingsDialog
          .getByRole('checkbox', { name: 'Resource Policy' })
          .click();
        await expect(
          settingsDialog.getByRole('checkbox', { name: 'Resource Policy' }),
        ).not.toBeChecked();
        await settingsDialog.getByRole('button', { name: 'Cancel' }).click();
        await expect(settingsDialog).toBeHidden();
        await expect(
          getSortableColumnHeader(modal, 'Resource Policy'),
        ).toBeVisible();
      });

      await test.step('show the hidden Modified At column', async () => {
        const modifiedAtHeader = modal.getByRole('columnheader', {
          name: 'Modified At',
        });
        await expect(modifiedAtHeader).toBeHidden();
        await modal.getByRole('button', { name: 'Table Settings' }).click();
        await expect(settingsDialog).toBeVisible();
        const modifiedAt = settingsDialog.getByRole('checkbox', {
          name: 'Modified At',
        });
        await expect(modifiedAt).not.toBeChecked();
        await modifiedAt.click();
        await expect(modifiedAt).toBeChecked();
        await settingsDialog.getByRole('button', { name: 'Apply' }).click();
        await expect(settingsDialog).toBeHidden();
        await expect(modifiedAtHeader).toBeVisible({ timeout: 5000 });
      });

      await test.step('the Close button closes the modal', async () => {
        await modal.getByRole('button', { name: 'Close' }).click();
        await expect(modal).toBeHidden({ timeout: 5000 });
      });
    });

    test('User can issue a new keypair and see it in the table', async ({
      page,
    }) => {
      const modal = await openKeypairModal(page);
      let createdAccessKey = '';
      try {
        await modal.getByRole('button', { name: 'Issue New Keypair' }).click();
        const credDialog = page.getByRole('dialog', {
          name: 'Keypair Credential Information',
        });
        await expect(credDialog).toBeVisible({ timeout: MUTATION_TIMEOUT });
        await expect(credDialog.getByRole('alert')).toContainText(
          'This information cannot be viewed again after closing this window. Please save it in a safe place.',
        );
        const accessKeyValue = credDialog.getByText(/^AKIA[A-Z0-9]+$/);
        await expect(accessKeyValue).toBeVisible();
        createdAccessKey = (await accessKeyValue.textContent())?.trim() ?? '';
        expect(createdAccessKey).toBeTruthy();
        await expect(credDialog.getByText('Secret Key')).toBeVisible();
        await expect(credDialog.getByText('SSH Public Key')).toBeVisible();
        await expect(
          credDialog.getByRole('button', { name: 'Download CSV' }),
        ).toBeVisible();
        await expect(
          toastViewport(page).getByText('Keypair successfully created.'),
        ).toBeVisible({ timeout: MUTATION_TIMEOUT });

        await credDialog.getByRole('button', { name: 'Close' }).click();
        await expect(credDialog).toBeHidden();
        await expect(modal).toBeVisible();
        await expect(
          getKeypairTableRows(page).filter({ hasText: createdAccessKey }),
        ).toBeVisible({ timeout: 10000 });
      } finally {
        if (createdAccessKey) {
          try {
            await deactivateKeypair(page, createdAccessKey);
            await deleteInactiveKeypair(page, createdAccessKey);
          } catch (e) {
            console.warn('Cleanup failed:', e);
          }
        }
      }
    });

    test('User can set as main, deactivate, restore and delete a keypair, cancelling each confirm first', async ({
      page,
    }) => {
      const modal = await openKeypairModal(page);
      const accessKey = await issueNewKeypair(page);
      const row = getKeypairTableRows(page).filter({ hasText: accessKey });
      const activeRadio = modal.getByRole('radio', {
        name: 'Active',
        exact: true,
      });
      const inactiveRadio = modal.getByRole('radio', { name: 'Inactive' });
      await test.step('cancel Set as Main keeps the main key', async () => {
        const originalMainKey = await getMainAccessKey(modal);
        await expect(row).toBeVisible({ timeout: 10000 });
        await row.getByRole('button', { name: 'Set as Main' }).click();
        const popconfirm = page.getByRole('dialog', { name: 'Set as Main' });
        await expect(popconfirm).toBeVisible({ timeout: 8000 });
        await popconfirm.getByRole('button', { name: 'Cancel' }).click();
        await expect(getMainAccessKeyBanner(modal)).toContainText(
          originalMainKey,
        );
        await expect(
          page.getByRole('dialog', { name: 'Re-login Required' }),
        ).toBeHidden({ timeout: 3000 });
      });

      const deactivateQuestion = page.getByText(
        'Are you sure you want to deactivate this keypair?',
      );
      await test.step('cancel deactivate keeps the keypair active', async () => {
        await row.getByRole('button', { name: 'Deactivate' }).click();
        await expect(deactivateQuestion).toBeVisible();
        await page.getByRole('button', { name: 'Cancel' }).click();
        await expect(row).toBeVisible({ timeout: 5000 });
      });

      await test.step('deactivate keeps it on the Active tab as inactive until the list reloads', async () => {
        await row.getByRole('button', { name: 'Deactivate' }).click();
        await expect(deactivateQuestion).toBeVisible();
        await confirmIn(page, 'Deactivate').click();
        await expect(
          toastViewport(page).getByText('Keypair deactivated.'),
        ).toBeVisible({ timeout: MUTATION_TIMEOUT });
        await expect(row.getByRole('button', { name: 'Restore' })).toBeVisible({
          timeout: MUTATION_TIMEOUT,
        });
        await expect(
          row.getByRole('button', { name: 'Delete Keypair' }),
        ).toBeVisible();
        await expect(
          row.getByRole('button', { name: 'Deactivate' }),
        ).toBeHidden();
        await expect(activeRadio).toBeChecked();

        await switchKeypairTab(modal, 'Inactive');
        await expect(row).toBeVisible({ timeout: 10000 });

        await switchKeypairTab(modal, 'Active');
        await expect(row).toBeHidden({ timeout: 10000 });
      });

      const restoreQuestion = page.getByText(/restore this keypair/i);
      await test.step('cancel restore keeps it inactive', async () => {
        await switchKeypairTab(modal, 'Inactive');
        await expect(row).toBeVisible({ timeout: 10000 });
        // A deferred Relay commit can swap the row node mid-click; retry as a unit.
        await expect(async () => {
          await row
            .getByRole('button', { name: 'Restore' })
            .click({ timeout: 3000 });
          await expect(restoreQuestion).toBeVisible({ timeout: 3000 });
        }).toPass({ timeout: 15000 });
        await page.getByRole('button', { name: 'Cancel' }).click();
        await expect(row).toBeVisible({ timeout: 5000 });
      });

      await test.step('restore brings it back to the Active list', async () => {
        await expect(async () => {
          await row
            .getByRole('button', { name: 'Restore' })
            .click({ timeout: 3000 });
          await expect(restoreQuestion).toBeVisible({ timeout: 3000 });
        }).toPass({ timeout: 15000 });
        await confirmIn(page, 'Restore').click();
        await expect(
          row.getByRole('button', { name: 'Deactivate' }),
        ).toBeVisible({ timeout: MUTATION_TIMEOUT });
        await expect(row.getByRole('button', { name: 'Restore' })).toBeHidden();
        await expect(inactiveRadio).toBeChecked();
        await switchKeypairTab(modal, 'Active');
        await expect(row).toBeVisible({ timeout: 10000 });
      });

      await deactivateKeypair(page, accessKey);
      await switchKeypairTab(modal, 'Inactive');
      await expect(row).toBeVisible({ timeout: 10000 });

      const deleteDialog = page.getByRole('dialog', {
        name: /Delete Keypair/,
      });
      const deleteButton = deleteDialog.getByRole('button', {
        name: 'Delete',
        exact: true,
      });
      const confirmInput = deleteDialog.getByRole('textbox', {
        name: 'Type Permanently Delete to confirm.',
      });
      const openDeleteDialog = () =>
        expect(async () => {
          if (!(await deleteDialog.isVisible())) {
            await row
              .getByRole('button', { name: 'Delete Keypair' })
              .click({ timeout: 3000 });
          }
          await expect(deleteDialog).toBeVisible({ timeout: 5000 });
        }).toPass({ timeout: 30000 });

      await test.step('Delete is gated on the exact phrase; Close keeps the keypair', async () => {
        await openDeleteDialog();
        await expect(deleteDialog).toContainText(
          'Are you sure you want to permanently delete Keypair?',
        );
        await expect(deleteDialog).toContainText(
          'This action cannot be undone.',
        );
        await expect(deleteButton).toBeDisabled();
        await confirmInput.fill('Permanently Delet');
        await expect(deleteButton).toBeDisabled();
        await confirmInput.fill('Permanently Delete');
        await expect(deleteButton).toBeEnabled();
        await deleteDialog.getByRole('button', { name: 'Close' }).click();
        await expect(deleteDialog).toBeHidden();
        await expect(row).toBeVisible();
      });

      await test.step('Cancel after typing the phrase keeps the keypair', async () => {
        await openDeleteDialog();
        await confirmInput.fill('Permanently Delete');
        await deleteDialog.getByRole('button', { name: 'Cancel' }).click();
        await expect(deleteDialog).toBeHidden();
        await expect(row).toBeVisible({ timeout: 5000 });
      });

      await test.step('typing the phrase and Delete removes the keypair', async () => {
        await openDeleteDialog();
        await confirmInput.fill('Permanently Delete');
        await expect(deleteButton).toBeEnabled();
        await deleteButton.click();
        await expect(
          toastViewport(page).getByText('Keypair deleted.'),
        ).toBeVisible({ timeout: MUTATION_TIMEOUT });
        await expect(row).toBeHidden({ timeout: 10000 });
      });
    });
  },
);
