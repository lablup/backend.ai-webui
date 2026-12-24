// spec: e2e/admin/users/user_crud.test-plan.md
import {
  createAdminApiContext,
  gqlAdmin,
  purgeUserViaApi,
} from '../../utils/admin-api';
import {
  canLogInViaApi,
  listLabelableEntityTypesViaApi,
  loginToAdminUsersPage,
  purgeUsersViaApi,
} from '../../utils/api/admin-users';
import { PurgeUsersModal } from '../../utils/classes/user/PurgeUsersModal';
import {
  KeyPairModal,
  UserInfoModal,
  UserSettingModal,
} from '../../utils/classes/user/UserSettingModal';
import { getE2EDomainName } from '../../utils/e2e-scope';
import {
  fillLoginEndpoint,
  loginAsCreatedAccount,
  modifyConfigToml,
  navigateTo,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import {
  clickRowAction,
  createUserMoreButton,
} from '../../utils/user-profile-util';
import test, {
  APIRequestContext,
  expect,
  Locator,
  Page,
} from '@playwright/test';
import { randomBytes } from 'crypto';

// FR-3331/FR-3339 (PRs #8303/#8315) renamed the User Setting modal's submit
// button from "OK" to "Create" (create mode) / "Save" (edit mode).
// UserSettingModal.getOkButton()/clickOk() still target the stale "OK" name
// (a fix is pending in another in-flight PR touching that shared page
// object), so this spec clicks the modal's submit button directly instead of
// going through clickOk()/createUser().
async function submitUserSettingModal(
  modal: UserSettingModal,
  label: 'Create' | 'Save',
): Promise<void> {
  await modal
    .getModal()
    .getByRole('button', { name: label, exact: true })
    .click();
}

// Generate unique identifiers for this test run to avoid conflicts
const TEST_RUN_ID = Date.now().toString(36);
const EMAIL = `e2e-test-user-${TEST_RUN_ID}@lablup.com`;
const USERNAME = `e2e-test-user-${TEST_RUN_ID}`;
const PASSWORD = 'testing@123';
const NEW_PASSWORD = 'new-password@123';
const MODIFIED_USERNAME = `modified-e2e-user-${TEST_RUN_ID}`;

// One user carried through create → update → deactivate → reactivate → purge;
// the login form proves create + password change once, other checks use the API.
test.describe(
  'User CRUD',
  { tag: ['@critical', '@user', '@functional'] },
  () => {
    test.afterAll(async () => {
      await purgeUsersViaApi([EMAIL]);
    });

    test('Admin can create, update, deactivate, reactivate and purge a user', async ({
      page,
      request,
      browser,
    }) => {
      test.setTimeout(180_000);
      await loginToAdminUsersPage(page, request);
      const userRow = page.getByRole('row').filter({ hasText: EMAIL });
      // BAINameActionCell's icon-only actions, by position (hover reveals them).
      const rowAction = async (index: number) => {
        await userRow.hover();
        await userRow
          .locator('.bai-name-action-cell-actions button')
          .nth(index)
          .click();
      };
      const deactivate = async () => {
        await rowAction(2);
        // The popConfirm is an Astryx Popover named after the action title.
        const popconfirm = page.getByRole('dialog', { name: 'Deactivate' });
        await expect(popconfirm).toBeVisible();
        await popconfirm
          .getByRole('button', { name: 'Deactivate', exact: true })
          .click();
        await expect(userRow).toBeHidden({ timeout: 10000 });
      };

      await test.step('Admin can create a new user', async () => {
        await page.getByRole('button', { name: 'Create User' }).click();
        const userSettingModal = new UserSettingModal(page);
        await userSettingModal.waitForVisible();
        await userSettingModal.fillRequiredFields(EMAIL, USERNAME, PASSWORD);
        await submitUserSettingModal(userSettingModal, 'Create');
        const keyPairModal = new KeyPairModal(page);
        await keyPairModal.waitForVisible(30000);
        await keyPairModal.close();
        await userSettingModal.waitForHidden();
        await expect(page.getByRole('cell', { name: EMAIL })).toBeVisible({
          timeout: 10000,
        });
        expect(await canLogInViaApi(EMAIL, PASSWORD)).toBe(true);
      });

      await test.step('Admin can update user information (password change)', async () => {
        await rowAction(1);
        const editDialog = page.getByRole('dialog', {
          name: 'Edit User Detail',
        });
        await expect(editDialog).toBeVisible();
        const editUserNameInput = editDialog.getByLabel('User Name');
        await editUserNameInput.fill(MODIFIED_USERNAME);
        await expect(editUserNameInput).toHaveValue(MODIFIED_USERNAME);
        await editDialog.getByLabel(/^New Password/).fill(NEW_PASSWORD);
        await editDialog
          .getByLabel(/^New password \(again\)/)
          .fill(NEW_PASSWORD);
        await editDialog.getByRole('button', { name: 'Save' }).click();
        await expect(editDialog).toBeHidden({ timeout: 10000 });

        await rowAction(0);
        const userInfoModal = new UserInfoModal(page);
        await userInfoModal.waitForVisible();
        await userInfoModal.verifyUserName(MODIFIED_USERNAME);
        await userInfoModal.close();
      });

      await test.step('Created user can log in through the login form with the changed password', async () => {
        // A separate context, so the admin's saved login stays signed in.
        const context = await browser.newContext();
        try {
          const loginPage = await context.newPage();
          await loginAsCreatedAccount(loginPage, request, EMAIL, NEW_PASSWORD);
          await expect(
            loginPage.getByTestId('user-dropdown-button'),
          ).toBeVisible();
        } finally {
          await context.close();
        }
      });

      await test.step('Admin can deactivate a user', async () => {
        await deactivate();
        await page.getByText('Inactive', { exact: true }).click();
        await expect(page.getByRole('cell', { name: EMAIL })).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('Admin can reactivate an inactive user', async () => {
        await rowAction(2);
        const popconfirm = page.getByRole('dialog', { name: 'Activate' });
        await expect(popconfirm).toBeVisible();
        await popconfirm
          .getByRole('button', { name: 'Activate', exact: true })
          .click();
        await expect(userRow).toBeHidden({ timeout: 10000 });
        await page.getByText('Active', { exact: true }).click();
        await expect(page.getByRole('cell', { name: EMAIL })).toBeVisible({
          timeout: 10000,
        });
        expect(await canLogInViaApi(EMAIL, NEW_PASSWORD)).toBe(true);
      });

      await test.step('Admin can deactivate and permanently delete (purge) a user', async () => {
        await deactivate();
        await page.getByText('Inactive', { exact: true }).click();
        await expect(page.getByRole('cell', { name: EMAIL })).toBeVisible({
          timeout: 10000,
        });
        await userRow.getByRole('checkbox').click();
        await expect(page.getByText('1 selected')).toBeVisible();
        // Both bulk-toolbar IconButtons are named "Action"; the purge one has the trash icon.
        await page
          .getByRole('button', { name: 'Action', exact: true })
          .filter({ has: page.locator('svg.lucide-trash-2') })
          .click();
        const purgeModal = new PurgeUsersModal(page);
        await purgeModal.waitForVisible();
        await purgeModal.confirmDeletion();
        await expect(
          page
            .getByRole('region', { name: 'Notifications' })
            .getByText(/Permanently deleted \d+ out of \d+ users/),
        ).toBeVisible({ timeout: 10000 });
        await expect(userRow).toBeHidden({ timeout: 10000 });
      });

      await test.step('Deleted user cannot log in', async () => {
        // A separate context, so the admin's saved login stays signed in.
        const context = await browser.newContext();
        try {
          const loginPage = await context.newPage();
          await modifyConfigToml(loginPage, request, {
            general: {
              connectionMode: 'SESSION',
              apiEndpoint: '',
              apiEndpointText: '',
            },
          });
          await loginPage.goto(webuiEndpoint);
          await fillLoginEndpoint(loginPage, webServerEndpoint);
          await loginPage.getByLabel('Email or Username').fill(EMAIL);
          await loginPage
            .getByRole('textbox', { name: 'Password' })
            .fill(NEW_PASSWORD);
          await loginPage
            .getByRole('button', { name: 'Login', exact: true })
            .click();
          await expect(
            loginPage
              .getByRole('alert')
              .getByText('Login information mismatch'),
          ).toBeVisible({ timeout: 10000 });
          await expect(loginPage.getByLabel('Email or Username')).toBeVisible();
        } finally {
          await context.close();
        }
      });
    });
  },
);

type UserListOperation = { errors?: unknown; count?: number | null };

/** Records every `AdminUserManagementQuery` response the page receives. */
function recordUserListResponses(page: Page): Array<UserListOperation> {
  const operations: Array<UserListOperation> = [];
  page.on('response', async (response) => {
    const req = response.request();
    if (req.method() !== 'POST' || !req.url().includes('/admin/gql')) return;
    let query: string | undefined;
    try {
      query = req.postDataJSON()?.query;
    } catch {
      return;
    }
    if (!query?.match(/query\s+AdminUserManagementQuery\b/)) return;
    const body = await response.json().catch(() => null);
    operations.push({
      errors: body?.errors,
      count: body?.data?.scopedUsersV2?.count,
    });
  });
  return operations;
}

/**
 * Asserts a BAINameActionCell row offers each named action, either as an
 * inline button or as an item of the row's "More actions" menu, and that
 * every `menuOnly` action sits in that menu.
 */
async function expectRowActions(
  page: Page,
  row: Locator,
  actions: Array<string>,
  menuOnly: Array<string> = [],
) {
  await row.hover();
  // The row can hold a second, hidden "More actions" button in a later cell;
  // the row's own actions come first in DOM order.
  const moreButton = row.getByRole('button', { name: 'More actions' }).first();
  const menu = page.getByRole('menu');
  if (menuOnly.length > 0) {
    await expect(moreButton).toBeVisible({ timeout: 10000 });
  }
  if ((await moreButton.count()) > 0) {
    await moreButton.click();
    await expect(menu.getByRole('menuitem').first()).toBeVisible();
  }
  for (const name of actions) {
    const action = row
      .getByRole('button', { name, exact: true })
      .or(menu.getByRole('menuitem', { name, exact: true }));
    await expect(action, `row action "${name}"`).toBeVisible();
    await expect(action, `row action "${name}"`).toBeEnabled();
  }
  for (const name of menuOnly) {
    const item = menu.getByRole('menuitem', { name, exact: true });
    await expect(item, `"More actions" item "${name}"`).toBeVisible();
    await expect(item, `"More actions" item "${name}"`).toBeEnabled();
  }
  if ((await moreButton.count()) > 0) {
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
  }
}

// #10310: the Users tab reads scopedUsersV2 (ADR 0012) and keeps the user and
// keypair management actions for superadmins. Signs in as the e2e superadmin.
test.describe(
  'User list - Superadmin',
  { tag: ['@regression', '@user', '@functional', '@requires-manager-v26.9'] },
  () => {
    let api: APIRequestContext | null = null;
    let inactiveEmail: string | null = null;

    test.beforeEach(async () => {
      api = await createAdminApiContext();
      // An inactive row, the only kind that offers Permanently Delete.
      const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
      const email = `e2e-superadmin-inactive-${runId}@lablup.com`;
      const domainName = await getE2EDomainName(api);
      const { create_user } = await gqlAdmin<{
        create_user: { ok: boolean; msg: string };
      }>(
        api,
        `mutation($email: String!, $props: UserInput!) {
          create_user(email: $email, props: $props) { ok msg }
        }`,
        {
          email,
          props: {
            username: email.split('@')[0],
            password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
            need_password_change: false,
            domain_name: domainName,
            is_active: false,
            status: 'inactive',
          },
        },
      );
      expect(create_user.ok, create_user.msg).toBe(true);
      inactiveEmail = email;
    });

    test.afterEach(async () => {
      if (!api) return;
      const adminApi = api;
      api = null;
      try {
        if (inactiveEmail) {
          await purgeUserViaApi(adminApi, inactiveEmail).catch((error) =>
            console.warn(`could not purge ${inactiveEmail}:`, error),
          );
        }
      } finally {
        inactiveEmail = null;
        await adminApi.dispose();
      }
    });

    test('Superadmin can view the domain user list with user management actions', async ({
      page,
      request,
    }) => {
      const operations = recordUserListResponses(page);
      await loginToAdminUsersPage(page, request);

      const firstRow = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: /@/ }) })
        .first();
      await expect(firstRow).toBeVisible({ timeout: 20000 });
      await expect.poll(() => operations.length).toBeGreaterThan(0);
      for (const op of operations) {
        expect(op.errors).toBeUndefined();
      }
      expect(operations.at(-1)?.count ?? 0).toBeGreaterThan(0);

      // Create User and its More group (Bulk Create / CSV import).
      const createUserGroup = page.getByRole('group', { name: 'Create User' });
      const createUserButton = createUserGroup.getByRole('button', {
        name: 'Create User',
        exact: true,
      });
      await expect(createUserButton).toBeVisible();
      await expect(createUserButton).toBeEnabled();
      await createUserMoreButton(page).click();
      for (const name of ['Bulk Create Users', 'Bulk Create Users from CSV']) {
        const item = page.getByRole('menuitem', { name, exact: true });
        await expect(item).toBeVisible();
        await expect(item).toBeEnabled();
      }
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      // Active row: Edit, Deactivate and, in the More actions menu, Unblock login.
      await expectRowActions(
        page,
        firstRow,
        ['User Detail', 'Edit', 'Deactivate'],
        ['Unblock login'],
      );

      // Inactive row: Activate and Permanently Delete.
      await navigateTo(
        page,
        `credential?tab=users&status=INACTIVE&filter=${encodeURIComponent(
          JSON.stringify({ email: { equals: inactiveEmail } }),
        )}`,
      );
      await expect(
        page.getByRole('radio', { name: 'Inactive', exact: true }),
      ).toBeChecked({ timeout: 20000 });
      const inactiveRow = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: inactiveEmail! }) });
      await expect(inactiveRow).toBeVisible({ timeout: 20000 });
      await expectRowActions(
        page,
        inactiveRow,
        ['User Detail', 'Edit', 'Activate', 'Permanently Delete'],
        ['Unblock login'],
      );

      await clickRowAction(page, inactiveRow, 'User Detail');
      const userInfoModal = new UserInfoModal(page);
      await userInfoModal.waitForVisible();
      await page.keyboard.press('Escape');
      await expect(userInfoModal.getModal()).toBeHidden();

      // Credentials tab: Create Credential and the keypair row actions.
      const credentialsTab = page
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Credentials' });
      await credentialsTab.click();
      await expect(credentialsTab).toHaveAttribute('aria-current', 'true');
      const addCredentialButton = page.getByRole('button', {
        name: 'Create Credential',
        exact: true,
      });
      await expect(addCredentialButton).toBeVisible({ timeout: 20000 });
      await expect(addCredentialButton).toBeEnabled();
      const credentialTable = page.locator('table').filter({
        has: page.getByRole('columnheader').filter({ hasText: 'Access Key' }),
      });
      const keypairRow = credentialTable.locator('tbody tr').first();
      await expect(keypairRow).toBeVisible({ timeout: 20000 });
      await expectRowActions(page, keypairRow, ['Info', 'Edit', 'Deactivate']);
    });
  },
);

// #10388: the User Detail modal carries a Labels row whose hover action edits
// the user's labels. Each test creates its own active user through the admin
// API and purges it in afterEach.
test.describe(
  'User Labels - Superadmin',
  { tag: ['@regression', '@user', '@functional', '@requires-manager-v26.9'] },
  () => {
    let api: APIRequestContext | null = null;
    let labelUserEmail: string | null = null;

    test.beforeEach(async () => {
      api = await createAdminApiContext();
      test.skip(
        !(await listLabelableEntityTypesViaApi(api)).includes('user'),
        'User labels require a manager that accepts user labels (#10387)',
      );
      const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
      const email = `e2e-user-label-${runId}@lablup.com`;
      // Set before the create call so a partial failure is still purged.
      labelUserEmail = email;
      const { create_user } = await gqlAdmin<{
        create_user: { ok: boolean; msg: string };
      }>(
        api,
        `mutation($email: String!, $props: UserInput!) {
          create_user(email: $email, props: $props) { ok msg }
        }`,
        {
          email,
          props: {
            username: email.split('@')[0],
            password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
            need_password_change: false,
            domain_name: await getE2EDomainName(api),
            is_active: true,
            status: 'active',
          },
        },
      );
      expect(create_user.ok, create_user.msg).toBe(true);
    });

    test.afterEach(async () => {
      if (!api) return;
      const adminApi = api;
      api = null;
      try {
        if (labelUserEmail) {
          await purgeUserViaApi(adminApi, labelUserEmail).catch((error) =>
            console.warn(`could not purge ${labelUserEmail}:`, error),
          );
        }
      } finally {
        labelUserEmail = null;
        await adminApi.dispose();
      }
    });

    test("Admin can edit a user's labels from the user info modal", async ({
      page,
      request,
    }) => {
      // The superadmin intro tour (AdminViewSwitchTour) otherwise covers the page.
      await page.addInitScript(() => {
        localStorage.setItem(
          'backendaiwebui.settings.user.has_opened_tour_back_to_user_view',
          'true',
        );
        localStorage.setItem(
          'backendaiwebui.settings.user.has_opened_tour_back_to_admin_settings',
          'true',
        );
      });
      await loginToAdminUsersPage(
        page,
        request,
        `credential?tab=users&filter=${encodeURIComponent(
          JSON.stringify({ email: { equals: labelUserEmail } }),
        )}`,
      );
      const userRow = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: labelUserEmail! }) });
      await expect(userRow).toBeVisible({ timeout: 20000 });
      await clickRowAction(page, userRow, 'User Detail');
      const userInfoModal = new UserInfoModal(page);
      await userInfoModal.waitForVisible();
      const modal = userInfoModal.getModal();

      await expect(
        modal.getByRole('term').filter({ hasText: /^Labels$/ }),
      ).toBeVisible({ timeout: 20000 });
      // Edit labels is a hover action of the Labels definition.
      const labelsRow = modal
        .getByRole('definition')
        .filter({ has: page.getByRole('button', { name: 'Edit labels' }) });
      await labelsRow.hover();
      await labelsRow.getByRole('button', { name: 'Edit labels' }).click();

      const labelModal = page.getByRole('dialog', { name: 'Edit labels' });
      await expect(labelModal).toBeVisible();
      await labelModal.getByRole('textbox', { name: 'Key' }).fill('team');
      await labelModal.getByRole('textbox', { name: 'Value' }).fill('e2e');
      await labelModal.getByRole('button', { name: 'Save' }).click();
      await expect(page.getByText('Labels saved.').first()).toBeVisible({
        timeout: 20000,
      });
      await expect(labelModal).toBeHidden({ timeout: 30000 });

      await expect(
        labelsRow.getByText('team=e2e', { exact: true }),
      ).toBeVisible({ timeout: 30000 });
    });
  },
);

/** Resolves with the response to the next `AdminUserManagementQuery` whose variables match `predicate`. */
function waitForUserListResponse(
  page: Page,
  predicate: (variables: Record<string, any>) => boolean,
) {
  return page.waitForResponse(
    (response) => {
      const req = response.request();
      if (req.method() !== 'POST' || !req.url().includes('/admin/gql')) {
        return false;
      }
      const body = req.postDataJSON?.() ?? null;
      return (
        /query\s+AdminUserManagementQuery\b/.test(body?.query ?? '') &&
        predicate(body?.variables ?? {})
      );
    },
    { timeout: 20000 },
  );
}

// #10691: a Labels column token on Admin › Users filters the list by that
// label. The label sits on a user this test creates (inactive, so the test
// also checks the Inactive status survives the label filter).
test.describe(
  'User list - Label filter',
  { tag: ['@regression', '@user', '@functional', '@requires-manager-v26.10'] },
  () => {
    let api: APIRequestContext | null = null;
    let labeledEmail: string | null = null;
    let labelId: string | null = null;

    test.afterEach(async () => {
      if (!api) return;
      const adminApi = api;
      api = null;
      try {
        if (labelId) {
          await gqlAdmin(
            adminApi,
            `mutation($id: ID!) { purgeEntityLabel(id: $id) { label { id } } }`,
            { id: labelId },
          ).catch((error) =>
            console.warn(`could not purge label ${labelId}:`, error),
          );
        }
        if (labeledEmail) {
          await purgeUserViaApi(adminApi, labeledEmail).catch((error) =>
            console.warn(`could not purge ${labeledEmail}:`, error),
          );
        }
      } finally {
        labeledEmail = null;
        labelId = null;
        await adminApi.dispose();
      }
    });

    test('Admin can filter the user list by clicking a label token', async ({
      page,
      request,
    }) => {
      api = await createAdminApiContext();
      const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
      const email = `e2e-label-user-${runId}@lablup.com`;
      const label = { key: 'e2e-label', value: runId };
      const domainName = await getE2EDomainName(api);
      const { create_user } = await gqlAdmin<{
        create_user: { ok: boolean; msg: string; user: { uuid: string } };
      }>(
        api,
        `mutation($email: String!, $props: UserInput!) {
          create_user(email: $email, props: $props) { ok msg user { uuid } }
        }`,
        {
          email,
          props: {
            username: email.split('@')[0],
            password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
            need_password_change: false,
            domain_name: domainName,
            is_active: false,
            status: 'inactive',
          },
        },
      );
      expect(create_user.ok, create_user.msg).toBe(true);
      labeledEmail = email;
      const { upsertEntityLabel } = await gqlAdmin<{
        upsertEntityLabel: { label: { fieldId: string } };
      }>(
        api,
        `mutation($input: UpsertEntityLabelInput!) {
          upsertEntityLabel(input: $input) { label { fieldId } }
        }`,
        {
          input: {
            target: { entityType: 'user', entityId: create_user.user.uuid },
            ...label,
          },
        },
      );
      // purgeEntityLabel takes the label's fieldId, not its global id.
      labelId = upsertEntityLabel.label.fieldId;

      // The superadmin intro tour (AdminViewSwitchTour) otherwise covers the page.
      await page.addInitScript(() => {
        for (const tour of ['back_to_user_view', 'back_to_admin_settings']) {
          localStorage.setItem(
            `backendaiwebui.settings.user.has_opened_tour_${tour}`,
            'true',
          );
        }
      });
      await loginToAdminUsersPage(
        page,
        request,
        `credential?tab=users&status=INACTIVE&filter=${encodeURIComponent(
          JSON.stringify({ email: { equals: email } }),
        )}`,
      );
      const inactiveRadio = page.getByRole('radio', {
        name: 'Inactive',
        exact: true,
      });
      await expect(inactiveRadio).toBeChecked({ timeout: 20000 });
      const row = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: email }) });
      const labelToken = row.getByRole('button', {
        name: `${label.key}=${label.value}`,
        exact: true,
      });
      await expect(labelToken).toBeVisible({ timeout: 30000 });

      // Act: the token click replaces the email filter with the label filter.
      const labelResponse = waitForUserListResponse(
        page,
        (variables) =>
          variables.filter?.labels?.some?.key?.iEquals === label.key &&
          variables.filter?.labels?.some?.value?.iEquals === label.value,
      );
      await labelToken.click();
      const response = await labelResponse;
      const variables = response.request().postDataJSON().variables;
      expect(variables.offset).toBe(0);
      expect(variables.filter.email).toBeUndefined();
      expect(variables.filter.status).toEqual({ notEquals: 'ACTIVE' });
      // The label is unique to this run, so the manager returns only this user.
      const body = await response.json();
      expect(body.errors).toBeUndefined();
      expect(body.data.scopedUsersV2.count).toBe(1);
      expect(JSON.stringify(body.data.scopedUsersV2.edges)).toContain(email);
      await expect(
        page.locator('.uic-data-grid__body[aria-busy="true"]'),
      ).toHaveCount(0, { timeout: 20000 });

      const filterGroup = page
        .getByRole('group', { name: 'Search filters' })
        .first();
      await expect(
        filterGroup.getByRole('button', { name: /^Label key/ }),
      ).toBeVisible();
      await expect(
        filterGroup.getByRole('button', { name: /^Label value/ }),
      ).toBeVisible();
      await expect(inactiveRadio).toBeChecked();
      await expect(row).toBeVisible({ timeout: 30000 });
      const rows = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: /@/ }) });
      await expect(async () => {
        const texts = await rows.allTextContents();
        expect(texts.length).toBeGreaterThan(0);
        for (const text of texts) {
          expect(text).toContain(`${label.key}=${label.value}`);
        }
      }).toPass({ timeout: 30000 });
    });
  },
);

// #11089: "Use as this user" opens a confirm modal whose Debug mode checkbox
// turns debug mode on for the act-as tab only. Each test creates its own
// active user through the admin API and purges it in afterEach.
test.describe(
  'Use as this user - Superadmin',
  { tag: ['@regression', '@user', '@functional', '@requires-manager-v26.9'] },
  () => {
    let api: APIRequestContext | null = null;
    let actAsEmail: string | null = null;

    test.beforeEach(async ({ page, request }) => {
      api = await createAdminApiContext();
      const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
      const email = `e2e-act-as-${runId}@lablup.com`;
      // Set before the create call so a partial failure is still purged.
      actAsEmail = email;
      const { create_user } = await gqlAdmin<{
        create_user: { ok: boolean; msg: string };
      }>(
        api,
        `mutation($email: String!, $props: UserInput!) {
          create_user(email: $email, props: $props) { ok msg }
        }`,
        {
          email,
          props: {
            username: email.split('@')[0],
            password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
            need_password_change: false,
            domain_name: await getE2EDomainName(api),
            is_active: true,
            status: 'active',
          },
        },
      );
      expect(create_user.ok, create_user.msg).toBe(true);
      await loginToAdminUsersPage(
        page,
        request,
        `credential?tab=users&filter=${encodeURIComponent(
          JSON.stringify({ email: { equals: email } }),
        )}`,
      );
    });

    test.afterEach(async () => {
      if (!api) return;
      const adminApi = api;
      api = null;
      try {
        if (actAsEmail) {
          await purgeUserViaApi(adminApi, actAsEmail).catch((error) =>
            console.warn(`could not purge ${actAsEmail}:`, error),
          );
        }
      } finally {
        actAsEmail = null;
        await adminApi.dispose();
      }
    });

    async function openActAsModal(page: Page, email: string) {
      const row = page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: email }) });
      await expect(row).toBeVisible({ timeout: 20000 });
      await clickRowAction(page, row, 'Use as this user');
      const modal = page.getByRole('dialog', {
        name: `Use as ${email.split('@')[0]}`,
      });
      await expect(modal).toBeVisible();
      return modal;
    }

    test('Superadmin can open an act-as tab with Debug mode that stays off in the admin tab', async ({
      page,
    }) => {
      await test.step('the Debug mode checkbox starts unchecked and Cancel opens no tab', async () => {
        const modal = await openActAsModal(page, actAsEmail!);
        await expect(modal).toContainText(actAsEmail!);

        const debugCheckbox = modal.getByRole('checkbox', {
          name: 'Debug mode',
        });
        const cancelButton = modal.getByRole('button', {
          name: 'Cancel',
          exact: true,
        });
        const openButton = modal.getByRole('button', {
          name: 'Open in new tab',
          exact: true,
        });
        await expect(debugCheckbox).toBeVisible();
        await expect(debugCheckbox).not.toBeChecked();
        await expect(cancelButton).toBeVisible();
        await expect(openButton).toBeVisible();

        // Debug mode sits at the footer's left, the two buttons at its right.
        const checkboxBox = await debugCheckbox.boundingBox();
        const cancelBox = await cancelButton.boundingBox();
        const openBox = await openButton.boundingBox();
        expect(checkboxBox!.x).toBeLessThan(cancelBox!.x);
        expect(cancelBox!.x).toBeLessThan(openBox!.x);

        const pagesBefore = page.context().pages().length;
        await cancelButton.click();
        await expect(modal).toBeHidden();
        expect(page.context().pages()).toHaveLength(pagesBefore);
      });

      await test.step('Debug mode applies to the act-as tab only', async () => {
        const modal = await openActAsModal(page, actAsEmail!);
        const debugCheckbox = modal.getByRole('checkbox', {
          name: 'Debug mode',
        });
        await debugCheckbox.check();
        await expect(debugCheckbox).toBeChecked();

        const newTabPromise = page.context().waitForEvent('page');
        await modal
          .getByRole('button', { name: 'Open in new tab', exact: true })
          .click();
        const actAsTab = await newTabPromise;
        try {
          await expect(modal).toBeHidden();
          await actAsTab.waitForLoadState('domcontentloaded');

          const banner = actAsTab.getByTestId('act-as-banner');
          await expect(banner).toBeVisible({ timeout: 20000 });
          await expect(banner).toContainText(actAsEmail!);
          // Production builds show no i18n key markers, so the tab's own state is the signal.
          const actAsState = await actAsTab.evaluate(() =>
            JSON.parse(
              sessionStorage.getItem('backendaiwebui.actAs') ?? 'null',
            ),
          );
          expect(actAsState).toMatchObject({ email: actAsEmail, debug: true });

          // The superadmin tab stays out of act-as and out of debug mode.
          const adminRow = page.getByRole('row').filter({
            has: page.getByRole('cell', { name: actAsEmail! }),
          });
          await page.reload();
          await expect(adminRow).toBeVisible({ timeout: 20000 });
          await expect(page.getByTestId('act-as-banner')).toHaveCount(0);
          expect(
            await page.evaluate(() =>
              sessionStorage.getItem('backendaiwebui.actAs'),
            ),
          ).toBeNull();
        } finally {
          await actAsTab.close();
        }
      });
    });
  },
);
