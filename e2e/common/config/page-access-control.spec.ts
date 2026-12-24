// spec: e2e/401-404-Page-Handling-Test-Plan.md
// Tests for 401/404 page handling, blocklist, and inactiveList configurations.
// `modifyConfigToml` / `modifyThemeJson` only route this page's requests, so
// the tests share no state and run in parallel.
import {
  forbiddenPageHeading,
  getSideNavItem,
  loginAsAdmin,
  loginAsUser,
  modifyConfigToml,
  modifyThemeJson,
  notFoundPageHeading,
  webuiEndpoint,
} from '../../utils/test-util';
import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

/**
 * A superadmin lands on the admin pages (#10552), whose sider has no Dashboard
 * item, so the menu tests boot at `/session`, a shim to the project scope.
 */
const USER_SCOPE_PATH = 'session';

/** The first check after a login that boots at a path also waits for the boot. */
const BOOT_TIMEOUT = 30_000;

async function expectUserScope(page: Page) {
  await expect(page).toHaveURL(/\/project\/[^/]+\/session/, {
    timeout: BOOT_TIMEOUT,
  });
  await expect(
    page.getByRole('navigation', { name: 'Side navigation' }),
  ).toBeVisible({ timeout: BOOT_TIMEOUT });
}

/** The current project, read from a `/project/<name>/…` URL. */
function projectNameOf(page: Page): string {
  const name = new URL(page.url()).pathname.match(/^\/project\/([^/]+)\//)?.[1];
  expect(name).toBeTruthy();
  return name as string;
}

/**
 * The project dashboard (menu key `dashboard`) and its legacy shim. Not
 * `/admin/dashboard` or `/project/<name>/admin/dashboard`: those are the
 * separate `admin-dashboard` menu key (#10595).
 */
const PROJECT_DASHBOARD_PATH = /^\/(?:project\/[^/]+\/)?dashboard\/?$/;

async function expectRootSkipsDashboard(page: Page) {
  await page.goto(`${webuiEndpoint}/`);
  await page.waitForURL((url) => !url.pathname.endsWith('/'));
  expect(new URL(page.url()).pathname).not.toMatch(PROJECT_DASHBOARD_PATH);
}

/** Two animation frames: enough for a router update to commit its render. */
async function settleFrames(page: Page) {
  await page.evaluate(async () => {
    for (let frame = 0; frame < 2; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  });
}

/**
 * Opens `path` through the router (the same guard as a typed URL) without
 * rebooting the app; config.toml changes still need a real load.
 */
async function openInApp(page: Page, path: string) {
  await page.evaluate((target) => {
    window.history.pushState(null, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, `/${path}`);
  await settleFrames(page);
}

async function clearLogoHref(page: Page, request: APIRequestContext) {
  await modifyThemeJson(page, request, {
    branding: { logo: { href: undefined } },
  });
}

test.describe(
  'Page Access Control - Config-Based Menu Management',
  { tag: ['@critical', '@config', '@functional'] },
  () => {
    test(
      'Superadmin sees 404 page when accessing blocklisted pages directly',
      { tag: ['@config', '@404'] },
      async ({ page, request }) => {
        await modifyConfigToml(page, request, {
          menu: { blocklist: 'statistics,session', inactivelist: '' },
        });

        // The guard 404s the blocklisted page at the legacy URL itself; no
        // redirect happens, so the URL stays /session.
        await loginAsAdmin(page, request, { path: 'session' });
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: BOOT_TIMEOUT,
        });
        await expect(getSideNavItem(page, 'Statistics')).toBeHidden();
        await expect(getSideNavItem(page, 'Sessions')).toBeHidden();

        // Resolve the project through a non-blocked shim, then enter the
        // canonical session URL directly: the guard must 404 it too.
        await openInApp(page, 'dashboard');
        await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/, {
          timeout: 15_000,
        });
        const projectName = projectNameOf(page);
        await page.goto(`${webuiEndpoint}/project/${projectName}/session`);
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });

        // /job is a legacy alias for sessions.
        await openInApp(page, 'job');
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });
      },
    );

    test(
      'Superadmin sees pages in inactiveList as disabled in menu but can still open them',
      { tag: ['@config', '@inactiveList', '@redirect'] },
      async ({ page, request }) => {
        await modifyConfigToml(page, request, {
          menu: { blocklist: '', inactivelist: 'dashboard' },
        });

        await test.step('superadmin still lands on the admin pages', async () => {
          // inactiveList only disables menu items; it does not redirect.
          await loginAsAdmin(page, request);
          await page.waitForURL((url) => !url.pathname.endsWith('/'));
          await expect(page).toHaveURL(/\/admin\//);
        });

        const dashboardMenuItem = getSideNavItem(page, 'Dashboard');
        await test.step('Dashboard is disabled and clicking it does nothing', async () => {
          await openInApp(page, USER_SCOPE_PATH);
          await expectUserScope(page);
          await expect(dashboardMenuItem).toBeVisible();
          await expect(dashboardMenuItem).toBeDisabled();
          const currentUrl = page.url();
          await dashboardMenuItem.click({ force: true });
          await expect(page).toHaveURL(currentUrl);
        });

        await test.step('the inactive page still opens by URL', async () => {
          // Wait for real dashboard content: a missing 404 heading alone
          // would pass before the route resolves.
          await openInApp(page, 'dashboard');
          await expect(page.getByText('Start Interactive Session')).toBeVisible(
            { timeout: 15_000 },
          );
          await expect(
            page.getByTestId('webui-breadcrumb').getByText('Dashboard'),
          ).toBeVisible({ timeout: 15_000 });
          await expect(notFoundPageHeading(page)).toBeHidden();
        });
      },
    );
  },
);

test.describe(
  'Page Access Control - Permission-Based Access (401 Page)',
  { tag: ['@critical', '@config', '@functional'] },
  () => {
    test(
      'Regular user sees 401 page when accessing admin/superadmin pages',
      { tag: ['@401', '@permission'] },
      async ({ page, request }) => {
        // Legacy URL; the shim replace-redirects to the canonical /admin/users.
        await loginAsUser(page, request, { path: 'credential' });
        await expect(forbiddenPageHeading(page)).toBeVisible({
          timeout: BOOT_TIMEOUT,
        });
        await expect(
          page.getByText("You don't have permission to access this page."),
        ).toBeVisible();

        // The canonical admin URL entered directly is forbidden as well.
        await expect(page).toHaveURL(/\/admin\/users/, { timeout: 15_000 });
        await page.goto(`${webuiEndpoint}/admin/users`);
        await expect(forbiddenPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });

        const goBackButton = page.getByRole('button', {
          name: /Go Back to|Go back to/,
        });
        await expect(goBackButton).toBeVisible();
        await goBackButton.click();
        await expect(forbiddenPageHeading(page)).toBeHidden();

        // The regular e2e user has no project-admin role in its own project.
        await expect(page).toHaveURL(/\/project\/[^/]+\//, {
          timeout: 15_000,
        });
        const projectName = projectNameOf(page);
        await openInApp(page, `project/${projectName}/admin/users`);
        await expect(forbiddenPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });

        for (const path of ['environment', 'agent', 'settings']) {
          await openInApp(page, path);
          await expect(forbiddenPageHeading(page)).toBeVisible({
            timeout: 15_000,
          });
        }
      },
    );

    test(
      'Superadmin can see and open the Scheduler page',
      { tag: ['@401', '@permission', '@regression'] },
      async ({ page, request }) => {
        await loginAsAdmin(page, request, { path: 'admin/users' });
        const schedulerMenuItem = getSideNavItem(page, 'Scheduler');
        await expect(schedulerMenuItem).toBeVisible({ timeout: BOOT_TIMEOUT });
        await schedulerMenuItem.click();
        await expect(page).toHaveURL(/\/admin\/scheduler/, {
          timeout: 15_000,
        });
        // The Fair Share tab plus its first step prove the page body rendered
        const fairShareTab = page
          .getByRole('navigation', { name: 'Tabs' })
          .getByRole('button', { name: 'Fair Share Setting' });
        const resourceGroupStep = page.getByRole('button', {
          name: 'Go to step 1: Resource Group',
        });
        await expect(fairShareTab).toBeVisible({ timeout: 15_000 });
        await expect(resourceGroupStep).toBeVisible({ timeout: 15_000 });
        await expect(forbiddenPageHeading(page)).toBeHidden();

        // Entering the canonical URL directly opens it as well
        await page.goto(`${webuiEndpoint}/admin/scheduler`);
        await expect(fairShareTab).toBeVisible({ timeout: 15_000 });
        await expect(resourceGroupStep).toBeVisible({ timeout: 15_000 });
        await expect(forbiddenPageHeading(page)).toBeHidden();
      },
    );

    test(
      'Superadmin user can access all pages without 401 error',
      { tag: ['@401', '@permission'] },
      async ({ page, request }) => {
        // The breadcrumb is hidden on route-error screens, so its presence
        // proves a real page rendered, not just a not-yet-shown 401.
        const breadcrumb = page.getByTestId('webui-breadcrumb');
        const pages: Array<[string, RegExp]> = [
          ['credential', /\/admin\/users/],
          ['environment', /\/admin\/environment/],
          ['agent', /\/admin\/agent/],
          ['settings', /\/admin\/system-settings\?tab=configurations/],
          ['maintenance', /\/admin\/maintenance/],
        ];
        for (const [index, [path, canonical]] of pages.entries()) {
          if (index === 0) {
            await loginAsAdmin(page, request, { path });
          } else {
            await openInApp(page, path);
          }
          await expect(page).toHaveURL(canonical, { timeout: BOOT_TIMEOUT });
          // The shim's redirect renders the target route a frame later.
          await settleFrames(page);
          await expect(breadcrumb).toBeVisible({ timeout: 15_000 });
          await expect(forbiddenPageHeading(page)).toBeHidden();
        }
      },
    );
  },
);

test.describe(
  'Page Access Control - Not Found Page (404)',
  { tag: ['@critical', '@config', '@functional'] },
  () => {
    test(
      'User sees 404 page when accessing non-existent routes',
      { tag: ['@404'] },
      async ({ page, request }) => {
        await loginAsAdmin(page, request, { path: 'nonexistent' });
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: BOOT_TIMEOUT,
        });
        await expect(
          page.getByText(
            'Sorry, the page you are looking for could not be found.',
          ),
        ).toBeVisible();

        const goBackButton = page.getByRole('button', {
          name: /Go Back to|Go back to/,
        });
        await expect(goBackButton).toBeVisible();
        await goBackButton.click();
        await expect(notFoundPageHeading(page)).toBeHidden();

        for (const path of ['invalid-page', 'random-route-123']) {
          await openInApp(page, path);
          await expect(notFoundPageHeading(page)).toBeVisible({
            timeout: 15_000,
          });
        }
      },
    );

    test(
      'User sees 404 page when accessing a blocklisted project-admin page',
      { tag: ['@404', '@blocklist', '@project-admin'] },
      async ({ page, request }) => {
        // Blocklist keys stay the legacy menu keys (FR-3383).
        await modifyConfigToml(page, request, {
          menu: { blocklist: 'project-admin-users', inactivelist: '' },
        });

        // A superadmin has project-admin access everywhere, so a 404 here
        // proves the blocklist, not a missing permission.
        await loginAsAdmin(page, request, { path: 'dashboard' });
        await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/, {
          timeout: BOOT_TIMEOUT,
        });
        const projectName = projectNameOf(page);

        await openInApp(page, `project/${projectName}/admin/users`);
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });
        await expect(forbiddenPageHeading(page)).toBeHidden();

        await openInApp(page, 'project-admin-users');
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: 15_000,
        });
      },
    );
  },
);

test.describe(
  'Page Access Control - Root Redirect with Configuration',
  { tag: ['@critical', '@config', '@functional'] },
  () => {
    test(
      'User sees 404 for a blocklisted dashboard and is redirected from root to the first available page',
      { tag: ['@404', '@redirect', '@blocklist'] },
      async ({ page, request }) => {
        // Root redirect skips blocked pages since FR-3279.
        await modifyConfigToml(page, request, {
          menu: { blocklist: 'dashboard', inactivelist: '' },
        });
        await clearLogoHref(page, request);

        await test.step('the blocklisted dashboard shows 404, not 401', async () => {
          await loginAsAdmin(page, request, { path: 'dashboard' });
          await expect(notFoundPageHeading(page)).toBeVisible({
            timeout: BOOT_TIMEOUT,
          });
          await expect(forbiddenPageHeading(page)).toBeHidden();
        });

        await test.step('root skips the blocklisted dashboard', async () => {
          await expectRootSkipsDashboard(page);
        });

        await test.step('root also skips a newly blocklisted job page', async () => {
          await modifyConfigToml(page, request, {
            menu: { blocklist: 'dashboard,job', inactivelist: '' },
          });
          await expectRootSkipsDashboard(page);
          expect(page.url()).not.toContain('/job');
        });
      },
    );
  },
);

test.describe(
  'Page Access Control - Combined Scenarios (blocklist + inactiveList)',
  { tag: ['@critical', '@config', '@functional'] },
  () => {
    test(
      'User sees correct behavior when both blocklist and inactiveList are configured',
      { tag: ['@config', '@blocklist', '@inactiveList'] },
      async ({ page, request }) => {
        // Inactive pages stay reachable by design: inactive only greys the
        // menu entry.
        await modifyConfigToml(page, request, {
          menu: {
            blocklist: 'statistics',
            inactivelist: 'dashboard,my-environment',
          },
        });
        await clearLogoHref(page, request);

        await loginAsAdmin(page, request, { path: USER_SCOPE_PATH });
        await expectUserScope(page);
        await expect(getSideNavItem(page, 'Statistics')).toBeHidden();
        const dashboardMenuItem = getSideNavItem(page, 'Dashboard');
        await expect(dashboardMenuItem).toBeVisible();
        await expect(dashboardMenuItem).toBeDisabled();

        await openInApp(page, 'statistics');
        await expect(notFoundPageHeading(page)).toBeVisible({
          timeout: BOOT_TIMEOUT,
        });

        // Wait for the shim's redirect to settle before reading the URL.
        await openInApp(page, 'dashboard');
        await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/, {
          timeout: 15_000,
        });
        await expect(
          page.getByTestId('webui-breadcrumb').getByText('Dashboard'),
        ).toBeVisible({ timeout: 15_000 });
        await expect(notFoundPageHeading(page)).toBeHidden();

        const currentUrl = page.url();
        await dashboardMenuItem.click({ force: true });
        await expect(page).toHaveURL(currentUrl);

        await expectRootSkipsDashboard(page);
        expect(page.url()).not.toContain('/statistics');
      },
    );

    test(
      'Configuration can be cleared to restore normal behavior after a reload',
      { tag: ['@config', '@blocklist', '@inactiveList'] },
      async ({ page, request }) => {
        await modifyConfigToml(page, request, {
          menu: { blocklist: 'statistics', inactivelist: 'dashboard' },
        });
        await clearLogoHref(page, request);

        await loginAsAdmin(page, request, { path: USER_SCOPE_PATH });
        await expectUserScope(page);
        await expect(getSideNavItem(page, 'Statistics')).toBeHidden();
        const dashboardMenuItem = getSideNavItem(page, 'Dashboard');
        await expect(dashboardMenuItem).toBeDisabled();

        await modifyConfigToml(page, request, {
          menu: { blocklist: '', inactivelist: '' },
        });
        await page.reload();

        // Re-enabling flips the item from `<button disabled>` to `<a>`, which
        // the `getSideNavItem` `.or()` locator follows.
        await expect(getSideNavItem(page, 'Statistics')).toBeVisible({
          timeout: BOOT_TIMEOUT,
        });
        await expect(dashboardMenuItem).toBeVisible({ timeout: 15_000 });
        await expect(dashboardMenuItem).not.toBeDisabled();

        await dashboardMenuItem.click();
        await expect(
          page.getByTestId('webui-breadcrumb').getByText('Dashboard'),
        ).toBeVisible({ timeout: 15_000 });

        // Wait for real Statistics content, not just a missing 404 heading.
        await openInApp(page, 'statistics');
        await expect(
          page
            .getByRole('navigation', { name: 'Tabs' })
            .getByRole('button', { name: 'Allocation History' }),
        ).toBeVisible({ timeout: 15_000 });
        await expect(notFoundPageHeading(page)).toBeHidden();
      },
    );
  },
);
