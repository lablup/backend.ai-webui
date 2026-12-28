// Scenario tests of the Audit log feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import { createProject, createUser } from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo, userInfo } from '../../utils/test-util';
import { expect } from '@playwright/test';

test.describe('Audit log scenarios', { tag: ['@audit-log'] }, () => {
  test(
    'Admin can find and view the audit log of the whole cluster',
    {
      tag: ['@scenario', '@sc:audit-log.view'],
      annotation: [{ type: 'route', description: '/admin/audit-log' }],
    },
    async ({ page, request, cleanup }) => {
      const project = await createProject(cleanup, 'al');
      // A record of another target type, which the filter must hide.
      const user = await createUser(cleanup, 'al');
      await loginAsAdmin(page, request);
      // Records of other tests share the list: hold both of these on a page.
      await navigateTo(page, 'admin/audit-log?pageSize=100');
      const userRow = page.getByRole('row').filter({ hasText: user.entityId });
      await expect(userRow.first()).toBeVisible();

      await page.getByRole('button', { name: /^Target type/ }).click();
      await page.getByRole('option', { name: 'Project', exact: true }).click();

      const row = page.getByRole('row').filter({ hasText: project.entityId });
      await expect(userRow).toHaveCount(0);
      await expect(row.first()).toBeVisible();
      await expect(row.first()).toContainText(userInfo.admin.email);
      await row.first().getByRole('link').first().click();

      const drawer = page.getByRole('dialog', { name: 'Audit log detail' });
      await expect(drawer).toContainText(project.entityId);
      await expect(drawer).toContainText(userInfo.admin.email);
    },
  );
});
