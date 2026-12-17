import type { Browser } from "@e2e-dev/web";

// API preparation for folder-sharing flows. Every call runs through the signed-in
// admin's `globalThis.backendaiclient`, so the page must be on the app.

// Creates a project in the admin's domain with the admin as its only member and
// returns its UUID. A v2 project has no folder host list: its folders go on the
// storage volume the creator may use, so `withVFolderHost` is kept only for
// the callers and has no effect.
export function createProjectWithSelf(
  browser: Browser,
  name: string,
  _options: { withVFolderHost?: boolean } = {},
) {
  return browser.evaluate(async (projectName: string) => {
    const client = (globalThis as any).backendaiclient;
    const me = await client.query(
      `query { myUser { entityId domain { entityId } } }`,
      {},
    );
    const created = await client.query(
      `mutation($input: CreateProjectInput!) {
        createProject(input: $input) { entityId }
      }`,
      {
        input: { domainId: me.myUser.domain.entityId, name: projectName },
      },
    );
    const id = created?.createProject?.entityId;
    if (!id) throw new Error("createProject returned no project");
    await client.query(
      `mutation($id: UUID!, $input: JoinProjectUsersInput!) {
        joinProjectUsers(id: $id, input: $input) { changedUserIds }
      }`,
      { id, input: { userIds: [me.myUser.entityId] } },
    );
    return id as string;
  }, name);
}

// Deletes then purges every project named exactly `name`.
export function purgeProjectsByName(browser: Browser, name: string) {
  return browser
    .evaluate(async (projectName: string) => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) return "failed: not ready";
      const data = await client.query(
        `query($name: String!) {
          adminProjects(
            filter: { name: { equals: $name }, state: { in: [READY, DELETED] } }
            limit: 100
          ) { items { entityId } }
        }`,
        { name: projectName },
      );
      const ids: string[] = (data?.adminProjects?.items ?? []).map(
        (p: any) => p.entityId,
      );
      if (ids.length === 0) return "already gone";
      const results: string[] = [];
      for (const id of ids) {
        await client
          .query(
            `mutation($id: UUID!) { deleteProject(id: $id) { entityId } }`,
            { id },
          )
          .catch(() => {});
        const purged = await client
          .query(
            `mutation($id: UUID!) { purgeProject(id: $id) { entityId } }`,
            { id },
          )
          .then(() => "purged")
          .catch((e: any) => `failed: ${e?.message ?? e}`);
        results.push(purged);
      }
      return results.join(", ");
    }, name)
    .catch((e) => `failed: ${e}`);
}

// Creates a folder owned by the project, on the first storage volume the
// admin may create folders on.
export function createProjectVFolder(
  browser: Browser,
  name: string,
  projectId: string,
) {
  return browser.evaluate(
    async ({ folderName, projectId }) => {
      const client = (globalThis as any).backendaiclient;
      const volumes = await client.query(
        `query { myStorageVolumePermissions { storageVolumeId permissions } }`,
        {},
      );
      const volume = (volumes?.myStorageVolumePermissions ?? []).find(
        (v: any) => v.permissions.includes("CREATE"),
      );
      if (!volume) throw new Error("no storage volume allows creating folders");
      const created = await client.query(
        `mutation($input: CreateVFolderInput!) {
          createVFolder(input: $input) { entityId }
        }`,
        {
          input: {
            name: folderName,
            projectId,
            storageVolumeId: volume.storageVolumeId,
          },
        },
      );
      return created?.createVFolder?.entityId as string;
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
            scopedEntityShares(
              scope: $scope
              filter: { status: { in: [PENDING, ACCEPTED] } }
              limit: 100
            ) {
              items { recipientEntityType recipientEntityId status }
            }
          }`,
          {
            scope: {
              target: [{ entityType: "vfolder", entityId: vfolderId }],
            },
          },
        );
        const share = (data?.scopedEntityShares?.items ?? []).find(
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
