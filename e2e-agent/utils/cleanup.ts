import { type Browser, test as base } from "@e2e-dev/web";
import { type App, type JsonValue, expect } from "e2e";
import { deleteDeployment } from "./deployment";
import { purgeProjectsByName } from "./vfolder-share";
import { writeUserSettings } from "./webui-settings";

const isClientReady = (browser: Browser) =>
  browser
    .evaluate(() => (globalThis as any).backendaiclient?.ready === true)
    .catch(() => false);

// A failed test can leave the page off the app or mid-navigation.
export async function ensureClient(app: App, browser: Browser) {
  if (await isClientReady(browser)) return;
  await app.open("/summary");
  await expect
    .poll(() => isClientReady(browser), { timeout: 15_000 })
    .toBe(true);
}

async function destroySession(browser: Browser, name: string) {
  return browser
    .evaluate(async (sessionName: string) => {
      try {
        await (globalThis as any).backendaiclient.destroy(sessionName);
        return "terminated";
      } catch (e: any) {
        if (e?.statusCode === 404) return "already gone";
        return `failed: ${e?.statusCode} ${e?.title ?? e?.msg ?? e}`;
      }
    }, name)
    .catch((e) => `failed: ${e}`);
}

export async function terminateSession(
  app: App,
  browser: Browser,
  name: string,
) {
  let result = await destroySession(browser, name);
  // A navigation can destroy the page context mid-evaluate; retry once.
  if (/context was destroyed|navigation/i.test(result)) {
    await ensureClient(app, browser).catch(() => {});
    result = await destroySession(browser, name);
  }
  console.log(`[cleanup] ${name}: ${result}`);
}

export type VFolderInfo = {
  id: string;
  state: string;
  projectId: string;
  usageMode: string;
};

// Finds the folder the signed-in user sees (`myVFolders` reads the user's own
// and every project's folders) and, with `purge`, deletes it forever.
function vfolderOp(browser: Browser, name: string, purge: boolean) {
  return browser.evaluate(
    async ({ folderName, purge }: { folderName: string; purge: boolean }) => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) return { folder: null, result: "not ready" };
      const found = await client.query(
        `query($filter: ScopedVFolderFilter) {
          myVFolders(filter: $filter, limit: 1) {
            items { entityId state projectId usageMode }
          }
        }`,
        {
          filter: {
            name: { equals: folderName },
            state: { in: ["CREATING", "READY", "FAILED", "DELETED"] },
          },
        },
      );
      const folder = found?.myVFolders?.items?.[0] ?? null;
      if (!folder) return { folder: null, result: "already gone" };
      const info = {
        id: folder.entityId as string,
        state: folder.state as string,
        projectId: folder.projectId as string,
        usageMode: folder.usageMode as string,
      };
      if (!purge) return { folder: info, result: "found" };
      try {
        if (folder.state === "READY") {
          await client.query(
            `mutation($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
            { id: folder.entityId },
          );
        }
        await client.query(
          `mutation($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
          { id: folder.entityId },
        );
        return { folder: info, result: "deleted" };
      } catch (e: any) {
        return {
          folder: info,
          result: `failed: ${e?.statusCode} ${e?.title ?? e?.msg ?? e}`,
        };
      }
    },
    { folderName: name, purge },
  );
}

// The folder's state as the signed-in user sees it, or null.
export function vfolderInfo(
  browser: Browser,
  name: string,
): Promise<VFolderInfo | null> {
  return vfolderOp(browser, name, false)
    .then((r) => r.folder)
    .catch(() => null);
}

export async function vfolderStatus(browser: Browser, name: string) {
  return (await vfolderInfo(browser, name))?.state ?? "absent";
}

function purgeVFolder(browser: Browser, name: string) {
  return vfolderOp(browser, name, true)
    .then((r) => r.result)
    .catch((e) => `failed: ${e}`);
}

export const test = base.extend<{
  sessionsToCleanup: string[];
  vfoldersToCleanup: string[];
  projectsToCleanup: string[];
  deploymentsToCleanup: string[];
  userSettingsToRestore: Record<
    string,
    { value: JsonValue; ifStill: JsonValue }
  >;
}>({
  sessionsToCleanup: async ({ app, browser }, use) => {
    const names: string[] = [];
    await use(names);
    if (names.length === 0) return;
    try {
      await ensureClient(app, browser);
    } catch (e) {
      console.log(`[cleanup] the app client never became ready: ${e}`);
      return;
    }
    for (const name of names) {
      await terminateSession(app, browser, name);
    }
  },
  projectsToCleanup: async ({ app, browser }, use) => {
    const names: string[] = [];
    await use(names);
    if (names.length === 0) return;
    try {
      await ensureClient(app, browser);
    } catch (e) {
      console.log(`[cleanup] the app client never became ready: ${e}`);
      return;
    }
    for (const name of names) {
      let result = await purgeProjectsByName(browser, name);
      if (/context was destroyed|navigation/i.test(result)) {
        await ensureClient(app, browser).catch(() => {});
        result = await purgeProjectsByName(browser, name);
      }
      console.log(`[cleanup] ${name}: ${result}`);
    }
  },
  // Depends on projectsToCleanup so folders (and their shares) go first.
  vfoldersToCleanup: async ({ app, browser, projectsToCleanup: _ }, use) => {
    const names: string[] = [];
    await use(names);
    if (names.length === 0) return;
    try {
      await ensureClient(app, browser);
    } catch (e) {
      console.log(`[cleanup] the app client never became ready: ${e}`);
      return;
    }
    for (const name of names) {
      let result = await purgeVFolder(browser, name);
      if (/context was destroyed|navigation/i.test(result)) {
        await ensureClient(app, browser).catch(() => {});
        result = await purgeVFolder(browser, name);
      }
      console.log(`[cleanup] ${name}: ${result}`);
    }
  },
  // Depends on vfoldersToCleanup so deployments (whose revisions mount the
  // folders) go first.
  deploymentsToCleanup: async ({ app, browser, vfoldersToCleanup: _ }, use) => {
    const names: string[] = [];
    await use(names);
    if (names.length === 0) return;
    try {
      await ensureClient(app, browser);
    } catch (e) {
      console.log(`[cleanup] the app client never became ready: ${e}`);
      return;
    }
    for (const name of names) {
      let result = await deleteDeployment(browser, name);
      if (/context was destroyed|navigation/i.test(result)) {
        await ensureClient(app, browser).catch(() => {});
        result = await deleteDeployment(browser, name);
      }
      console.log(`[cleanup] ${name}: ${result}`);
    }
  },
  // Account settings a flow changes on the shared account: `value` (read
  // before the change) goes back only while the setting still holds `ifStill`.
  userSettingsToRestore: async ({ app, browser }, use) => {
    const entries: Record<string, { value: JsonValue; ifStill: JsonValue }> =
      {};
    await use(entries);
    if (Object.keys(entries).length === 0) return;
    const values = Object.fromEntries(
      Object.entries(entries).map(([name, e]) => [name, e.value]),
    );
    const onlyIf = Object.fromEntries(
      Object.entries(entries).map(([name, e]) => [name, e.ifStill]),
    );
    try {
      await ensureClient(app, browser);
      const written = await writeUserSettings(browser, values, onlyIf);
      console.log(`[cleanup] user settings restored: ${written}`);
    } catch (e) {
      console.log(`[cleanup] could not restore user settings: ${e}`);
    }
  },
});
