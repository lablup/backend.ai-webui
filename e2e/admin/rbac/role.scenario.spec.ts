// Scenario tests of the Role feature (rules: e2e/README.md). Every role and role
// preset is made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import {
  createDomain,
  createProject,
  createUser,
  domainId,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/rbac' };

type Cleanup = (remove: () => Promise<unknown>) => void;

type ServerRole = {
  entityId: string;
  name: string;
  description: string | null;
  source: string;
  state: string;
  scopeType: string;
  scopeId: string;
  permissions: { items: { entityType: string; permission: string }[] };
  users: { items: { userId: string }[] };
};

async function findRole(name: string): Promise<ServerRole | undefined> {
  const { adminRoles } = await apiGql<{
    adminRoles: { items: ServerRole[] };
  }>(
    `query ($filter: AdminRoleFilter) {
       adminRoles(filter: $filter, limit: 1) {
         items {
           entityId name description source state scopeType scopeId
           permissions(limit: 100) { items { entityType permission } }
           users(limit: 100) { items { userId } }
         }
       }
     }`,
    {
      filter: {
        name: { equals: name },
        state: { in: ['READY', 'DELETED'] },
      },
    },
  );
  return adminRoles.items[0];
}

/** `vfolder:READ` for every permission of the role, sorted. */
const permissionsOf = (
  items: { entityType: string; permission: string }[] = [],
) =>
  items
    .map((p) => `${p.entityType.toLowerCase()}:${p.permission}`)
    .sort((a, b) => a.localeCompare(b));

async function removeRole(name: string) {
  const role = await findRole(name);
  if (!role) return;
  for (const { userId } of role.users.items) {
    await apiGql(
      `mutation ($input: RoleUserPairInput!) {
         unlinkRoleUser(input: $input) { roleId }
       }`,
      { input: { roleId: role.entityId, userId } },
    );
  }
  if (role.state === 'READY') {
    await apiGql(`mutation ($id: UUID!) { deleteRole(id: $id) { entityId } }`, {
      id: role.entityId,
    });
  }
  await apiGql(`mutation ($id: UUID!) { purgeRole(id: $id) { entityId } }`, {
    id: role.entityId,
  });
  await expect.poll(() => findRole(name)).toBeUndefined();
}

/** A custom role of the `default` domain, made through the API. */
async function createRole(cleanup: Cleanup) {
  const name = uniqueName('role');
  cleanup(() => removeRole(name));
  const { createRole: created } = await apiGql<{
    createRole: { entityId: string };
  }>(
    `mutation ($input: CreateRoleInput!) {
       createRole(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        description: 'Before',
        scope: { domainId: await domainId() },
      },
    },
  );
  return { entityId: created.entityId, name };
}

/**
 * A role preset for domains: only a domain made while it exists gets a role
 * from it.
 */
async function createRolePreset(cleanup: Cleanup) {
  const name = uniqueName('rolepreset');
  cleanup(() => removeRolePreset(name));
  const { adminCreateRolePreset } = await apiGql<{
    adminCreateRolePreset: { entityId: string };
  }>(
    `mutation ($input: CreateRolePresetInput!) {
       adminCreateRolePreset(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        scopeType: 'domain',
        roleNameTemplate: `${name}-{{ scope.name }}`,
        permissions: [{ entityType: 'vfolder', permission: 'READ' }],
      },
    },
  );
  return { entityId: adminCreateRolePreset.entityId, name };
}

async function removeRolePreset(name: string) {
  const { adminRolePresets } = await apiGql<{
    adminRolePresets: { items: { entityId: string; state: string }[] };
  }>(
    `query ($filter: AdminRolePresetFilter) {
       adminRolePresets(filter: $filter, limit: 1) {
         items { entityId state }
       }
     }`,
    {
      // Without a state condition a deleted preset is not found.
      filter: {
        name: { equals: name },
        state: { in: ['READY', 'DELETED'] },
      },
    },
  );
  const preset = adminRolePresets.items[0];
  if (!preset) return;
  const variables = { id: preset.entityId };
  if (preset.state !== 'DELETED') {
    await apiGql(
      `mutation ($id: UUID!) { deleteRolePreset(id: $id) { entityId } }`,
      variables,
    );
  }
  await apiGql(
    `mutation ($id: UUID!) { purgeRolePreset(id: $id) { entityId } }`,
    variables,
  );
}

async function presetState(id: string) {
  const { rolePreset } = await apiGql<{
    rolePreset: {
      permissionPresets: {
        items: { entityType: string; permission: string }[];
      };
      roles: {
        items: {
          name: string;
          permissions: {
            items: { entityType: string; permission: string }[];
          };
        }[];
      };
    };
  }>(
    `query ($id: UUID!) {
       rolePreset(id: $id) {
         permissionPresets(limit: 100) { items { entityType permission } }
         roles(limit: 100) {
           items {
             name
             permissions(limit: 100) { items { entityType permission } }
           }
         }
       }
     }`,
    { id },
  );
  return {
    permissions: permissionsOf(rolePreset.permissionPresets.items),
    roles: rolePreset.roles.items.map((role) => ({
      name: role.name,
      permissions: permissionsOf(role.permissions.items),
    })),
  };
}

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** The list narrowed to one name by its URL filter. */
/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, name: string, tab = 'roles') => {
  await navigateTo(
    page,
    `admin/rbac?${new URLSearchParams({
      tab,
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

// A mutation on a loaded server answers later than `expect` waits.
const toast = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text).first();

const roleDrawer = (page: Page) =>
  page.getByRole('dialog', { name: 'RBAC Role Info' });

async function openRole(page: Page, name: string) {
  await openList(page, name);
  await rowOf(page, name).getByRole('button', { name, exact: true }).click();
  await expect(roleDrawer(page)).toBeVisible();
  return roleDrawer(page);
}

/** The permission checkbox `operation` in the row of `type`. */
const permissionBox = (page: Page, type: string, operation: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: type, exact: true }) })
    .getByRole('checkbox', { name: operation, exact: true });

test.describe('Role scenarios', { tag: ['@role'] }, () => {
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'makes roles and role presets; runs only with E2E_PART=admin',
  );

  test(
    'Admin can create a role',
    { tag: ['@scenario', '@sc:role.create'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'role-project');
      const name = uniqueName('role');
      cleanup(() => removeRole(name));

      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/rbac');
      await page.getByRole('button', { name: 'Create Role' }).click();
      const modal = page.getByRole('dialog', { name: 'Create Role' });
      await modal.getByLabel('Role Name').fill(name);
      await modal.getByLabel('Description').fill('Created by a scenario');
      await modal.getByRole('button', { name: 'Scope Type' }).click();
      await page.getByRole('option', { name: 'Project', exact: true }).click();
      await modal.getByRole('combobox', { name: 'Target' }).click();
      await page
        .getByRole('combobox', { name: 'Search options' })
        .fill(project.name);
      // Picked before the server search answers, an option moves under the pointer.
      await expect(page.getByRole('option')).toHaveCount(1, {
        timeout: 20_000,
      });
      await page.getByRole('option', { name: project.name }).click();
      await modal.getByRole('button', { name: 'OK' }).click();

      await expect(toast(page, 'Role created successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(modal).toBeHidden();
      await openList(page, name);
      await expect(rowOf(page, name)).toBeVisible();
      expect(await findRole(name)).toMatchObject({
        description: 'Created by a scenario',
        source: 'CUSTOM',
        state: 'READY',
        scopeType: 'project',
        scopeId: project.entityId,
      });
    },
  );

  test(
    'Admin can edit the name and description of a role',
    { tag: ['@scenario', '@sc:role.edit'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const role = await createRole(cleanup);
      const renamed = uniqueName('role-renamed');
      cleanup(() => removeRole(renamed));

      await loginAsAdmin(page, request);
      const drawer = await openRole(page, role.name);
      await drawer.getByRole('button', { name: 'Edit Role' }).click();
      const modal = page.getByRole('dialog', { name: 'Edit Role' });
      await modal.getByLabel('Role Name').fill(renamed);
      await modal.getByLabel('Description').fill('After');
      await modal.getByRole('button', { name: 'OK' }).click();

      await expect(toast(page, 'Role updated successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(drawer.getByText(renamed, { exact: true })).toBeVisible();
      await openList(page, renamed);
      await expect(rowOf(page, renamed)).toBeVisible();
      expect(await findRole(renamed)).toMatchObject({
        entityId: role.entityId,
        description: 'After',
      });
      expect(await findRole(role.name)).toBeUndefined();
    },
  );

  test(
    'Admin can change the permissions of a role',
    { tag: ['@scenario', '@sc:role.edit-permissions'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const role = await createRole(cleanup);

      await loginAsAdmin(page, request);
      let drawer = await openRole(page, role.name);
      await permissionBox(page, 'Folder', 'Read').check();
      await permissionBox(page, 'Folder', 'Update').check();
      await drawer.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(toast(page, 'Permissions saved successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect
        .poll(async () =>
          permissionsOf((await findRole(role.name))?.permissions.items),
        )
        .toEqual(['vfolder:READ', 'vfolder:UPDATE']);

      drawer = await openRole(page, role.name);
      await expect(permissionBox(page, 'Folder', 'Read')).toBeChecked();
      await permissionBox(page, 'Folder', 'Update').uncheck();
      await drawer.getByRole('button', { name: 'Save', exact: true }).click();
      await expect
        .poll(async () =>
          permissionsOf((await findRole(role.name))?.permissions.items),
        )
        .toEqual(['vfolder:READ']);
      await expect(permissionBox(page, 'Folder', 'Update')).not.toBeChecked();
    },
  );

  test(
    'Admin can assign a role to a user',
    { tag: ['@scenario', '@sc:role.assign'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'role-user');
      const role = await createRole(cleanup);

      await loginAsAdmin(page, request);
      const drawer = await openRole(page, role.name);
      await drawer
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Role Assignments' })
        .click();
      await drawer.getByRole('button', { name: 'Add User' }).click();
      const modal = page.getByRole('dialog', { name: 'Add User' });
      await modal.getByRole('combobox', { name: 'Users', exact: true }).click();
      const search = page.getByRole('combobox', { name: 'Search options' });
      await search.fill(user.email);
      // Picked before the server search answers, an option moves under the pointer.
      await expect(page.getByRole('option')).toHaveCount(1, {
        timeout: 20_000,
      });
      await page.getByRole('option', { name: user.email }).click();
      await page.keyboard.press('Escape');
      await expect(search).toBeHidden();
      await modal.getByRole('button', { name: 'Add', exact: true }).click();

      await expect(
        toast(page, 'Users assigned to role successfully.'),
      ).toBeVisible({ timeout: 20_000 });
      await expect(rowOf(page, user.email)).toBeVisible();
      expect((await findRole(role.name))?.users.items).toEqual([
        { userId: user.entityId },
      ]);
    },
  );

  test(
    'Admin can remove a role from a user',
    { tag: ['@scenario', '@sc:role.unassign'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const user = await createUser(cleanup, 'role-user');
      const role = await createRole(cleanup);
      await apiGql(
        `mutation ($input: RoleUserPairInput!) {
           linkRoleUser(input: $input) { roleId }
         }`,
        { input: { roleId: role.entityId, userId: user.entityId } },
      );

      await loginAsAdmin(page, request);
      const drawer = await openRole(page, role.name);
      await drawer
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Role Assignments' })
        .click();
      await clickRowAction(page, rowOf(page, user.email), 'Revoke User');
      await page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: 'Revoke the following user(s) from this role?' })
        .getByRole('button', { name: 'Revoke User' })
        .click();

      await expect(
        toast(page, 'User removed from role successfully.'),
      ).toBeVisible({ timeout: 20_000 });
      await expect(rowOf(page, user.email)).toHaveCount(0);
      expect((await findRole(role.name))?.users.items).toEqual([]);
    },
  );

  test(
    'Admin can deactivate a role and activate it again',
    { tag: ['@scenario', '@sc:role.deactivate'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const role = await createRole(cleanup);
      const confirm = (button: string) =>
        page
          .getByRole('dialog')
          .or(page.getByRole('alertdialog'))
          .filter({ hasText: role.name })
          .getByRole('button', { name: button, exact: true })
          .click();

      await loginAsAdmin(page, request);
      await openList(page, role.name);
      await clickRowAction(page, rowOf(page, role.name), 'Deactivate');
      await confirm('Deactivate');
      await expect(toast(page, 'Role deactivated successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(rowOf(page, role.name)).toHaveCount(0);
      expect(await findRole(role.name)).toMatchObject({ state: 'DELETED' });

      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      await clickRowAction(page, rowOf(page, role.name), 'Activate');
      await confirm('Activate');
      await expect(toast(page, 'Role activated successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(rowOf(page, role.name)).toHaveCount(0);
      expect(await findRole(role.name)).toMatchObject({ state: 'READY' });
      await page.getByRole('radio', { name: 'Active', exact: true }).click();
      await expect(rowOf(page, role.name)).toBeVisible();
    },
  );

  test(
    'Admin can permanently delete an inactive role',
    { tag: ['@scenario', '@sc:role.purge'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const role = await createRole(cleanup);
      await apiGql(
        `mutation ($id: UUID!) { deleteRole(id: $id) { entityId } }`,
        { id: role.entityId },
      );

      await loginAsAdmin(page, request);
      await openList(page, role.name);
      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      await clickRowAction(page, rowOf(page, role.name), 'Purge Role');
      const modal = page.getByRole('dialog', { name: 'Purge Role' });
      await modal.getByRole('textbox').fill(role.name);
      await modal.getByRole('button', { name: 'Delete', exact: true }).click();

      await expect(toast(page, 'Role permanently removed.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(rowOf(page, role.name)).toHaveCount(0);
      expect(await findRole(role.name)).toBeUndefined();
    },
  );

  test(
    'Admin can view the role presets',
    { tag: ['@scenario', '@sc:role.view-presets'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const preset = await createRolePreset(cleanup);

      await loginAsAdmin(page, request);
      await openList(page, preset.name, 'presets');
      const row = rowOf(page, preset.name);
      // The first load of the app and the list.
      await expect(row.getByRole('cell', { name: 'Domain' })).toBeVisible({
        timeout: 20_000,
      });
      await expect(
        row.getByRole('cell', { name: '1', exact: true }),
      ).toBeVisible();
      await row.getByRole('button', { name: preset.name, exact: true }).click();

      const drawer = page.getByRole('dialog', {
        name: 'RBAC Role Preset Info',
      });
      await expect(drawer).toContainText(preset.name);
      await expect(permissionBox(page, 'Folder', 'Read')).toBeChecked();
      await expect(permissionBox(page, 'Folder', 'Update')).not.toBeChecked();
      expect((await presetState(preset.entityId)).permissions).toEqual([
        'vfolder:READ',
      ]);
    },
  );

  test(
    'Admin can change the permissions of a role preset',
    {
      tag: ['@scenario', '@sc:role.edit-preset-permissions'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const preset = await createRolePreset(cleanup);
      // The preset makes a system role for this domain.
      const domain = await createDomain(cleanup, 'preset-domain');
      // Domains of other tests get a role from the preset too.
      const roleName = `${preset.name}-${domain.name}`;
      const roleOfDomain = async () =>
        (await presetState(preset.entityId)).roles.find(
          (role) => role.name === roleName,
        );
      expect(await roleOfDomain()).toEqual({
        name: roleName,
        permissions: ['vfolder:READ'],
      });

      await loginAsAdmin(page, request);
      await openList(page, preset.name, 'presets');
      await rowOf(page, preset.name)
        .getByRole('button', { name: preset.name, exact: true })
        .click();
      const drawer = page.getByRole('dialog', {
        name: 'RBAC Role Preset Info',
      });
      await expect(drawer).toContainText(
        'also changes the permissions of all system roles',
      );
      await permissionBox(page, 'Folder', 'Update').check();
      await drawer.getByRole('button', { name: 'Save', exact: true }).click();

      await expect(toast(page, 'Permissions saved successfully.')).toBeVisible({
        timeout: 20_000,
      });
      await expect(permissionBox(page, 'Folder', 'Update')).toBeChecked();
      await expect
        .poll(async () => {
          const state = await presetState(preset.entityId);
          return [state.permissions, (await roleOfDomain())?.permissions];
        })
        .toEqual([
          ['vfolder:READ', 'vfolder:UPDATE'],
          ['vfolder:READ', 'vfolder:UPDATE'],
        ]);
    },
  );
});
