// Bulk Create Users from CSV — a real submit; users are purged through the API afterwards.
import { purgeUsersViaApi } from '../../utils/api/admin-users';
import { KeyPairModal } from '../../utils/classes/user/UserSettingModal';
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, type Page } from '@playwright/test';

// Unique per run so re-runs never collide on email (the modal flags duplicates,
// and leftover users from a crashed run would otherwise break the next run).
const RUN_ID = Date.now().toString(36);
const PASSWORD = 'Testing@123';

// The `e2e-` email prefix lets the global-cleanup teardown's
// `sweepLeftoverE2EUsers` (/^e2e-[a-z0-9._-]*@lablup\.com$/i) reap these
// accounts as a backstop if a hard-killed run skips the afterEach purge.
const makeUser = (n: number) => ({
  email: `e2e-csvbulk-${RUN_ID}-${n}@lablup.com`,
  username: `csvbulk_${RUN_ID}_${n}`,
});

/**
 * Build an in-memory CSV (header + one row per user) so we don't depend on a
 * fixture file and can guarantee unique emails per run.
 */
function buildCSV(users: ReturnType<typeof makeUser>[]): Buffer {
  const lines = [
    'email,username,password',
    ...users.map((u) => `${u.email},${u.username},${PASSWORD}`),
  ];
  return Buffer.from(lines.join('\n'), 'utf-8');
}

/** Astryx `ToastViewport`'s `role="region"` — the visible toasts live here. */
function toastViewport(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

async function openBulkCreateCSVModal(page: Page) {
  await expect(page.getByRole('button', { name: 'Create User' })).toBeVisible({
    timeout: 15000,
  });
  // Click the "More" dropdown trigger — scoped to the Astryx `ButtonGroup`
  // (role="group", aria-label="Create User") that wraps it alongside the
  // "Create User" button, to avoid matching unrelated "More" buttons.
  const createUserGroup = page.getByRole('group', { name: 'Create User' });
  await createUserGroup.getByRole('button', { name: 'More' }).click();
  await page
    .getByRole('menuitem', { name: 'Bulk Create Users from CSV' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Bulk Create Users from CSV' }),
  ).toBeVisible({ timeout: 5000 });
}

test.describe(
  'Bulk Create Users from CSV — submit & purge',
  { tag: ['@credential', '@functional', '@fr-1818'] },
  () => {
    const users = [makeUser(1), makeUser(2), makeUser(3)];
    const emails = users.map((u) => u.email);

    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { path: 'credential?tab=users' });
    });

    test.afterEach(async () => {
      await purgeUsersViaApi(emails);
    });

    test('admin creates users from a valid CSV and they are persisted', async ({
      page,
    }) => {
      await openBulkCreateCSVModal(page);

      const dialog = page.getByRole('dialog', {
        name: 'Bulk Create Users from CSV',
      });
      // The empty-state picker is Astryx `FileInput` (`mode="dropzone"`), whose
      // `<label>` points at its native `<input type="file">` (FieldLabel renders
      // `htmlFor={inputID}`). The label also names FileInput's visually-hidden
      // trigger button, so narrow to the input — that also excludes the sibling
      // hidden `<input type="file">` backing the "Replace File" button.
      const fileInput = dialog
        .getByLabel('Click or drag a CSV file to this area to upload')
        .and(dialog.locator('input[type="file"]'));
      await fileInput.setInputFiles({
        name: `bulk-${RUN_ID}.csv`,
        mimeType: 'text/csv',
        buffer: buildCSV(users),
      });

      // Preview reflects the upload: all rows valid, submit enabled.
      const submitButton = page.getByRole('button', {
        name: /Create \d+ user/,
      });
      await expect(submitButton).toBeEnabled({ timeout: 10000 });

      await submitButton.click();

      // Success toast confirms server-side creation. `message.success` renders
      // an Astryx `Toast` inside the shared `ToastViewport` — scope to it
      // since a bare `getByText` would also match the viewport's
      // visually-hidden screen-reader announcer node (same text, twice).
      // The card has no role outside a native modal (Astryx 0.7.11).
      await expect(
        toastViewport(page).getByText(/Successfully created/),
      ).toBeVisible({ timeout: 30000 });

      // A successful bulk create reveals the generated keypairs in a
      // follow-up "Keypair for new users" dialog (secret keys are only shown
      // once) — close it before the Bulk Create Users modal itself hides.
      const keyPairModal = new KeyPairModal(page);
      await keyPairModal.waitForVisible(30000);
      await keyPairModal.close();

      // Modal closes on full success.
      await expect(dialog).toBeHidden({ timeout: 10000 });

      // The list behind the modal refetches with the created (active) users.
      await expect(
        page.getByRole('radio', { name: 'Active', exact: true }),
      ).toBeChecked();
      for (const email of emails) {
        await expect(
          page.getByRole('row').filter({ hasText: email }),
        ).toBeVisible({ timeout: 15000 });
      }
    });
  },
);
