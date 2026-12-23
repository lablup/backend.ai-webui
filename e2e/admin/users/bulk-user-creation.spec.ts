// spec: e2e/admin/users/bulk-user-creation.spec.ts
import { createAdminApiContext } from '../../utils/admin-api';
import {
  loginToAdminUsersPage,
  purgeUsersViaApi,
  setUserStatusViaApi,
} from '../../utils/api/admin-users';
import { BulkCreateUserModal } from '../../utils/classes/user/BulkCreateUserModal';
import { PurgeUsersModal } from '../../utils/classes/user/PurgeUsersModal';
import { KeyPairModal } from '../../utils/classes/user/UserSettingModal';
import {
  createUserMoreButton,
  usersTabButton,
} from '../../utils/user-profile-util';
import test, { expect, type Page } from '@playwright/test';

// Astryx also renders each toast into a screen-reader announcer, so an
// unscoped getByText() matches twice.
function toastRegion(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

// Both bulk-toolbar IconButtons are named "Action"; a name: 'delete' match hits
// the row-level "Permanently Delete" buttons instead, so key on the trash icon.
function bulkPurgeButton(page: Page) {
  return page
    .getByRole('button', { name: 'Action', exact: true })
    .filter({ has: page.locator('svg.lucide-trash-2') });
}

async function openBulkCreateModal(page: Page) {
  await createUserMoreButton(page).click();
  // exact: true skips the sibling "Bulk Create Users from CSV" item.
  const item = page.getByRole('menuitem', {
    name: 'Bulk Create Users',
    exact: true,
  });
  await expect(item).toBeVisible();
  await item.click();
  const modal = new BulkCreateUserModal(page);
  await modal.waitForVisible();
  return modal;
}

const TEST_RUN_ID = Date.now().toString(36);
const EMAIL_SUFFIX = 'lablup.com';
const PASSWORD = 'Testing@123';

test.describe(
  'Bulk User Creation',
  { tag: ['@critical', '@user', '@functional'] },
  () => {
    test(
      'Admin can open the bulk create modal and cancel it without creating users',
      { tag: ['@smoke', '@smoke-admin'] },
      async ({ page, request }) => {
        await loginToAdminUsersPage(page, request);
        await expect(usersTabButton(page)).toBeVisible();
        await expect(
          page.getByRole('button', { name: 'Create User' }),
        ).toBeVisible();

        const modal = await openBulkCreateModal(page);
        await expect(modal.getEmailPrefixInput()).toBeVisible();
        await expect(modal.getEmailSuffixInput()).toBeVisible();
        await expect(modal.getUserCountInput()).toBeVisible();
        await expect(modal.getUserCountInput()).toHaveValue('1');
        await expect(modal.getUserCountInput()).toHaveAttribute(
          'aria-valuemin',
          '1',
        );
        await expect(modal.getPasswordInput()).toBeVisible();
        await expect(modal.getConfirmPasswordInput()).toBeVisible();
        await expect(modal.getOkButton()).toBeVisible();
        await expect(modal.getCancelButton()).toBeVisible();

        await modal.fillEmailPrefix('canceltest');
        await modal.fillEmailSuffix(EMAIL_SUFFIX);
        await modal.fillUserCount(3);
        await modal.fillPassword(PASSWORD);
        await modal.fillConfirmPassword(PASSWORD);
        await modal.cancel();
        await modal.waitForHidden();

        await expect(page.getByText(/Successfully created/)).not.toBeVisible();
        await expect(
          page.getByRole('row').filter({ hasText: 'canceltest' }),
        ).toHaveCount(0);
      },
    );

    test.describe('Bulk create multiple users', () => {
      const EMAIL_PREFIX = `e2e-bulk-${TEST_RUN_ID}-`;
      const SINGLE_PREFIX = `e2e-bulk-${TEST_RUN_ID}-single`;
      const singleEmail = `${SINGLE_PREFIX}1@${EMAIL_SUFFIX}`;
      const createdEmails = [1, 2, 3].map(
        (n) => `${EMAIL_PREFIX}${n}@${EMAIL_SUFFIX}`,
      );

      test.afterEach(async () => {
        await purgeUsersViaApi([...createdEmails, singleEmail]);
      });

      test(
        'Admin can bulk create a single user and multiple users',
        { tag: ['@critical'] },
        async ({ page, request }) => {
          await loginToAdminUsersPage(page, request);

          await test.step('Admin can bulk create a single user with the default count', async () => {
            const singleModal = await openBulkCreateModal(page);
            await expect(singleModal.getUserCountInput()).toHaveValue('1');
            await singleModal.fillEmailPrefix(SINGLE_PREFIX);
            await singleModal.fillEmailSuffix(EMAIL_SUFFIX);
            await singleModal.fillPassword(PASSWORD);
            await singleModal.fillConfirmPassword(PASSWORD);
            await singleModal.submit();
            await expect(
              toastRegion(page).getByText('Successfully created 1 user(s).'),
            ).toBeVisible({ timeout: 30000 });
            const keyPairModal = new KeyPairModal(page);
            await keyPairModal.waitForVisible(30000);
            await keyPairModal.close();
            await singleModal.waitForHidden();
            await expect(
              page.getByRole('cell', { name: singleEmail }),
            ).toBeVisible({ timeout: 10000 });
          });

          const modal = await openBulkCreateModal(page);
          await modal.fillEmailPrefix(EMAIL_PREFIX);
          await modal.fillEmailSuffix(EMAIL_SUFFIX);
          await modal.fillUserCount(3);
          await modal.fillPassword(PASSWORD);
          await modal.fillConfirmPassword(PASSWORD);
          await modal.submit();
          await expect(
            toastRegion(page).getByText('Successfully created 3 user(s).'),
          ).toBeVisible({ timeout: 30000 });

          // Secret keys are shown once, in a follow-up dialog that closes first.
          const keyPairModal = new KeyPairModal(page);
          await keyPairModal.waitForVisible(30000);
          await keyPairModal.close();
          await modal.waitForHidden();

          for (const email of createdEmails) {
            await expect(page.getByRole('cell', { name: email })).toBeVisible({
              timeout: 10000,
            });
          }

          const api = await createAdminApiContext();
          try {
            // One user is deactivated from its row below; the rest need only be inactive.
            for (const email of createdEmails.slice(1)) {
              await setUserStatusViaApi(api, email, 'inactive');
            }
          } finally {
            await api.dispose();
          }

          const firstRow = page
            .getByRole('row')
            .filter({ hasText: createdEmails[0] });
          // The Deactivate action is the 3rd icon-only button; hover reveals it.
          await firstRow.hover();
          await firstRow
            .locator('.bai-name-action-cell-actions button')
            .nth(2)
            .click();
          await page
            .getByRole('dialog', { name: 'Deactivate' })
            .getByRole('button', { name: 'Deactivate', exact: true })
            .click();
          await expect(firstRow).toBeHidden({ timeout: 10000 });

          await page.getByText('Inactive', { exact: true }).click();
          for (const email of createdEmails) {
            await expect(page.getByRole('cell', { name: email })).toBeVisible({
              timeout: 10000,
            });
          }
          for (const email of createdEmails) {
            await page
              .getByRole('row')
              .filter({ hasText: email })
              .getByRole('checkbox')
              .click();
          }
          await bulkPurgeButton(page).click();
          const purgeModal = new PurgeUsersModal(page);
          await purgeModal.waitForVisible();
          await purgeModal.confirmDeletion();
          // The modal closes after the list refetch, which lags the toast on a busy server.
          await purgeModal.waitForHidden(30000);

          for (const email of createdEmails) {
            await expect(page.getByRole('cell', { name: email })).toBeHidden({
              timeout: 10000,
            });
          }
        },
      );
    });
  },
);
