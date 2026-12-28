// Scenario tests of the Admin feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { createUser, signIn } from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const openUserMenu = (page: Page) =>
  page.getByTestId('user-dropdown-button').click();

test.describe('Admin scenarios', { tag: ['@admin'] }, () => {
  test(
    'Admin can switch between the user console and the admin console',
    {
      tag: ['@scenario', '@sc:admin.switch-console'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/admin/dashboard' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project/default/dashboard');

      await openUserMenu(page);
      await page
        .getByRole('menuitem', { name: 'Switch to Admin Console' })
        .click();
      await expect(page).toHaveURL(/\/admin\//);
      await expect(page.getByRole('main')).toBeVisible();

      await openUserMenu(page);
      await page
        .getByRole('menuitem', { name: 'Switch to User Console' })
        .click();
      await expect(page).toHaveURL(/\/project\/default\//);
    },
  );

  test(
    'Admin can view and close the first visit tour',
    {
      tag: ['@scenario', '@sc:admin.first-visit-tour'],
      annotation: [{ type: 'route', description: '/admin/dashboard' }],
    },
    async ({ page, request, cleanup }) => {
      // A new superadmin, so that no account loses or gains its tour state.
      const admin = await createUser(cleanup, 'tour', { role: 'SUPERADMIN' });
      // The login helper marks the tour as seen unless a value is there.
      await page.addInitScript(() => {
        const key =
          'backendaiwebui.settings.user.has_opened_tour_back_to_user_view';
        if (localStorage.getItem(key) === null) {
          localStorage.setItem(key, 'false');
        }
      });
      await signIn(page, request, admin);
      await navigateTo(page, 'admin/dashboard');

      const intro = page.getByRole('dialog', {
        name: 'The superadmin view has changed',
      });
      await expect(intro).toContainText('Switch to User Console');
      await intro.getByRole('button', { name: 'Next' }).click();
      const step = page.getByRole('dialog', {
        name: 'Switching to the user view',
      });
      await expect(step).toBeVisible();
      await step.getByRole('button', { name: /^(Done|Finish|Close)$/ }).click();
      await expect(step).toBeHidden();

      // The account keeps it, so it does not come back.
      await expect
        .poll(async () => {
          const { myAppConfigs } = await apiGql<{
            myAppConfigs: { items: { settings: unknown }[] };
          }>(
            `{ myAppConfigs(input: { names: ["userConfig"] }) { items { settings } } }`,
            undefined,
            admin,
          );
          return JSON.stringify(myAppConfigs.items[0]?.settings);
        })
        .toContain('"has_opened_tour_back_to_user_view":true');
      await page.reload();
      await expect(page.getByTestId('user-dropdown-button')).toBeVisible();
      await expect(intro).toHaveCount(0);
    },
  );
});
