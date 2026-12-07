import { expect, unique } from "e2e";
import {
  currentProjectName,
  personalProjectName,
  projectId,
} from "../../utils/project";
import { vfolderInfo } from "../../utils/cleanup";
import {
  createFolderInProject,
  test,
  vfolderAutoMount,
} from "../../utils/vfolder-auto-mount";

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// The e2e-agent model can take over a minute per call.
const ACT_TIMEOUT = 300_000;

test(
  "the user creates a folder with auto-mount in their personal project",
  { session: "user", timeout: 2_400_000 },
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
  { session: "user", timeout: 2_400_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    vfoldersToCleanup,
    autoMountsToCleanup,
  }) => {
    const name = `e2e-agent-automount-explorer-${Date.now()}`;
    vfoldersToCleanup.push(name);
    autoMountsToCleanup.push(name);
    const params = { name: unique(name) };
    const firstPath = `/home/work/${name}`;
    const editedPath = `/home/work/${name}-edited`;

    await app.open("/data");
    const selector = screen.getByRole("button", /^Select Project\b/);
    await expect(selector).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(() => personalProjectName(browser), { timeout: 30_000 })
      .toBeTruthy();
    const personal = (await personalProjectName(browser)) as string;
    const personalId = (await projectId(browser, personal)) as string;
    expect(personalId).toBeTruthy();
    // The flow edits a folder of its own, made in the personal project.
    expect(await createFolderInProject(browser, personalId, name)).toBe(
      "created",
    );
    await expect
      .poll(() => vfolderAutoMount(browser, name), { timeout: 30_000 })
      .toBeNull();
    const projectUrl = new RegExp(
      `/project/(${escapeRegExp(personal)}|${escapeRegExp(encodeURIComponent(personal))})/data/?($|\\?)`,
    );

    await agent.act(
      'Open the "Select Project" selector in the header and choose your own project listed under the "Personal" group',
      { timeout: ACT_TIMEOUT },
    );
    await expect(browser).toHaveURL(projectUrl, { timeout: 15_000 });
    await expect(
      screen.getByRole("row").filter({ hasText: name }).first(),
    ).toBeVisible({ timeout: 30_000 });

    await agent.act(
      "Open the folder {name} from its name link and leave the folder explorer it opens open",
      { params, timeout: ACT_TIMEOUT },
    );
    const explorer = screen
      .getByRole("dialog")
      .filter({ hasText: name })
      .first();
    await expect(explorer).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'In the open folder explorer\'s "Metadata" tab, press "Add auto-mount" in the "Auto-mount" section and leave the "Add auto-mount" dialog it opens open',
      { timeout: ACT_TIMEOUT },
    );
    const addDialog = screen.getByRole("dialog", "Add auto-mount");
    await expect(addDialog).toBeVisible({ timeout: 15_000 });

    await agent.act('Enter {path} in the "Mount path" field and press "Add"', {
      params: { path: firstPath },
      timeout: ACT_TIMEOUT,
    });
    await expect(addDialog).toBeHidden({ timeout: 15_000 });
    await expect(explorer).toContainText(firstPath, { timeout: 15_000 });
    await expect
      .poll(() => vfolderAutoMount(browser, name), { timeout: 30_000 })
      .toMatchObject({ scopeType: "USER", mountDestination: firstPath });

    await agent.act(
      'Press "Edit auto-mount", change the "Mount path" to {path} and press "Save"',
      { params: { path: editedPath }, timeout: ACT_TIMEOUT },
    );
    await expect(screen.getByRole("dialog", "Edit auto-mount")).toBeHidden({
      timeout: 15_000,
    });
    await expect(explorer).toContainText(editedPath, { timeout: 15_000 });
    await expect
      .poll(() => vfolderAutoMount(browser, name), { timeout: 30_000 })
      .toMatchObject({ mountDestination: editedPath });

    await agent.act('Press "Remove auto-mount" and confirm with "Remove"', {
      timeout: ACT_TIMEOUT,
    });
    await expect(explorer).toContainText("This folder is not auto-mounted.", {
      timeout: 15_000,
    });
    await expect
      .poll(() => vfolderAutoMount(browser, name), { timeout: 30_000 })
      .toBeNull();
  },
);
