// spec: e2e/.agent-output/test-plan-rbac-management.md
// Scenarios: 3.1 – 3.4, 5.1 – 5.4, 6.2 – 6.3
// (Role detail drawer, user assignments, edge cases)
import {
  createAdminApiContext,
  createUserViaApi,
  gqlAdmin,
  purgeUserViaApi,
} from '../../utils/admin-api';
import {
  assignRoleViaApi,
  createRoleViaApi,
  getUserIdsByEmail,
  rbacRolesPath,
  type CreatedRole,
} from '../../utils/api/rbac';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { createTestResources } from '../../utils/test-resources';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import test, {
  expect,
  Locator,
  Page,
  type APIRequestContext,
} from '@playwright/test';
import { randomUUID } from 'node:crypto';

const TEST_RUN_ID = Date.now().toString(36) + randomUUID().slice(0, 4);
const ROLE_DESCRIPTION = `E2E detail test role created at ${new Date().toISOString()}`;

// Every role is created through the API and registered here, so it is purged
// however the test ended. Creating a role through the modal is rbac-role-crud's.
const resources = createTestResources();
test.afterEach(() => resources.cleanup());

let roleCount = 0;
async function createRole(
  prefix: string,
): Promise<CreatedRole & { name: string }> {
  const name = resources.declare(
    'role',
    `${prefix}-${TEST_RUN_ID}-${++roleCount}`,
  );
  const api = await createAdminApiContext();
  try {
    const role = await createRoleViaApi(api, {
      name,
      description: ROLE_DESCRIPTION,
    });
    return { ...role, name };
  } finally {
    await api.dispose();
  }
}

// `RoleDetailDrawer` renders as an Astryx `Dialog` (`role="dialog"`,
// accessible name "RBAC Role Info"), not an antd Drawer.
function roleDrawer(page: Page) {
  return page.getByRole('dialog', { name: 'RBAC Role Info' });
}

// Boots on the role list filtered to the role, with its drawer open
// (`roleDetail`); opening it by a click is the drawer test's subject.
async function openRoleDrawerAt(
  page: Page,
  request: APIRequestContext,
  role: CreatedRole & { name: string },
) {
  await loginAsAdmin(page, request, {
    path: rbacRolesPath(role.name, { roleDetail: role.globalId }),
  });
  const drawer = roleDrawer(page);
  await expect(drawer).toBeVisible({ timeout: SLOW_PAGE_TIMEOUT });
  await expect(drawer.getByText(role.name, { exact: true })).toBeVisible({
    timeout: 10000,
  });
  return drawer;
}

// `BAICard`'s `tabList` renders a `nav[aria-label="Tabs"]` of plain
// `<button>`s (BAITabList / Astryx `TabList`), never ARIA `tab` elements.
function rolesTab(page: Page) {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Roles', exact: true });
}

// The drawer carries its own BAITabList ("Permissions" / "Role
// Assignments"); the active button carries `aria-current="true"`.
function drawerTab(page: Page, name: string) {
  return roleDrawer(page)
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name });
}

// Astryx `Table` renders native <table><tbody><tr role="row">; a plain
// getByRole('row') also matches the header row, so exclude it.
function dataRows(page: Page, scope: Locator | Page = page) {
  return scope
    .getByRole('row')
    .filter({ hasNot: page.getByRole('columnheader') });
}

// The Add User modal's "Users" field is a paged selector: a combobox trigger
// opening a "Users" popover with its own "Search options" combobox.
async function pickAssignUser(page: Page, assignModal: Locator, email: string) {
  await assignModal
    .getByRole('combobox', { name: 'Users', exact: true })
    .click();
  const userPicker = page.getByRole('dialog', { name: 'Users' });
  await userPicker
    .getByRole('combobox', { name: 'Search options' })
    .fill(email);
  await userPicker
    .getByRole('option')
    .filter({ hasText: email })
    .first()
    .click({ timeout: 10000 });
  // Close the picker so it doesn't block the Add button
  await page.keyboard.press('Escape');
  await expect(userPicker).toBeHidden();
  await expect(
    assignModal.getByRole('combobox', { name: 'Users', exact: true }),
  ).toContainText(email);
}

// The app-shim's `message.*` renders an Astryx toast in the "Notifications"
// region. Since Astryx 0.7.11 the card has no role outside a native modal, and
// the body-level live-region copy clears after 2s, so match the card's text.
function toast(page: Page, text: RegExp) {
  return page
    .getByRole('region', { name: 'Notifications' })
    .getByText(text)
    .first();
}

// The role table (900+ roles in the shared nightly env) can take a while to
// render on a busy shared backend; give the page chrome more headroom than
// the default wait.
const SLOW_PAGE_TIMEOUT = 30000;

test.describe(
  'RBAC Role Detail Drawer',
  { tag: ['@rbac', '@critical', '@functional'] },
  () => {
    test('Superadmin can open the role detail drawer from a role name, switch its tabs and close it', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'admin/rbac' });
      await expect(rolesTab(page)).toBeVisible({
        timeout: SLOW_PAGE_TIMEOUT,
      });
      const roleRows = dataRows(page);
      await expect(roleRows.first()).toBeVisible({
        timeout: SLOW_PAGE_TIMEOUT,
      });

      // Any role but "monitor" (known bug). The drawer handler sits on
      // `BAINameActionCell`'s title button, not on the cell.
      await roleRows
        .filter({ hasNotText: /monitor/i })
        .first()
        .getByRole('cell')
        .first()
        .getByRole('button')
        .first()
        .click();

      const drawer = roleDrawer(page);
      await expect(drawer).toBeVisible({ timeout: 10000 });
      // `BAIFetchKeyButton` (named "Refresh") sits in the header and above
      // the tab's table, so take the first.
      await expect(
        drawer.getByRole('button', { name: 'Refresh' }).first(),
      ).toBeVisible();

      await test.step('switch between the Permissions and Role Assignments tabs', async () => {
        const tabs = drawer.getByRole('navigation', { name: 'Tabs' });
        await expect(
          tabs.getByRole('button', { name: 'Permissions' }),
        ).toBeVisible();
        await expect(
          tabs.getByRole('button', { name: 'Role Assignments' }),
        ).toBeVisible();

        await tabs.getByRole('button', { name: 'Permissions' }).click();
        await expect(
          tabs.getByRole('button', { name: 'Permissions' }),
        ).toHaveAttribute('aria-current', 'true');
        // The Permissions panel's Read / Write grid, one row per permission type.
        await expect(drawer.getByRole('row').first()).toBeVisible({
          timeout: 10000,
        });

        await tabs.getByRole('button', { name: 'Role Assignments' }).click();
        await expect(
          tabs.getByRole('button', { name: 'Role Assignments' }),
        ).toHaveAttribute('aria-current', 'true');
      });

      await test.step('close the drawer', async () => {
        await drawer.getByRole('button', { name: 'Close' }).click();
        await expect(drawer).toBeHidden({ timeout: 5000 });
        await expect(roleRows.first()).toBeVisible();
      });
    });
  },
);

// Disposable fixture user for the Role Assignments block, so the shared
// `user@lablup.com` keeps a stable state; the global-cleanup teardown sweeps
// any `e2e-*` account a hard-killed run failed to purge.
const ASSIGN_FIXTURE_EMAIL = `e2e-rbac-assign-${TEST_RUN_ID}@lablup.com`;

test.describe(
  'RBAC Role Assignments Management',
  { tag: ['@rbac', '@critical', '@functional'] },
  () => {
    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        await createUserViaApi(api, {
          email: ASSIGN_FIXTURE_EMAIL,
          password: `e2e-${randomUUID().slice(0, 12)}@Pw`,
          domainName: await getE2EDomainName(api),
          projectName: await getE2EProjectName(api),
        });
      } finally {
        await api.dispose();
      }
    });

    // Never throws: a cleanup hiccup must not fail an otherwise-passing suite.
    test.afterAll(async () => {
      let api: APIRequestContext | undefined;
      try {
        api = await createAdminApiContext();
        await purgeUserViaApi(api, ASSIGN_FIXTURE_EMAIL);
      } catch (error) {
        console.warn(
          `[rbac-role-detail] failed to purge fixture user ${ASSIGN_FIXTURE_EMAIL}:`,
          error,
        );
      } finally {
        await api?.dispose();
      }
    });

    test('Superadmin can assign a user to a role and revoke it, seeing the empty state when none is assigned', async ({
      page,
      request,
    }) => {
      const role = await createRole('e2e-detail-role');
      const drawer = await openRoleDrawerAt(page, request, role);
      await drawerTab(page, 'Role Assignments').click();
      await expect(drawerTab(page, 'Role Assignments')).toHaveAttribute(
        'aria-current',
        'true',
      );
      const emptyState = drawer.getByRole('heading', {
        name: 'No data to display',
      });
      const addUserButton = drawer.getByRole('button', { name: 'Add User' });
      const userRow = drawer
        .getByRole('row')
        .filter({ hasText: ASSIGN_FIXTURE_EMAIL });

      await test.step('see the empty state of a role with no users', async () => {
        await expect(emptyState).toBeVisible({ timeout: 10000 });
        await expect(addUserButton).toBeVisible();
        await expect(addUserButton).toBeEnabled();
      });

      await test.step('assign a user to the role', async () => {
        await addUserButton.click();
        const assignModal = page.getByRole('dialog', { name: 'Add User' });
        await expect(assignModal).toBeVisible();
        await expect(
          assignModal.getByRole('combobox', { name: 'Users', exact: true }),
        ).toBeVisible();

        // Add without a user is refused.
        await assignModal.getByRole('button', { name: 'Add' }).click();
        await expect(
          assignModal.getByText(/Please select at least one user|required/i),
        ).toBeVisible({ timeout: 5000 });

        await pickAssignUser(page, assignModal, ASSIGN_FIXTURE_EMAIL);
        await assignModal.getByRole('button', { name: 'Add' }).click();
        await expect(assignModal).toBeHidden({ timeout: 10000 });
        await expect(
          toast(page, /Users assigned to role successfully/i),
        ).toBeVisible({ timeout: 10000 });
        await expect(userRow).toBeVisible({ timeout: 10000 });
      });

      await test.step('revoke the user from the role', async () => {
        // The row's actions show on hover.
        await userRow.hover();
        await userRow
          .getByRole('button', { name: 'Revoke User', exact: true })
          .click();
        const deleteModal = page.getByRole('dialog', { name: 'Revoke User' });
        await expect(deleteModal).toBeVisible();
        await expect(
          deleteModal.getByText(/revoke the following user/i),
        ).toBeVisible();
        await deleteModal.getByRole('button', { name: 'Revoke User' }).click();
        await expect(
          toast(page, /User removed from role successfully/i),
        ).toBeVisible({ timeout: 10000 });
        await expect(userRow).toBeHidden({ timeout: 10000 });
        await expect(emptyState).toBeVisible({ timeout: 10000 });
      });
    });

    test('Superadmin sees the refused user listed when a revoke partially fails', async ({
      page,
      request,
    }) => {
      const role = await createRole('e2e-detail-role');
      const api = await createAdminApiContext();
      try {
        const ids = await getUserIdsByEmail(api, [ASSIGN_FIXTURE_EMAIL]);
        await assignRoleViaApi(api, role.id, [ids[ASSIGN_FIXTURE_EMAIL]]);
      } finally {
        await api.dispose();
      }
      const drawerPath = rbacRolesPath(role.name, {
        roleDetail: role.globalId,
      });
      const drawer = await openRoleDrawerAt(page, request, role);
      await drawerTab(page, 'Role Assignments').click();
      const userRow = drawer
        .getByRole('row')
        .filter({ hasText: ASSIGN_FIXTURE_EMAIL });
      await expect(userRow).toBeVisible({ timeout: 10000 });

      // 1. Revoke the same user from a second tab, leaving this tab's list stale
      const otherPage = await page.context().newPage();
      try {
        await navigateTo(otherPage, drawerPath);
        const otherDrawer = roleDrawer(otherPage);
        await expect(otherDrawer).toBeVisible({ timeout: SLOW_PAGE_TIMEOUT });
        await drawerTab(otherPage, 'Role Assignments').click();
        const otherRow = otherDrawer
          .getByRole('row')
          .filter({ hasText: ASSIGN_FIXTURE_EMAIL });
        await otherRow.hover();
        await otherRow
          .getByRole('button', { name: 'Revoke User', exact: true })
          .click();
        await otherPage
          .getByRole('dialog', { name: 'Revoke User' })
          .getByRole('button', { name: 'Revoke User' })
          .click();
        await expect(otherRow).toBeHidden({ timeout: 10000 });
      } finally {
        await otherPage.close();
      }

      // 2. Revoke the already-revoked user from the stale list
      await userRow.hover();
      await userRow
        .getByRole('button', { name: 'Revoke User', exact: true })
        .click();
      const revokeModal = page.getByRole('dialog', { name: 'Revoke User' });
      await revokeModal.getByRole('button', { name: 'Revoke User' }).click();
      await expect(revokeModal).toBeHidden({ timeout: 10000 });

      // 3. The server refuses that user: the bulk error modal lists one row
      //    per refused user with the server's reason. The modal makes the
      //    page behind it inert, so the matching toast is not reachable here.
      const errorModal = page.getByRole('dialog', {
        name: 'Action execution failed',
      });
      await expect(errorModal).toBeVisible({ timeout: 10000 });
      await expect(
        errorModal.getByText('1 user(s) failed to be revoked.'),
      ).toBeVisible();
      const failureRow = errorModal
        .getByRole('row')
        .filter({ hasText: ASSIGN_FIXTURE_EMAIL });
      await expect(failureRow).toBeVisible();
      await expect(failureRow).toContainText(/is not assigned to user/i);

      // 4. Closing the report leaves the refused user selected for a retry
      await page.keyboard.press('Escape');
      await expect(errorModal).toBeHidden();
      await expect(userRow.getByRole('checkbox')).toBeChecked();
      await expect(drawer.getByText('1 selected')).toBeVisible();

      // 5. Reopening the drawer shows the user is no longer assigned
      await drawer.getByRole('button', { name: 'Close' }).click();
      await expect(drawer).toBeHidden({ timeout: 5000 });
      await page
        .getByRole('row')
        .filter({ hasText: role.name })
        .first()
        .getByRole('button', { name: role.name, exact: true })
        .click();
      await expect(drawer).toBeVisible({ timeout: 10000 });
      await drawerTab(page, 'Role Assignments').click();
      await expect(userRow).toBeHidden({ timeout: 10000 });
      await drawer.getByRole('button', { name: 'Close' }).click();
      await expect(drawer).toBeHidden({ timeout: 5000 });
    });
  },
);

// Managers >= 26.9.0a4 render `RoleDetailDrawerV2`: a metadata card with the
// role's one scope, and a Permissions tab that edits grants in place as a
// Read / Write checkbox grid behind a floating save bar (#9849, ADR 0006).

// Each grid row is one permission type; its cells hold one checkbox per
// permission bit, named after the bit ("Read", "Create", …). A `has` locator
// resolves inside the row, so it must be page-rooted, not drawer-rooted.
function permissionRow(drawer: Locator, permissionType: string) {
  return drawer.getByRole('row').filter({
    has: drawer.page().getByRole('cell', { name: permissionType, exact: true }),
  });
}

function saveBarText(drawer: Locator) {
  return drawer.getByText(/unsaved permission change\(s\)/);
}

test.describe(
  'RBAC Role Detail Drawer for a single-scope role',
  { tag: ['@rbac', '@regression', '@functional', '@requires-manager-v26.9'] },
  () => {
    test('Superadmin can see the role scope, filter the permission rows and save permission changes in the role drawer', async ({
      page,
      request,
    }) => {
      const role = await createRole('e2e-scope-role');
      let drawer = await openRoleDrawerAt(page, request, role);

      await test.step('see the role scope as a type and target token', async () => {
        await expect(
          drawer.getByRole('heading', { name: 'RBAC Role Info' }),
        ).toBeVisible();
        await expect(
          drawer.getByRole('button', { name: 'Copy' }).first(),
        ).toBeVisible();
        await expect(
          drawer.getByText(ROLE_DESCRIPTION, { exact: true }),
        ).toBeVisible();
        await expect(
          drawer.getByRole('term').filter({ hasText: 'Scope Type / Target' }),
        ).toBeVisible();
        const scopeDomain = await getE2EDomainName();
        const scopeToken = drawer
          .getByRole('definition')
          .filter({ hasText: 'Domain' })
          .filter({ hasText: scopeDomain });
        await expect(scopeToken).toBeVisible();
        await expect(
          scopeToken.getByText('Domain', { exact: true }),
        ).toBeVisible();
        await expect(
          scopeToken.getByText(scopeDomain, { exact: true }),
        ).toBeVisible();
      });

      await test.step('filter the permission rows by permission type', async () => {
        await expect(permissionRow(drawer, 'Agent')).toBeVisible({
          timeout: 10000,
        });
        await expect(permissionRow(drawer, 'Folder')).toBeVisible();
        const filterInput = drawer.getByRole('textbox', {
          name: 'Filter by permission type',
        });
        await filterInput.fill('folder');
        await expect(permissionRow(drawer, 'Folder')).toBeVisible();
        await expect(permissionRow(drawer, 'Agent')).toBeHidden();
        const visibleRows = dataRows(page, drawer);
        await expect(visibleRows.first()).toBeVisible();
        await expect
          .poll(async () => {
            const types = await visibleRows.evaluateAll((rows) =>
              rows.map((row) => row.querySelector('td')?.textContent ?? ''),
            );
            return (
              types.length > 0 && types.every((type) => /folder/i.test(type))
            );
          })
          .toBe(true);
        await filterInput.fill('');
        await expect(permissionRow(drawer, 'Agent')).toBeVisible();
      });

      await test.step('toggle permissions in the Read and Write grid and save them', async () => {
        await expect(drawerTab(page, 'Permissions')).toHaveAttribute(
          'aria-current',
          'true',
        );
        await expect(permissionRow(drawer, 'Folder')).toBeVisible({
          timeout: 10000,
        });
        const readCheckbox = () =>
          permissionRow(drawer, 'Folder').getByRole('checkbox', {
            name: 'Read',
            exact: true,
          });
        const createCheckbox = () =>
          permissionRow(drawer, 'Folder').getByRole('checkbox', {
            name: 'Create',
            exact: true,
          });
        await expect(readCheckbox()).not.toBeChecked();
        await expect(createCheckbox()).not.toBeChecked();
        await expect(saveBarText(drawer)).toBeHidden();

        // Cancel discards every pending toggle.
        await readCheckbox().check();
        await createCheckbox().check();
        await expect(saveBarText(drawer)).toHaveText(
          '2 unsaved permission change(s)',
        );
        await drawer.getByRole('button', { name: 'Cancel' }).click();
        await expect(saveBarText(drawer)).toBeHidden();
        await expect(readCheckbox()).not.toBeChecked();
        await expect(createCheckbox()).not.toBeChecked();

        // Save ships the pending toggle and retires the save bar.
        await readCheckbox().check();
        await expect(saveBarText(drawer)).toHaveText(
          '1 unsaved permission change(s)',
        );
        await drawer.getByRole('button', { name: 'Save' }).click();
        await expect(
          page.getByText('Permissions saved successfully.').first(),
        ).toBeVisible({ timeout: 10000 });
        await expect(saveBarText(drawer)).toBeHidden({ timeout: 10000 });
        await expect(readCheckbox()).toBeChecked();

        // The grant survives a reload (the URL keeps the drawer open).
        await page.reload();
        drawer = roleDrawer(page);
        await expect(drawer).toBeVisible({ timeout: SLOW_PAGE_TIMEOUT });
        await expect(permissionRow(drawer, 'Folder')).toBeVisible({
          timeout: 10000,
        });
        await expect(readCheckbox()).toBeChecked();
        await expect(createCheckbox()).not.toBeChecked();
        await expect(saveBarText(drawer)).toBeHidden();
      });
    });
  },
);

// Role Assignments list `adminRoleAssignments` rows since #10275, so each row
// carries its grant time and the Granted At column sorts server-side.
test.describe(
  'RBAC Role Assignments - Granted At',
  { tag: ['@rbac', '@regression', '@functional', '@requires-manager-v26.9'] },
  () => {
    // Granted in this order, so ascending Granted At lists the first one first.
    const userEmails = [
      `e2e-rbac-granted-a-${TEST_RUN_ID}@lablup.com`,
      `e2e-rbac-granted-b-${TEST_RUN_ID}@lablup.com`,
    ];
    let api: APIRequestContext | undefined;

    test.beforeAll(async () => {
      api = await createAdminApiContext();
      const domainName = await getE2EDomainName(api);
      for (const email of userEmails) {
        const created = await gqlAdmin<{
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
              password: `e2e-${randomUUID().slice(0, 12)}@Pw`,
              need_password_change: false,
              domain_name: domainName,
            },
          },
        );
        expect(created.create_user.ok, created.create_user.msg).toBe(true);
      }
    });

    test.afterAll(async () => {
      if (!api) return;
      for (const email of userEmails) {
        await purgeUserViaApi(api, email).catch((error) =>
          console.warn(`[rbac-role-detail] could not purge ${email}:`, error),
        );
      }
      await api.dispose();
    });

    test('Superadmin can sort role assignments by Granted At', async ({
      page,
      request,
    }) => {
      const adminApi = api!;
      const role = await createRole('e2e-granted-role');
      const userIdByEmail = await getUserIdsByEmail(adminApi, userEmails);
      for (const [index, email] of userEmails.entries()) {
        // Keep the two grant times apart so the sort order is unambiguous.
        if (index > 0) await page.waitForTimeout(2000);
        await assignRoleViaApi(adminApi, role.id, [userIdByEmail[email]]);
      }

      const drawer = await openRoleDrawerAt(page, request, role);
      await drawerTab(page, 'Role Assignments').click();
      await expect(drawerTab(page, 'Role Assignments')).toHaveAttribute(
        'aria-current',
        'true',
      );

      const rows = dataRows(page, drawer);
      await expect(rows).toHaveCount(2, { timeout: 10000 });
      for (const email of userEmails) {
        await expect(rows.filter({ hasText: email })).toContainText(
          /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/,
        );
      }

      const grantedAtHeader = drawer
        .getByRole('columnheader')
        .filter({ hasText: 'Granted At' });
      const sortBy = async (direction: 'ASC' | 'DESC') => {
        const response = page.waitForResponse((res) => {
          const body = res.request().postData() ?? '';
          return (
            body.includes('RoleAssignmentTabQuery') &&
            body.includes('GRANTED_AT') &&
            body.includes(direction)
          );
        });
        await grantedAtHeader.getByRole('button').click();
        await response;
      };

      await sortBy('ASC');
      await expect(grantedAtHeader).toHaveAttribute('aria-sort', 'ascending');
      await expect(rows.first()).toContainText(userEmails[0]);
      await expect(rows.last()).toContainText(userEmails[1]);

      await sortBy('DESC');
      await expect(grantedAtHeader).toHaveAttribute('aria-sort', 'descending');
      await expect(rows.first()).toContainText(userEmails[1]);
      await expect(rows.last()).toContainText(userEmails[0]);
    });
  },
);
