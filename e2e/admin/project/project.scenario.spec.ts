// Scenario tests of the Project feature (rules: e2e/README.md).
import {
  createProject,
  createResourcePolicy,
  createUser,
  findProject,
  openList,
  removeProject,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const PROJECTS = { type: 'route', description: '/admin/project' };

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const projectsNamed = (
  page: Page,
  name: string,
  status: 'active' | 'inactive' = 'active',
) =>
  openList(page, 'admin/project', {
    status,
    filter: { name: { iContains: name } },
  });

const confirmFor = (page: Page, name: string, button: string) =>
  page
    .getByRole('dialog')
    .or(page.getByRole('alertdialog'))
    .filter({ hasText: name })
    .getByRole('button', { name: button, exact: true })
    .click();

/** The users who hold an admin role of the project. */
async function adminsOf(projectId: string) {
  const { adminRoles } = await apiGql<{
    adminRoles: { items: { users: { items: { userId: string }[] } }[] };
  }>(
    `query ($filter: AdminRoleFilter) {
       adminRoles(filter: $filter, limit: 50) {
         items { users(limit: 100) { items { userId } } }
       }
     }`,
    {
      filter: {
        scopeType: { iEquals: 'project' },
        scopeId: { equals: projectId },
        permissions: { some: { entityType: { iEquals: 'scope_admin' } } },
      },
    },
  );
  return adminRoles.items.flatMap((role) =>
    role.users.items.map((assignment) => assignment.userId),
  );
}

const memberIds = async (name: string) =>
  (await findProject(name)).users.items.map((user) => user.entityId);

test.describe('Project scenarios', { tag: ['@project'] }, () => {
  test(
    'Admin can create a project',
    { tag: ['@scenario', '@sc:project.create'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const name = uniqueName('project');
      cleanup(() => removeProject(name));

      await loginAsAdmin(page, request);
      await projectsNamed(page, name);
      await page.getByRole('button', { name: 'Create Project' }).click();
      const dialog = page.getByRole('dialog', { name: 'Create Project' });
      await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
      await dialog
        .getByRole('textbox', { name: 'Description' })
        .fill('E2E scenario project');
      await dialog.getByRole('button', { name: 'OK' }).click();
      await expect(dialog).toBeHidden();

      await expect(rowOf(page, name)).toContainText('E2E scenario project');
      expect(await findProject(name)).toMatchObject({
        description: 'E2E scenario project',
        state: 'READY',
      });
    },
  );

  test(
    'Admin can edit a project',
    { tag: ['@scenario', '@sc:project.edit'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'edit');
      const name = uniqueName('renamed');
      cleanup(() => removeProject(name));

      await loginAsAdmin(page, request);
      await projectsNamed(page, project.name);
      await clickRowAction(page, rowOf(page, project.name), 'Edit');
      const dialog = page.getByRole('dialog', { name: 'Update Project' });
      await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
      await dialog
        .getByRole('textbox', { name: 'Description' })
        .fill('E2E edited');
      await dialog.getByRole('button', { name: 'OK' }).click();
      await expect(dialog).toBeHidden();

      await projectsNamed(page, name);
      await expect(rowOf(page, name)).toContainText('E2E edited');
      expect(await findProject(name)).toMatchObject({
        entityId: project.entityId,
        description: 'E2E edited',
      });
    },
  );

  test(
    'Admin can change the resource policy of several projects at once',
    { tag: ['@scenario', '@sc:project.edit-bulk'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const policy = await createResourcePolicy(cleanup, 'projects');
      const tag = `pb${Date.now().toString(36)}`;
      const projects = [
        await createProject(cleanup, `${tag}a`),
        await createProject(cleanup, `${tag}b`),
      ];

      await loginAsAdmin(page, request);
      await projectsNamed(page, tag);
      for (const { name } of projects) {
        await rowOf(page, name).getByRole('checkbox').click();
      }
      await page.getByRole('button', { name: 'Bulk Edit' }).click();
      const dialog = page.getByRole('dialog', {
        name: 'Update Multiple Projects',
      });
      await dialog
        .getByRole('button', { name: /^Project Resource Policy/ })
        .click();
      await page.getByRole('option', { name: policy.name }).click();
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();

      for (const { name } of projects) {
        await expect(rowOf(page, name)).toContainText(policy.name);
        expect(await findProject(name)).toMatchObject({
          resourcePolicyId: policy.entityId,
        });
      }
    },
  );

  test(
    'Admin can add and remove project members',
    { tag: ['@scenario', '@sc:project.edit-members'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'members');
      const user = await createUser(cleanup, 'member');

      await loginAsAdmin(page, request);
      await projectsNamed(page, project.name);
      await clickRowAction(page, rowOf(page, project.name), 'Members');
      const members = page.getByRole('dialog', {
        name: `Manage members: ${project.name}`,
      });
      await members.getByRole('button', { name: 'Add members' }).click();
      const add = page.getByRole('dialog', { name: 'Add members' });
      await add
        .getByRole('combobox', { name: 'Search and select users' })
        .click();
      await page.keyboard.type(user.email);
      await page.getByRole('option', { name: user.email }).click();
      await page.keyboard.press('Escape');
      await add.getByRole('button', { name: 'Add', exact: true }).click();
      await expect(add).toBeHidden();

      await expect(rowOf(page, user.email)).toBeVisible();
      expect(await memberIds(project.name)).toContain(user.entityId);

      await rowOf(page, user.email)
        .getByRole('button', { name: 'Remove member' })
        .click();
      await page
        .getByRole('dialog', { name: 'Remove member', exact: true })
        .getByRole('button', { name: 'Remove member' })
        .click();
      await expect(rowOf(page, user.email)).toHaveCount(0);
      expect(await memberIds(project.name)).not.toContain(user.entityId);
    },
  );

  test(
    'Admin can grant and revoke the project admin role',
    { tag: ['@scenario', '@sc:project.set-admin'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'admins');
      const user = await createUser(cleanup, 'padmin');

      await loginAsAdmin(page, request);
      await projectsNamed(page, project.name);
      await clickRowAction(
        page,
        rowOf(page, project.name),
        'Set Project Admin',
      );
      const dialog = page.getByRole('dialog', { name: /Set Project Admin/ });
      await dialog.getByRole('combobox', { name: 'Select Users' }).click();
      await page.keyboard.type(user.email);
      await page.getByRole('option').filter({ hasText: user.email }).click();
      await page.keyboard.press('Tab');
      await dialog.getByRole('button', { name: 'Add', exact: true }).click();

      const assigned = dialog.getByRole('row').filter({ hasText: user.email });
      await expect(assigned).toBeVisible();
      expect(await adminsOf(project.entityId)).toContain(user.entityId);

      await assigned.getByRole('button').last().click();
      await expect(assigned).toHaveCount(0);
      expect(await adminsOf(project.entityId)).not.toContain(user.entityId);
    },
  );

  test(
    'Admin can deactivate a project and activate it again',
    { tag: ['@scenario', '@sc:project.deactivate'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'deactivate');

      await loginAsAdmin(page, request);
      await projectsNamed(page, project.name);
      await clickRowAction(page, rowOf(page, project.name), 'Deactivate');
      await confirmFor(page, project.name, 'Deactivate');
      await expect(rowOf(page, project.name)).toBeHidden();
      expect(await findProject(project.name)).toMatchObject({
        state: 'DELETED',
      });

      await page.getByRole('radio', { name: 'Inactive', exact: true }).click();
      await clickRowAction(page, rowOf(page, project.name), 'Activate');
      await confirmFor(page, project.name, 'Activate');
      await expect(rowOf(page, project.name)).toBeHidden();
      expect(await findProject(project.name)).toMatchObject({
        state: 'READY',
      });
      await page.getByRole('radio', { name: 'Active', exact: true }).click();
      await expect(rowOf(page, project.name)).toBeVisible();
    },
  );

  test(
    'Admin can permanently delete an inactive project',
    { tag: ['@scenario', '@sc:project.purge'], annotation: PROJECTS },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'purge');
      await apiGql(
        `mutation ($id: UUID!) { deleteProject(id: $id) { state } }`,
        { id: project.entityId },
      );

      await loginAsAdmin(page, request);
      await projectsNamed(page, project.name, 'inactive');
      await clickRowAction(page, rowOf(page, project.name), 'Purge');
      const dialog = page.getByRole('dialog', { name: 'Purge Project' });
      await dialog.getByRole('textbox').fill(project.name);
      await dialog.getByRole('button', { name: 'Purge', exact: true }).click();

      await expect(rowOf(page, project.name)).toBeHidden({ timeout: 30_000 });
      await expect
        .poll(() => findProject(project.name), { timeout: 30_000 })
        .toBeUndefined();
    },
  );
});
