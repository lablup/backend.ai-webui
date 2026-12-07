import { expect, unique } from "e2e";
import {
  currentProjectName,
  personalProjectName,
  projectId,
} from "../../utils/project";
import { vfolderInfo } from "../../utils/cleanup";
import { test, vfolderAutoMount } from "../../utils/vfolder-auto-mount";

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// The e2e-agent model can take over a minute per call.
const ACT_TIMEOUT = 300_000;

test(
  "the user creates a folder with auto-mount in their personal project",
  { session: "user", timeout: 3_000_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    vfoldersToCleanup,
    autoMountsToCleanup,
  }) => {
    const name = `e2e-agent-automount-create-${Date.now()}`;
    vfoldersToCleanup.push(name);
    autoMountsToCleanup.push(name);
    const params = { name: unique(name) };
    const mountPath = `/home/work/${name}`;
    const createDialog = screen
      .getByRole("dialog")
      .filter({ hasText: "Create a new storage folder" })
      .filter({ hasText: "Folder name" });

    await app.open("/data");
    const selector = screen.getByRole("button", /^Select Project\b/);
    await expect(selector).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(() => personalProjectName(browser), { timeout: 30_000 })
      .toBeTruthy();
    const personal = (await personalProjectName(browser)) as string;
    const personalId = await projectId(browser, personal);
    expect(personalId).toBeTruthy();
    const projectUrl = new RegExp(
      `/project/(${escapeRegExp(personal)}|${escapeRegExp(encodeURIComponent(personal))})/data/?($|\\?)`,
    );

    await agent.act(
      'Open the "Select Project" selector in the header and choose your own project listed under the "Personal" group',
      { timeout: ACT_TIMEOUT },
    );
    await expect(browser).toHaveURL(projectUrl, { timeout: 15_000 });
    await expect
      .poll(() => currentProjectName(browser), { timeout: 15_000 })
      .toBe(personal);

    await agent.act(
      'Press "Create Folder" and leave the "Create a new storage folder" dialog it opens open',
      { timeout: ACT_TIMEOUT },
    );
    await expect(createDialog).toBeVisible({ timeout: 15_000 });

    await agent.act('Enter {name} in the "Folder name" field', {
      params,
      timeout: ACT_TIMEOUT,
    });
    await expect(createDialog.getByRole("textbox", "Folder name")).toHaveValue(
      name,
    );

    const autoMount = createDialog.getByRole("switch", "Auto-mount settings");
    await expect(autoMount).toBeEnabled({ timeout: 15_000 });
    await agent.act('Turn on the "Auto-mount settings" switch', {
      timeout: ACT_TIMEOUT,
    });
    await expect(autoMount).toBeChecked();

    await agent.act('Enter {path} in the "Mount path" field', {
      params: { path: mountPath },
      timeout: ACT_TIMEOUT,
    });
    await expect(createDialog.getByRole("textbox", "Mount path")).toHaveValue(
      mountPath,
    );

    await agent.act('Press "Create"', { timeout: ACT_TIMEOUT });
    await expect(createDialog).toBeHidden({ timeout: 30_000 });
    const row = screen.getByRole("row").filter({ hasText: name }).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    await expect(row).toContainText("Configured");
    await expect
      .poll(() => vfolderInfo(browser, name), { timeout: 30_000 })
      .toMatchObject({
        status: "ready",
        ownership_type: "group",
        group: personalId,
      });
    await expect
      .poll(() => vfolderAutoMount(browser, name), { timeout: 30_000 })
      .toMatchObject({ scopeType: "USER", mountDestination: mountPath });

    await agent.act(
      'Find the folder {name} in the list and hover the info icon in its "Auto-mount" column',
      { params, timeout: ACT_TIMEOUT },
    );
    // The tooltip closes once the pointer leaves the icon, so its content is
    // read by hovering the same icon again.
    const infoIcon = row.getByRole(
      "button",
      new RegExp(`^Set on the user Mount path : ${escapeRegExp(mountPath)}\\b`),
    );
    await expect(infoIcon).toBeVisible({ timeout: 15_000 });
    await screen.getByRole("columnheader", "Auto-mount").hover();
    await infoIcon.hover();
    const tooltip = screen
      .getByRole("tooltip")
      .filter({ hasText: mountPath })
      .first();
    await expect(tooltip).toBeVisible({ timeout: 15_000 });
    await expect(tooltip).toContainText("Set on the user");
  },
);

test(
  "the user adds, edits and removes a folder's auto-mount from the folder explorer",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: the agent model judges the folder explorer failed while it is still loading; rewrite with a wait-for-loaded step before completing",
  },
  async ({ app, agent }) => {
    await app.open("/data");
    await agent.act(
      'Open the "Select Project" selector in the header and choose your own project listed under the "Personal" group',
    );
    await agent.act("Open a folder from its name link");
    await agent.act(
      'In the "Metadata" tab, press "Add auto-mount" in the "Auto-mount" section',
    );
    await agent.act('Enter a path in the "Mount path" field and press "Add"');
    await agent.act(
      'Press "Edit auto-mount", change the mount path and press "Save"',
    );
    await agent.act('Press "Remove auto-mount" and confirm with "Remove"');
  },
);
