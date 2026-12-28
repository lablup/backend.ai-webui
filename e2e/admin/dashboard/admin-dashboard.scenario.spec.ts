// Scenario tests of the Admin dashboard feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  createProject,
  createSession,
  createUser,
  joinProject,
  signIn,
  waitForSessionState,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/dashboard' };

const card = (page: Page, key: string) =>
  page.locator(`[data-board-item-id="${key}"]`);

type Account = { email: string; password: string };

/** The account's saved dashboards, as the server holds them. */
const savedBoards = async (account: Account) => {
  const { myAppConfigs } = await apiGql<{
    myAppConfigs: { items: { settings: { dashboard?: object } | null }[] };
  }>(
    `{ myAppConfigs(input: { names: ["userConfig"] }) { items { settings } } }`,
    undefined,
    account,
  );
  return JSON.stringify(myAppConfigs.items[0]?.settings?.dashboard ?? {});
};

test.describe(
  'Admin dashboard scenarios',
  { tag: ['@admin-dashboard'] },
  () => {
    test(
      'Admin can view the summary of all resources and sessions',
      {
        tag: ['@scenario', '@sc:admin-dashboard.view'],
        annotation: [ROUTE],
      },
      async ({ page, request, cleanup }) => {
        // A new superadmin sees the default board.
        const admin = await createUser(cleanup, 'sum', { role: 'SUPERADMIN' });
        const project = await createProject(cleanup, 'sum');
        await joinProject(project.entityId, [admin.entityId]);
        const session = await createSession(cleanup, project.entityId, 'sum', {
          userId: admin.entityId,
        });
        await waitForSessionState(session.entityId, 'RUNNING');

        await signIn(page, request, admin);
        await navigateTo(page, 'admin/dashboard');

        await expect(card(page, 'activeAgents')).toBeVisible();
        // Every project is counted, so at least this test's session runs.
        await expect(
          card(page, 'projectSessionStatus').getByRole('button', {
            name: /^Running [1-9]/,
          }),
        ).toBeVisible();
        // The resources of the agents, beside the sessions.
        for (const heading of [
          'Agent Statistics',
          'Total Resources in Resource Group',
        ]) {
          await expect(
            page.getByRole('heading', { name: heading, exact: true }),
          ).toBeVisible();
        }
      },
    );

    test(
      'Admin can add dashboard panels and revert them',
      {
        tag: ['@scenario', '@sc:admin-dashboard.edit-panels'],
        annotation: [ROUTE],
      },
      async ({ page, request, cleanup }) => {
        const admin = await createUser(cleanup, 'edit', { role: 'SUPERADMIN' });
        await signIn(page, request, admin);
        await navigateTo(page, 'admin/dashboard');

        await page.getByTestId('dashboard-edit-toggle').click();
        const extra = page.getByRole('checkbox', {
          name: 'Container Registries',
        });
        await expect(extra).not.toBeChecked();
        await extra.click();
        await expect(card(page, 'containerRegistries')).toBeVisible();
        await expect
          .poll(() => savedBoards(admin))
          .toContain('"key":"containerRegistries"');

        await page.getByTestId('dashboard-reset-layout').click();
        await page.getByRole('button', { name: 'Confirm' }).click();
        await expect(card(page, 'containerRegistries')).toHaveCount(0);
        await expect
          .poll(() => savedBoards(admin))
          .not.toContain('"key":"containerRegistries"');
      },
    );
  },
);
