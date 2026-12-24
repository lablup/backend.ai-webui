// FR-3414 / FR-3415 (ADR-0001): the header project selector is not mounted on
// project-agnostic routes, and leaving one restores the previous selection.
// The route list comes from the app's own `projectAgnosticRoutes.ts` (a leaf module).
import {
  PROJECT_AGNOSTIC_MENU_KEYS,
  PROJECT_AGNOSTIC_ROUTE_PATHS,
  type ProjectAgnosticMenuKey,
} from '../../../react/src/helper/projectAgnosticRoutes';
import { loginAsAdmin, navigateTo, webuiEndpoint } from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

/**
 * Menu keys whose visibility depends on cluster config or role (not every
 * admin/cluster has them enabled), so this spec cannot assert the header on
 * them reliably across test targets.
 */
const FEATURE_GATED_MENU_KEYS = new Set<ProjectAgnosticMenuKey>([
  'scheduler', // 'fair-share-scheduling'
  'rbac', // 'rbac'
  'reservoir', // 'reservoir'
]);

const SHELL_BOOT_TIMEOUT = 20_000;

/** Paths are passed unrooted, as `navigateTo` takes them. */
const PROJECT_AGNOSTIC_ROUTES = PROJECT_AGNOSTIC_MENU_KEYS.filter(
  (menuKey) => !FEATURE_GATED_MENU_KEYS.has(menuKey),
).map((menuKey) =>
  PROJECT_AGNOSTIC_ROUTE_PATHS[menuKey].canonicalPath.replace(/^\//, ''),
);

/** In-app navigation (the router follows `popstate`), so the shell stays mounted. */
async function clientNavigate(page: Page, path: string) {
  const url = new URL(path, webuiEndpoint);
  await page.evaluate((target) => {
    window.history.pushState({}, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, `${url.pathname}${url.search}`);
  // No URL check: routes redirect (`data` → `project/<name>/data`); the callers' checks wait.
}

test.describe(
  'Header project selector on project-agnostic routes',
  { tag: ['@admin', '@functional'] },
  () => {
    test('selector is absent on every project-agnostic route and the selection survives leaving them', async ({
      page,
      request,
    }) => {
      const selector = page.getByTestId('selector-project');
      await loginAsAdmin(page, request, { path: 'data' });
      await expect(selector).toBeVisible({ timeout: SHELL_BOOT_TIMEOUT });
      const before = (await selector.innerText()).trim();
      expect(before).not.toEqual('');
      // The shell's `page-<menuKey>` test id follows the route; the breadcrumb shares the Outlet's Suspense.
      const shell = page.locator('[data-testid^="page-"]').first();
      const dataShellId = await shell.getAttribute('data-testid');
      const currentCrumb = page
        .getByTestId('webui-breadcrumb')
        .locator('[aria-current="page"]');
      const waitForRoute = async () => {
        await expect(shell).not.toHaveAttribute('data-testid', dataShellId!, {
          timeout: SHELL_BOOT_TIMEOUT,
        });
        await expect(currentCrumb).toBeVisible({ timeout: SHELL_BOOT_TIMEOUT });
      };

      // Back to Data after each route, so every check starts from a mounted selector.
      for (const route of PROJECT_AGNOSTIC_ROUTES) {
        await test.step(route, async () => {
          await clientNavigate(page, route);
          await waitForRoute();
          await expect(page.getByTestId('webui-header')).toBeVisible();
          await expect(selector).toHaveCount(0);
          if (route === 'admin/environment') {
            // FR-3415: the Environments page selects its project in the page.
            await expect(
              page.getByTestId('environment-project-select'),
            ).toBeVisible({ timeout: SHELL_BOOT_TIMEOUT });
          }
          await clientNavigate(page, 'data');
          await expect(selector).toHaveText(before, { timeout: 15000 });
        });
      }

      await test.step('a full reload of admin routes keeps the selection too', async () => {
        for (const route of ['admin/environment', 'admin/users']) {
          await navigateTo(page, route);
          await waitForRoute();
          await expect(page.getByTestId('webui-header')).toBeVisible();
          await expect(selector).toHaveCount(0);
        }
        await navigateTo(page, 'data');
        await expect(selector).toHaveText(before, {
          timeout: SHELL_BOOT_TIMEOUT,
        });
      });
    });
  },
);
