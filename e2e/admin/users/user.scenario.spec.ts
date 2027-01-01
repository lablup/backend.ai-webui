// Scenario tests of the User feature (rules: e2e/README.md).
import { UserSettingModal } from '../../utils/classes/user/UserSettingModal';
import {
  createProject,
  createResourcePolicy,
  createUser,
  findUser,
  newPassword,
  openList,
  removeUser,
  signInAs,
  signInStatus,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, gql, test } from '../../utils/scenario-api';
import {
  createProject as createRunnableProject,
  createSession,
  joinProject,
  myUserId,
  NO_ROOM,
} from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import {
  addIpTags,
  clickRowAction,
  createUserMoreButton,
} from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const USERS = { type: 'route', description: '/admin/users' };
const DASHBOARD = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};

const SESSIONS = {
  type: 'route',
  description: '/project/:projectName/session',
};

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const usersWithEmail = (
  page: Page,
  email: string,
  status: 'ACTIVE' | 'INACTIVE' = 'ACTIVE',
) =>
  openList(page, 'admin/users', {
    status,
    filter: { email: { equals: email } },
  });

/** Confirms the popover or confirm dialog of a row action on this user. */
const confirmFor = (page: Page, email: string, button: string) =>
  page
    .getByRole('dialog')
    .or(page.getByRole('alertdialog'))
    .filter({ hasText: email })
    .getByRole('button', { name: button, exact: true })
    .click();

/** Picks an option of the single select labelled `label` in the dialog. */
async function pick(page: Page, label: string, option: string) {
  const dialog = page.getByRole('dialog').first();
  await dialog
    .getByRole('combobox', { name: label })
    .or(dialog.getByRole('button', { name: new RegExp(`^${label}`) }))
    .click();
  await page.getByRole('option', { name: option }).click();
}

/** Toggles these projects in the dialog's multi select of projects. */
async function toggleProjects(page: Page, ...names: string[]) {
  await page
    .getByRole('dialog')
    .first()
    .getByRole('combobox', { name: 'Projects' })
    .click();
  const search = page.getByRole('combobox', { name: 'Search options' });
  for (const name of names) {
    await search.fill(name);
    await page.getByRole('option', { name }).click();
  }
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
}

const activeSessionsOf = (userId: string) => ({
  tab: 'loginSessions',
  filter: { userId: { equals: userId }, status: { equals: 'ACTIVE' } },
});

async function loginSessionsOf(userId: string) {
  const { adminLoginSessions } = await apiGql<{
    adminLoginSessions: { items: { status: string }[] };
  }>(
    `query ($filter: AdminLoginSessionFilter) {
       adminLoginSessions(filter: $filter, limit: 20) { items { status } }
     }`,
    { filter: { userId: { equals: userId } } },
  );
  return adminLoginSessions.items.map((session) => session.status);
}

test.describe('User scenarios', { tag: ['@user'] }, () => {
  test(
    'Admin can create a user who can then sign in',
    {
      tag: ['@scenario', '@sc:user.create'],
      annotation: [USERS, DASHBOARD],
    },
    async ({ page, request, browser, cleanup }) => {
      const username = uniqueName('create');
      const email = `${username}@example.com`;
      const password = newPassword();
      cleanup(() => removeUser(email));

      await loginAsAdmin(page, request);
      await usersWithEmail(page, email);
      await page
        .getByRole('button', { name: 'Create User', exact: true })
        .click();
      const form = new UserSettingModal(page);
      await form.waitForVisible();
      await form.fillRequiredFields(email, username, password);
      await form
        .getModal()
        .getByRole('button', { name: 'Create', exact: true })
        .click();
      await form.waitForHidden();

      await expect(rowOf(page, email)).toContainText(username);
      expect(await findUser(email)).toMatchObject({
        username,
        state: 'READY',
        isActive: true,
      });

      const userPage = await signInAs(browser, cleanup, email, password);
      await expect(userPage.getByTestId('user-dropdown-button')).toBeVisible();
      expect(
        await gql<{ myUser: { email: string } }>(
          userPage,
          `{ myUser { email } }`,
        ),
      ).toEqual({ myUser: { email } });
    },
  );

  test(
    'Admin can create several users at once',
    { tag: ['@scenario', '@sc:user.create-bulk'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const prefix = `${uniqueName('bk')}-`;
      const emails = [1, 2, 3].map((i) => `${prefix}${i}@example.com`);
      emails.forEach((email) => cleanup(() => removeUser(email)));
      const password = newPassword();

      await loginAsAdmin(page, request);
      await openList(page, 'admin/users', {
        filter: { email: { iStartsWith: prefix } },
      });
      await createUserMoreButton(page).click();
      await page
        .getByRole('menuitem', { name: 'Bulk Create Users' })
        .first()
        .click();
      const dialog = page.getByRole('dialog', { name: 'Bulk Create Users' });
      await dialog.getByLabel('Email prefix (before @)').fill(prefix);
      await dialog.getByLabel('Email suffix (after @)').fill('example.com');
      await dialog
        .getByRole('spinbutton', { name: 'Number of users' })
        .fill('3');
      await dialog.getByLabel('Password', { exact: true }).fill(password);
      await dialog.getByLabel('Confirm Password').fill(password);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(dialog).toBeHidden({ timeout: 20_000 });

      for (const email of emails) {
        await expect(rowOf(page, email)).toBeVisible();
        expect(await findUser(email)).toMatchObject({ state: 'READY' });
      }
    },
  );

  test(
    'Admin can create users from a CSV file',
    { tag: ['@scenario', '@sc:user.create-from-csv'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'csv');
      const prefix = `${uniqueName('csv')}-`;
      const emails = [1, 2].map((i) => `${prefix}${i}@example.com`);
      emails.forEach((email) => cleanup(() => removeUser(email)));
      const password = newPassword();
      const csv = [
        'email,username,password,full_name,project',
        `${emails[0]},${prefix}1,${password},E2E Csv One,${project.name}`,
        `${emails[1]},${prefix}2,${password},E2E Csv Two,`,
      ].join('\n');

      await loginAsAdmin(page, request);
      await openList(page, 'admin/users', {
        filter: { email: { iStartsWith: prefix } },
      });
      await createUserMoreButton(page).click();
      await page
        .getByRole('menuitem', { name: 'Bulk Create Users from CSV' })
        .click();
      const dialog = page.getByRole('dialog', {
        name: /Bulk Create Users from CSV/,
      });
      await dialog
        .locator('input[type="file"]')
        .first()
        .setInputFiles({
          name: 'e2e-users.csv',
          mimeType: 'text/csv',
          buffer: Buffer.from(csv),
        });
      await dialog.getByRole('button', { name: 'Create 2 user(s)' }).click();
      await expect(dialog).toBeHidden({ timeout: 20_000 });

      for (const email of emails)
        await expect(rowOf(page, email)).toBeVisible();
      expect(await findUser(emails[0])).toMatchObject({
        fullName: 'E2E Csv One',
        projects: { items: [{ entityId: project.entityId }] },
      });
      expect(await findUser(emails[1])).toMatchObject({
        fullName: 'E2E Csv Two',
        projects: { items: [] },
      });
    },
  );

  test(
    'Admin can edit the name and password of a user',
    { tag: ['@scenario', '@sc:user.edit'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'edit');
      const username = uniqueName('edited');
      const password = newPassword();

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Edit');
      const dialog = UserSettingModal.forEdit(page).getModal();
      await dialog.getByLabel('User Name').fill(username);
      await dialog.getByLabel('Full Name').fill('E2E Edited');
      await dialog.getByLabel(/^New Password/).fill(password);
      await dialog.getByLabel(/^New password \(again\)/).fill(password);
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();

      await expect(rowOf(page, user.email)).toContainText(username);
      await expect(rowOf(page, user.email)).toContainText('E2E Edited');
      expect(await findUser(user.email)).toMatchObject({
        username,
        fullName: 'E2E Edited',
      });
      expect(await signInStatus(user.email, password)).toBe(200);
      expect(await signInStatus(user.email, user.password)).toBe(401);
    },
  );

  test(
    'Admin can change the projects, status and resource policy of several users at once',
    { tag: ['@scenario', '@sc:user.edit-bulk'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'bulk');
      const policy = await createResourcePolicy(cleanup, 'bulk');
      const tag = `bulk-${uniqueName('t').slice(4)}`;
      const users = [
        await createUser(cleanup, tag),
        await createUser(cleanup, tag),
      ];

      await loginAsAdmin(page, request);
      await openList(page, 'admin/users', {
        filter: { email: { iStartsWith: `e2e-${tag}` } },
      });
      for (const user of users) {
        await rowOf(page, user.email).getByRole('checkbox').click();
      }
      await page
        .getByRole('button', { name: 'Action', exact: true })
        .filter({ has: page.locator('svg.lucide-square-pen') })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Bulk Edit Users' });
      await expect(dialog).toBeVisible();
      await toggleProjects(page, project.name);
      await pick(page, 'User Status', 'Inactive');
      await pick(page, 'Resource Policy', policy.name);
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden({ timeout: 20_000 });

      // Both left the Active list and show in the Inactive one.
      for (const user of users) {
        await expect(rowOf(page, user.email)).toBeHidden();
      }
      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      for (const user of users) {
        await expect(rowOf(page, user.email)).toContainText(policy.name);
        expect(await findUser(user.email)).toMatchObject({
          isActive: false,
          resourcePolicyId: policy.entityId,
          projects: { items: [{ entityId: project.entityId }] },
        });
      }
    },
  );

  test(
    'Admin can change the projects a user belongs to',
    { tag: ['@scenario', '@sc:user.change-projects'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const before = await createProject(cleanup, 'from');
      const after = await createProject(cleanup, 'to');
      const user = await createUser(cleanup, 'move', {
        projectIds: [before.entityId],
      });

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Edit');
      const dialog = UserSettingModal.forEdit(page).getModal();
      const projects = dialog.getByRole('combobox', { name: 'Projects' });
      await expect(projects).toContainText(before.name);
      // Joins the one and leaves the other.
      await toggleProjects(page, after.name, before.name);
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();

      expect((await findUser(user.email)).projects.items).toEqual([
        { entityId: after.entityId, name: after.name },
      ]);
      await clickRowAction(page, rowOf(page, user.email), 'Edit');
      await expect(projects).toContainText(after.name);
      await expect(projects).not.toContainText(before.name);
    },
  );

  test.fixme(
    'Admin can set allowed IP addresses that block a sign-in from another address',
    {
      tag: ['@scenario', '@sc:user.restrict-ip'],
      annotation: [
        USERS,
        DASHBOARD,
        {
          type: 'fixme',
          description:
            'The server does not apply allowedClientIps to sign-in yet.',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'ip');

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Edit');
      const dialog = UserSettingModal.forEdit(page).getModal();
      // A documentation address, so never the one the test signs in from.
      await addIpTags(dialog, ['203.0.113.5']);
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();

      expect((await findUser(user.email)).allowedClientIps).toEqual([
        '203.0.113.5/32',
      ]);
      expect(await signInStatus(user.email, user.password)).not.toBe(200);
    },
  );

  test(
    'Admin can open a new tab and use the console as another user',
    {
      tag: ['@scenario', '@sc:user.act-as'],
      annotation: [USERS, DASHBOARD, SESSIONS],
    },
    async ({ page, request, context, cleanup }) => {
      const user = await createUser(cleanup, 'actas');
      // A pending session each for the target and the administrator.
      const project = await createRunnableProject(cleanup, 'actas');
      await joinProject(project.entityId, [user.entityId, await myUserId()]);
      const own = await createSession(cleanup, project.entityId, 'actas-own', {
        userId: user.entityId,
        resources: NO_ROOM,
      });
      const admins = await createSession(
        cleanup,
        project.entityId,
        'actas-admin',
        { resources: NO_ROOM },
      );

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Use as this user');
      const newTab = context.waitForEvent('page');
      await page
        .getByRole('dialog', { name: `Use as ${user.username}` })
        .getByRole('button', { name: 'Open in new tab' })
        .click();
      const tab = await newTab;

      await expect(
        tab.getByText(`Using as ${user.username} (${user.email})`),
      ).toBeVisible();
      // The header names whoever the server says the tab's requests run as.
      // It shortens a long email, so only the start is compared.
      await expect(
        tab.getByRole('button', { name: user.email.slice(0, 20) }),
      ).toBeVisible();

      await navigateTo(tab, `project/${project.name}/session`);
      await expect(rowOf(tab, own.name)).toBeVisible();
      await expect(rowOf(tab, admins.name)).toHaveCount(0);
    },
  );

  test(
    'Admin can view the login sessions of a user',
    { tag: ['@scenario', '@sc:user.view-login-sessions'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'sessions');
      // Signs the user in once.
      await apiGql(`{ myUser { entityId } }`, undefined, user);

      await loginAsAdmin(page, request);
      await openList(page, 'admin/users', activeSessionsOf(user.entityId));
      await expect(rowOf(page, user.email)).toHaveCount(1);
      await expect(rowOf(page, user.email)).toContainText('Active');
      expect(await loginSessionsOf(user.entityId)).toEqual(['ACTIVE']);
    },
  );

  test(
    'Admin can force a login session of a user to end',
    {
      tag: ['@scenario', '@sc:user.revoke-login-session'],
      annotation: USERS,
    },
    async ({ page, request, browser, cleanup }) => {
      const user = await createUser(cleanup, 'revoke');
      const userPage = await signInAs(
        browser,
        cleanup,
        user.email,
        user.password,
      );

      await loginAsAdmin(page, request);
      await openList(page, 'admin/users', activeSessionsOf(user.entityId));
      await clickRowAction(page, rowOf(page, user.email), 'Revoke Session');
      await confirmFor(page, user.email, 'Revoke');

      await expect(rowOf(page, user.email)).toHaveCount(0);
      expect(await loginSessionsOf(user.entityId)).toEqual(['REVOKED']);
      await userPage.reload();
      await expect(userPage.getByLabel('Email or Username')).toBeVisible({
        timeout: 20_000,
      });
    },
  );

  test(
    'Admin can unblock a blocked user who can then sign in again',
    {
      tag: ['@scenario', '@sc:user.unblock-login'],
      annotation: [USERS, DASHBOARD],
    },
    async ({ page, request, browser, cleanup }) => {
      const user = await createUser(cleanup, 'unblock');
      // The server blocks a name after 10 failed sign-ins.
      for (let attempt = 0; attempt < 11; attempt++) {
        await signInStatus(user.email, `${user.password}-wrong`);
      }
      expect(await signInStatus(user.email, user.password)).toBe(429);

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Unblock login');
      await confirmFor(page, user.email, 'Unblock login');
      await expect(
        page
          .getByRole('region', { name: 'Notifications' })
          .getByText('The login block has been cleared.'),
      ).toBeVisible();

      const userPage = await signInAs(
        browser,
        cleanup,
        user.email,
        user.password,
      );
      await expect(userPage.getByTestId('user-dropdown-button')).toBeVisible();
    },
  );

  test(
    'Admin can deactivate a user and activate them again',
    { tag: ['@scenario', '@sc:user.deactivate'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'deactivate');

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Deactivate');
      await confirmFor(page, user.email, 'Deactivate');
      await expect(rowOf(page, user.email)).toBeHidden();
      expect(await findUser(user.email)).toMatchObject({ isActive: false });
      expect(await signInStatus(user.email, user.password)).not.toBe(200);

      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      await clickRowAction(page, rowOf(page, user.email), 'Activate');
      await confirmFor(page, user.email, 'Activate');
      await expect(rowOf(page, user.email)).toBeHidden();
      expect(await findUser(user.email)).toMatchObject({ isActive: true });
      expect(await signInStatus(user.email, user.password)).toBe(200);
      await page.getByRole('radio', { name: 'Active', exact: true }).click();
      await expect(rowOf(page, user.email)).toBeVisible();
    },
  );

  test(
    'Admin can delete a user and restore them',
    { tag: ['@scenario', '@sc:user.delete-restore'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'restore');

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email);
      await clickRowAction(page, rowOf(page, user.email), 'Delete user');
      await confirmFor(page, user.email, 'Delete');
      await expect(rowOf(page, user.email)).toBeHidden();
      expect(await findUser(user.email)).toMatchObject({ state: 'DELETED' });

      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      await clickRowAction(page, rowOf(page, user.email), 'Restore user');
      await confirmFor(page, user.email, 'Restore');
      await expect(rowOf(page, user.email)).toBeHidden();
      expect(await findUser(user.email)).toMatchObject({ state: 'READY' });
      await page.getByRole('radio', { name: 'Active', exact: true }).click();
      await expect(rowOf(page, user.email)).toBeVisible();
    },
  );

  test(
    'Admin can permanently delete a deleted user',
    { tag: ['@scenario', '@sc:user.purge'], annotation: USERS },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'purge');
      await apiGql(`mutation ($id: UUID!) { deleteUser(id: $id) { state } }`, {
        id: user.entityId,
      });

      await loginAsAdmin(page, request);
      await usersWithEmail(page, user.email, 'INACTIVE');
      await clickRowAction(page, rowOf(page, user.email), 'Permanently Delete');
      const dialog = page.getByRole('dialog', {
        name: 'Permanently Delete Users',
      });
      await dialog.getByRole('textbox').fill('Permanently Delete');
      await dialog
        .getByRole('button', { name: 'Permanently Delete', exact: true })
        .click();

      await expect(rowOf(page, user.email)).toBeHidden({ timeout: 30_000 });
      await expect
        .poll(() => findUser(user.email), { timeout: 30_000 })
        .toBeUndefined();
    },
  );
});
