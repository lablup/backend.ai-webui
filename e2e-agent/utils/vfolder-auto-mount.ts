import type { Browser } from "@e2e-dev/web";
import { test as base, ensureClient, vfolderInfo } from "./cleanup";

export type VFolderAutoMount = {
  id: string;
  scopeType: string;
  scopeId: string;
  mountDestination: string;
};

// The auto-mount of the folder the signed-in user sees as `name`, null when
// it has none, or undefined when the folder or the client is not there.
export async function vfolderAutoMount(
  browser: Browser,
  name: string,
): Promise<VFolderAutoMount | null | undefined> {
  const folder = await vfolderInfo(browser, name);
  if (!folder) return undefined;
  return browser
    .evaluate(async (vfolderId: string) => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) return undefined;
      const result = await client.query(
        `query ($vfolderId: UUID!) {
          vfolderV2(vfolderId: $vfolderId) {
            vfolderAutoMounts(limit: 1) {
              edges { node { entityId scopeType scopeId mountDestination } }
            }
          }
        }`,
        { vfolderId },
      );
      const node = result?.vfolderV2?.vfolderAutoMounts?.edges?.[0]?.node;
      return node
        ? {
            id: node.entityId as string,
            scopeType: node.scopeType as string,
            scopeId: node.scopeId as string,
            mountDestination: node.mountDestination as string,
          }
        : null;
    }, folder.id)
    .catch(() => undefined);
}

// Creates a general folder owned by the project `projectId`, as the Data
// page's "Create Folder" does; returns an error text or "created".
export function createFolderInProject(
  browser: Browser,
  projectId: string,
  name: string,
) {
  return browser
    .evaluate(
      async ({ projectId, name }: { projectId: string; name: string }) => {
        const client = (globalThis as any).backendaiclient;
        if (client?.ready !== true) return "not ready";
        try {
          const result = await client.query(
            `mutation ($projectId: UUID!, $input: CreateVFolderInScopeInput!) {
              createVFolderInProject(projectId: $projectId, input: $input) {
                vfolder { entityId }
              }
            }`,
            {
              projectId,
              input: { name, usageMode: "GENERAL", permission: "READ_ONLY" },
            },
          );
          return result?.createVFolderInProject?.vfolder?.entityId
            ? "created"
            : `failed: ${JSON.stringify(result)}`;
        } catch (e: any) {
          return `failed: ${e?.statusCode} ${e?.title ?? e?.message ?? e}`;
        }
      },
      { projectId, name },
    )
    .catch((e) => `failed: ${e}`);
}

function deleteAutoMount(browser: Browser, id: string) {
  return browser
    .evaluate(async (autoMountId: string) => {
      const client = (globalThis as any).backendaiclient;
      try {
        await client.query(
          `mutation ($input: DeleteVFolderAutoMountInput!) {
            deleteVfolderAutoMount(input: $input) { vfolderAutoMount { id } }
          }`,
          { input: { id: autoMountId } },
        );
        return "removed";
      } catch (e: any) {
        return `failed: ${e?.statusCode} ${e?.title ?? e?.message ?? e}`;
      }
    }, id)
    .catch((e) => `failed: ${e}`);
}

// `vfoldersToCleanup`, plus the auto-mount of each folder pushed to
// `autoMountsToCleanup`, removed before the folder: a USER auto-mount mounts
// into every session its user creates, so it must not outlive the test.
export const test = base.extend<{ autoMountsToCleanup: string[] }>({
  autoMountsToCleanup: async ({ app, browser, vfoldersToCleanup: _ }, use) => {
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
      let autoMount = await vfolderAutoMount(browser, name);
      // undefined is "could not tell" (page mid-navigation, or no folder):
      // retry once on a ready client before treating it as nothing to remove.
      if (autoMount === undefined) {
        await ensureClient(app, browser).catch(() => {});
        autoMount = await vfolderAutoMount(browser, name);
      }
      let result: string;
      if (autoMount) {
        result = await deleteAutoMount(browser, autoMount.id);
      } else if (autoMount === null) {
        result = "no auto-mount";
      } else {
        result = (await vfolderInfo(browser, name))
          ? "failed: could not read the folder's auto-mount"
          : "no folder";
      }
      console.log(`[cleanup] auto-mount of ${name}: ${result}`);
    }
  },
});
