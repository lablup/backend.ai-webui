// Scenario tests of the Plugin feature (rules: e2e/README.md).
import {
  fillLoginEndpoint,
  getSideNavItem,
  loginAsUser,
  modifyConfigToml,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, test, type Page } from '@playwright/test';

// A plugin is a script the web server serves. The stack has none and its
// config.toml is shared, so both are answered for this browser only.
const servePlugin = (page: Page, name: string, script: string) =>
  // A Vite dev server appends `?import` to the script's address.
  page.route(`**/dist/plugins/${name}.js*`, (route) =>
    route.fulfill({ contentType: 'application/javascript', body: script }),
  );

test.describe('Plugin scenarios', { tag: ['@plugin'] }, () => {
  test(
    'A user can open a menu added by a plugin',
    {
      tag: ['@scenario', '@sc:plugin.open-menu', '@mock'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request }) => {
      const name = 'e2e-scenario-plugin';
      await servePlugin(
        page,
        name,
        `customElements.define('${name}', class extends HTMLElement {
           menuitem = 'E2E Plugin';
           connectedCallback() {
             this.innerHTML = '<h2>E2E plugin screen</h2>';
             this.style.display = 'none';
           }
           set active(value) { this.hidden = !value; }
         });`,
      );
      await modifyConfigToml(page, request, { plugin: { page: name } });
      await loginAsUser(page, request);
      await page.goto(`${webuiEndpoint}/project/default/dashboard`);
      const screen = page.getByRole('heading', { name: 'E2E plugin screen' });
      await expect(screen).toBeHidden();

      await getSideNavItem(page, 'E2E Plugin').click();

      await expect(page).toHaveURL(new RegExp(`/${name}$`));
      await expect(screen).toBeVisible();
    },
  );

  test(
    'A user can see the link a plugin adds to the login screen',
    {
      tag: ['@scenario', '@sc:plugin.open-login-link', '@mock'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request }) => {
      const name = 'e2e-scenario-login-link';
      await servePlugin(
        page,
        name,
        `const add = () => {
           const form = document.querySelector('input[autocomplete="username"]')
             ?.closest('form');
           if (!form || form.querySelector('[data-e2e-plugin-link]')) return;
           const link = document.createElement('a');
           link.href = 'https://example.com/e2e-plugin';
           link.textContent = 'E2E plugin link';
           link.dataset.e2ePluginLink = '';
           form.append(link);
         };
         add();
         new MutationObserver(add).observe(document.body, {
           childList: true,
           subtree: true,
         });`,
      );
      await modifyConfigToml(page, request, { plugin: { login: name } });

      await page.goto(webuiEndpoint);
      await fillLoginEndpoint(page, webServerEndpoint);

      const link = page.getByRole('link', { name: 'E2E plugin link' });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute(
        'href',
        'https://example.com/e2e-plugin',
      );
    },
  );
});
