import type { Browser } from "@e2e-dev/web";
import { type App, expect, type Screen, unique } from "e2e";
import { getDefaultLoginConfig } from "../../../react/src/helper/loginConfig";
import {
  readWebUISettingFromState,
  WEBUI_SETTING_DEFINITIONS,
} from "../../../react/src/helper/webuiSettings";
import {
  type AppConfigSnapshot,
  E2E_ANNOUNCEMENT_PREFIX,
  readAppConfig,
  test,
} from "../../utils/admin-cleanup";
import { adminOnly } from "../../utils/admin-part";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";
import {
  changedMarker,
  currentDomain,
  readSavedAnnouncement,
  readSavedSetting,
  readSavedSettings,
  SETTING_GROUPS,
  type SettingsScope,
  settingGroup,
  settingRow,
  writeSavedSettings,
} from "../../utils/system-settings";

// ported from: e2e/admin/system-settings/webui-settings.spec.ts
const draft = {
  session: "admin",
  tags: ["draft"],
  skip: "draft: act-only flow from #10941, awaiting completion by automation",
};

// Every completed test here writes the domain or public `settings` document,
// so it runs only on the dedicated admin server (E2E_PART=admin, one worker):
// both documents are captured before the first change and the fixtures put
// back exactly what was read (`admin-cleanup.ts`).
const writer = {
  session: "admin",
  timeout: 300_000,
  ...adminOnly(),
} as const;

const OWNED_KEYS = new Set(WEBUI_SETTING_DEFINITIONS.map((d) => d.key));
const defaultOf = (key: string) => {
  const definition = WEBUI_SETTING_DEFINITIONS.find((d) => d.key === key);
  if (!definition) throw new Error(`unknown System Settings key ${key}`);
  return readWebUISettingFromState(getDefaultLoginConfig(), definition);
};

/** The row-owned keys saved in one scope (the announcement left out). */
const savedRows = async (browser: Browser, scope: SettingsScope) =>
  Object.fromEntries(
    Object.entries((await readSavedSettings(browser, scope)) ?? {}).filter(
      ([key]) => OWNED_KEYS.has(key),
    ),
  );

const saved = (browser: Browser, scope: SettingsScope, key: string) =>
  readSavedSetting(browser, scope, key).catch(() => "read failed");

type Snapshots = {
  domainConfigSnapshot: AppConfigSnapshot;
  publicConfigSnapshot: AppConfigSnapshot;
};

/**
 * Opens System Settings and captures both documents before anything changes.
 * `unsaved` keys must start at their default: the steps below assume it.
 */
async function openSystemSettings(
  { app, screen, browser }: { app: App; screen: Screen; browser: Browser },
  snapshots: Snapshots,
  unsaved: Array<[SettingsScope, string]> = [],
) {
  await skipAdminViewSwitchTours(browser);
  await app.open("/admin/system-settings");
  await expect(settingGroup(screen, "session")).toBeVisible({
    timeout: 60_000,
  });
  await snapshots.domainConfigSnapshot.capture();
  await snapshots.publicConfigSnapshot.capture();
  for (const [scope, key] of unsaved) {
    expect(
      await readSavedSetting(browser, scope, key),
      `${scope} ${key} starts unsaved`,
    ).toBeUndefined();
  }
}

/**
 * Loads the app fresh, so what follows reads the saved document at start-up
 * rather than the state the change pushed into the running page.
 */
async function reloadFromDocuments(app: App, screen: Screen, browser: Browser) {
  await markPage(browser);
  await app.open("/admin/system-settings");
  await expect(settingGroup(screen, "session")).toBeVisible({
    timeout: 60_000,
  });
  // A read that throws keeps polling, so only a settled page answers.
  await expect.poll(() => pageWasKept(browser)).toBe(false);
}

/** A plain-text marker that is gone once the page reloads. */
const markPage = (browser: Browser) =>
  browser.evaluate(() => {
    (window as any).__e2eNoReload = true;
  });
const pageWasKept = (browser: Browser) =>
  browser.evaluate(() => (window as any).__e2eNoReload === true);

const userMenuItem = (screen: Screen, name: string) =>
  screen.getByRole("menuitem", name);

test(
  "superadmin sees every group and every row with its code default",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/admin/system-settings");
    const notice = screen.getByTestId("webui-settings-save-notice");
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });
    // Read-only: a row a document already carries is not at its default.
    const stored = {
      ...(await savedRows(browser, "public")),
      ...(await savedRows(browser, "domain")),
    };

    await agent.act("Read the notice at the top of the System Settings page");
    await expect(notice).toContainText("Changed settings apply to every user.");

    await agent.act(
      "Go through every settings group and read each row's value. Only read: do not change, reset or press anything",
    );
    for (const group of SETTING_GROUPS) {
      await expect(settingGroup(screen, group)).toBeVisible();
    }
    await expect(
      screen.getByTestId(/^webui-setting-(?!.*-input$)[A-Za-z0-9]+$/),
    ).toHaveCount(WEBUI_SETTING_DEFINITIONS.length);
    for (const definition of WEBUI_SETTING_DEFINITIONS) {
      const row = settingRow(screen, definition.key);
      await expect(row, definition.key).toBeVisible();
      if (definition.key in stored) continue;
      await expect(changedMarker(row), definition.key).toHaveCount(0);
      if (definition.type === "boolean") {
        await expect(row.getByRole("checkbox"), definition.key).toBeChecked({
          checked: defaultOf(definition.key) === true,
        });
      }
    }
  },
);

test(
  "domain admin cannot open System Settings",
  {
    ...draft,
    skip: "draft: needs a domain-admin account; e2e.config.ts declares only admin and user, and signing in as another account in the shared admin browser session is not set up",
  },
  async ({ app, agent }) => {
    await app.open("/start");
    await agent.act("Sign out and sign in with a domain admin account");
    await agent.act('Open the "System Settings" page by its address');
  },
);

test(
  "a checkbox row saves on change and its reset removes the saved key",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "hideAgents"]],
    );
    const row = settingRow(screen, "hideAgents");
    const checkbox = row.getByRole("checkbox");
    await expect(checkbox).toBeChecked();

    await agent.act('Turn off the "Hide agents" checkbox');
    await expect(checkbox).toBeChecked({ checked: false });
    await expect(changedMarker(row)).toBeVisible();
    await expect
      .poll(() => saved(browser, "domain", "hideAgents"), { timeout: 15_000 })
      .toBe(false);

    await agent.act(
      'Reset the "Hide agents" row to its default: hover the row, press its "Reset" icon and confirm with "Reset"',
    );
    await expect(checkbox).toBeChecked();
    await expect(changedMarker(row)).toHaveCount(0);
    await expect
      .poll(() => saved(browser, "domain", "hideAgents"), { timeout: 15_000 })
      .toBeUndefined();
  },
);

test(
  "a number row saves on commit and its reset removes the saved key",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "maxCPUCoresPerContainer"]],
    );
    const row = settingRow(screen, "maxCPUCoresPerContainer");
    const input = row.getByRole("spinbutton");
    const fallback = String(defaultOf("maxCPUCoresPerContainer"));
    await expect(input).toHaveValue("");
    await expect(input).toHaveAttribute("placeholder", fallback);
    const params = { value: "32" };

    await agent.act(
      'Type {value} into "Maximum CPU cores per session" and press Enter',
      { params },
    );
    await expect(input).toHaveValue("32");
    await expect(changedMarker(row)).toBeVisible();
    await expect
      .poll(() => saved(browser, "domain", "maxCPUCoresPerContainer"), {
        timeout: 15_000,
      })
      .toBe(32);

    await agent.act(
      'Reset the "Maximum CPU cores per session" row: hover the row, press its "Reset" icon and confirm with "Reset"',
    );
    await expect(input).toHaveValue("");
    await expect(input).toHaveAttribute("placeholder", fallback);
    await expect(changedMarker(row)).toHaveCount(0);
    await expect
      .poll(() => saved(browser, "domain", "maxCPUCoresPerContainer"), {
        timeout: 15_000,
      })
      .toBeUndefined();
  },
);

test(
  "the Reset button deletes both saved documents after a typed confirmation",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "hideAgents"],
        ["public", "allowAnonymousChangePassword"],
      ],
    );
    const hideAgents = settingRow(screen, "hideAgents");
    const passwordReset = settingRow(screen, "allowAnonymousChangePassword");
    const dialog = screen.getByRole("dialog", "Reset all System Settings?");

    await agent.act(
      'Turn off the "Hide agents" checkbox and turn on the "Password reset" checkbox',
    );
    await expect(changedMarker(hideAgents)).toBeVisible();
    await expect(changedMarker(passwordReset)).toBeVisible();
    await expect
      .poll(() => saved(browser, "domain", "hideAgents"), { timeout: 15_000 })
      .toBe(false);
    await expect
      .poll(() => saved(browser, "public", "allowAnonymousChangePassword"), {
        timeout: 15_000,
      })
      .toBe(true);

    await agent.act(
      'Press the "Reset" button in the toolbar at the top of the settings list (not a row\'s reset icon). Only open its dialog: do not type anything or confirm yet',
    );
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("button", "Reset")).toBeDisabled();

    await agent.act(
      'In the "Reset all System Settings?" dialog, type the confirmation word "Reset" and press "Reset"',
    );
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    await expect(changedMarker(hideAgents)).toHaveCount(0);
    await expect(changedMarker(passwordReset)).toHaveCount(0);
    await expect
      .poll(() => savedRows(browser, "domain"), { timeout: 15_000 })
      .toEqual({});
    await expect
      .poll(() => savedRows(browser, "public"), { timeout: 15_000 })
      .toEqual({});
  },
);

test(
  "changes save only the changed keys, survive a reload, and resetting them removes the document",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "hideAgents"],
        ["domain", "maxCPUCoresPerContainer"],
      ],
    );
    const before = await savedRows(browser, "domain");
    const publicBefore = await savedRows(browser, "public");
    const hideAgents = settingRow(screen, "hideAgents");
    const maxCpu = settingRow(screen, "maxCPUCoresPerContainer");
    const params = { value: "31" };

    await agent.act('Turn off "Hide agents"');
    await expect(hideAgents.getByRole("checkbox")).toBeChecked({
      checked: false,
    });

    await agent.act(
      'Type {value} into "Maximum CPU cores per session" and press Enter',
      { params },
    );
    await expect(maxCpu.getByRole("spinbutton")).toHaveValue("31");
    await expect
      .poll(() => savedRows(browser, "domain"), { timeout: 15_000 })
      .toEqual({ ...before, hideAgents: false, maxCPUCoresPerContainer: 31 });
    expect(await savedRows(browser, "public")).toEqual(publicBefore);

    await markPage(browser);
    await agent.act(
      "Reload the page. Only navigate: the page content is checked afterwards",
    );
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });
    expect(await pageWasKept(browser).catch(() => false)).toBe(false);

    await agent.act(
      'Read the "Hide agents" and "Maximum CPU cores per session" rows. Only read: do not change anything',
    );
    await expect(hideAgents.getByRole("checkbox")).toBeChecked({
      checked: false,
    });
    await expect(maxCpu.getByRole("spinbutton")).toHaveValue("31");
    await expect(changedMarker(hideAgents)).toBeVisible();
    await expect(changedMarker(maxCpu)).toBeVisible();

    await agent.act(
      'Reset both rows: hover each row, press its "Reset" icon and confirm with "Reset"',
    );
    await expect(changedMarker(hideAgents)).toHaveCount(0);
    await expect(changedMarker(maxCpu)).toHaveCount(0);

    await agent.act(
      "Reload the page. Only navigate: the page content is checked afterwards",
    );
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });
    await expect(changedMarker(hideAgents)).toHaveCount(0);
    await expect(changedMarker(maxCpu)).toHaveCount(0);
    await expect
      .poll(() => savedRows(browser, "domain"), { timeout: 15_000 })
      .toEqual(before);
  },
);

test(
  "superadmin saves a Sign-in row into the public document",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["public", "allowChangeSigninMode"],
        ["domain", "allowChangeSigninMode"],
      ],
    );
    const row = settingRow(screen, "allowChangeSigninMode");
    await expect(row.getByRole("checkbox")).toBeChecked({ checked: false });

    await agent.act('Turn on "API key sign-in"');
    await expect(row.getByRole("checkbox")).toBeChecked();
    await expect(changedMarker(row)).toBeVisible();
    await expect
      .poll(() => saved(browser, "public", "allowChangeSigninMode"), {
        timeout: 15_000,
      })
      .toBe(true);
    expect(
      await readSavedSetting(browser, "domain", "allowChangeSigninMode"),
    ).toBeUndefined();
  },
);

test(
  "a change reaches the running app without a reload",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "allowAppDownloadPanel"],
        ["domain", "allowCLIDownloadPanel"],
      ],
    );
    await markPage(browser);

    await agent.act(
      'Turn off "Show desktop app downloads" and "Show CLI downloads"',
    );
    await expect(
      settingRow(screen, "allowAppDownloadPanel").getByRole("checkbox"),
    ).toBeChecked({ checked: false });
    await expect(
      settingRow(screen, "allowCLIDownloadPanel").getByRole("checkbox"),
    ).toBeChecked({ checked: false });
    await expect
      .poll(() => saved(browser, "domain", "allowCLIDownloadPanel"), {
        timeout: 15_000,
      })
      .toBe(false);

    await agent.act(
      'Without reloading the page, open the user menu in the header and look for "Downloads"',
    );
    await expect(userMenuItem(screen, "Log Out")).toBeVisible({
      timeout: 15_000,
    });
    await expect(userMenuItem(screen, "Downloads")).toHaveCount(0);
    expect(await pageWasKept(browser)).toBe(true);
  },
);

test(
  "a failed save rolls the row back and names the setting",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "maskUserInfo"]],
    );
    // The server cannot be made to refuse a write: the page's upsert is
    // answered with a GraphQL error. Only the app's own mutation matches, so
    // the fixture's restore still reaches the server.
    await browser.route("**/admin/gql**", async (route) => {
      if (
        (route.request.postData ?? "").includes("useAppConfigUpsertMutation")
      ) {
        await route.fulfill({
          status: 200,
          json: { data: null, errors: [{ message: "e2e: saving refused" }] },
        });
      } else {
        await route.continue();
      }
    });
    const row = settingRow(screen, "maskUserInfo");
    const notSaved = screen
      .getByRole("dialog")
      .filter({ hasText: "Some System Settings were not saved" });

    await agent.act(
      'Turn on "Mask user information". Saving is refused in this test, so an error dialog listing the settings not saved is expected; that is not a failure. Leave that dialog open: do not press "OK"',
    );
    await expect(notSaved).toBeVisible({ timeout: 15_000 });
    await expect(row.getByRole("checkbox")).toBeChecked({ checked: false });

    await agent.act(
      "Read the dialog that lists the settings not saved. Only read it: do not close it",
    );
    await expect(notSaved).toContainText("Mask user information");
    await expect(notSaved).toContainText("e2e: saving refused");
    await expect(row.getByRole("checkbox")).toBeChecked({ checked: false });
    expect(
      await readSavedSetting(browser, "domain", "maskUserInfo"),
    ).toBeUndefined();
  },
);

test(
  "a value in the domain document overrides the default for every domain key",
  {
    ...draft,
    skip: "draft: the first step asks the agent to change about 45 rows one by one, which it cannot do reliably; a decision is needed (for example JSON Config import or an API write) before it is completed",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act("Change every row outside the Sign-in group");
    await agent.act(
      "Sign out, sign in again and read the System Settings rows",
    );
  },
);

test(
  "a wrong-typed value or an absent key keeps the default",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "hideAgents"],
        ["domain", "maxCPUCoresPerContainer"],
        ["domain", "menuBlocklist"],
        ["domain", "enableModelFolders"],
        ["public", "ssoRealmName"],
        ["domain", "ssoRealmName"],
      ],
    );
    // Each value has the wrong type for its key; `ssoRealmName` stays absent.
    await writeSavedSettings(browser, "domain", {
      hideAgents: "yes",
      maxCPUCoresPerContainer: "12",
      menuBlocklist: "session",
      enableModelFolders: 1,
    });
    await app.open("/admin/system-settings");
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });

    await agent.act(
      'Read the "Hide agents", "Maximum CPU cores per session", "Hide menus", "Enable model folders" and "SSO OpenID button label" rows, whose saved values have the wrong type. Only read: do not change anything',
    );
    for (const key of [
      "hideAgents",
      "maxCPUCoresPerContainer",
      "menuBlocklist",
      "enableModelFolders",
      "ssoRealmName",
    ]) {
      await expect(changedMarker(settingRow(screen, key)), key).toHaveCount(0);
    }
    await expect(
      settingRow(screen, "hideAgents").getByRole("checkbox"),
    ).toBeChecked({ checked: defaultOf("hideAgents") === true });
    await expect(
      settingRow(screen, "enableModelFolders").getByRole("checkbox"),
    ).toBeChecked({ checked: defaultOf("enableModelFolders") === true });
    // The wrong-typed values stay stored as written: nothing rewrote them.
    expect(await saved(browser, "domain", "hideAgents")).toBe("yes");
  },
);

test(
  "a key saved under the other scope is ignored",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "enableInteractiveLoginAccountSwitch"],
        ["public", "maskUserInfo"],
        ["domain", "maskUserInfo"],
        ["public", "enableInteractiveLoginAccountSwitch"],
      ],
    );
    // `enableInteractiveLoginAccountSwitch` is a public key and
    // `maskUserInfo` a domain key: each is written under the other scope.
    await writeSavedSettings(browser, "domain", {
      enableInteractiveLoginAccountSwitch: false,
    });
    await writeSavedSettings(browser, "public", { maskUserInfo: true });
    const confirm = screen.getByText(/^Would you like to sign in with /);

    await app.open("/interactive-login?callback=https://example.com&name=Test");
    await expect(confirm).toBeVisible({ timeout: 60_000 });

    await agent.act(
      "Read the account shown and the account switch button. Only read: do not press any button",
    );
    await expect(
      screen.getByRole("button", "Sign in with a different account"),
    ).toBeVisible();
    await expect(confirm).not.toContainText("***");
    await expect(browser).toHaveURL(/\/interactive-login/);
  },
);

test(
  "a value in the public document overrides the default on the login page before sign-in",
  {
    ...draft,
    skip: "draft: needs the login page with the public slice (the original set config.toml apiDomainName and signed out); signing out here ends the admin session the rest of the run reuses",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act(
      'Turn on "API key sign-in" and "Password reset", and pick both SSO vendors',
    );
    await agent.act("Sign out and read the login page");
  },
);

test(
  "a key absent from the public document keeps the login page default",
  {
    ...draft,
    skip: "draft: needs the login page with the public slice (the original set config.toml apiDomainName and signed out); signing out here ends the admin session the rest of the run reuses",
  },
  async ({ app, agent }) => {
    await app.open("/start");
    await agent.act("Sign out and read the login page options");
  },
);

test(
  "hideAgents controls the Agent Summary menu and the launcher agent selector",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "hideAgents"]],
    );
    const sideMenu = screen.getByRole("navigation", "Side navigation");

    await agent.act('Turn off "Hide agents"');
    await expect(
      settingRow(screen, "hideAgents").getByRole("checkbox"),
    ).toBeChecked({ checked: false });
    await expect
      .poll(() => saved(browser, "domain", "hideAgents"), { timeout: 15_000 })
      .toBe(false);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Switch to the user console (user menu, "Switch to User Console") and look for "Agent Summary" in the sidebar',
    );
    await expect(sideMenu.getByRole("link", /Agent Summary$/)).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      'Open the "Sessions" page from the side menu. Only navigate: the page content is checked afterwards',
    );
    await expect(
      screen.getByRole("button", "Start Session").first(),
    ).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      'Press "Start Session". Only navigate: the page content is checked afterwards',
    );
    await expect(browser).toHaveURL(/\/session\/start/, { timeout: 30_000 });
    await expect(screen.getByRole("textbox", /^Session Name\b/)).toBeVisible({
      timeout: 60_000,
    });

    await agent.act(
      'Go to the "Environments & Resource" step, then look for the agent selector. Only look: do not choose an agent',
    );
    await expect(screen.getByRole("combobox", "Select Agent")).toBeVisible({
      timeout: 30_000,
    });
  },
);

test(
  "menuBlocklist from the domain document hides a page from the sidebar and its route, but never System Settings",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "menuBlocklist"]],
    );
    const sideMenu = screen.getByRole("navigation", "Side navigation");

    // The page that edits the list cannot be hidden: "Hide menus" does not offer it.
    await agent.act(
      'Open the "Hide menus" list and search it for "System Settings". Leave the list open',
    );
    await expect(screen.getByRole("combobox", "Search options")).toBeVisible({
      timeout: 15_000,
    });
    await expect(screen.getByRole("option", /System Settings/)).toHaveCount(0);

    await agent.act(
      'Clear the search, choose "Data" in the User group of the "Hide menus" list, then close the list',
    );
    await expect
      .poll(
        async () => {
          const value = await saved(browser, "domain", "menuBlocklist");
          return Array.isArray(value) ? [...value].sort() : value;
        },
        { timeout: 15_000 },
      )
      .toEqual(["data"]);

    await agent.act(
      'Look for "System Settings" in the sidebar, then switch to the user console (user menu, "Switch to User Console") and look for "Data" in the sidebar',
    );
    await expect(browser).not.toHaveURL(/\/admin\//, { timeout: 30_000 });
    await expect(sideMenu.getByRole("link", /Sessions$/)).toBeVisible({
      timeout: 30_000,
    });
    await expect(sideMenu.getByRole("link", /Data$/)).toHaveCount(0);

    await agent.act(
      'Open the "Data" page by its address /data. This step is done as soon as the address is opened: do not inspect or verify the page',
    );
    await expect(browser).toHaveURL(/\/data/);
    await expect(screen.getByRole("heading", /Page not Found/)).toBeVisible({
      timeout: 30_000,
    });
    // The page that edits the list cannot be hidden by it.
    await app.open("/admin/system-settings");
    await expect(sideMenu.getByRole("link", "System Settings")).toBeVisible({
      timeout: 30_000,
    });
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });
  },
);

test(
  "maxCPUCoresPerContainer from the domain document caps the session launcher",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "maxCPUCoresPerContainer"],
        ["domain", "allowCustomResourceAllocation"],
      ],
    );
    const params = { value: "1" };

    await agent.act(
      'Lower "Maximum CPU cores per session" to {value} and press Enter',
      { params },
    );
    await expect(
      settingRow(screen, "maxCPUCoresPerContainer").getByRole("spinbutton"),
    ).toHaveValue("1");
    await expect
      .poll(() => saved(browser, "domain", "maxCPUCoresPerContainer"), {
        timeout: 15_000,
      })
      .toBe(1);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Switch to the user console (user menu, "Switch to User Console") and open the "Sessions" page from the side menu. Only navigate: the page content is checked afterwards',
    );
    await expect(
      screen.getByRole("button", "Start Session").first(),
    ).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      'Press "Start Session". Only navigate: the page content is checked afterwards',
    );
    await expect(browser).toHaveURL(/\/session\/start/, { timeout: 30_000 });
    await expect(screen.getByRole("textbox", /^Session Name\b/)).toBeVisible({
      timeout: 60_000,
    });

    await agent.act(
      'Go to the "Environments & Resource" step and read the CPU limit. Only read: do not start a session',
    );
    await expect(screen.getByRole("slider").first()).toHaveAttribute(
      "aria-valuemax",
      "1",
      { timeout: 30_000 },
    );
  },
);

test(
  "download panel keys from the domain document remove the Downloads menu item",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "allowAppDownloadPanel"],
        ["domain", "allowCLIDownloadPanel"],
      ],
    );

    await agent.act(
      'Turn off "Show desktop app downloads" and "Show CLI downloads"',
    );
    await expect
      .poll(() => saved(browser, "domain", "allowAppDownloadPanel"), {
        timeout: 15_000,
      })
      .toBe(false);
    await expect
      .poll(() => saved(browser, "domain", "allowCLIDownloadPanel"), {
        timeout: 15_000,
      })
      .toBe(false);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Open the user menu in the header and look for "Downloads"',
    );
    await expect(userMenuItem(screen, "Log Out")).toBeVisible({
      timeout: 15_000,
    });
    await expect(userMenuItem(screen, "Downloads")).toHaveCount(0);
  },
);

test(
  "enableModelFolders from the domain document removes Models from the Data page",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "enableModelFolders"]],
    );

    await agent.act('Turn off "Enable model folders"');
    await expect(
      settingRow(screen, "enableModelFolders").getByRole("checkbox"),
    ).toBeChecked({ checked: false });
    await expect
      .poll(() => saved(browser, "domain", "enableModelFolders"), {
        timeout: 15_000,
      })
      .toBe(false);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Switch to the user console (user menu, "Switch to User Console") and open the "Data" page. Only navigate: the page content is checked afterwards',
    );
    await expect(screen.getByRole("radio", "General")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      "Look for the Models tab among the folder type filters (All, General, ...). Only read: whether it is listed is the result, not a failure",
    );
    await expect(browser).toHaveURL(/\/data/, { timeout: 30_000 });
    await expect(screen.getByRole("radio", "General")).toBeVisible({
      timeout: 30_000,
    });
    await expect(screen.getByRole("radio", "Models")).toHaveCount(0);
  },
);

test(
  "plugin paths from the public document load the login plugin and the page plugin",
  {
    ...draft,
    skip: "draft: the last step signs out to read the login page, which ends the admin session the rest of the run reuses; the plugin scripts also need serving (the original fulfilled them from e2e/common/plugin)",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act('Set "Login plugin path" and "Page plugin paths"');
    await agent.act("Reload the page and look for the plugin's page menu");
    await agent.act("Sign out and read the login page");
  },
);

test(
  "clearing the settings sub-key leaves the other sub-keys of both documents untouched",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/admin/system-settings");
    await expect(settingGroup(screen, "session")).toBeVisible({
      timeout: 60_000,
    });
    const domainBefore = await domainConfigSnapshot.capture();
    const publicBefore = await publicConfigSnapshot.capture();
    const title = `${E2E_ANNOUNCEMENT_PREFIX}${Date.now()}`;
    const params = { title: unique(title) };
    const modal = screen
      .getByRole("dialog")
      .filter({ hasText: "Edit Announcement" });
    const { name: domainName } = await currentDomain(browser);
    // Everything but the row keys (and the announcement this test publishes,
    // checked on its own): `settings` of the domain document,
    // `<domain>.settings` of the public one.
    const otherKeys = (
      config: Record<string, unknown>,
      scope: SettingsScope,
    ) => {
      const copy = structuredClone(config) as Record<string, any>;
      const holder = scope === "domain" ? copy : copy[domainName];
      if (holder && typeof holder === "object" && holder.settings) {
        for (const key of Object.keys(holder.settings)) {
          if (OWNED_KEYS.has(key) || key === "announcement") {
            delete holder.settings[key];
          }
        }
        if (Object.keys(holder.settings).length === 0) delete holder.settings;
        if (
          scope === "public" &&
          Object.keys(copy[domainName] ?? {}).length === 0
        ) {
          delete copy[domainName];
        }
      }
      return copy;
    };

    await agent.act(
      'Press "Edit Announcement", type {title} into "Title" and press "Publish"',
      { params },
    );
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await expect
      .poll(() => readSavedAnnouncement(browser), { timeout: 15_000 })
      .toMatchObject({ title });

    await agent.act(
      'Press the "Reset" button in the toolbar at the top of the settings list, type the confirmation word "Reset" and press "Reset" in the dialog',
    );
    await expect(
      screen.getByRole("dialog", "Reset all System Settings?"),
    ).toBeHidden({ timeout: 15_000 });
    await expect
      .poll(() => savedRows(browser, "domain"), { timeout: 15_000 })
      .toEqual({});
    await expect
      .poll(() => savedRows(browser, "public"), { timeout: 15_000 })
      .toEqual({});
    // The announcement beside the rows and every other sub-key are kept.
    await expect
      .poll(() => readSavedAnnouncement(browser), { timeout: 15_000 })
      .toMatchObject({ title });
    const domainAfter = await readAppConfig(browser, domainBefore);
    expect(otherKeys(domainAfter.config, "domain")).toEqual(
      otherKeys(domainBefore.config, "domain"),
    );
    const publicAfter = await readAppConfig(browser, publicBefore);
    expect(otherKeys(publicAfter.config, "public")).toEqual(
      otherKeys(publicBefore.config, "public"),
    );

    await agent.act('Press "Edit Announcement" to open the announcement again');
    await expect(modal).toBeVisible({ timeout: 15_000 });
    await expect(modal.getByLabel("Title")).toHaveValue(title);
  },
);

test(
  "sidebar, header and Downloads keys from the domain document",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "enableReservoir"],
        ["domain", "enableExtendLoginSession"],
        ["domain", "fasttrackEndpoint"],
      ],
    );
    const sideMenu = screen.getByRole("navigation", "Side navigation");
    const params = { url: "https://example.com/fasttrack" };

    await agent.act(
      'Turn on "Enable Reservoir" and "Enable login session extension", and set "FastTrack URL" to {url} and press Enter',
      { params },
    );
    await expect
      .poll(
        async () => ({
          enableReservoir: await saved(browser, "domain", "enableReservoir"),
          enableExtendLoginSession: await saved(
            browser,
            "domain",
            "enableExtendLoginSession",
          ),
          fasttrackEndpoint: await saved(
            browser,
            "domain",
            "fasttrackEndpoint",
          ),
        }),
        { timeout: 15_000 },
      )
      .toEqual({
        enableReservoir: true,
        enableExtendLoginSession: true,
        fasttrackEndpoint: "https://example.com/fasttrack",
      });

    await agent.act(
      "Read the sidebar menu items and the header. Only read: do not press anything",
    );
    await expect(sideMenu.getByRole("link", /Reservoir$/)).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      screen.getByRole("button", "Extend login session"),
    ).toBeVisible();
    await app.open("/start");
    await expect(sideMenu.getByRole("button", /FastTrack/)).toBeVisible({
      timeout: 30_000,
    });
  },
);

test(
  "maskUserInfo and enableInteractiveLoginAccountSwitch on the interactive-login page",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [
        ["domain", "maskUserInfo"],
        ["public", "enableInteractiveLoginAccountSwitch"],
      ],
    );
    const confirm = screen.getByText(/^Would you like to sign in with /);

    await agent.act('Turn on "Mask user information"');
    await expect
      .poll(() => saved(browser, "domain", "maskUserInfo"), {
        timeout: 15_000,
      })
      .toBe(true);

    await agent.act(
      'Turn off "Account switch on SSO sign-in to an external service"',
    );
    await expect
      .poll(
        () => saved(browser, "public", "enableInteractiveLoginAccountSwitch"),
        {
          timeout: 15_000,
        },
      )
      .toBe(false);

    await agent.act(
      "Open the interactive login page by its address /interactive-login?callback=https://example.com&name=Test. This step is done as soon as the address is opened: do not inspect or verify the page",
    );
    await expect(browser).toHaveURL(/\/interactive-login/, { timeout: 30_000 });
    await expect(confirm).toBeVisible({ timeout: 60_000 });

    await agent.act(
      "Read the account shown on the interactive login page. Only read: do not press any button there",
    );
    // The name is masked from its third character on.
    await expect(confirm).toHaveText(/sign in with \S{2}\*{3,}/, {
      timeout: 30_000,
    });
    await expect(
      screen.getByRole("button", "Sign in with a different account"),
    ).toHaveCount(0);
  },
);

test(
  "allowThemeMode shows the theme family row in user settings",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "allowThemeMode"]],
    );

    await agent.act('Turn on "Theme customization"');
    await expect
      .poll(() => saved(browser, "domain", "allowThemeMode"), {
        timeout: 15_000,
      })
      .toBe(true);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Open user settings (user menu in the header, "Preferences") and look for the theme family row',
    );
    await expect(screen.getByTestId("items-theme-mode")).toBeVisible({
      timeout: 30_000,
    });
    await expect(screen.getByTestId("items-theme-family")).toBeVisible();
  },
);

test(
  "session launcher keys from the domain document",
  {
    ...draft,
    skip: "draft: needs an image that exists on the admin server for the default session image, and the launcher checks (manual image field, preopen port limit) were not completed yet",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act(
      'Turn on "Custom image" and set "Maximum preopen ports" and "Default session image"',
    );
    await agent.act(
      "Open the session launcher and read its image and port fields",
    );
  },
);

test(
  "allowCustomResourceAllocation off hides custom allocation and showNonInstalledImages off filters installed images",
  {
    ...draft,
    skip: "draft: the launcher's preset selector and image request checks were not completed yet",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act(
      'Turn off "Custom resource allocation" and "Show non-installed images"',
    );
    await agent.act(
      "Open the session launcher and read the resource and image options",
    );
  },
);

test(
  "folder explorer keys from the domain document",
  {
    ...draft,
    skip: "draft: needs a folder with a sub-folder, an upload over the limit and intercepted SFTP / file browser session requests; not completed yet",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act(
      'Turn on "Show file sizes in the folder explorer" and set "Single upload file size"',
    );
    await agent.act("Open a folder in the folder explorer and read its rows");
  },
);

test(
  "defaultImportEnvironment is the environment of an imported notebook",
  {
    ...draft,
    skip: "draft: needs an image that exists on the admin server to set as the default import environment; not completed yet",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act('Set "Default import environment"');
    await agent.act("Import a notebook from a URL on the start page");
  },
);

test(
  "storageWarningThreshold from the domain document turns the diagnostics warning on",
  writer,
  async ({
    app,
    agent,
    screen,
    browser,
    domainConfigSnapshot,
    publicConfigSnapshot,
  }) => {
    await openSystemSettings(
      { app, screen, browser },
      { domainConfigSnapshot, publicConfigSnapshot },
      [["domain", "storageWarningThreshold"]],
    );
    const params = { value: "0" };

    await agent.act(
      'Lower "Storage usage warning threshold" to {value} and press Enter',
      { params },
    );
    await expect
      .poll(() => saved(browser, "domain", "storageWarningThreshold"), {
        timeout: 15_000,
      })
      .toBe(0);

    await reloadFromDocuments(app, screen, browser);

    await agent.act(
      'Open the "Diagnostics" page from the side menu. Only navigate: the page content is checked afterwards',
    );
    await expect(browser).toHaveURL(/\/admin\/diagnostics/, {
      timeout: 30_000,
    });
    await expect(screen.getByRole("button", "Storage Proxy")).toBeVisible({
      timeout: 60_000,
    });

    await agent.act(
      'Read the checks in the "Storage Proxy" section. Only read: do not press anything',
    );
    await expect(
      screen.getByText(/Storage Volume High Usage/).first(),
    ).toBeVisible({ timeout: 60_000 });
  },
);

test(
  "allowSignupWithoutConfirmation from the public document controls the invitation token field",
  {
    ...draft,
    skip: "draft: needs sign-up enabled in config.toml (the original set general.signupSupport) and a signed-out login page; signing out ends the admin session the rest of the run reuses",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act('Turn on "Auto-approve sign-ups"');
    await agent.act("Sign out and open the sign-up dialog");
  },
);

for (const enabled of [true, false]) {
  test(
    `app launcher and commit controls follow the domain document (${enabled ? "all on" : "all off"})`,
    {
      ...draft,
      skip: "draft: needs a running compute session on the admin server (created and terminated by the test); not completed yet",
    },
    async ({ app, agent }) => {
      await app.open("/admin/system-settings");
      await agent.act(
        enabled
          ? 'Turn on "Public app access", "Preferred port", "Show TCP apps" and "Enable container commit"'
          : 'Turn off "Public app access", "Preferred port", "Show TCP apps" and "Enable container commit"',
      );
      await agent.act(
        "Open a running session's app launcher and its commit control",
      );
    },
  );
}

test(
  "maxShmPerContainer from the domain document caps the launcher shared memory",
  {
    ...draft,
    skip: "draft: the launcher's custom allocation and shared memory slider checks were not completed yet",
  },
  async ({ app, agent }) => {
    await app.open("/admin/system-settings");
    await agent.act(
      'Turn on "Custom resource allocation", set "Maximum shared memory per session" to 1 and press Enter',
    );
    await agent.act(
      "Open the session launcher, choose a custom allocation with 4 GiB memory, turn off automatic shared memory and read the largest Shared Memory value",
    );
  },
);
