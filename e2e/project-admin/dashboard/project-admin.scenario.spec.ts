// Scenario tests of the Project admin feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  createProjectWithAdmin,
  createSession,
  signIn,
  waitForSessionState,
} from '../../utils/scenario-project';
import { getSideNavItem, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const card = (page: Page, key: string) =>
  page.locator(`[data-board-item-id="${key}"]`);

type Account = { email: string; password: string };

/** The account's saved project admin dashboard, as the server holds it. */
const savedBoards = async (account: Account) => {
  const { myAppConfigs } = await apiGql<{
    myAppConfigs: {
      items: { name: string; settings: { dashboard?: object } | null }[];
    };
  }>(
    `{ myAppConfigs(input: { names: ["userConfig"] }) { items { name settings } } }`,
    undefined,
    account,
  );
  return JSON.stringify(myAppConfigs.items[0]?.settings?.dashboard ?? {});
};

test.describe('Project admin scenarios', { tag: ['@project-admin'] }, () => {
  test(
    'A project admin can enter the project settings from the menu',
    {
      tag: ['@scenario', '@sc:project-admin.enter'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/project/:projectName/admin/dashboard' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const { admin, project } = await createProjectWithAdmin(cleanup, 'enter');
      await signIn(page, request, admin);
      await navigateTo(page, `project/${project.name}/dashboard`);

      await getSideNavItem(page, 'Project Settings').click();

      await expect(page).toHaveURL(
        new RegExp(`/project/${project.name}/admin/dashboard`),
      );
      for (const item of ['Users', 'Sessions', 'Deployments', 'Audit Log']) {
        // The menu icons are part of the accessible names.
        await expect(
          getSideNavItem(page, new RegExp(`${item}$`)),
        ).toBeVisible();
      }
    },
  );

  test(
    'A project admin can view and edit the project dashboard',
    {
      tag: ['@scenario', '@sc:project-admin.view-dashboard'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/dashboard' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const { admin, project } = await createProjectWithAdmin(cleanup, 'board');
      const session = await createSession(cleanup, project.entityId, 'board', {
        userId: admin.entityId,
      });
      await waitForSessionState(session.entityId, 'RUNNING');
      await signIn(page, request, admin);
      await navigateTo(page, `project/${project.name}/admin/dashboard`);

      // The project's own session and member.
      await expect(
        card(page, 'projectSessionStatus').getByRole('button', {
          name: 'Running 1',
        }),
      ).toBeVisible();
      await expect(card(page, 'projectUsers')).toContainText(
        /Active\s*1\s*Inactive\s*0\s*Admins\s*1/,
      );

      // Taking a card off the board is kept for this account.
      await page.getByTestId('dashboard-edit-toggle').click();
      const audit = page.getByRole('checkbox', { name: 'Audit Log' });
      await expect(audit).toBeChecked();
      await audit.click();
      await expect(card(page, 'projectAuditLog')).toHaveCount(0);
      // The saved board holds the cards left on it, and not the removed one.
      await expect
        .poll(() => savedBoards(admin))
        .toContain('"key":"projectUsers"');
      expect(await savedBoards(admin)).not.toContain('"key":"projectAuditLog"');

      await page.getByTestId('dashboard-reset-layout').click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(card(page, 'projectAuditLog')).toBeVisible();
      await expect
        .poll(() => savedBoards(admin))
        .toContain('"key":"projectAuditLog"');
    },
  );
});
