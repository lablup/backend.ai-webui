import { type Browser, test } from "@e2e-dev/web";
import { type Screen, expect } from "e2e";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";
import {
  type TestPlugin,
  loadedPluginPages,
  openedWindows,
  pluginLoaderDone,
  recordWindowOpen,
  servePluginPages,
  watchPluginLoader,
} from "../../utils/plugin";
import { overrideWebUISettings } from "../../utils/webui-settings";

// The nightly webui's own config cannot change: the plugin pages, their
// scripts and the menu blocklist are served to this page only.
const apiEndpoint =
  process.env.E2E_WEBSERVER_ENDPOINT ?? "http://127.0.0.1:8090";

const TEST_PLUGIN: TestPlugin = {
  menuitem: "Open Backend.AI",
  icon: "externalLink",
  url: "https://backend.ai/",
};
const ADMIN_PLUGIN: TestPlugin = {
  menuitem: "Admin Tool",
  permission: "admin",
};
const PLUGIN_A: TestPlugin = { menuitem: "Plugin A" };
const PLUGIN_B: TestPlugin = { menuitem: "Plugin B" };

// The model behind agent steps is sometimes slow to answer.
const admin = { session: "admin", timeout: 900_000 } as const;
const user = { session: "user", timeout: 900_000 } as const;
const slow = { timeout: 420_000 };
// Each skip stays a `skip: "draft: ..."` line: the draft runner deletes those lines.
const adminDraft = {
  ...admin,
  tags: ["draft"],
  skip: "draft: checks complete, but agent steps time out or leave the page (model behaviour); failed --repeat-each 2 --no-cache --retries 1",
};

const sideMenu = (screen: Screen) =>
  screen.getByRole("navigation", "Side navigation");
const menuLink = (screen: Screen, name: string | RegExp) =>
  sideMenu(screen).getByRole("link", name);

/** Opens the start page and waits until the side menu and the plugin loader settled. */
async function openStart(
  app: { open: (path: string) => Promise<unknown> },
  screen: Screen,
  browser: Browser,
  expectedPages: string[] | null,
) {
  await app.open("/start");
  await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
    timeout: 30_000,
  });
  await expect(menuLink(screen, /Data$/)).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(() => loadedPluginPages(browser), { timeout: 30_000 })
    .toEqual(expectedPages);
}

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see user-permission plugin menu item in sidebar
test(
  "Admin can see user-permission plugin menu item in sidebar",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    await openStart(app, screen, browser, ["test-plugin"]);

    await agent.act(
      'With the "test-plugin" plugin page configured, look for "Open Backend.AI" in the side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Open Backend.AI")).toBeVisible();
    await expect(menuLink(screen, "Open Backend.AI")).toHaveAttribute(
      "href",
      /\/test-plugin$/,
    );
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › User can see user-permission plugin menu item in sidebar
test(
  "User can see user-permission plugin menu item in sidebar",
  user,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    await openStart(app, screen, browser, ["test-plugin"]);

    await agent.act(
      'With the "test-plugin" plugin page configured, look for "Open Backend.AI" in the side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Open Backend.AI")).toBeVisible();
    await expect(menuLink(screen, "Open Backend.AI")).toHaveAttribute(
      "href",
      /\/test-plugin$/,
    );
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see admin-permission plugin in Admin Settings panel
test(
  "Admin can see admin-permission plugin in Admin Settings panel",
  adminDraft,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "admin-test-plugin": ADMIN_PLUGIN },
      apiEndpoint,
    );
    await skipAdminViewSwitchTours(browser);
    await openStart(app, screen, browser, ["admin-test-plugin"]);
    // An admin plugin belongs to the admin console only.
    await expect(menuLink(screen, "Admin Tool")).toBeHidden();

    await agent.act(
      "Close the tour dialog if one is open, then click the account button at the top right of the header to open the user menu and leave it open",
      slow,
    );
    await expect(
      screen.getByRole("menuitem", "Switch to Admin Console"),
    ).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'Choose "Switch to Admin Console", then close the "The superadmin view has changed" dialog if it appears',
      slow,
    );
    await expect(browser).toHaveURL(/\/admin\//, { timeout: 30_000 });
    await expect(menuLink(screen, "Resources")).toBeVisible({
      timeout: 15_000,
    });

    await agent.act(
      'With the "admin-test-plugin" plugin page configured, look for "Admin Tool" in the admin side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Admin Tool")).toBeVisible();
    await expect(menuLink(screen, "Admin Tool")).toHaveAttribute(
      "href",
      /\/admin-test-plugin$/,
    );
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin cannot see extra plugin menu when plugin.page is not set
test(
  "Admin cannot see extra plugin menu when plugin.page is not set",
  admin,
  async ({ app, agent, screen, browser }) => {
    await watchPluginLoader(browser);
    await app.open("/start");
    await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
      timeout: 30_000,
    });
    await expect(menuLink(screen, /Data$/)).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'With no plugin page configured, look for "Open Backend.AI" in the side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, /Data$/)).toBeVisible();
    await expect(menuLink(screen, "Open Backend.AI")).toBeHidden();
    // The loader finished without registering a page.
    await expect
      .poll(() => pluginLoaderDone(browser), { timeout: 30_000 })
      .toBe(true);
    expect(await loadedPluginPages(browser)).toBeNull();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin cannot see plugin menu when plugin JS file returns 404
test(
  "Admin cannot see plugin menu when plugin JS file returns 404",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(browser, { "broken-plugin": 404 }, apiEndpoint);
    // The loader finishes with no page when the only script fails.
    await openStart(app, screen, browser, []);

    await agent.act(
      'With a plugin page whose script cannot be loaded, look for it and for "Dashboard" in the side menu. Only "Dashboard" is expected there; the broken plugin being absent is not a failure. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, /broken-plugin/)).toBeHidden();
    await expect(menuLink(screen, /\bDashboard\b/)).toBeVisible();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can open external link plugin in new tab
test(
  "Admin can open external link plugin in new tab",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    // The runner drives one tab: the new tab is read off `window.open`.
    await recordWindowOpen(browser);
    await openStart(app, screen, browser, ["test-plugin"]);
    const pluginLink = menuLink(screen, "Open Backend.AI");
    await expect(pluginLink).toHaveAttribute("href", /\/test-plugin$/);
    await expect.poll(() => openedWindows(browser)).toEqual([]);

    await agent.act(
      'With the "test-plugin" plugin page configured, open "Open Backend.AI" from the side menu once. It is an external link: it opens in a new tab you cannot see and the current page stays as it was, which is the expected outcome',
      slow,
    );
    // The agent may press the link more than once; every press opens the tab.
    await expect
      .poll(async () => (await openedWindows(browser)).length, {
        timeout: 15_000,
      })
      .toBeGreaterThan(0);
    for (const opened of await openedWindows(browser)) {
      expect(opened).toEqual({ url: "https://backend.ai/", target: "_blank" });
    }
    // The plugin goes back once the tab is open.
    await expect(browser).not.toHaveURL(/\/test-plugin$/, { timeout: 15_000 });
    await expect(pluginLink).toBeVisible();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › User cannot see admin-permission plugin menu item
test(
  "User cannot see admin-permission plugin menu item",
  user,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "admin-test-plugin": ADMIN_PLUGIN },
      apiEndpoint,
    );
    // The plugin loaded; only its permission keeps it out of the menu.
    await openStart(app, screen, browser, ["admin-test-plugin"]);

    await agent.act(
      'With the "admin-test-plugin" plugin page configured, look for "Admin Tool" in the side menu. It is an admin plugin and expected to be absent for this user; that is not a failure. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, /Data$/)).toBeVisible();
    await expect(menuLink(screen, "Admin Tool")).toBeHidden();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin cannot see plugin that is in the blocklist
test(
  "Admin cannot see plugin that is in the blocklist",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    await overrideWebUISettings(browser, { menuBlocklist: ["test-plugin"] });
    await openStart(app, screen, browser, ["test-plugin"]);

    await agent.act(
      'With "test-plugin" configured and also in the menu blocklist, look for "Open Backend.AI" in the side menu. The blocklist is expected to hide it; its absence is not a failure. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, /Data$/)).toBeVisible();
    await expect(menuLink(screen, "Open Backend.AI")).toBeHidden();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see plugin that is not in the blocklist while blocked item is hidden
test(
  "Admin can see plugin that is not in the blocklist while blocked item is hidden",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    await overrideWebUISettings(browser, { menuBlocklist: ["chat"] });
    await openStart(app, screen, browser, ["test-plugin"]);

    await agent.act(
      'With "test-plugin" configured and "chat" in the menu blocklist, look for "Open Backend.AI" and "Chat" in the side menu. "Chat" is expected to be hidden by the blocklist; that is not a failure. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Open Backend.AI")).toBeVisible();
    await expect(menuLink(screen, /\bChat\b/)).toBeHidden();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see multiple plugin menu items when multiple plugins are configured
test(
  "Admin can see multiple plugin menu items when multiple plugins are configured",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "plugin-a": PLUGIN_A, "plugin-b": PLUGIN_B },
      apiEndpoint,
    );
    await openStart(app, screen, browser, ["plugin-a", "plugin-b"]);

    await agent.act(
      'With "plugin-a" and "plugin-b" configured, look for "Plugin A" and "Plugin B" in the side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Plugin A")).toBeVisible();
    await expect(menuLink(screen, "Plugin B")).toBeVisible();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see valid plugin when one of multiple plugins fails to load
test(
  "Admin can see valid plugin when one of multiple plugins fails to load",
  admin,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "plugin-a": PLUGIN_A, "broken-plugin": 404 },
      apiEndpoint,
    );
    await openStart(app, screen, browser, ["plugin-a"]);

    await agent.act(
      'With "plugin-a" and a plugin whose script cannot be loaded configured, look for both in the side menu. Only "Plugin A" is expected there; the broken plugin being absent is not a failure. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Plugin A")).toBeVisible();
    await expect(menuLink(screen, /broken-plugin/)).toBeHidden();
  },
);

// ported from: e2e/plugin/plugin-system.spec.ts › Admin can see plugin menu item after page reload
test(
  "Admin can see plugin menu item after page reload",
  adminDraft,
  async ({ app, agent, screen, browser }) => {
    await servePluginPages(
      browser,
      { "test-plugin": TEST_PLUGIN },
      apiEndpoint,
    );
    await openStart(app, screen, browser, ["test-plugin"]);

    await agent.act(
      'With the "test-plugin" plugin page configured, look for "Open Backend.AI" in the side menu. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Open Backend.AI")).toBeVisible();

    // A marker on this document; a reload drops it.
    await browser.evaluate(() => {
      (window as any).__e2eAgentBeforeReload = true;
      return null;
    });
    await agent.act(
      "Reload the page by navigating to the current address, and wait until the side menu shows again",
      slow,
    );
    await expect
      .poll(
        () =>
          browser
            .evaluate(() => (window as any).__e2eAgentBeforeReload === true)
            .catch(() => true),
        { timeout: 30_000 },
      )
      .toBe(false);
    await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
      timeout: 30_000,
    });
    await expect
      .poll(() => loadedPluginPages(browser), { timeout: 30_000 })
      .toEqual(["test-plugin"]);

    await agent.act(
      'Look for "Open Backend.AI" in the side menu again. Only read the screen: do not navigate, reload or click anything.',
      slow,
    );
    await expect(menuLink(screen, "Open Backend.AI")).toBeVisible();
  },
);
