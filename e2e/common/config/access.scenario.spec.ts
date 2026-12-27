// Scenario tests of the Access feature (rules: e2e/README.md).
import {
  forbiddenPageHeading,
  getSideNavItem,
  loginAsAdmin,
  loginAsDomainAdmin,
  loginAsUser,
  modifyConfigToml,
  notFoundPageHeading,
  userInfo,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, test } from '@playwright/test';
import { randomUUID } from 'crypto';

test.describe('Access scenarios', { tag: ['@access'] }, () => {
  test(
    'A user without permission is blocked from an admin address',
    {
      tag: ['@scenario', '@sc:access.user-to-admin'],
      annotation: { type: 'route', description: '/admin/users' },
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);

      await page.goto(`${webuiEndpoint}/admin/users`);

      await expect(forbiddenPageHeading(page)).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('table')).toHaveCount(0);
    },
  );

  test(
    'A project member is blocked from a project settings address',
    {
      tag: ['@scenario', '@sc:access.user-to-project-admin'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/admin/users',
      },
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      // The member can open the project itself.
      await page.goto(`${webuiEndpoint}/project/default/dashboard`);
      await expect(getSideNavItem(page, 'Dashboard')).toBeVisible();
      await expect(getSideNavItem(page, 'Project Settings')).toHaveCount(0);

      await page.goto(`${webuiEndpoint}/project/default/admin/users`);

      await expect(forbiddenPageHeading(page)).toBeVisible();
      await expect(page.getByRole('table')).toHaveCount(0);
    },
  );

  test(
    'A domain admin is blocked from admin screens outside their permission',
    {
      tag: ['@scenario', '@sc:access.domain-admin-limits'],
      annotation: { type: 'route', description: '/admin/dashboard' },
    },
    async ({ page, request }) => {
      await loginAsDomainAdmin(page, request);
      // The admin screen inside the permission opens. The list is narrowed to
      // the account, which the first page need not hold.
      const filter = JSON.stringify({
        email: { equals: userInfo.domainAdmin.email },
      });
      await page.goto(
        `${webuiEndpoint}/admin/users?${new URLSearchParams({ filter })}`,
      );
      await expect(
        page.getByRole('table').getByText(userInfo.domainAdmin.email),
      ).toBeVisible();

      for (const path of ['/admin/dashboard', '/admin/environment']) {
        await page.goto(`${webuiEndpoint}${path}`);
        await expect(forbiddenPageHeading(page)).toBeVisible();
        await expect(page.getByRole('table')).toHaveCount(0);
      }
    },
  );

  test(
    'A user sees a guidance screen at an address that does not exist',
    {
      tag: ['@scenario', '@sc:access.not-found'],
      annotation: { type: 'route', description: '/error' },
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      const path = `/e2e-missing-${randomUUID().slice(0, 8)}`;

      await page.goto(`${webuiEndpoint}${path}`);

      await expect(notFoundPageHeading(page)).toBeVisible();
      await expect(
        page.getByText(
          'Sorry, the page you are looking for could not be found.',
        ),
      ).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
    },
  );

  test(
    'A user sees guidance at the address of a project that does not exist',
    {
      tag: ['@scenario', '@sc:access.unknown-project'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      const project = `e2e-no-project-${randomUUID().slice(0, 8)}`;

      await page.goto(`${webuiEndpoint}/project/${project}/dashboard`);

      await expect(
        page.getByRole('heading', {
          name: `Project ‘${project}’ was not found or you don’t have access to it.`,
        }),
      ).toBeVisible();
      // The way out it offers leads to a project of the user's own.
      await page.getByRole('button', { name: /^Go to / }).click();
      await expect(page).toHaveURL(/\/project\/[^/]+\/session/);
      await expect(page).not.toHaveURL(new RegExp(project));
    },
  );

  test(
    'A user can return to the first screen from the error screen',
    {
      tag: ['@scenario', '@sc:access.error-page'],
      annotation: [
        { type: 'route', description: '/error' },
        { type: 'route', description: '/project/:projectName/dashboard' },
      ],
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      await page.goto(`${webuiEndpoint}/error`);
      await expect(notFoundPageHeading(page)).toBeVisible();

      await page.getByRole('button', { name: /^Go back to the / }).click();

      await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/);
      await expect(notFoundPageHeading(page)).toHaveCount(0);
    },
  );

  test(
    'A user opening an old address is moved to the new screen',
    {
      tag: ['@scenario', '@sc:access.legacy-url'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/admin/dashboard' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      const moved: [string, RegExp][] = [
        ['/session', /\/project\/[^/]+\/session$/],
        ['/data', /\/project\/[^/]+\/data$/],
        ['/start', /\/project\/[^/]+\/dashboard$/],
        ['/credential', /\/admin\/users$/],
        ['/environment', /\/admin\/environment$/],
      ];

      for (const [from, to] of moved) {
        await page.goto(`${webuiEndpoint}${from}`);
        await expect(page).toHaveURL(to);
        // The menu of the new screen is the current one.
        await expect(
          page
            .getByRole('navigation', { name: 'Side navigation' })
            .locator('[aria-current="page"]'),
        ).toHaveAttribute('href', new RegExp(to.source.replace('$', '')));
      }
    },
  );

  test(
    'A user sees blocked menus hidden and inactive menus marked',
    {
      tag: ['@scenario', '@sc:access.menu-blocklist', '@mock'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request }) => {
      // The stack's config.toml is shared, so only this browser's answer is
      // changed.
      await modifyConfigToml(page, request, {
        menu: { blocklist: 'statistics', inactivelist: 'data' },
      });
      await loginAsUser(page, request);
      await page.goto(`${webuiEndpoint}/project/default/dashboard`);

      await expect(getSideNavItem(page, 'Chat')).toBeEnabled();
      await expect(getSideNavItem(page, 'Data')).toBeDisabled();
      await expect(getSideNavItem(page, 'Statistics')).toHaveCount(0);
      await page.goto(`${webuiEndpoint}/project/default/statistics`);
      await expect(notFoundPageHeading(page)).toBeVisible();
    },
  );
});
