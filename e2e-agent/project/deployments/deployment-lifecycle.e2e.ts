import type { Browser } from "@e2e-dev/web";
import { type App, type Screen, expect, unique } from "e2e";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";
import { test } from "../../utils/cleanup";
import {
  availablePresetName,
  createModelFolder,
  type DeploymentPatch,
  deploymentInfo,
  patchDeploymentDetail,
  reportDeploymentReadyInList,
} from "../../utils/deployment";
import {
  overrideUserSettings,
  overrideWebUISettings,
  readUserSetting,
} from "../../utils/webui-settings";

type Agent = {
  act(
    goal: string,
    options?: { params?: Record<string, unknown>; timeout?: number },
  ): Promise<unknown>;
};

// Room for a slow model call and its retry.
const ACT_TIMEOUT = 240_000;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const deploymentName = (flow: string) =>
  `e2e-agent-deploy-${flow}-${Date.now()}`;

const createDialog = (screen: Screen) =>
  screen.getByRole("dialog", "Create Deployment");
const firstRevisionPrompt = (screen: Screen) =>
  screen.getByRole("dialog", "Add a revision to start serving");
const addRevisionDialog = (screen: Screen) =>
  screen.getByRole("dialog", /^Add Revision/);
const editDialog = (screen: Screen) =>
  screen.getByRole("dialog", "Edit Deployment");
const deleteDialog = (screen: Screen) =>
  screen.getByRole("dialog", /Delete Deployment/);
const detailHeading = (screen: Screen, name: string) =>
  screen.getByRole("heading", name, { level: 3 });
const listRow = (screen: Screen, name: string) =>
  screen.getByRole("row", new RegExp(escapeRegExp(name)));
const statusTab = (screen: Screen, label: string) =>
  screen.getByRole("radio", new RegExp(`^${label}\\b`));
// The page tabs; only the open tab's section is mounted.
const pageTab = (screen: Screen, label: string) =>
  screen
    .getByRole("navigation", "Deployment sections")
    .getByRole("button", label);
async function openPageTab(agent: Agent, screen: Screen, label: string) {
  await agent.act(`Open the "${label}" tab of the deployment`, {
    timeout: ACT_TIMEOUT,
  });
  await expect(pageTab(screen, label)).toHaveAttribute("aria-current", "true");
}
// The revision card's tab bar is a `nav` of plain buttons, not role="tab".
const revisionTab = (screen: Screen, label: string) =>
  screen.getByRole("navigation", "Tabs").getByRole("button", label);
const columnHeader = (screen: Screen, label: string | RegExp) =>
  screen
    .getByRole("columnheader")
    .filter({ hasText: label instanceof RegExp ? label.source : label })
    .first();
// `MetadataList` renders `<dt>`/`<dd>` pairs.
const metadataValue = (browser: Browser, label: string) =>
  browser.locator(
    `xpath=//dt[normalize-space()="${label}"]/following-sibling::dd[1]`,
  );
const detailPage = (screen: Screen) => screen.getByTestId("page-deployments");

/** The create-then-"Later" steps, each pinned on screen and in the API. */
async function createByAgent(
  agent: Agent,
  screen: Screen,
  browser: Browser,
  name: string,
) {
  const params = { name: unique(name) };
  await agent.act('Press "Create Deployment"', { timeout: ACT_TIMEOUT });
  await expect(createDialog(screen)).toBeVisible({ timeout: 20_000 });

  await agent.act('Enter {name} in "Deployment Name"', {
    params,
    timeout: ACT_TIMEOUT,
  });
  await expect(
    createDialog(screen).getByRole("textbox", /Deployment Name/),
  ).toHaveValue(name);

  // The create request takes a moment; the checks below wait for it.
  await agent.act(
    'Press "Create" once and finish without waiting for the result',
    {
      timeout: ACT_TIMEOUT,
    },
  );
  await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
    .toMatchObject({ hasRevision: false });
  await expect(firstRevisionPrompt(screen)).toBeVisible({ timeout: 15_000 });

  await agent.act(
    'In the "Add a revision to start serving" dialog, press "Later"',
    { timeout: ACT_TIMEOUT },
  );
  await expect(firstRevisionPrompt(screen)).toBeHidden({ timeout: 15_000 });
}

/** Preparation for the banner tests: a shell made without the agent. */
async function createShell(app: App, screen: Screen, name: string) {
  await app.open("/deployments");
  await screen.getByRole("button", "Create Deployment").tap();
  await expect(createDialog(screen)).toBeVisible({ timeout: 20_000 });
  await createDialog(screen)
    .getByRole("textbox", /Deployment Name/)
    .fill(name);
  await createDialog(screen).getByRole("button", "Create").tap();
  await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
  await firstRevisionPrompt(screen).getByRole("button", "Later").tap();
  await expect(firstRevisionPrompt(screen)).toBeHidden({ timeout: 15_000 });
}

async function openStartPage(app: App, screen: Screen, browser: Browser) {
  await skipAdminViewSwitchTours(browser);
  // The Add Revision mode is an account setting; start from its default.
  await overrideUserSettings(browser, { deploymentRevisionCreationMode: null });
  await app.open("/deployments");
  await expect(screen.getByRole("button", "Create Deployment")).toBeVisible({
    timeout: 30_000,
  });
}

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the deployments list with expected columns and controls
test(
  "Admin can view the deployments list with expected columns and controls",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser }) => {
    await openStartPage(app, screen, browser);

    await agent.act(
      'Look at the "Serving", "Paused" and "Terminated" tabs without pressing any of them',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(statusTab(screen, "Serving")).toBeChecked({ timeout: 20_000 });
    await expect(statusTab(screen, "Paused")).not.toBeChecked();
    await expect(statusTab(screen, "Terminated")).not.toBeChecked();

    await agent.act(
      'Look at the "Refresh" and "Create Deployment" buttons without pressing them',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(screen.getByRole("button", "Refresh")).toBeVisible();
    await expect(screen.getByRole("button", "Create Deployment")).toBeVisible();

    await agent.act("Look at the table columns without changing anything", {
      timeout: ACT_TIMEOUT,
    });
    await expect(screen.getByRole("table")).toBeVisible({ timeout: 20_000 });
    for (const label of [
      "Name",
      "Revision",
      "Lifecycle",
      "Replicas",
      "Model",
    ]) {
      await expect(columnHeader(screen, label)).toBeVisible();
    }
    await expect(columnHeader(screen, /Created/)).toBeVisible();

    await agent.act(
      'Read the help of the "Serving" tab: hover the small question-mark icon right of its label, or read the tab\'s description',
      { timeout: ACT_TIMEOUT },
    );
    // The icon has no node of its own; the same sentence is the tab's description.
    await expect(
      screen
        .getByText("Desired Replicas set to 1 or more", { exact: false })
        .first(),
    ).toBeAttached();

    await agent.act(
      'Read the help of the "Paused" tab: hover the small question-mark icon right of its label, or read the tab\'s description',
      { timeout: ACT_TIMEOUT },
    );
    // The icon has no node of its own; the same sentence is the tab's description.
    await expect(
      screen.getByText("Desired Replicas at 0", { exact: false }).first(),
    ).toBeAttached();
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can create a new deployment and permanently delete it
test(
  "Admin can create a new deployment and permanently delete it",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("create");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await agent.act(
      'Open "Deployments" from the side menu and find {name} in the list; if it is not listed yet, press "Refresh"',
      { params, timeout: ACT_TIMEOUT },
    );
    const row = listRow(screen, name);
    await expect(row).toBeVisible({ timeout: 30_000 });
    await expect(row.getByRole("cell", "Pending")).toBeVisible();
    await expect(row.getByRole("cell", "0 / 1")).toBeVisible();

    await agent.act('Press the "delete" icon in the row of {name}', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(deleteDialog(screen)).toBeVisible({ timeout: 10_000 });
    await expect(
      deleteDialog(screen).getByText("This action cannot be undone."),
    ).toBeVisible();
    const deleteButton = deleteDialog(screen).getByRole("button", "Delete");
    await expect(deleteButton).toBeDisabled();

    await agent.act(
      'Type {name} into the confirmation field of the "Delete Deployment" dialog',
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(screen.getByPlaceholder(name)).toHaveValue(name);
    await expect(deleteButton).toBeEnabled();

    await agent.act('Press "Delete" in the "Delete Deployment" dialog', {
      timeout: ACT_TIMEOUT,
    });
    await expect(deleteDialog(screen)).toBeHidden({ timeout: 30_000 });
    await expect(row).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
      .toBeNull();
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can see why a paused deployment is paused
test(
  "Admin can see why a paused deployment is paused",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("pause-cause");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    // A shell without a revision stays PENDING, and only a READY or HEALTHY
    // deployment reads as paused, so the list reports this one as READY.
    await reportDeploymentReadyInList(browser, name);
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Basic Information");
    await agent.act('Press "Edit" in the page header', {
      timeout: ACT_TIMEOUT,
    });
    await expect(editDialog(screen)).toBeVisible({ timeout: 20_000 });

    await agent.act(
      'In the "Edit Deployment" dialog, set "Desired Replicas" to 0 so the deployment is paused. Do not press "Save" yet',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(
      editDialog(screen).getByRole("spinbutton", /Desired Replicas/),
    ).toHaveValue("0");

    await agent.act('Press "Save"', { timeout: ACT_TIMEOUT });
    await expect(editDialog(screen)).toBeHidden({ timeout: 20_000 });
    await expect(metadataValue(browser, "Desired Replicas")).toHaveText("0", {
      timeout: 20_000,
    });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
      .toMatchObject({ desiredReplicaCount: 0 });

    await agent.act('Open "Deployments" from the side menu', {
      timeout: ACT_TIMEOUT,
    });
    await expect(browser).toHaveURL(/\/deployments\/?(\?|$)/, {
      timeout: 15_000,
    });

    await agent.act('Choose the "Paused" tab', { timeout: ACT_TIMEOUT });
    await expect(statusTab(screen, "Paused")).toBeChecked({ timeout: 15_000 });

    await agent.act(
      'Look at why {name} is paused in its Lifecycle; if it is not listed yet, press "Refresh"',
      {
        params,
        timeout: ACT_TIMEOUT,
      },
    );
    const row = listRow(screen, name);
    await expect(row).toBeVisible({ timeout: 30_000 });
    await expect(row).toContainText("Paused");
    await expect(row).toContainText("Set by user");
    await expect(row).not.toContainText("Auto-scaling");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can find a deployment with zero Desired Replicas under the Paused tab
test(
  "Admin can find a deployment with zero Desired Replicas under the Paused tab",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("paused");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Basic Information");
    await agent.act('Press "Edit" in the page header', {
      timeout: ACT_TIMEOUT,
    });
    await expect(editDialog(screen)).toBeVisible({ timeout: 20_000 });
    await expect(
      editDialog(screen).getByRole("spinbutton", /Desired Replicas/),
    ).toHaveValue("1");

    await agent.act(
      'In the "Edit Deployment" dialog, set "Desired Replicas" to 0 so the deployment is paused. Do not press "Save" yet',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(
      editDialog(screen).getByRole("spinbutton", /Desired Replicas/),
    ).toHaveValue("0");

    await agent.act('Press "Save"', { timeout: ACT_TIMEOUT });
    await expect(editDialog(screen)).toBeHidden({ timeout: 20_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
      .toMatchObject({ desiredReplicaCount: 0 });

    await agent.act('Open "Deployments" from the side menu', {
      timeout: ACT_TIMEOUT,
    });
    await expect(browser).toHaveURL(/\/deployments\/?(\?|$)/, {
      timeout: 15_000,
    });

    await agent.act('Choose the "Paused" tab', { timeout: ACT_TIMEOUT });
    const row = listRow(screen, name);
    await expect(statusTab(screen, "Paused")).toBeChecked({ timeout: 15_000 });
    await expect(browser).toHaveURL(/[?&]statusCategory=paused(&|$)/);
    await expect(row).toBeVisible({ timeout: 30_000 });

    await agent.act("Reload the page", { timeout: ACT_TIMEOUT });
    await expect(statusTab(screen, "Paused")).toBeChecked({ timeout: 30_000 });
    await expect(row).toBeVisible({ timeout: 30_000 });

    await agent.act('Choose the "Serving" tab', { timeout: ACT_TIMEOUT });
    await expect(statusTab(screen, "Serving")).toBeChecked({ timeout: 15_000 });
    await expect(row).toHaveCount(0, { timeout: 20_000 });

    await agent.act('Choose the "Paused" tab', { timeout: ACT_TIMEOUT });
    await expect(statusTab(screen, "Paused")).toBeChecked({ timeout: 15_000 });
    await expect(row).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Press the "delete" icon in the row of {name} on the "Paused" tab',
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(deleteDialog(screen)).toBeVisible({ timeout: 10_000 });

    await agent.act(
      'Type {name} into the confirmation field of the "Delete Deployment" dialog',
      { params, timeout: ACT_TIMEOUT },
    );
    const deleteButton = deleteDialog(screen).getByRole("button", "Delete");
    await expect(deleteButton).toBeEnabled({ timeout: 5_000 });

    await agent.act('Press "Delete" in the "Delete Deployment" dialog', {
      timeout: ACT_TIMEOUT,
    });
    await expect(row).toHaveCount(0, { timeout: 30_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
      .toBeNull();
  },
);

test(
  "Admin adds the first revision from the prompt shown after creating a deployment",
  { session: "admin", timeout: 600_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    deploymentsToCleanup,
    vfoldersToCleanup,
  }) => {
    const name = deploymentName("first-rev");
    const folder = `e2e-agent-deploy-model-${Date.now()}`;
    deploymentsToCleanup.push(name);
    vfoldersToCleanup.push(folder);
    await openStartPage(app, screen, browser);
    // An existing preset is only picked, never changed.
    const preset = await availablePresetName(browser);
    expect(preset, "a deployment preset the admin can pick").toBeTruthy();
    await createModelFolder(browser, folder);
    const params = {
      name: unique(name),
      preset: preset as string,
      folder: unique(folder),
    };

    await agent.act('Press "Create Deployment"', { timeout: ACT_TIMEOUT });
    await expect(createDialog(screen)).toBeVisible({ timeout: 20_000 });

    await agent.act('Enter {name} in "Deployment Name"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      createDialog(screen).getByRole("textbox", /Deployment Name/),
    ).toHaveValue(name);

    // The create request takes a moment; the checks below wait for it.
    await agent.act(
      'Press "Create" once and finish without waiting for the result',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
    await expect(firstRevisionPrompt(screen)).toBeVisible({ timeout: 15_000 });
    await expect(firstRevisionPrompt(screen)).toContainText(name);

    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Add Revision"',
      { timeout: ACT_TIMEOUT },
    );
    await expect(firstRevisionPrompt(screen)).toBeHidden({ timeout: 15_000 });
    await expect(addRevisionDialog(screen)).toBeVisible({ timeout: 20_000 });

    await agent.act('In "Add Revision", choose {preset} as the "Preset"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Preset", { exact: true }),
    ).toContainText(preset as string, { timeout: 15_000 });

    await agent.act('Choose {folder} as the "Model Folder"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Model Folder", { exact: true }),
    ).toContainText(folder, { timeout: 15_000 });

    await agent.act('Press "Add Revision" at the bottom of the dialog', {
      timeout: ACT_TIMEOUT,
    });
    await expect(addRevisionDialog(screen)).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 60_000 })
      .toMatchObject({ hasRevision: true });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Basic Information and empty-state sections of a newly created deployment
test(
  "Admin can view the Basic Information and empty-state sections of a newly created deployment",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("detail");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await agent.act('Look at the "No revision is deployed" banner', {
      timeout: ACT_TIMEOUT,
    });
    await expect(
      detailPage(screen)
        .getByRole("alert")
        .filter({ hasText: "No revision is deployed" }),
    ).toBeVisible({ timeout: 20_000 });

    await openPageTab(agent, screen, "Basic Information");
    await agent.act('Look at the "Basic Information" card', {
      timeout: ACT_TIMEOUT,
    });
    await expect(screen.getByRole("button", "Edit")).toBeVisible({
      timeout: 20_000,
    });
    for (const term of [
      "Lifecycle",
      "Deployment ID",
      "Project",
      "Resource Group",
      "Endpoint URL",
      "Desired Replicas",
    ]) {
      await expect(metadataValue(browser, term)).toBeVisible({
        timeout: 20_000,
      });
    }

    await openPageTab(agent, screen, "Revision");
    await expect(revisionTab(screen, "Current Revision")).toHaveAttribute(
      "aria-current",
      "true",
    );
    for (const tab of ["Revision History", "Audit Log", "Add Revision"]) {
      await expect(revisionTab(screen, tab)).toBeVisible();
    }

    await openPageTab(agent, screen, "Monitoring");
    await expect(columnHeader(screen, "Replica ID")).toBeVisible({
      timeout: 20_000,
    });
    await expect(columnHeader(screen, "Health Status")).toBeVisible();

    await openPageTab(agent, screen, "Auto-scaling");
    await expect(screen.getByRole("button", "Add Rules")).toBeVisible({
      timeout: 20_000,
    });
    await expect(columnHeader(screen, "Metric Source")).toBeVisible();

    await openPageTab(agent, screen, "Access Tokens");
    await expect(
      screen.getByRole("button", "Create Access Token"),
    ).toBeDisabled({ timeout: 20_000 });
    await expect(columnHeader(screen, "Expiration")).toBeVisible();
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view Preset Mode fields in the Add Revision modal
test(
  "Admin can view Preset Mode fields in the Add Revision modal",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("preset-fields");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);
    // Preset Mode shows its fields only when a preset exists.
    expect(await availablePresetName(browser)).toBeTruthy();

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Revision");
    await agent.act('Press "Add Revision"', { timeout: ACT_TIMEOUT });
    const dialog = addRevisionDialog(screen);
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act('Look at the "Preset Mode" fields', {
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog.getByRole("radio", "Preset Mode")).toBeChecked({
      timeout: 15_000,
    });
    await expect(dialog.getByRole("radio", "Advanced Mode")).not.toBeChecked();
    await expect(dialog.getByText("Select Preset")).toBeVisible();
    await expect(
      dialog.getByRole("button", "Deployment Preset Detail"),
    ).toBeDisabled();
    await expect(dialog.getByText("Select Folder").first()).toBeVisible();
    await expect(
      dialog.getByRole("checkbox", "Apply immediately after adding"),
    ).toBeChecked();

    await agent.act('Press "Cancel"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 10_000 });
    await expect
      .poll(() => deploymentInfo(browser, name))
      .toMatchObject({ hasRevision: false });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view Advanced Mode fields in the Add Revision modal
test(
  "Admin can view Advanced Mode fields in the Add Revision modal",
  { session: "admin", timeout: 600_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    deploymentsToCleanup,
    userSettingsToRestore,
  }) => {
    const name = deploymentName("advanced-fields");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);
    // Choosing a mode is stored on the shared account; put it back after.
    userSettingsToRestore.deploymentRevisionCreationMode = {
      value: await readUserSetting(browser, "deploymentRevisionCreationMode"),
      ifStill: "custom",
    };

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Revision");
    await agent.act('Press "Add Revision"', { timeout: ACT_TIMEOUT });
    const dialog = addRevisionDialog(screen);
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act('Choose "Advanced Mode"', { timeout: ACT_TIMEOUT });
    await expect(dialog.getByRole("radio", "Advanced Mode")).toBeChecked();
    await expect(dialog.getByText("Model & Runtime")).toBeVisible({
      timeout: 10_000,
    });

    await agent.act("Look at its fields", { timeout: ACT_TIMEOUT });
    await expect(dialog.getByText("Select Folder").first()).toBeVisible();
    await expect(
      dialog.getByRole("combobox", "Runtime", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("checkbox", "Enable Health Check"),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", "Add environment variables"),
    ).toBeVisible();
    await expect(dialog.getByText("Environment & Resources")).toBeVisible({
      timeout: 20_000,
    });
    await expect(dialog.getByRole("button", /^Resource Presets/)).toBeVisible({
      timeout: 20_000,
    });
    await expect(dialog.getByRole("radio", /Multi Node/)).toBeChecked();
    await expect(dialog.getByRole("radio", /Single Node/)).toBeVisible();
    await expect(
      dialog.getByRole("checkbox", "Apply immediately after adding"),
    ).toBeChecked();

    await agent.act('Press "Cancel"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 10_000 });
    await expect
      .poll(() => deploymentInfo(browser, name))
      .toMatchObject({ hasRevision: false });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can add a revision in Preset Mode and see it attached
test(
  "Admin can add a revision in Preset Mode and see it attached",
  { session: "admin", timeout: 600_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    deploymentsToCleanup,
    vfoldersToCleanup,
  }) => {
    const name = deploymentName("preset-rev");
    const folder = `e2e-agent-deploy-model-${Date.now()}`;
    deploymentsToCleanup.push(name);
    vfoldersToCleanup.push(folder);
    await openStartPage(app, screen, browser);
    // An existing preset is only picked, never changed.
    const preset = await availablePresetName(browser);
    expect(preset, "a deployment preset the admin can pick").toBeTruthy();
    await createModelFolder(browser, folder);
    const params = { preset: preset as string, folder: unique(folder) };

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Revision");
    await agent.act('Press "Add Revision"', { timeout: ACT_TIMEOUT });
    const dialog = addRevisionDialog(screen);
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByRole("radio", "Preset Mode")).toBeChecked({
      timeout: 15_000,
    });

    await agent.act('Choose {preset} as the "Preset"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Preset", { exact: true }),
    ).toContainText(preset as string, { timeout: 15_000 });

    await agent.act('Choose {folder} as the "Model Folder"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Model Folder", { exact: true }),
    ).toContainText(folder, { timeout: 15_000 });

    await agent.act('Keep "Apply immediately after adding" checked', {
      timeout: ACT_TIMEOUT,
    });
    await expect(
      dialog.getByRole("checkbox", "Apply immediately after adding"),
    ).toBeChecked();

    await agent.act('Press "Add Revision" at the bottom of the dialog', {
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 60_000 })
      .toMatchObject({ hasRevision: true });

    // Submitting opens "Revision Detail" over the page; the original spec
    // closed it the same way before checking the tab.
    const revisionDetail = screen.getByRole("dialog", "Revision Detail");
    await expect(revisionDetail).toBeVisible({ timeout: 15_000 });
    await revisionDetail.getByRole("button", "Close").tap();
    await expect(revisionDetail).toBeHidden({ timeout: 15_000 });

    await agent.act('Open the "Current Revision" tab', {
      timeout: ACT_TIMEOUT,
    });
    await expect(revisionTab(screen, "Current Revision")).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(
      screen.getByRole("heading", /No revision is deployed/),
    ).toBeHidden({ timeout: 30_000 });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can add a revision manually in Advanced Mode without a preset
test(
  "Admin can add a revision manually in Advanced Mode without a preset",
  { session: "admin", timeout: 600_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    deploymentsToCleanup,
    vfoldersToCleanup,
    userSettingsToRestore,
  }) => {
    const name = deploymentName("manual-rev");
    const folder = `e2e-agent-deploy-model-${Date.now()}`;
    deploymentsToCleanup.push(name);
    vfoldersToCleanup.push(folder);
    // The image list offers only installed images unless this is set.
    await overrideWebUISettings(browser, { showNonInstalledImages: true });
    await openStartPage(app, screen, browser);
    // Choosing a mode is stored on the shared account; put it back after.
    userSettingsToRestore.deploymentRevisionCreationMode = {
      value: await readUserSetting(browser, "deploymentRevisionCreationMode"),
      ifStill: "custom",
    };
    await createModelFolder(browser, folder);
    const command = "python3 /models/mock_openai_server.py";
    const params = { folder: unique(folder), command };

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Revision");
    await agent.act('Press "Add Revision"', { timeout: ACT_TIMEOUT });
    const dialog = addRevisionDialog(screen);
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act('Choose "Advanced Mode"', { timeout: ACT_TIMEOUT });
    await expect(dialog.getByRole("radio", "Advanced Mode")).toBeChecked();
    await expect(dialog.getByText("Model & Runtime")).toBeVisible({
      timeout: 10_000,
    });

    await agent.act('Choose {folder} as the "Model Folder"', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Model Folder", { exact: true }),
    ).toContainText(folder, { timeout: 15_000 });

    await agent.act('Choose the "custom" runtime in "Runtime"', {
      timeout: ACT_TIMEOUT,
    });
    await expect(
      screen.getByRole("combobox", "Runtime", { exact: true }),
    ).toContainText("custom", { timeout: 15_000 });

    await agent.act('Fill "Start Command" with {command}', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog.getByDisplayValue(command)).toBeVisible();

    await agent.act(
      'Press "Add Revision" at the bottom of the dialog. If the form says CPU or memory is below the image minimum, raise CPU and Memory to at least the minimum it names, choosing "Custom" in "Resource Presets" if it asks for a preset, and press "Add Revision" again',
      { timeout: ACT_TIMEOUT },
    );
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 60_000 })
      .toMatchObject({ hasRevision: true });

    // Submitting opens "Revision Detail" over the page; the original spec
    // closed it the same way before checking the tab.
    const revisionDetail = screen.getByRole("dialog", "Revision Detail");
    await expect(revisionDetail).toBeVisible({ timeout: 15_000 });
    await revisionDetail.getByRole("button", "Close").tap();
    await expect(revisionDetail).toBeHidden({ timeout: 15_000 });

    await agent.act('Open the "Current Revision" tab', {
      timeout: ACT_TIMEOUT,
    });
    await expect(revisionTab(screen, "Current Revision")).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(
      screen.getByRole("heading", /No revision is deployed/),
    ).toBeHidden({ timeout: 30_000 });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can update a deployment's Desired Replicas via the Edit modal
test(
  "Admin can update a deployment's Desired Replicas via the Edit modal",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("edit");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Basic Information");
    await agent.act('Press "Edit" in the page header', {
      timeout: ACT_TIMEOUT,
    });
    const dialog = editDialog(screen);
    const replicas = dialog.getByRole("spinbutton", /Desired Replicas/);
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByRole("textbox", /Deployment Name/)).toHaveValue(
      name,
    );
    await expect(replicas).toHaveValue("1");
    await expect(dialog.getByRole("checkbox", "Public")).toBeDisabled();

    await agent.act(
      'Increase "Desired Replicas" by one. Do not press "Save" yet',
      {
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(replicas).toHaveValue("2");

    await agent.act('Press "Save"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 20_000 });
    await expect(metadataValue(browser, "Desired Replicas")).toHaveText("2", {
      timeout: 20_000,
    });
    await expect
      .poll(() => deploymentInfo(browser, name), { timeout: 30_000 })
      .toMatchObject({ desiredReplicaCount: 2 });

    await agent.act('Press "Edit" in the page header again', {
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act('Press "Cancel"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 10_000 });
    await expect(metadataValue(browser, "Desired Replicas")).toHaveText("2");
    await expect
      .poll(() => deploymentInfo(browser, name))
      .toMatchObject({ desiredReplicaCount: 2 });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Add Auto Scaling Rule modal fields
test(
  "Admin can view the Add Auto Scaling Rule modal fields",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("scale-fields");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Auto-scaling");
    await agent.act('Press "Add Rules" in "Auto-scaling"', {
      timeout: ACT_TIMEOUT,
    });
    const dialog = screen.getByRole("dialog", "Add Auto Scaling Rule");
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act("Look at the rule fields", { timeout: ACT_TIMEOUT });
    await expect(dialog.getByRole("textbox", /Metric Name/)).toHaveAttribute(
      "placeholder",
      "cpu_util, mem, net_rx, net_tx",
    );
    await expect(dialog.getByRole("radio", "Scale In")).not.toBeChecked();
    await expect(dialog.getByRole("radio", "Scale Out")).toBeChecked();
    await expect(dialog.getByRole("radio", "Scale In & Out")).not.toBeChecked();
    await expect(dialog.getByRole("spinbutton", "Max Threshold")).toBeVisible();
    await expect(dialog.getByRole("spinbutton", /Step Size/)).toHaveValue("1");
    await expect(dialog.getByRole("spinbutton", /Cooldown \(s\)/)).toHaveValue(
      "300",
    );
    await expect(dialog.getByRole("spinbutton", /Min Replicas/)).toHaveValue(
      "0",
    );
    await expect(dialog.getByRole("spinbutton", /Max Replicas/)).toHaveValue(
      "5",
    );

    await agent.act('Press "Cancel"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 10_000 });
    await expect(screen.getByRole("row", /cpu_util|mem|net_/)).toHaveCount(0);
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can create and then delete an auto-scaling rule
test(
  "Admin can create and then delete an auto-scaling rule",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("scale-crud");
    deploymentsToCleanup.push(name);
    const params = { metric: "cpu_util", threshold: "80" };
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Auto-scaling");
    await agent.act('Press "Add Rules" in "Auto-scaling"', {
      timeout: ACT_TIMEOUT,
    });
    const dialog = screen.getByRole("dialog", "Add Auto Scaling Rule");
    await expect(dialog).toBeVisible({ timeout: 20_000 });

    await agent.act('Enter {metric} in "Metric Name". Do not press "OK" yet', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog.getByRole("textbox", /Metric Name/)).toHaveValue(
      "cpu_util",
    );

    await agent.act('Keep "Scale Out" selected. Do not press "OK" yet', {
      timeout: ACT_TIMEOUT,
    });
    await expect(dialog.getByRole("radio", "Scale Out")).toBeChecked();

    await agent.act(
      'Set "Max Threshold" to {threshold}. Do not press "OK" yet',
      {
        params,
        timeout: ACT_TIMEOUT,
      },
    );
    await expect(dialog.getByRole("spinbutton", "Max Threshold")).toHaveValue(
      "80",
    );

    await agent.act('Press "OK"', { timeout: ACT_TIMEOUT });
    await expect(dialog).toBeHidden({ timeout: 20_000 });
    const ruleRow = screen.getByRole("row", /cpu_util/);
    await expect(ruleRow).toBeVisible({ timeout: 20_000 });
    await expect(ruleRow).toContainText("80");

    await agent.act(
      'Delete the cpu_util rule from the "Auto-scaling" table with its delete icon and confirm "Delete"',
      { timeout: ACT_TIMEOUT },
    );
    await expect(ruleRow).toHaveCount(0, { timeout: 20_000 });
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Revision History tab structure
test(
  "Admin can view the Revision History tab structure",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("history");
    deploymentsToCleanup.push(name);
    await openStartPage(app, screen, browser);

    await createByAgent(agent, screen, browser, name);

    await openPageTab(agent, screen, "Revision");
    await agent.act('Open the "Revision History" tab', {
      timeout: ACT_TIMEOUT,
    });
    await expect(browser).toHaveURL(/revisionTab=revisionHistory/, {
      timeout: 20_000,
    });
    await expect(revisionTab(screen, "Revision History")).toHaveAttribute(
      "aria-current",
      "true",
    );

    await agent.act("Look at its filter and table", { timeout: ACT_TIMEOUT });
    const table = screen
      .getByRole("table")
      .filter({ has: screen.getByRole("columnheader", /Runtime/) });
    for (const header of ["Revision (ID)", "Created At", "Runtime"]) {
      await expect(
        table.getByRole("columnheader").filter({ hasText: header }).first(),
      ).toBeVisible({ timeout: 20_000 });
    }
    await expect(
      table.getByRole("heading", "No data to display"),
    ).toBeVisible();
  },
);

// The banner tests make a shell without the agent, then rewrite its detail
// query: a shell without a model never becomes ready on its own.
const READY_WITH_RUNNING_REPLICA: DeploymentPatch = {
  status: "READY",
  withRevision: true,
  desiredReplicaCount: 1,
  runningReplicaCount: 1,
};
const NO_REVISION = "No revision is deployed";
const NO_DESIRED_REPLICAS = "The desired replica count is 0";
const NO_RUNNING_REPLICAS = "No replicas are available";
const readyBanner = (screen: Screen) =>
  detailPage(screen)
    .getByRole("status")
    .filter({ hasText: "Deployment is ready" });
const testInChat = (screen: Screen) =>
  detailPage(screen).getByRole("button", "Test in Chat");
const warningBanner = (screen: Screen, text: string) =>
  detailPage(screen).getByRole("alert").filter({ hasText: text });

async function prepareBannerShell(
  app: App,
  screen: Screen,
  browser: Browser,
  name: string,
  patch: DeploymentPatch,
) {
  await skipAdminViewSwitchTours(browser);
  await createShell(app, screen, name);
  const uuid = new URL(await browser.url()).pathname.split("/").pop() ?? "";
  // Applies from the next navigation on.
  await patchDeploymentDetail(browser, name, patch);
  await app.open("/deployments");
  await expect(listRow(screen, name)).toBeVisible({ timeout: 30_000 });
  return uuid;
}

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees the "Deployment is ready" banner when the deployment is ready with a running replica
test(
  'admin sees the "Deployment is ready" banner when the deployment is ready with a running replica',
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-ready");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await prepareBannerShell(
      app,
      screen,
      browser,
      name,
      READY_WITH_RUNNING_REPLICA,
    );

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Read the "Deployment is ready" banner above the deployment name; do not change anything',
      { timeout: ACT_TIMEOUT },
    );
    await expect(readyBanner(screen)).toBeVisible({ timeout: 15_000 });
    await expect(testInChat(screen)).toBeVisible();
    await expect(warningBanner(screen, NO_REVISION)).toHaveCount(0);
    await expect(warningBanner(screen, NO_DESIRED_REPLICAS)).toHaveCount(0);
    await expect(warningBanner(screen, NO_RUNNING_REPLICAS)).toHaveCount(0);
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin can open the chat page from "Test in Chat" in the ready banner
test(
  'admin can open the chat page from "Test in Chat" in the ready banner',
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-chat");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    const uuid = await prepareBannerShell(
      app,
      screen,
      browser,
      name,
      READY_WITH_RUNNING_REPLICA,
    );
    expect(uuid).toMatch(/^[0-9a-f-]{36}$/);

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
    await expect(testInChat(screen)).toBeVisible({ timeout: 15_000 });

    await agent.act('Press "Test in Chat"', { timeout: ACT_TIMEOUT });
    await expect(browser).toHaveURL(
      new RegExp(`/chat\\?(.*&)?deploymentId=${uuid}(&|$)`),
      { timeout: 20_000 },
    );
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees a warning instead of the ready banner when the desired replica count is 0
test(
  "admin sees a warning instead of the ready banner when the desired replica count is 0",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-zero");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await prepareBannerShell(app, screen, browser, name, {
      ...READY_WITH_RUNNING_REPLICA,
      desiredReplicaCount: 0,
      runningReplicaCount: 0,
    });

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });

    await agent.act(
      "Read the warning banner above the deployment name; do not change anything",
      { timeout: ACT_TIMEOUT },
    );
    await expect(warningBanner(screen, NO_DESIRED_REPLICAS)).toBeVisible({
      timeout: 15_000,
    });
    await expect(readyBanner(screen)).toHaveCount(0);
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees a warning instead of the ready banner when no replica is running
test(
  "admin sees a warning instead of the ready banner when no replica is running",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-norun");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await prepareBannerShell(app, screen, browser, name, {
      ...READY_WITH_RUNNING_REPLICA,
      runningReplicaCount: 0,
    });

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });

    await agent.act(
      "Read the warning banner above the deployment name; do not change anything",
      { timeout: ACT_TIMEOUT },
    );
    await expect(warningBanner(screen, NO_RUNNING_REPLICAS)).toBeVisible({
      timeout: 15_000,
    });
    await expect(readyBanner(screen)).toHaveCount(0);
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin does not see the replica warning once the deployment is stopped
test(
  "admin does not see the replica warning once the deployment is stopped",
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-stopped");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await prepareBannerShell(app, screen, browser, name, {
      status: "STOPPED",
      withRevision: true,
      desiredReplicaCount: 0,
      runningReplicaCount: 0,
    });

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
    // The patched status shows, so the absence checks below are not vacuous.
    await expect(
      detailPage(screen).getByText("Stopped", { exact: true }).first(),
    ).toBeVisible({ timeout: 15_000 });

    await agent.act(
      "Read whatever banners sit above the deployment name; there may be none, which is not a failure. Do not change anything",
      { timeout: ACT_TIMEOUT },
    );
    await expect(warningBanner(screen, NO_DESIRED_REPLICAS)).toHaveCount(0);
    await expect(warningBanner(screen, NO_RUNNING_REPLICAS)).toHaveCount(0);
    await expect(readyBanner(screen)).toHaveCount(0);
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin does not see the "No revision is deployed" warning once the deployment is stopped
test(
  'admin does not see the "No revision is deployed" warning once the deployment is stopped',
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-stopped-norev");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    await prepareBannerShell(app, screen, browser, name, {
      status: "STOPPED",
    });

    await agent.act(
      "Open the deployment {name} from the list by its name link",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });
    await expect(
      detailPage(screen).getByText("Stopped", { exact: true }).first(),
    ).toBeVisible({ timeout: 15_000 });

    await agent.act(
      "Read whatever banners sit above the deployment name; there may be none, which is not a failure. Do not change anything",
      { timeout: ACT_TIMEOUT },
    );
    await expect(warningBanner(screen, NO_REVISION)).toHaveCount(0);
    await openPageTab(agent, screen, "Revision");
    await expect(revisionTab(screen, "Current Revision")).toBeVisible();
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin cannot see "Test in Chat" when chat is in the menu blocklist
test(
  'admin cannot see "Test in Chat" when chat is in the menu blocklist',
  { session: "admin", timeout: 600_000 },
  async ({ app, agent, screen, browser, deploymentsToCleanup }) => {
    const name = deploymentName("banner-blocklist");
    deploymentsToCleanup.push(name);
    const params = { name: unique(name) };
    // Served to this page only; the domain's System Settings stay untouched.
    await overrideWebUISettings(browser, { menuBlocklist: ["chat"] });
    await prepareBannerShell(
      app,
      screen,
      browser,
      name,
      READY_WITH_RUNNING_REPLICA,
    );

    await agent.act(
      "Open the deployment {name} from the list by its name link. Chat is blocked in the menu",
      { params, timeout: ACT_TIMEOUT },
    );
    await expect(detailHeading(screen, name)).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Look for a "Test in Chat" button in the "Deployment is ready" banner; it is expected to be missing, which is not a failure',
      { timeout: ACT_TIMEOUT },
    );
    await expect(readyBanner(screen)).toBeVisible({ timeout: 15_000 });
    await expect(testInChat(screen)).toHaveCount(0);
  },
);
