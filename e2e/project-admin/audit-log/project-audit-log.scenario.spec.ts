// Scenario tests of the Project audit log feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import {
  createProjectWithAdmin,
  createSession,
  myUserId,
  signIn,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import { expect } from '@playwright/test';

test.describe(
  'Project audit log scenarios',
  { tag: ['@project-audit-log'] },
  () => {
    test(
      'A project admin can find and view the audit log of the project',
      {
        tag: ['@scenario', '@sc:project-audit-log.view'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/audit-log',
          },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project } = await createProjectWithAdmin(cleanup, 'pal');
        const session = await createSession(cleanup, project.entityId, 'pal', {
          userId: admin.entityId,
        });
        await signIn(page, request, admin);
        await navigateTo(page, `project/${project.name}/admin/audit-log`);

        // The project's own record, which the filter must hide.
        const projectRow = page
          .getByRole('row')
          .filter({ hasText: project.entityId });
        await expect(projectRow.first()).toBeVisible();

        // Narrow the records to sessions.
        await page.getByRole('button', { name: /^Target type/ }).click();
        await page
          .getByRole('option', { name: 'Session', exact: true })
          .click();

        const row = page.getByRole('row').filter({ hasText: session.name });
        await expect(projectRow).toHaveCount(0);
        await expect(row.first()).toBeVisible();
        // A project admin sees an actor outside the project by id.
        const actor = await myUserId();
        await expect(row.first()).toContainText(actor);
        await row.first().getByRole('link').first().click();

        const drawer = page.getByRole('dialog', { name: 'Audit log detail' });
        await expect(drawer).toContainText(session.name);
        await expect(drawer).toContainText(actor);
      },
    );
  },
);
