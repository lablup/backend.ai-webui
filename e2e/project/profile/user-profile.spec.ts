// spec: e2e/.agent-output/test-plan-user-profile-allowed-client-ip.md
import {
  createAdminApiContext,
  createUserViaApi,
  gqlAdmin,
  purgeUserViaApi,
  sweepProfileTestUsersViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsCreatedAccount } from '../../utils/test-util';
import {
  openProfileModal,
  getCurrentClientIp,
  getAllowedClientIpFormItem,
  addIpTags,
  removeAllIpTags,
  profileModal,
} from '../../utils/user-profile-util';
import test, { expect, type Page } from '@playwright/test';

// Astryx also renders each toast into a screen-reader announcer, so an
// unscoped getByText() matches twice.
function toastRegion(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

const UPDATED = 'Profile has been successfully updated.';

// A save closes the modal; toasts of earlier saves in the test may still be up.
async function update(page: Page) {
  await profileModal(page).getByRole('button', { name: 'Update' }).click();
  await expect(profileModal(page)).toBeHidden({ timeout: 10000 });
  await expect(toastRegion(page).getByText(UPDATED).first()).toBeVisible();
}

/** Cancels the open modal and opens it again with the saved values. */
async function reopen(page: Page) {
  await profileModal(page).getByRole('button', { name: 'Cancel' }).click();
  await expect(profileModal(page)).toBeHidden();
  await openProfileModal(page);
}

// These tests edit the signed-in account's own profile, including the Allowed
// Client IP allowlist, so they run as a disposable user: an interrupted run on
// a shared account could IP-lock everyone out of the backend (FR-3138).
const TEST_RUN_ID = Date.now().toString(36);
const EMAIL = `e2e-profile-${TEST_RUN_ID}@lablup.com`;
const PASSWORD = 'testing@123';

test.describe(
  'User Profile Setting Modal',
  { tag: ['@functional', '@regression', '@user-profile'] },
  () => {
    // In order in one worker, so a run creates one fixture user; unlike
    // 'serial', a failure does not skip the other tests.
    test.describe.configure({ mode: 'default' });

    test.beforeAll(async () => {
      // Also reclaims users a hard-killed run left behind.
      const api = await createAdminApiContext();
      try {
        await sweepProfileTestUsersViaApi(api);
        await createUserViaApi(api, {
          email: EMAIL,
          password: PASSWORD,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
        });
      } finally {
        await api.dispose();
      }
    });

    // Never masks the test result; the next run's sweep reclaims leftovers.
    test.afterAll(async () => {
      try {
        const api = await createAdminApiContext();
        try {
          await purgeUserViaApi(api, EMAIL);
          await sweepProfileTestUsersViaApi(api);
        } finally {
          await api.dispose();
        }
      } catch (e) {
        console.warn(
          `Profile-test teardown failed (non-fatal; next run's sweep will reclaim): ${
            e instanceof Error ? e.message : String(e)
          }`,
        );
      }
    });

    test.describe('Profile fields', () => {
      test.beforeEach(async ({ page, request }) => {
        await loginAsCreatedAccount(page, request, EMAIL, PASSWORD, {
          fresh: false,
        });
        await openProfileModal(page);
      });

      test('User can enter allowed client IPs and CIDR ranges and see invalid entries flagged', async ({
        page,
      }) => {
        const modal = profileModal(page);
        const formItem = getAllowedClientIpFormItem(modal);
        const tag = (ip: string) =>
          formItem.getByRole('button', { name: `Remove ${ip}` });

        await test.step('the field, its hint and the current client IP are shown', async () => {
          // Assert the control: the FormItem label and the field label share the text.
          await expect(formItem.getByRole('combobox')).toBeVisible();
          await expect(
            modal.getByText('CIDR address (e.g., 10.20.30.40, 10.20.30.0/24)'),
          ).toBeVisible();
          await expect(modal.getByText(/Current client IP:/)).toBeVisible();
        });

        await test.step('valid IP addresses become tags', async () => {
          await addIpTags(modal, ['192.168.1.1', '10.0.0.1']);
          await expect(tag('192.168.1.1')).toBeVisible();
          await expect(tag('10.0.0.1')).toBeVisible();
        });

        await test.step('a tag can be removed', async () => {
          await tag('192.168.1.1').click();
          await expect(tag('192.168.1.1')).toBeHidden();
          await expect(formItem.getByText('192.168.1.1')).toBeHidden();
        });

        await test.step('valid CIDR ranges become tags', async () => {
          await reopen(page);
          await addIpTags(modal, ['10.20.30.0/24', '192.168.0.0/16']);
          await expect(tag('10.20.30.0/24')).toBeVisible();
          await expect(tag('192.168.0.0/16')).toBeVisible();
        });

        await test.step('an invalid entry is kept and named by the validator', async () => {
          await reopen(page);
          await addIpTags(modal, ['not-an-ip']);
          await expect(tag('not-an-ip')).toBeVisible();
          await expect(
            formItem.getByText('Invalid IP: not-an-ip'),
          ).toBeVisible();
        });

        await test.step('mixed entries flag only the invalid one', async () => {
          await reopen(page);
          const ips = ['192.168.1.1', 'invalid-ip', '10.0.0.0/8'];
          await addIpTags(modal, ips);
          for (const ip of ips) await expect(tag(ip)).toBeVisible();
          const error = formItem.getByText(/^Invalid IP:/);
          await expect(error).toBeVisible();
          await expect(error).toHaveText('Invalid IP: invalid-ip');
        });

        await modal.getByRole('button', { name: 'Cancel' }).click();
      });

      test('User can save allowed client IPs only when they include the current client IP', async ({
        page,
      }) => {
        const modal = profileModal(page);
        const currentIp = await getCurrentClientIp(page);

        await test.step('a list without the current IP is rejected', async () => {
          const fakeIp = currentIp === '10.0.0.1' ? '10.0.0.2' : '10.0.0.1';
          await addIpTags(modal, [fakeIp]);
          await modal.getByRole('button', { name: 'Update' }).click();
          await expect(
            modal.getByText(/is not in the allowed list/),
          ).toBeVisible();
        });

        await test.step('a CIDR range covering the current IP is saved', async () => {
          await reopen(page);
          const [a, b, c] = currentIp.split('.');
          await addIpTags(modal, [`${a}.${b}.${c}.0/24`]);
          await update(page);
        });

        await test.step('the current IP itself is saved', async () => {
          await openProfileModal(page);
          await removeAllIpTags(modal);
          await addIpTags(modal, [currentIp]);
          await update(page);
        });

        await test.step('clearing every IP removes the restriction', async () => {
          await openProfileModal(page);
          // The previous step's save persisted the current IP.
          await expect(
            getAllowedClientIpFormItem(modal).getByRole('button', {
              name: `Remove ${currentIp}`,
            }),
          ).toBeVisible();
          await removeAllIpTags(modal);
          await update(page);
          await openProfileModal(page);
          await expect(
            getAllowedClientIpFormItem(modal).getByRole('button', {
              name: /^Remove /,
            }),
          ).toHaveCount(0);
          await modal.getByRole('button', { name: 'Cancel' }).click();
        });
      });

      test('User can update full name and allowed client IP together', async ({
        page,
      }) => {
        const modal = profileModal(page);
        const currentIp = await getCurrentClientIp(page);
        const fullNameInput = modal.getByRole('textbox', { name: 'Full Name' });
        const originalName = await fullNameInput.inputValue();
        const testName = `E2E Combined ${Date.now().toString(36)}`;

        await fullNameInput.clear();
        await fullNameInput.fill(testName);
        await addIpTags(modal, [currentIp]);
        await update(page);

        await openProfileModal(page);
        expect(await fullNameInput.inputValue()).toBe(testName);
        await expect(
          getAllowedClientIpFormItem(modal).getByRole('button', {
            name: `Remove ${currentIp}`,
          }),
        ).toBeVisible();

        // Restore the original name and clear the IPs.
        await fullNameInput.clear();
        await fullNameInput.fill(originalName);
        await removeAllIpTags(modal);
        await update(page);
      });

      test('User sees the password fields and their validation errors', async ({
        page,
      }) => {
        const modal = profileModal(page);
        const newPassword = modal.getByRole('textbox', {
          name: 'New Password',
          exact: true,
        });
        const confirmPassword = modal.getByRole('textbox', {
          name: 'New password (again)',
        });
        const mismatch = modal.getByText('Two new passwords do not match.');

        await test.step('original, new and confirm fields are present', async () => {
          // Changing the password requires the current one (#12017).
          await expect(
            modal.getByRole('textbox', { name: /original password/i }),
          ).toHaveCount(1);
          await expect(
            modal.getByRole('textbox', {
              name: 'Original password',
              exact: true,
            }),
          ).toBeVisible();
          await expect(newPassword).toBeVisible();
          await expect(confirmPassword).toBeVisible();
        });

        await test.step('a weak password is rejected', async () => {
          await newPassword.fill('123');
          await modal.getByRole('button', { name: 'Update' }).click();
          await expect(modal.getByText(/At least 1 alphabet/)).toBeVisible();
        });

        await test.step('mismatched passwords are rejected', async () => {
          await reopen(page);
          await newPassword.fill('NewPass1!');
          await confirmPassword.fill('DifferentPass2!');
          await modal.getByRole('button', { name: 'Update' }).click();
          await expect(mismatch).toBeVisible();
        });

        await test.step('the confirmation is required once a password is entered', async () => {
          await reopen(page);
          await newPassword.fill('NewPass1!');
          await modal.getByRole('button', { name: 'Update' }).click();
          await expect(mismatch).toBeVisible();
        });

        await modal.getByRole('button', { name: 'Cancel' }).click();
      });

      test('User sees no-change info on Update and nothing saved on Cancel', async ({
        page,
      }) => {
        const modal = profileModal(page);

        await test.step('Update without changes shows an info message', async () => {
          await modal.getByRole('button', { name: 'Update' }).click();
          await expect(
            toastRegion(page).getByText('There are no changes to update.'),
          ).toBeVisible({ timeout: 5000 });
        });

        await test.step('Cancel discards edited name and IPs', async () => {
          if (!(await modal.isVisible())) await openProfileModal(page);
          const fullNameInput = modal.getByRole('textbox', {
            name: 'Full Name',
          });
          const originalName = await fullNameInput.inputValue();
          await fullNameInput.clear();
          await fullNameInput.fill('Should Not Be Saved');
          await addIpTags(modal, ['10.0.0.1']);
          await reopen(page);
          expect(await fullNameInput.inputValue()).toBe(originalName);
          await expect(
            getAllowedClientIpFormItem(modal).getByRole('button', {
              name: 'Remove 10.0.0.1',
            }),
          ).toHaveCount(0);
          await modal.getByRole('button', { name: 'Cancel' }).click();
        });
      });
    });

    // =========================================================================
    // Password change request
    // =========================================================================
    test.describe('Password change request', () => {
      // Its own user: this test changes the password, which the shared
      // EMAIL account must keep for the other tests.
      const PW_EMAIL = `e2e-profile-pw${TEST_RUN_ID}@lablup.com`;
      const NEW_PASSWORD = 'changed@456';

      test.beforeAll(async () => {
        const api = await createAdminApiContext();
        try {
          await createUserViaApi(api, {
            email: PW_EMAIL,
            password: PASSWORD,
            domainName: await getE2EDomainName(api),
            projectName: await getE2EProjectName(api),
          });
          const result = await gqlAdmin<{
            modify_user?: { ok?: boolean; msg?: string };
          }>(
            api,
            `mutation($email: String!, $props: ModifyUserInput!) {
              modify_user(email: $email, props: $props) { ok msg }
            }`,
            { email: PW_EMAIL, props: { need_password_change: true } },
          );
          expect(result.modify_user?.ok, result.modify_user?.msg).toBe(true);
        } finally {
          await api.dispose();
        }
      });

      test.afterAll(async () => {
        try {
          const api = await createAdminApiContext();
          try {
            await purgeUserViaApi(api, PW_EMAIL);
          } finally {
            await api.dispose();
          }
        } catch (e) {
          console.warn(
            `Password-change teardown failed (non-fatal; next run's sweep will reclaim): ${
              e instanceof Error ? e.message : String(e)
            }`,
          );
        }
      });

      test(
        'Changing own password clears the password-change banner',
        { tag: ['@requires-manager-v26.10'] },
        async ({ page, request }) => {
          await loginAsCreatedAccount(page, request, PW_EMAIL, PASSWORD);
          const banner = page.getByText('Please change your password.');
          await expect(banner).toBeVisible({ timeout: 20000 });

          await openProfileModal(page);
          const modal = profileModal(page);
          await modal
            .getByRole('textbox', { name: 'Original password', exact: true })
            .fill(PASSWORD);
          await modal
            .getByRole('textbox', { name: 'New Password', exact: true })
            .fill(NEW_PASSWORD);
          await modal
            .getByRole('textbox', { name: 'New password (again)' })
            .fill(NEW_PASSWORD);
          await modal.getByRole('button', { name: 'Update' }).click();

          // A password change logs the user out once it is confirmed (#12017).
          await expect(
            page.getByText(/Changing your password logs you out/),
          ).toBeVisible();
          const updated = page.waitForResponse(
            (response) =>
              (response.request().postData() ?? '').includes(
                'mutation UserProfileSettingModalBodyUpdateUserMutation',
              ),
            { timeout: 30_000 },
          );
          await page.getByRole('button', { name: 'Confirm' }).click();
          await updated;
          // The logout reboots the app; the login helpers allow a boot 60 s.
          await expect(
            page.getByRole('button', { name: 'Login', exact: true }),
          ).toBeVisible({ timeout: 60_000 });

          const api = await createAdminApiContext();
          try {
            const data = await gqlAdmin<{
              user?: { need_password_change?: boolean | null };
            }>(
              api,
              `query($email: String) {
              user(email: $email) { need_password_change }
            }`,
              { email: PW_EMAIL },
            );
            expect(data.user?.need_password_change).toBe(false);
          } finally {
            await api.dispose();
          }

          await loginAsCreatedAccount(page, request, PW_EMAIL, NEW_PASSWORD);
          await expect(page.getByTestId('user-dropdown-button')).toBeVisible({
            timeout: 20000,
          });
          await expect(banner).toBeHidden();
        },
      );
    });
  },
);
