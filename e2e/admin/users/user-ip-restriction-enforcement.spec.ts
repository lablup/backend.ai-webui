import {
  createAdminApiContext,
  createUserViaApi,
  purgeUserViaApi,
} from '../../utils/admin-api';
import {
  getAllowedClientIpsViaApi,
  loginToAdminUsersPage,
} from '../../utils/api/admin-users';
import { UserSettingModal } from '../../utils/classes/user/UserSettingModal';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsCreatedAccount, navigateTo } from '../../utils/test-util';
import {
  clickRowAction,
  openProfileModal,
  getCurrentClientIp,
  getAllowedClientIpFormItem,
  removeAllIpTags,
  deriveDifferentIp,
  profileModal,
} from '../../utils/user-profile-util';
import test, { expect, type Locator, type Page } from '@playwright/test';

const TEST_RUN_ID = Date.now().toString(36);
const EMAIL = `e2e-ip-restrict-${TEST_RUN_ID}@lablup.com`;
const PASSWORD = 'testing@123';

/** Adds one IP token, waiting for the Tokenizer's "Create" option instead of racing it with Enter. */
async function addIpTag(adminPage: Page, modal: Locator, ip: string) {
  const formItem = getAllowedClientIpFormItem(modal);
  const input = formItem.getByRole('combobox');
  await input.click();
  await input.fill(ip);
  await adminPage.getByRole('option').filter({ hasText: ip }).click();
  await expect(
    formItem.getByRole('button', { name: `Remove ${ip}` }),
  ).toBeVisible();
}

/**
 * Each navigation is a full app boot, which takes the login helpers' 60 s on a
 * loaded server; it ends on the app shell or, when refused, the login form.
 */
async function expectBootedSignedIn(page: Page) {
  const userMenu = page.getByTestId('user-dropdown-button');
  await expect(
    userMenu.or(page.getByLabel('Email or Username')).first(),
  ).toBeVisible({ timeout: 60_000 });
  await expect(userMenu).toBeVisible();
}

/** Opens the user's Edit modal on the admin page and saves the IP allow-list `edit` makes. */
async function editAllowedIps(
  adminPage: Page,
  edit: (modal: Locator) => Promise<void>,
  expectedIps: string[],
) {
  const userRow = adminPage.getByRole('row').filter({ hasText: EMAIL });
  await expect(userRow).toBeVisible({ timeout: 20000 });
  await clickRowAction(adminPage, userRow, 'Edit');
  const editModal = UserSettingModal.forEdit(adminPage);
  await editModal.waitForVisible();
  await edit(editModal.getModal());
  await editModal.clickOk();
  await editModal.waitForHidden(30000);
  const api = await createAdminApiContext();
  try {
    await expect
      // The manager stores a bare address as a /32 network.
      .poll(
        async () =>
          (await getAllowedClientIpsViaApi(api, EMAIL)).map((ip) =>
            ip.replace(/\/32$/, ''),
          ),
        { timeout: 15000 },
      )
      .toEqual(expectedIps);
  } finally {
    await api.dispose();
  }
}

test.describe(
  'IP restriction enforcement during active session',
  { tag: ['@functional', '@regression', '@user-profile'] },
  () => {
    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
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

    test.afterAll(async () => {
      const api = await createAdminApiContext();
      try {
        await purgeUserViaApi(api, EMAIL);
      } finally {
        await api.dispose();
      }
    });

    test('User keeps access while their IP is allowed and is denied once the admin allows another IP', async ({
      page,
      request,
      browser,
    }) => {
      const userContext = await browser.newContext();
      try {
        const userPage = await userContext.newPage();
        await loginAsCreatedAccount(
          userPage,
          userContext.request,
          EMAIL,
          PASSWORD,
        );
        await openProfileModal(userPage);
        const currentClientIp = await getCurrentClientIp(userPage);
        expect(currentClientIp).toBeTruthy();
        await profileModal(userPage)
          .getByRole('button', { name: 'Cancel' })
          .click();

        await loginToAdminUsersPage(
          page,
          request,
          `credential?tab=users&filter=${encodeURIComponent(
            JSON.stringify({ email: { equals: EMAIL } }),
          )}`,
        );

        await test.step('User can access pages when their current IP is in the allowed list', async () => {
          await editAllowedIps(
            page,
            (modal) => addIpTag(page, modal, currentClientIp),
            [currentClientIp],
          );
          for (const path of ['summary', 'job']) {
            await navigateTo(userPage, path);
            await expectBootedSignedIn(userPage);
          }
        });

        await test.step('User is denied access after admin revokes their IP and sets an arbitrary IP', async () => {
          const otherIp = deriveDifferentIp(currentClientIp);
          await editAllowedIps(
            page,
            async (modal) => {
              await removeAllIpTags(modal);
              await addIpTag(page, modal, otherIp);
            },
            [otherIp],
          );
          // The next page load re-checks the IP; the session is refused and the login form shows.
          await navigateTo(userPage, 'job');
          await expect(userPage.getByLabel('Email or Username')).toBeVisible({
            timeout: 30000,
          });
          await expect(
            userPage.getByTestId('user-dropdown-button'),
          ).toBeHidden();
        });
      } finally {
        await userContext.close();
      }
    });
  },
);
