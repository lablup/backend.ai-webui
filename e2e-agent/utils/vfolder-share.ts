import type { Browser } from "@e2e-dev/web";

// API preparation for folder-sharing flows. Every call runs through the signed-in
// admin's `globalThis.backendaiclient`, so the page must be on the app.

const VFOLDER_HOST_PERMISSIONS = [
  "create-vfolder",
  "modify-vfolder",
  "delete-vfolder",
  "mount-in-session",
  "upload-file",
  "download-file",
  "invite-others",
  "set-user-specific-permission",
];

// Creates a project in the admin's domain with the admin as its only member and
// returns its UUID. `withVFolderHost` lets the project own folders on the
// admin's default host (a new project is allowed no host).
export function createProjectWithSelf(
  browser: Browser,
  name: string,
  { withVFolderHost = false }: { withVFolderHost?: boolean } = {},
) {
  return browser.evaluate(
    async ({ projectName, withVFolderHost, permissions }) => {
      const client = (globalThis as any).backendaiclient;
      const me = await client.query(`query { user { id domain_name } }`, {});
      let allowedHosts = "{}";
      if (withVFolderHost) {
        const hosts = await client.vfolder.list_hosts();
        const host = hosts?.default || hosts?.allowed?.[0];
        if (!host) throw new Error("no vfolder host is allowed");
        allowedHosts = JSON.stringify({ [host]: permissions });
      }
      const created = await client.query(
        `mutation($name: String!, $props: GroupInput!) {
          create_group(name: $name, props: $props) { ok msg group { id } }
        }`,
        {
          name: projectName,
          props: {
            domain_name: me.user.domain_name,
            is_active: true,
            allowed_vfolder_hosts: allowedHosts,
          },
        },
      );
      const gid = created?.create_group?.group?.id;
      if (!created?.create_group?.ok || !gid) {
        throw new Error(`create_group failed: ${created?.create_group?.msg}`);
      }
      const modified = await client.query(
        `mutation($gid: UUID!, $props: ModifyGroupInput!) {
          modify_group(gid: $gid, props: $props) { ok msg }
        }`,
        { gid, props: { user_update_mode: "add", user_uuids: [me.user.id] } },
      );
      if (!modified?.modify_group?.ok) {
        throw new Error(`modify_group failed: ${modified?.modify_group?.msg}`);
      }
      return gid as string;
    },
    {
      projectName: name,
      withVFolderHost,
      permissions: VFOLDER_HOST_PERMISSIONS,
    },
  );
}

// Deletes then purges every project named exactly `name`.
export function purgeProjectsByName(browser: Browser, name: string) {
  return browser
    .evaluate(async (projectName: string) => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) return "failed: not ready";
      const data = await client.query(
        `query { groups(is_active: null) { id name } }`,
        {},
      );
      const ids: string[] = (data?.groups ?? [])
        .filter((g: any) => g?.name === projectName)
        .map((g: any) => g.id);
      if (ids.length === 0) return "already gone";
      const results: string[] = [];
      for (const gid of ids) {
        await client
          .query(`mutation($gid: UUID!) { delete_group(gid: $gid) { ok } }`, {
            gid,
          })
          .catch(() => {});
        const purged = await client
          .query(
            `mutation($gid: UUID!) { purge_group(gid: $gid) { ok msg } }`,
            { gid },
          )
          .catch((e: any) => ({ purge_group: { ok: false, msg: `${e}` } }));
        results.push(
          purged?.purge_group?.ok
            ? "purged"
            : `failed: ${purged?.purge_group?.msg}`,
        );
      }
      return results.join(", ");
    }, name)
    .catch((e) => `failed: ${e}`);
}

// Creates a folder owned by the project, on the project's default host.
export function createProjectVFolder(
  browser: Browser,
  name: string,
  projectId: string,
) {
  return browser.evaluate(
    async ({ folderName, projectId }) => {
      const client = (globalThis as any).backendaiclient;
      const hosts = await client.vfolder.list_hosts(projectId);
      const host = hosts?.default || hosts?.allowed?.[0];
      if (!host) throw new Error("no vfolder host is allowed");
      const created = await client.vfolder.create(folderName, host, projectId);
      return created?.id as string;
    },
    { folderName: name, projectId },
  );
}

// The status of the folder's pending or accepted share addressed to the
// project, or "absent".
export function projectShareStatus(
  browser: Browser,
  vfolderId: string,
  projectId: string,
) {
  return browser
    .evaluate(
      async ({ vfolderId, projectId }) => {
        const client = (globalThis as any).backendaiclient;
        if (client?.ready !== true) return "not ready";
        const data = await client.query(
          `query($scope: EntityShareScope!) {
            entityShares(
              scope: $scope
              filter: { status: { in: [PENDING, ACCEPTED] } }
              limit: 100
            ) {
              edges { node { recipientEntityType recipientEntityId status } }
            }
          }`,
          {
            scope: {
              target: [{ entityType: "vfolder", entityId: vfolderId }],
            },
          },
        );
        const share = (data?.entityShares?.edges ?? [])
          .map((edge: any) => edge?.node)
          .find(
            (node: any) =>
              node?.recipientEntityType === "project" &&
              node?.recipientEntityId === projectId,
          );
        return (share?.status as string | undefined) ?? "absent";
      },
      { vfolderId, projectId },
    )
    .catch((e) => `failed: ${e}`);
}
