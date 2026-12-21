// spec: e2e/.agent-output/test-plan-rbac-management.md
// Scenarios: 1.1 – 1.4, 6.1, 6.4, 6.5 (Role list view, filtering, sorting, refresh)
import {
  isLabelFilter,
  mockEntityLabelOnFirstRow,
  waitForGraphQLVariables,
} from '../../utils/entity-label-mock';
import { skipUnlessLabelableEntityType } from '../../utils/feature-gate-util';
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, Page, type APIRequestContext } from '@playwright/test';

// `BAICard`'s `tabList` renders a `nav[aria-label="Tabs"]` of plain
// `<button>`s (BAITabList / Astryx `TabList`), not ARIA `tab` elements —
// `role="tab"` is never emitted unless `TabList` is given `role="tablist"`,
// which this app never does (see registry.spec.ts's identical pattern).
// The role list lives on the "Roles" tab (renamed from "RBAC Management" when
// the Presets tab was added, #9924).
function rbacPageTab(page: Page, name: 'Roles' | 'Presets') {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name, exact: true });
}

function rbacManagementTab(page: Page) {
  return rbacPageTab(page, 'Roles');
}

// A BAITable column header's accessible NAME is overridden by its sort
// button's aria-label ("Sort by name") for sortable columns; match the
// header's visible TEXT instead (see resource-policy.spec.ts /
// registry.spec.ts for the identical pattern).
function roleColumnHeader(page: Page, label: string) {
  return page.getByRole('columnheader').filter({ hasText: label });
}

// Astryx `Table` renders native <table><tbody><tr role="row">; a plain
// getByRole('row') also matches the header row, so exclude it.
function roleDataRows(page: Page) {
  return page
    .getByRole('row')
    .filter({ hasNot: page.getByRole('columnheader') });
}

/**
 * Apply a filter using BAIPropertyFilter (Astryx PowerSearch), same
 * interaction model as environment.spec.ts / registry.spec.ts: open the
 * typeahead, pick the field, then fill/pick the Value in the edit popover.
 * Free-text fields (Role Name) commit on "Apply"; strict-selection fields
 * (Source) auto-commit when an option is picked.
 */
async function applyRoleFilter(page: Page, fieldLabel: string, value: string) {
  const searchBar = page.getByRole('combobox', { name: 'Search filters' });
  await searchBar.click();
  await page.getByRole('option', { name: fieldLabel, exact: true }).click();

  const valueTextbox = page.getByRole('textbox', { name: 'Value' });
  const valueCombobox = page.getByRole('combobox', { name: 'Value' });
  // `isVisible` does not wait, so let the edit popover render before choosing.
  await expect(valueTextbox.or(valueCombobox).first()).toBeVisible();
  if (await valueTextbox.isVisible()) {
    await valueTextbox.fill(value);
    await page.getByRole('button', { name: 'Apply', exact: true }).click();
  } else {
    await valueCombobox.click();
    await page.getByRole('option', { name: value, exact: true }).click();
  }
}

// Boots on the Roles tab and waits for the role table (900+ roles in the
// shared nightly env, slow on a busy backend).
async function openRoleList(page: Page, request: APIRequestContext) {
  await loginAsAdmin(page, request, { path: 'admin/rbac' });
  await expect(rbacManagementTab(page)).toBeVisible({ timeout: 30000 });
  await expect(roleDataRows(page).first()).toBeVisible({ timeout: 30000 });
}

test.describe(
  'RBAC Role List View',
  { tag: ['@rbac', '@critical', '@functional', '@requires-manager-v26.9'] },
  () => {
    test('Superadmin can see, refresh, switch status of and sort the role list on the RBAC page', async ({
      page,
      request,
    }) => {
      await openRoleList(page, request);

      await test.step('see the Roles tab with the role list table', async () => {
        await expect(rbacManagementTab(page)).toHaveAttribute(
          'aria-current',
          'true',
        );
        await expect(rbacPageTab(page, 'Presets')).toBeVisible();
        const createRole = page.getByRole('button', { name: 'Create Role' });
        await expect(createRole).toBeVisible();
        await expect(createRole).toBeEnabled();

        // Scoped to the radiogroup: the AutoAssign column also renders
        // per-row "Active"/"Inactive" tags.
        const statusFilter = page.getByRole('radiogroup');
        await expect(
          statusFilter.getByText('Active', { exact: true }),
        ).toBeVisible();
        await expect(
          statusFilter.getByText('Inactive', { exact: true }),
        ).toBeVisible();

        for (const label of [
          'Role Name',
          'Description',
          'Source',
          'Created At',
          'Updated At',
        ]) {
          await expect(roleColumnHeader(page, label)).toBeVisible();
        }
      });

      await test.step('refresh the role list', async () => {
        const refreshButton = page.getByRole('button', { name: 'Refresh' });
        await expect(refreshButton).toBeVisible({ timeout: 10000 });
        const refetch = page.waitForResponse((response) =>
          (response.request().postData() ?? '').includes(
            'RBACManagementPageQuery',
          ),
        );
        await refreshButton.click();
        await refetch;
        await expect(roleDataRows(page).first()).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('switch to Inactive roles and back to Active', async () => {
        const statusFilter = page.getByRole('radiogroup');
        await statusFilter.getByText('Inactive', { exact: true }).click();
        // Rows or an empty state: only that the table renders.
        await expect(page.getByRole('table')).toBeVisible({ timeout: 10000 });
        await statusFilter.getByText('Active', { exact: true }).click();
        await expect(roleDataRows(page).first()).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('sort by the Role Name column', async () => {
        const nameHeader = roleColumnHeader(page, 'Role Name');
        await nameHeader.click();
        await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending', {
          timeout: 10000,
        });
        await nameHeader.click();
        await expect(nameHeader).toHaveAttribute('aria-sort', 'descending', {
          timeout: 10000,
        });
        await expect(roleDataRows(page).first()).toBeVisible({
          timeout: 5000,
        });
      });
    });

    test('Superadmin can filter the role list by name and Source, with an empty state for no match', async ({
      page,
      request,
    }) => {
      await openRoleList(page, request);

      await test.step('search for a role by name', async () => {
        // Every system-role family carries "admin" (role_*_admin,
        // project_admin-*); the nightly server has no "super*" role.
        await applyRoleFilter(page, 'Role Name', 'admin');
        // "some row contains admin" would also hold unfiltered; require every row.
        await expect(async () => {
          const rows = await roleDataRows(page).all();
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) {
            // Role Name is the first column (RoleNodes.tsx column order).
            const name = await row.getByRole('cell').first().innerText();
            expect(name.toLowerCase()).toContain('admin');
          }
        }).toPass({ timeout: 10000 });

        const filterChip = page.getByRole('button', {
          name: 'Remove Role Name: contains admin',
          exact: true,
        });
        await expect(filterChip).toBeVisible({ timeout: 5000 });
        await filterChip.click();
        await expect(filterChip).toBeHidden({ timeout: 5000 });
        await expect(roleDataRows(page).first()).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('see the empty state when no role matches', async () => {
        await applyRoleFilter(page, 'Role Name', 'zzz-nonexistent-role-xyz');
        await expect(
          page.getByRole('heading', { name: 'No data to display' }),
        ).toBeVisible({ timeout: 10000 });
        const filterChip = page.getByRole('button', {
          name: 'Remove Role Name: contains zzz-nonexistent-role-xyz',
          exact: true,
        });
        await filterChip.click();
        await expect(filterChip).toBeHidden({ timeout: 5000 });
        await expect(roleDataRows(page).first()).toBeVisible({
          timeout: 10000,
        });
      });

      await test.step('filter by Source = System', async () => {
        // Source is a strict-selection field: picking the option commits it.
        await applyRoleFilter(page, 'Source', 'System');
        await expect(async () => {
          const rows = await roleDataRows(page).all();
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) {
            // Source is the 6th column, after Auto Assign (RoleNodes.tsx).
            const source = await row.getByRole('cell').nth(5).innerText();
            expect(source.trim()).toBe('System');
          }
        }).toPass({ timeout: 10000 });
        const filterChip = page.getByRole('button', {
          name: 'Remove Source: equals System',
          exact: true,
        });
        await filterChip.click();
        await expect(filterChip).toBeHidden({ timeout: 5000 });
      });
    });
  },
);

// #10691: a role's label token filters the role list by that label. No
// shared role carries a label and labelling one would change RBAC state, so
// the first row's label cell and the label-filtered list answer are mocked;
// the test checks what the click sends and how the page shows it.
test.describe(
  'RBAC Role List Label Filter',
  { tag: ['@rbac', '@regression', '@functional', '@requires-manager-v26.10'] },
  () => {
    test('Superadmin can filter the role list by clicking a label token', async ({
      page,
      request,
    }) => {
      const label = {
        key: 'e2e-mock-label',
        value: Date.now().toString(36),
      };
      const mock = await mockEntityLabelOnFirstRow(page, {
        listQuery: 'RBACManagementPageQuery',
        connectionField: 'adminRoles',
        label,
      });
      await loginAsAdmin(page, request, { path: 'admin/rbac' });
      await skipUnlessLabelableEntityType(
        page,
        'role',
        'Role labels require a manager that accepts role labels (#10691)',
      );
      await expect(rbacManagementTab(page)).toBeVisible({ timeout: 30000 });
      const labelToken = page.getByRole('button', {
        name: `${label.key}=${label.value}`,
        exact: true,
      });
      await expect(labelToken).toBeVisible({ timeout: 30000 });
      await expect(roleDataRows(page).nth(1)).toBeVisible();

      const labelRequest = waitForGraphQLVariables(
        page,
        'RBACManagementPageQuery',
        (variables) => isLabelFilter(variables.filter, label),
      );
      await labelToken.click();
      const variables = await labelRequest;
      expect(variables.offset).toBe(0);
      expect(variables.filter.status).toEqual({ in: ['ACTIVE'] });

      const filterGroup = page
        .getByRole('group', { name: 'Search filters' })
        .first();
      await expect(
        filterGroup.getByRole('button', { name: /^Label key/ }),
      ).toBeVisible();
      await expect(
        filterGroup.getByRole('button', { name: /^Label value/ }),
      ).toBeVisible();
      await expect
        .poll(() =>
          JSON.parse(new URL(page.url()).searchParams.get('filter') ?? '{}'),
        )
        .toEqual({
          labels: {
            some: {
              key: { iEquals: label.key },
              value: { iEquals: label.value },
            },
          },
        });
      await expect(roleDataRows(page)).toHaveCount(1, { timeout: 20000 });
      await expect(roleDataRows(page).first()).toContainText(
        mock.targetName() ?? '',
      );
      await expect(labelToken).toBeVisible();
    });
  },
);
