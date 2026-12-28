// Scenario tests of the Project member feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  createProjectWithAdmin,
  createUser,
  joinProject,
  signIn,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** Picks a property in the search filter and applies `value` to it. */
const search = async (page: Page, property: string, value: string) => {
  await page.getByRole('combobox', { name: 'Search filters' }).click();
  await page.getByRole('option', { name: property, exact: true }).click();
  await page.getByRole('textbox', { name: 'Value', exact: true }).fill(value);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await page.keyboard.press('Escape');
};

test.describe('Project member scenarios', { tag: ['@project-member'] }, () => {
  test(
    'A project admin can find members and view inactive ones',
    {
      tag: ['@scenario', '@sc:project-member.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/users' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const { admin, project } = await createProjectWithAdmin(cleanup, 'mem');
      const active = await createUser(cleanup, 'mem-active');
      const inactive = await createUser(cleanup, 'mem-inactive');
      await joinProject(project.entityId, [active.entityId, inactive.entityId]);
      await apiGql(
        `mutation ($id: UUID!) {
           updateUser(id: $id, input: { isActive: false }) { entityId }
         }`,
        { id: inactive.entityId },
      );

      await signIn(page, request, admin);
      await navigateTo(page, `project/${project.name}/admin/users`);
      await expect(rowOf(page, active.email)).toBeVisible();
      await expect(rowOf(page, admin.email)).toBeVisible();
      await expect(rowOf(page, inactive.email)).toHaveCount(0);

      await search(page, 'Email', active.email);
      await expect(rowOf(page, active.email)).toBeVisible();
      await expect(rowOf(page, admin.email)).toHaveCount(0);

      await page.getByRole('button', { name: /^Remove / }).click();
      await page.getByRole('radio', { name: 'Inactive' }).click();
      await expect(rowOf(page, inactive.email)).toBeVisible();
      await expect(rowOf(page, active.email)).toHaveCount(0);
    },
  );
});
