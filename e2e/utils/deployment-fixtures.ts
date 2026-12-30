/**
 * Shared helpers of the deployment e2e specs.
 *
 * The Add Revision flow needs a selectable model VFolder. It is created through
 * the same UI helpers the vfolder specs use, then seeded with
 * `e2e/fixtures/serving/` (a GPU-free mock OpenAI server, its
 * model-definition.yaml, and a `start.sh` shim for the common
 * `bash /models/start.sh` convention of hand-made presets). Live probing
 * confirmed the Add Revision submit succeeds even with an EMPTY folder, but
 * uploading the fixtures keeps the revision genuinely startable — if cleanup is
 * ever interrupted, a leaked deployment idles as a tiny mock server instead of
 * crash-looping on a missing startup file on the shared cluster.
 */
import { FolderExplorerModal } from './classes/vfolder/FolderExplorerModal';
import {
  createVFolderAndVerify,
  deleteForeverAndVerifyFromTrash,
  moveToTrashAndVerify,
  navigateTo,
} from './test-util';
import { expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const FIXTURES_DIR = path.join(__dirname, '..', 'fixtures', 'serving');

/**
 * Shared deployment-shell helpers. They live here — the shared home for
 * deployment e2e utilities — rather than being copy-pasted into each spec, so
 * the specs can never drift apart.
 */
export function escapeForRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Creates a deployment shell from the /deployments list page. Caller must
 * already be on /deployments. Creating a deployment auto-navigates directly
 * to its detail page, so this resolves once that page has loaded and its
 * first-revision prompt is dismissed.
 */
export async function createDeploymentShell(
  page: Page,
  name: string,
): Promise<void> {
  await page.getByRole('button', { name: 'Create Deployment' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create Deployment' });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  await dialog.getByRole('textbox', { name: /Deployment Name/ }).fill(name);
  await dialog.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByRole('heading', { level: 3, name })).toBeVisible({
    timeout: 20000,
  });
  // The detail page offers the first revision right after creation (#11499),
  // unless the deployment already has one; dismiss it only when it shows.
  const prompt = page.getByRole('dialog', {
    name: 'Add a revision to start serving',
  });
  const isPromptShown = await prompt
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  if (isPromptShown) {
    await prompt.getByRole('button', { name: 'Later', exact: true }).click();
    await expect(prompt).toBeHidden();
  }
}

/**
 * Permanently deletes a deployment via the list page's per-row delete icon
 * and the typed-name "Delete Deployment" confirmation modal, then verifies
 * the row is actually gone (not just that the button was clicked).
 */
export async function deleteDeploymentAndVerify(
  page: Page,
  name: string,
): Promise<void> {
  const row = page.getByRole('row', {
    name: new RegExp(escapeForRegExp(name)),
  });
  // The list can take longer to fetch/render while the shared QA cluster is
  // busy, and it is fetched once per navigation — right after a revision is
  // attached the backend's list read can lag behind the mutation (observed
  // live: a row absent across one full in-page wait appeared on the next
  // fresh navigation). A single in-page wait never refetches, so poll with
  // re-navigation instead — the same retry-by-refetch pattern as
  // verifyVFolder in test-util.ts.
  await expect(async () => {
    await navigateTo(page, 'deployments');
    await expect(row).toBeVisible({ timeout: 15000 });
  }).toPass({ timeout: 60_000 });
  await row.getByRole('button', { name: 'delete' }).click();

  const dialog = page.getByRole('dialog', { name: /Delete Deployment/ });
  await expect(dialog).toBeVisible({ timeout: 10000 });
  const deleteButton = dialog.getByRole('button', {
    name: 'Delete',
    exact: true,
  });
  await expect(deleteButton).toBeDisabled();
  await page.getByPlaceholder(name).fill(name);
  await expect(deleteButton).toBeEnabled({ timeout: 5000 });
  await deleteButton.click();

  await expect(page.getByText(name).first()).toBeHidden({ timeout: 30000 });
}

/**
 * Best-effort safety-net cleanup for a deployment that a test may not have
 * deleted itself (e.g. due to an earlier assertion failure). Never throws.
 */
export async function cleanupDeploymentSafely(
  page: Page,
  name: string,
): Promise<void> {
  try {
    await navigateTo(page, 'deployments');
    const row = page.getByRole('row', {
      name: new RegExp(escapeForRegExp(name)),
    });
    // Use a polling `expect` (not `isVisible()`, which does not reliably
    // retry) with a generous timeout -- under parallel worker load the
    // deployments list can take a while to fetch/render after navigation,
    // and a too-short existence check previously caused this safety net to
    // silently skip cleanup, leaking `e2e-plan-*` rows (observed live).
    await expect(row.first()).toBeVisible({ timeout: 15000 });
    await deleteDeploymentAndVerify(page, name);
  } catch (error) {
    console.warn(
      `[cleanupDeploymentSafely] could not verify cleanup of deployment "${name}":`,
      error,
    );
  }
}

export interface DeploymentFixtures {
  /** Unique model VFolder name, selectable in the Add Revision modal. */
  folderName: string;
}

/**
 * Uploads the GPU-free mock-server fixtures into the provisioned model folder
 * via the FolderExplorerModal (same UI path as serving-deploy-lifecycle).
 */
async function uploadDeploymentFixtureFiles(
  page: Page,
  folderName: string,
  options: { yamlContent?: string } = {},
): Promise<void> {
  const FIXTURE_FILES = [
    'mock_openai_server.py',
    'model-definition.yaml',
    'start.sh',
  ];

  const folderLink = page.getByRole('link', { name: folderName }).first();
  // The folder list is fetched once per navigation, and right after the
  // folder was created the list read can lag behind the mutation — observed
  // live under concurrent worker load. Poll with re-navigation (the same
  // retry-by-refetch pattern as verifyVFolder / deleteDeploymentAndVerify)
  // instead of a single in-page wait that never refetches.
  const openExplorer = async (): Promise<FolderExplorerModal> => {
    await expect(async () => {
      await navigateTo(page, 'data');
      await expect(folderLink).toBeVisible({ timeout: 15000 });
    }).toPass({ timeout: 60_000 });
    await folderLink.click();
    const modal = new FolderExplorerModal(page);
    await modal.waitForOpen();
    await modal.verifyFileExplorerLoaded();
    return modal;
  };

  const modal = await openExplorer();
  // The Astryx file explorer's upload affordance is a DropdownMenu: a trigger
  // button labeled "Upload" that opens a menu with "Upload Files" /
  // "Upload Folder" items (role="menuitem"). Scope the trigger to the
  // explorer dialog (identified by the folder-name heading) so background
  // page content can never shadow it.
  const explorerDialog = page
    .getByRole('dialog')
    .filter({ hasText: folderName });
  await explorerDialog
    .getByRole('button', { name: 'Upload', exact: true })
    .click();

  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('menuitem', { name: 'Upload Files' }).click(),
  ]);
  // `options.yamlContent` swaps in a caller-provided model-definition.yaml
  // body (e.g. a partial fixture defining only `start_command`, to exercise
  // the field-by-field DB-fallback merge) — `setFiles` only accepts either
  // all paths or all in-memory payloads in one call, so once any override is
  // needed every entry is read into a buffer, uploaded under its original
  // fixture filename regardless of source.
  await fileChooser.setFiles(
    options.yamlContent === undefined
      ? FIXTURE_FILES.map((f) => path.join(FIXTURES_DIR, f))
      : await Promise.all(
          FIXTURE_FILES.map(async (f) => ({
            name: f,
            mimeType:
              f === 'model-definition.yaml'
                ? 'text/yaml'
                : 'application/octet-stream',
            buffer:
              f === 'model-definition.yaml'
                ? Buffer.from(options.yamlContent!)
                : await fs.promises.readFile(path.join(FIXTURES_DIR, f)),
          })),
        ),
  );

  // The explorer's file table refreshes when uploads complete, but with
  // several files in flight the refresh can land before the last file's
  // row exists — observed live under load as one of the three rows never
  // appearing within its wait even though the upload itself succeeded.
  // Retry once by closing and reopening the explorer, which refetches the
  // listing (the modal itself has no refresh affordance) — the same
  // eventual-consistency retry convention as verifyVFolder.
  try {
    for (const fileName of FIXTURE_FILES) {
      await modal.verifyFileVisible(fileName);
    }
    await modal.close();
  } catch (error) {
    console.warn(
      `[deployment-fixtures] fixture rows missing after upload; reopening the explorer to refetch the listing:`,
      error,
    );
    await modal.close();
    const reopened = await openExplorer();
    for (const fileName of FIXTURE_FILES) {
      await reopened.verifyFileVisible(fileName);
    }
    await reopened.close();
  }
}

/**
 * Provisions a uniquely-named `e2e-dfx-*` model folder seeded with the
 * GPU-free mock-server fixtures, and returns its name. Callers must clean it up
 * via
 * {@link cleanupDeploymentFixtures} (as `{ folderName }`).
 */
export async function provisionDeploymentModelFolder(
  page: Page,
  options: { yamlContent?: string } = {},
): Promise<string> {
  const folderName = `e2e-dfx-fld-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await createVFolderAndVerify(page, folderName, 'model');
  try {
    await uploadDeploymentFixtureFiles(page, folderName, options);
  } catch (error) {
    await cleanupDeploymentFixtures(page, { folderName });
    throw error;
  }
  return folderName;
}

/**
 * Best-effort teardown of everything THIS RUN created. Never throws — a
 * cleanup hiccup must not mask the real test result.
 *
 * The caller must delete any deployment that references the fixtures BEFORE
 * calling this (the specs' existing deployment cleanup already does).
 */
export async function cleanupDeploymentFixtures(
  page: Page,
  fixtures: Partial<DeploymentFixtures>,
): Promise<void> {
  if (fixtures.folderName) {
    try {
      await moveToTrashAndVerify(page, fixtures.folderName, 'data', {
        skipTrashVerify: true,
      });
      await deleteForeverAndVerifyFromTrash(page, fixtures.folderName);
    } catch (error) {
      console.warn(
        `[deployment-fixtures] primary folder cleanup of "${fixtures.folderName}" failed; retrying delete-from-trash:`,
        error,
      );
      // The folder may already be in Trash (move succeeded, purge failed).
      try {
        await deleteForeverAndVerifyFromTrash(page, fixtures.folderName);
      } catch (retryError) {
        console.warn(
          `[deployment-fixtures] could not purge folder "${fixtures.folderName}" — the global e2e teardown sweep will collect it:`,
          retryError,
        );
      }
    }
  }
}

/**
 * Searches an Add Revision modal select (field label "Preset" /
 * "Model Folder") and selects `optionName` — which must be unique on the
 * cluster, as every provisioned `e2e-dfx-*` name is.
 *
 * Both fields are `BAIComplexSelect`-backed (BAIAvailablePresetSelect /
 * BAIScopedVFolderSelect): the Astryx ComplexSelector's field trigger is a
 * `role="combobox"` named by the field label (`aria-haspopup="dialog"`), and
 * its popup is a
 * `role="dialog"` (aria-labelled with the same field label) hosting a search
 * `TextInput` with `role="combobox"` named "Search options"
 * (ui-common `uic.PagedSelector.searchOptions`, FR-3603 / #8914) plus a
 * `role="listbox"` of plain, clickable `role="option"` rows.
 *
 * Both selects search SERVER-side (the search text drives a refetch), so
 * after typing, the row for `optionName` only exists once the search
 * round-trip lands — waiting for that row and clicking it by name is the
 * settle gate AND the selection in one step (a click on the named row cannot
 * land on a stale neighbor the way blind keyboard-Enter could). The option
 * name is matched as a substring because the rows carry extra content in
 * their accessible name (e.g. the folder details in the description slot). The
 * closing assertion reads the trigger, which renders the selected label once
 * the selection committed.
 */
export async function selectRevisionModalOption(
  page: Page,
  fieldLabel: string,
  optionName: string,
): Promise<void> {
  await page.getByRole('combobox', { name: fieldLabel, exact: true }).click();
  const popup = page.getByRole('dialog', { name: fieldLabel, exact: true });
  await expect(popup).toBeVisible({ timeout: 10000 });
  await popup
    .getByRole('combobox', { name: 'Search options', exact: true })
    .fill(optionName);
  const option = popup.getByRole('option', { name: optionName }).first();
  await expect(option).toBeVisible({ timeout: 15000 });
  await option.click();
  await expect(popup).toBeHidden({ timeout: 5000 });
  await expect(
    page.getByRole('combobox', { name: fieldLabel, exact: true }),
  ).toContainText(optionName, { timeout: 5000 });
}
