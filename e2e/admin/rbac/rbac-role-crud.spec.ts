// spec: e2e/.agent-output/test-plan-rbac-management.md
// Scenarios: 2.1 – 2.7 (Role CRUD lifecycle)
import { getE2EDomainName } from '../../utils/e2e-scope';
import { createTestResources } from '../../utils/test-resources';
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, Page } from '@playwright/test';

const TEST_RUN_ID = Date.now().toString(36);
const ROLE_NAME = `e2e-role-${TEST_RUN_ID}`;
const ROLE_NAME_EDITED = `e2e-role-edited-${TEST_RUN_ID}`;
const ROLE_DESCRIPTION = `E2E test role created at ${new Date().toISOString()}`;

// A failed step skips the rest of the chain, including its UI purge, so the
// role is also purged through the API, under either name.
const resources = createTestResources();
resources.declare('role', ROLE_NAME);
resources.declare('role', ROLE_NAME_EDITED);

test.describe(
  'RBAC Role CRUD',
  { tag: ['@rbac', '@critical', '@functional'] },
  () => {
    test.afterEach(() => resources.cleanup());

    // BAIPropertyFilter (Astryx PowerSearch) with more than one field opens a
    // Field / Operator / Value popover; see rbac-role-detail.spec.ts.
    async function applyRoleNameFilter(page: Page, roleName: string) {
      await page.getByRole('combobox', { name: 'Search filters' }).click();
      await page
        .getByRole('option', { name: 'Role Name', exact: true })
        .click();
      await page.getByRole('textbox', { name: 'Value' }).fill(roleName);
      await page.getByRole('button', { name: 'Apply', exact: true }).click();
    }

    async function searchForRole(page: Page, roleName: string) {
      await clearRoleSearch(page);
      await applyRoleNameFilter(page, roleName);
      await expect(roleRowOf(page, roleName)).toBeVisible({ timeout: 10000 });
    }

    function roleRowOf(page: Page, roleName: string) {
      return page.getByRole('row').filter({ hasText: roleName }).first();
    }

    // `RoleDetailDrawer` is an Astryx dialog named by its fixed title.
    function roleDrawer(page: Page) {
      return page.getByRole('dialog', { name: 'RBAC Role Info' });
    }

    // The app-shim's `message.*` renders an Astryx toast in the "Notifications"
    // region; the card has no role outside a native modal since Astryx 0.7.11.
    function toast(page: Page, text: RegExp) {
      return page
        .getByRole('region', { name: 'Notifications' })
        .getByText(text)
        .first();
    }

    // Scope status-filter clicks to the radiogroup — the AutoAssign column
    // also renders per-row "Active"/"Inactive" tags, which collide with a
    // bare getByText locator (strict-mode violation).
    function statusFilterOption(page: Page, status: 'Active' | 'Inactive') {
      return page.getByRole('radiogroup').getByText(status, { exact: true });
    }

    async function clearRoleSearch(page: Page) {
      // PowerSearch's own "Clear all" shows only while a filter is committed.
      const clearAllButton = page.getByRole('button', {
        name: 'Clear all',
        exact: true,
      });
      if (
        await clearAllButton.isVisible({ timeout: 1000 }).catch(() => false)
      ) {
        await clearAllButton.click();
        await expect(clearAllButton).toBeHidden({ timeout: 5000 });
      }
    }

    // The row's Deactivate action asks for confirmation in a popover (an
    // Astryx dialog named by its question).
    async function deactivate(page: Page, roleName: string) {
      await roleRowOf(page, roleName)
        .getByRole('button', { name: 'Deactivate', exact: true })
        .click();
      await page
        .getByRole('dialog', { name: 'Deactivate Role', exact: true })
        .getByRole('button', { name: 'Deactivate', exact: true })
        .click();
    }

    // One lifecycle on one role: each step needs the state the previous left.
    test('Superadmin can create, edit, deactivate, activate and purge a custom role', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'admin/rbac' });
      const rolesTab = page
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Roles', exact: true });
      await expect(rolesTab).toBeVisible({ timeout: 30000 });

      await test.step('create a role with name, description and scope', async () => {
        await page.getByRole('button', { name: 'Create Role' }).click();
        // RoleFormModal renders BAIModal, an Astryx dialog named by its title.
        const modal = page.getByRole('dialog', { name: 'Create Role' });
        await expect(modal).toBeVisible();
        await expect(modal.getByLabel('Role Name')).toBeVisible();
        await expect(modal.getByLabel('Description')).toBeVisible();

        // dispatchEvent reaches React's handler through the modal's portal.
        const okButton = modal.getByRole('button', { name: 'OK' });
        await okButton.dispatchEvent('click');
        await expect(
          modal.locator('.uic-form-item__explain-error').filter({
            hasText: /Please enter Role Name/i,
          }),
        ).toBeVisible({ timeout: 10000 });

        await modal.getByLabel('Role Name').fill(ROLE_NAME);
        await modal.getByLabel('Description').fill(ROLE_DESCRIPTION);

        // Target is a combobox (project ComplexSelector) or, while it
        // suspends, a BAISelect button; a Project scope asks for it.
        const scopeTypeTrigger = modal.getByRole('button', {
          name: 'Scope Type',
        });
        const targetTrigger = modal
          .getByRole('combobox', { name: 'Target' })
          .or(modal.getByRole('button', { name: 'Target' }));
        await scopeTypeTrigger.click();
        await page
          .getByRole('option', { name: 'Project', exact: true })
          .click();
        await expect(targetTrigger).toBeEnabled({ timeout: 10000 });

        // A Domain scope uses the signed-in domain (#10081), so Target goes away.
        await scopeTypeTrigger.click();
        await page.getByRole('option', { name: 'Domain', exact: true }).click();
        await expect(targetTrigger).toBeHidden();

        await modal.getByRole('button', { name: 'OK' }).click();
        await expect(modal).toBeHidden({ timeout: 10000 });
        await expect(toast(page, /Role created successfully/i)).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('edit the role name and description in the drawer', async () => {
        await searchForRole(page, ROLE_NAME);
        await roleRowOf(page, ROLE_NAME)
          .getByRole('button', { name: ROLE_NAME, exact: true })
          .click();

        const drawer = roleDrawer(page);
        await expect(drawer).toBeVisible({ timeout: 10000 });
        await expect(
          drawer.getByRole('heading', { name: 'RBAC Role Info' }),
        ).toBeVisible();
        await expect(drawer.getByText(ROLE_NAME, { exact: true })).toBeVisible({
          timeout: 10000,
        });
        // The Domain scope picked in the Create Role modal is the signed-in domain.
        const scopeDomain = await getE2EDomainName();
        const scopeToken = drawer
          .getByRole('definition')
          .filter({ hasText: 'Domain' })
          .filter({ hasText: scopeDomain });
        await expect(
          scopeToken.getByText('Domain', { exact: true }),
        ).toBeVisible();
        await expect(
          scopeToken.getByText(scopeDomain, { exact: true }),
        ).toBeVisible();

        // Edit Role shows only for CUSTOM roles.
        const editButton = drawer.getByRole('button', { name: 'Edit Role' });
        await expect(editButton).toBeVisible({ timeout: 10000 });
        await editButton.click();

        const editModal = page.getByRole('dialog', { name: 'Edit Role' });
        await expect(editModal).toBeVisible();
        await expect(editModal.getByLabel('Role Name')).toHaveValue(ROLE_NAME);
        await expect(editModal.getByLabel('Description')).toHaveValue(
          ROLE_DESCRIPTION,
        );
        await editModal.getByLabel('Role Name').clear();
        await editModal.getByLabel('Role Name').fill(ROLE_NAME_EDITED);
        await editModal.getByLabel('Description').clear();
        await editModal.getByLabel('Description').fill('Updated description');
        await editModal.getByRole('button', { name: 'OK' }).click();
        await expect(editModal).toBeHidden({ timeout: 10000 });
        await expect(toast(page, /Role updated successfully/i)).toBeVisible({
          timeout: 10000,
        });

        await expect(
          drawer.getByText(ROLE_NAME_EDITED, { exact: true }),
        ).toBeVisible({ timeout: 10000 });
        await expect(
          drawer.getByText('Updated description', { exact: true }),
        ).toBeVisible();
        await drawer.getByRole('button', { name: 'Close' }).click();
        await expect(drawer).toBeHidden({ timeout: 5000 });
      });

      await test.step('deactivate (soft-delete) the active role', async () => {
        await statusFilterOption(page, 'Active').click();
        await searchForRole(page, ROLE_NAME_EDITED);
        const roleRow = roleRowOf(page, ROLE_NAME_EDITED);
        await deactivate(page, ROLE_NAME_EDITED);
        // Checked before the row: the toast auto-hides while the list refetches.
        await expect(toast(page, /Role deactivated successfully/i)).toBeVisible(
          { timeout: 10000 },
        );
        await expect(roleRow).toBeHidden({ timeout: 10000 });

        await statusFilterOption(page, 'Inactive').click();
        await searchForRole(page, ROLE_NAME_EDITED);
      });

      await test.step('activate (restore) the inactive role', async () => {
        const inactiveRoleRow = roleRowOf(page, ROLE_NAME_EDITED);
        const activateButton = inactiveRoleRow.getByRole('button', {
          name: 'Activate',
          exact: true,
        });
        await expect(activateButton).toBeVisible();
        await activateButton.click();
        await page
          .getByRole('dialog', { name: 'Activate Role', exact: true })
          .getByRole('button', { name: 'Activate', exact: true })
          .click();
        await expect(toast(page, /Role activated successfully/i)).toBeVisible({
          timeout: 10000,
        });
        await expect(inactiveRoleRow).toBeHidden({ timeout: 10000 });

        await statusFilterOption(page, 'Active').click();
        await searchForRole(page, ROLE_NAME_EDITED);
      });

      await test.step('purge (hard-delete) the role once inactive', async () => {
        const activeRoleRow = roleRowOf(page, ROLE_NAME_EDITED);
        await deactivate(page, ROLE_NAME_EDITED);
        await expect(activeRoleRow).toBeHidden({ timeout: 10000 });

        await statusFilterOption(page, 'Inactive').click();
        await searchForRole(page, ROLE_NAME_EDITED);
        const inactiveRoleRow = roleRowOf(page, ROLE_NAME_EDITED);
        const purgeButton = inactiveRoleRow.getByRole('button', {
          name: 'Purge Role',
          exact: true,
        });
        await expect(purgeButton).toBeVisible();
        await purgeButton.click();

        const purgeModal = page.getByRole('dialog', { name: 'Purge Role' });
        await expect(purgeModal).toBeVisible();
        await expect(
          purgeModal.getByText(ROLE_NAME_EDITED).first(),
        ).toBeVisible();
        // BAIDeleteConfirmModal enables Delete only once the name is typed.
        const deleteButton = purgeModal.getByRole('button', { name: 'Delete' });
        await expect(deleteButton).toBeDisabled();
        await purgeModal.getByRole('textbox').fill(ROLE_NAME_EDITED);
        await deleteButton.click();
        await expect(toast(page, /Role permanently removed/i)).toBeVisible({
          timeout: 10000,
        });
        await expect(inactiveRoleRow).toBeHidden({ timeout: 10000 });

        await statusFilterOption(page, 'Active').click();
        await expect(
          page.getByRole('row').filter({ hasText: ROLE_NAME_EDITED }),
        ).toBeHidden({ timeout: 5000 });
      });
    });
  },
);
