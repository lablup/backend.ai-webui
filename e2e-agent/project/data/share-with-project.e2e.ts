import { expect, unique } from "e2e";
import { ensureClient, test } from "../../utils/cleanup";
import {
  createProjectWithSelf,
  createProjectVFolder,
  projectShareStatus,
} from "../../utils/vfolder-share";

// #10659: the share modal offers a project as the recipient; the project's
// members mount the folder at its default mount permission.
test(
  "the user shares a folder with a project",
  { session: "admin", timeout: 300_000 },
  async ({
    app,
    agent,
    screen,
    browser,
    projectsToCleanup,
    vfoldersToCleanup,
  }) => {
    const stamp = Date.now();
    const folder = `e2e-agent-share-folder-${stamp}`;
    const project = `e2e-agent-share-project-${stamp}`;
    const ownerProject = `e2e-agent-share-owner-${stamp}`;
    projectsToCleanup.push(project, ownerProject);
    vfoldersToCleanup.push(folder);
    const params = { folder: unique(folder), project: unique(project) };

    // Both projects are test-only ones the admin belongs to: the folder lives in
    // one (the admin's user-folder quota is full on the shared server) and the
    // invitation goes to the other, so no other user's project receives it.
    await ensureClient(app, browser);
    const ownerProjectId = await createProjectWithSelf(browser, ownerProject, {
      withVFolderHost: true,
    });
    const projectId = await createProjectWithSelf(browser, project);
    const folderId = await createProjectVFolder(
      browser,
      folder,
      ownerProjectId,
    );
    const shareStatus = () => projectShareStatus(browser, folderId, projectId);

    await app.open(`/project/${ownerProject}/data`);
    const folderRow = screen.getByRole("row").filter({ hasText: folder });
    await expect(folderRow).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Press the "Share" action button in the row of the folder {folder}',
      { params },
    );
    const dialog = screen.getByRole("dialog", "Share Folder");
    await expect(dialog).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'In the "Share Folder" dialog, choose "Share with project" under "Invite User"',
    );
    await expect(dialog.getByRole("radio", "Share with project")).toBeChecked();

    await agent.act(
      'Open the "Project" field in the "Share Folder" dialog and select the project {project}',
      { params },
    );
    await expect(dialog).toContainText(project);
    await expect(
      dialog.getByRole("button", { name: "Invite", exact: true }),
    ).toBeEnabled();

    await agent.act(
      'Read the "Mount permission" field, which is disabled at the folder default, and press "Invite"',
    );
    await expect.poll(shareStatus, { timeout: 30_000 }).toMatch(/^pending$/i);

    const projectShareRow = dialog
      .getByRole("row")
      .filter({ hasText: project });
    await agent.act(
      'Find the project {project} in the "Shared Users" list with a "Project" token and a "Pending" status',
      { params },
    );
    await expect(projectShareRow).toBeVisible({ timeout: 15_000 });
    await expect(projectShareRow).toContainText("Project");
    await expect(projectShareRow).toContainText("Pending");

    await agent.act('Close the "Share Folder" dialog');
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    await expect(folderRow).toBeVisible();
  },
);
