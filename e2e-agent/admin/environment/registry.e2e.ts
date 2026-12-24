import type { Browser } from "@e2e-dev/web";
import { type Agent, type App, type Screen, expect, unique } from "e2e";
import { E2E_REGISTRY_PREFIX, test } from "../../utils/admin-cleanup";
import {
  createRegistry,
  readRegistry,
  registryList,
  registryNames,
  updateRegistry,
} from "../../utils/admin-environment";
import { adminOnly } from "../../utils/admin-part";
import { markAdminViewSwitchToursSeen } from "../../utils/admin-view-tours";

// Mutating tests act only on an `e2e-agent-registry-<ts>` registry they create;
// `registriesToCleanup` purges it, and the admin-part sweep finds a leftover.
// The list and filter tests only read.

type Ctx = { app: App; agent: Agent; screen: Screen; browser: Browser };

const newRegistryName = () => `${E2E_REGISTRY_PREFIX}${Date.now()}`;
const REGISTRY_URL = "https://registry.example.com";
const REGISTRY_URL_MODIFIED = "https://registry-modified.example.com";
const PROJECT_NAME = "e2e-agent-project";
const PROJECT_NAME_MODIFIED = "e2e-agent-project-modified";

const registryRow = (screen: Screen, name: string) =>
  screen.getByRole("row").filter({ hasText: name });
const deleteDialog = (screen: Screen) =>
  screen.getByRole("dialog").filter({ hasText: "cannot be undone" });
// The remove button's name ends with the filter value.
const filterToken = (screen: Screen) =>
  screen.getByRole("button", /^Remove Registry Name: contains /);

async function openRegistriesTab({ app, agent, screen, browser }: Ctx) {
  await markAdminViewSwitchToursSeen(app, browser);
  await app.open("/start");
  await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
    timeout: 30_000,
  });

  await agent.act("Open the user menu in the header");
  await expect(
    screen.getByRole("menuitem", "Switch to Admin Console"),
  ).toBeVisible({ timeout: 15_000 });

  await agent.act('Choose "Switch to Admin Console"');
  await expect(browser).toHaveURL(/\/admin\//, { timeout: 30_000 });
  const environments = screen
    .getByRole("navigation", "Side navigation")
    .getByRole("link", "Environments");
  await expect(environments).toBeVisible({ timeout: 15_000 });

  await agent.act('Open "Environments" from the side menu');
  await expect(browser).toHaveURL(/\/admin\/environment/, { timeout: 30_000 });
  const tabs = screen.getByRole("navigation", "Tabs");
  await expect(tabs.getByRole("button", "Registries")).toBeVisible({
    timeout: 30_000,
  });

  await agent.act('Open the "Registries" tab');
  await expect(tabs.getByRole("button", "Registries")).toHaveAttribute(
    "aria-current",
    "true",
    { timeout: 15_000 },
  );
  await expect(screen.getByRole("table")).toBeVisible({ timeout: 30_000 });
  // The row checks read page 1 (20 rows, no fixed order); one row is left
  // for the registry a test creates.
  const permanent = (await registryNames(browser)).filter(
    (n) => !n.startsWith(E2E_REGISTRY_PREFIX),
  );
  expect(
    permanent.length,
    "these tests expect every registry on the first page of the list",
  ).toBeLessThanOrEqual(19);
}

// ported from: e2e/environment/registry.spec.ts › Admin can see the registry table with all expected columns
test(
  "Admin can see the registry table with all expected columns",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const table = screen.getByRole("table");
    // A sortable header's name is its sort button's label; match the text.
    for (const label of [
      "Registry Name",
      "Registry URL",
      "Type",
      "Username",
      "Password",
      "Allowed Projects",
      "Enabled",
    ]) {
      await expect(
        table.getByRole("columnheader").filter({ hasText: label }).first(),
      ).toBeVisible();
    }
    await expect(table.getByRole("columnheader", /^Project\b/)).toBeVisible();
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the Add Registry button and filter bar
test(
  "Admin can see the Add Registry button and filter bar",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    await expect(screen.getByRole("button", "Add Registry")).toBeVisible();
    await expect(screen.getByRole("combobox", "Search filters")).toBeVisible();
    await expect(screen.getByRole("button", "Refresh")).toBeVisible();
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the Enabled toggle switch in each registry row
test(
  "Admin can see the Enabled toggle switch in each registry row",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const names = await registryNames(browser);
    expect(names.length).toBeGreaterThan(0);
    // One page holds 20 rows; each row carries one switch.
    await expect(
      screen.getByRole("table").getByRole("switch", "Enabled"),
    ).toHaveCount(Math.min(names.length, 20), { timeout: 15_000 });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the Control buttons (Edit, Delete, Rescan) in each registry row
test(
  "Admin can see the Control buttons (Edit, Delete, Rescan) in each registry row",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const names = await registryNames(browser);
    const rows = Math.min(names.length, 20);
    expect(rows).toBeGreaterThan(0);
    const table = screen.getByRole("table");
    for (const action of ["Edit", "Delete", "Rescan Images"]) {
      await expect(table.getByRole("button", action)).toHaveCount(rows, {
        timeout: 15_000,
      });
    }
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can add a new registry with required fields only
test(
  "Admin can add a new registry with required fields only",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    const params = {
      name: unique(name),
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    };
    const dialog = screen.getByRole("dialog", "Add Registry");
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act('Press "Add Registry"');
    await expect(dialog).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'Fill in only the required fields: Registry Name {name}, Registry URL {url}, Registry Type "docker" and Project Name {project}. Do not press "Add"',
      { params },
    );
    await expect(dialog.getByRole("textbox", "Registry Name")).toHaveValue(
      name,
    );
    await expect(dialog.getByRole("textbox", "Registry URL")).toHaveValue(
      REGISTRY_URL,
    );
    await expect(dialog.getByRole("textbox", "Project Name")).toHaveValue(
      PROJECT_NAME,
    );

    // The agent's observe step fails while the dialog closes and the list
    // refetches (blocked on three runs), so the save itself is a plain click.
    await dialog.getByRole("button", "Add").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => readRegistry(browser, name), { timeout: 15_000 })
      .toMatchObject({
        registryName: name,
        url: REGISTRY_URL,
        project: PROJECT_NAME,
        type: expect.stringMatching(/^docker$/i),
      });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the new registry in the table
test(
  "Admin can see the new registry in the table",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act("Find the newly added registry {name} in the table", {
      params: { name: unique(name) },
    });
    const row = registryRow(screen, name);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await expect(row).toContainText(REGISTRY_URL);
    await expect(row).toContainText("docker");
    await expect(row.getByText(PROJECT_NAME)).toBeVisible();
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can edit the registry URL and project name
test(
  "Admin can edit the registry URL and project name",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    const dialog = screen.getByRole("dialog", "Edit Registry");
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the added registry {name}, press its "Edit" button',
      {
        params: { name: unique(name) },
      },
    );
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("textbox", "Registry Name")).toBeDisabled();
    await expect(dialog.getByRole("textbox", "Registry Name")).toHaveValue(
      name,
    );

    await agent.act(
      'Change its Registry URL to {url} and its Project Name to {project}. Do not press "Save"',
      {
        params: { url: REGISTRY_URL_MODIFIED, project: PROJECT_NAME_MODIFIED },
      },
    );
    await expect(dialog.getByRole("textbox", "Registry URL")).toHaveValue(
      REGISTRY_URL_MODIFIED,
    );
    await expect(dialog.getByRole("textbox", "Project Name")).toHaveValue(
      PROJECT_NAME_MODIFIED,
    );
    // As in the add test: the agent cannot observe the dialog closing.
    await dialog.getByRole("button", "Save").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => readRegistry(browser, name), { timeout: 15_000 })
      .toMatchObject({
        url: REGISTRY_URL_MODIFIED,
        project: PROJECT_NAME_MODIFIED,
      });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the modified registry values in the table
test(
  "Admin can see the modified registry values in the table",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    const created = await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await updateRegistry(browser, created.entityId, {
      url: REGISTRY_URL_MODIFIED,
      project: PROJECT_NAME_MODIFIED,
    });
    await expect
      .poll(() => readRegistry(browser, name), { timeout: 15_000 })
      .toMatchObject({ url: REGISTRY_URL_MODIFIED });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act("Find the edited registry {name} in the table", {
      params: { name: unique(name) },
    });
    const row = registryRow(screen, name);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await expect(row).toContainText(REGISTRY_URL_MODIFIED);
    await expect(row.getByText(PROJECT_NAME_MODIFIED)).toBeVisible();
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see the Is Global checkbox is checked by default for new registries
test(
  "Admin can see Allowed Projects instead of an Is Global checkbox when adding a registry",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    // Other admin-part tests create and purge e2e-agent-registry-* ones.
    const stable = async () =>
      (await registryNames(browser))
        .filter((n) => !n.startsWith(E2E_REGISTRY_PREFIX))
        .sort();
    const before = await stable();

    await agent.act(
      'Press "Add Registry" and open the "Allowed Projects" field, without saving',
    );
    const dialog = screen.getByRole("dialog", "Add Registry");
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByText("Allowed Projects").first()).toBeVisible();
    await expect(
      dialog.getByRole("checkbox", /Allow access from all projects/),
    ).toHaveCount(0);
    await expect.poll(stable).toEqual(before);
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can delete the registry with correct name confirmation
test(
  "Admin can delete the registry with correct name confirmation",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    const params = { name: unique(name) };
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the added registry {name}, press its "Delete" button (the trash icon)',
      { params },
    );
    const confirm = deleteDialog(screen);
    await expect(confirm).toBeVisible({ timeout: 15_000 });
    await expect(confirm.getByRole("button", "Delete")).toBeDisabled();

    await agent.act('Type the registry name {name} and press "Delete"', {
      params,
    });
    await expect(confirm).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => readRegistry(browser, name), { timeout: 15_000 })
      .toBeNull();
    await expect(registryRow(screen, name)).toHaveCount(0);
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can toggle registry enabled/disabled state
test(
  "Admin can toggle registry enabled/disabled state",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    const created = await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    expect(created.enabled).toBe(false);
    const params = { name: unique(name) };
    const toggle = registryRow(screen, name).getByRole("switch", "Enabled");
    await openRegistriesTab({ app, agent, screen, browser });
    await expect(toggle).not.toBeChecked({ timeout: 15_000 });

    await agent.act("Turn on the Enabled switch of the registry {name}", {
      params,
    });
    await expect
      .poll(async () => (await readRegistry(browser, name))?.enabled, {
        timeout: 15_000,
      })
      .toBe(true);
    await expect(toggle).toBeChecked({ timeout: 15_000 });

    await agent.act(
      "Toggle the Enabled switch of the registry {name} back off",
      { params },
    );
    await expect
      .poll(async () => (await readRegistry(browser, name))?.enabled, {
        timeout: 15_000,
      })
      .toBe(false);
    await expect(toggle).not.toBeChecked({ timeout: 15_000 });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin cannot delete a registry without entering the correct name
test(
  "Admin cannot delete a registry without entering the correct name",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the registry {name}, press its "Delete" button (the trash icon), then type the wrong name {wrong} into the confirmation field. Do not press "Delete" or "Cancel"',
      { params: { name: unique(name), wrong: "wrong-name" } },
    );
    const confirm = deleteDialog(screen);
    await expect(confirm).toBeVisible({ timeout: 15_000 });
    await expect(confirm.getByRole("textbox")).toHaveValue("wrong-name");
    await expect(confirm.getByRole("button", "Delete")).toBeDisabled();
    await expect
      .poll(() => readRegistry(browser, name))
      .toMatchObject({ registryName: name });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can cancel the delete confirmation dialog without deleting
test(
  "Admin can cancel the delete confirmation dialog without deleting",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the registry {name}, press its "Delete" button (the trash icon), then press "Cancel" in the confirmation dialog',
      {
        params: { name: unique(name) },
      },
    );
    await expect(deleteDialog(screen)).toBeHidden({ timeout: 15_000 });
    await expect(registryRow(screen, name)).toBeVisible();
    await expect
      .poll(() => readRegistry(browser, name))
      .toMatchObject({ registryName: name });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can open the Modify Registry dialog for an existing registry
test(
  "Admin can open the Modify Registry dialog for an existing registry",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the registry {name}, press its "Edit" button',
      {
        params: { name: unique(name) },
      },
    );
    const dialog = screen.getByRole("dialog", "Edit Registry");
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("textbox", "Registry Name")).toBeDisabled();
    await expect(dialog.getByRole("textbox", "Registry URL")).toHaveValue(
      REGISTRY_URL,
    );
    await expect(
      dialog.getByRole("checkbox", "Change Password"),
    ).not.toBeChecked();
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can enable the password field by checking Change Password
test(
  "Admin can enable the password field by checking Change Password",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser, registriesToCleanup }) => {
    const name = newRegistryName();
    registriesToCleanup.push(name);
    await createRegistry(app, browser, {
      name,
      url: REGISTRY_URL,
      project: PROJECT_NAME,
    });
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'In the row of the registry {name}, press its "Edit" button',
      {
        params: { name: unique(name) },
      },
    );
    const dialog = screen.getByRole("dialog", "Edit Registry");
    const changePassword = dialog.getByRole("checkbox", "Change Password");
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(changePassword).not.toBeChecked();
    await expect(dialog.getByLabel("Password")).toBeDisabled();

    await agent.act(
      'Check the "Change Password" checkbox in the dialog. Leave the dialog open: do not press "Save" or "Cancel"',
    );
    await expect(changePassword).toBeChecked({ timeout: 15_000 });
    await expect(dialog.getByLabel("Password")).toBeEnabled();
  },
);

/** Part of an existing registry's name, and a registry name it does not match. */
async function partialNameFilter(browser: Browser) {
  const list = (await registryList(browser)).filter(
    (r) => !r.name.startsWith("e2e-"),
  );
  const lower = (s: string) => s.toLowerCase();
  for (const { name } of list) {
    const value = name.slice(0, 2);
    const matches = list.filter((r) => lower(r.name).includes(lower(value)));
    // The anchor must not appear in the text of a row the filter keeps.
    const anchor = list.find(
      (r) =>
        !lower(r.name).includes(lower(value)) &&
        !matches.some((m) => lower(m.rowText).includes(lower(r.name))),
    )?.name;
    if (anchor) return { value, matching: name, anchor };
  }
  throw new Error(
    "needs a registry whose name appears in no row that a two-letter prefix filter keeps",
  );
}

// ported from: e2e/environment/registry.spec.ts › Admin can filter registries by name using a partial text value
test(
  "Admin can filter registries by name using a partial text value",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const { value, matching, anchor } = await partialNameFilter(browser);

    await agent.act(
      'Filter the registries by part of a registry name: type {value} into the "Search filters" bar and choose the "{value}" suggestion',
      { params: { value } },
    );
    await expect(filterToken(screen)).toBeVisible({ timeout: 15_000 });
    await expect(registryRow(screen, matching).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(registryRow(screen, anchor)).toHaveCount(0, {
      timeout: 15_000,
    });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin sees empty state when filtering by a non-existent registry name
test(
  "Admin sees empty state when filtering by a non-existent registry name",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const value = "zzz-nonexistent-registry-999";
    expect(await registryNames(browser)).not.toContain(value);

    await agent.act(
      'Filter the registries by a name no registry has: type {value} into the "Search filters" bar and choose the "{value}" suggestion',
      { params: { value } },
    );
    await expect(filterToken(screen)).toBeVisible({ timeout: 15_000 });
    await expect(screen.getByRole("heading", "No data to display")).toBeVisible(
      { timeout: 15_000 },
    );
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can clear the filter tag and restore the full registry list
test(
  "Admin can clear the filter tag and restore the full registry list",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });
    const { value, anchor } = await partialNameFilter(browser);
    await expect(registryRow(screen, anchor).first()).toBeVisible({
      timeout: 15_000,
    });

    await agent.act(
      'Filter the registries by name: type {value} into the "Search filters" bar and choose the "{value}" suggestion',
      { params: { value } },
    );
    await expect(filterToken(screen)).toBeVisible({ timeout: 15_000 });
    await expect(registryRow(screen, anchor)).toHaveCount(0, {
      timeout: 15_000,
    });

    await agent.act('Remove the "Registry Name" filter tag');
    await expect(filterToken(screen)).toBeHidden({ timeout: 15_000 });
    await expect(registryRow(screen, anchor).first()).toBeVisible({
      timeout: 15_000,
    });
  },
);

// ported from: e2e/environment/registry.spec.ts › Admin can see Registry Name offered as a filter field
test(
  "Admin can see Registry Name offered as a filter field",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openRegistriesTab({ app, agent, screen, browser });

    await agent.act(
      'Open the filter bar\'s field list by clicking the "Search filters" bar',
    );
    await expect(screen.getByRole("option", "Registry Name")).toBeVisible({
      timeout: 15_000,
    });
  },
);
