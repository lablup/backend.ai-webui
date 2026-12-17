import type { Browser } from "@e2e-dev/web";

export type DeploymentInfo = {
  id: string;
  status: string;
  desiredReplicaCount: number | null;
  /** A current or a deploying revision is attached. */
  hasRevision: boolean;
};

// A terminated deployment stays listed as TERMINATING, then TERMINATED.
const GONE = ["TERMINATING", "TERMINATED"];

// Finds the signed-in user's live deployment named `name` and, with `remove`,
// terminates it.
function deploymentOp(browser: Browser, name: string, remove: boolean) {
  return browser.evaluate(
    async ({
      deploymentName,
      remove,
      gone,
    }: {
      deploymentName: string;
      remove: boolean;
      gone: string[];
    }) => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) {
        return { info: undefined, result: "not ready" };
      }
      const data = await client.query(
        `query($filter: ScopedDeploymentFilter) {
          myDeployments(filter: $filter, limit: 50) {
            items {
              entityId
              name
              state
              desiredReplicaCount
              currentRevisionId
              targetRevisionId
            }
          }
        }`,
        { filter: { name: { equals: deploymentName } } },
      );
      const nodes = (data?.myDeployments?.items ?? []).filter(
        (node: any) =>
          node?.name === deploymentName && !gone.includes(node?.state),
      );
      if (nodes.length === 0) return { info: null, result: "already gone" };
      const node = nodes[0];
      const info = {
        id: node.entityId as string,
        status: node.state as string,
        desiredReplicaCount: (node.desiredReplicaCount ?? null) as
          number | null,
        hasRevision:
          node.currentRevisionId != null || node.targetRevisionId != null,
      };
      if (!remove) return { info, result: "found" };
      const results: string[] = [];
      for (const n of nodes) {
        try {
          await client.query(
            `mutation($id: UUID!) {
              terminateDeployment(id: $id, input: { force: true }) { entityId }
            }`,
            { id: n.entityId },
          );
          results.push("deleted");
        } catch (e: any) {
          results.push(`failed: ${e?.message ?? e?.title ?? e}`);
        }
      }
      return { info, result: results.join(", ") };
    },
    { deploymentName: name, remove, gone: GONE },
  );
}

/**
 * The signed-in user's live (not deleted) deployment named `name`, null when
 * there is none, or undefined when it could not be read (so a poll retries).
 */
export function deploymentInfo(
  browser: Browser,
  name: string,
): Promise<DeploymentInfo | null | undefined> {
  return deploymentOp(browser, name, false)
    .then((r) => r.info)
    .catch(() => undefined);
}

/** Deletes every live deployment of the signed-in user named `name`. */
export function deleteDeployment(browser: Browser, name: string) {
  return deploymentOp(browser, name, true)
    .then((r) => r.result)
    .catch((e) => `failed: ${e}`);
}

/**
 * Creates a model-type folder owned by the signed-in user on the first
 * storage volume it may create folders on. A revision needs a model folder;
 * an empty one is enough to submit. Returns the volume name.
 */
export function createModelFolder(browser: Browser, name: string) {
  return browser.evaluate(async (folderName: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query { myStorageVolumePermissions { storageVolumeId name permissions } }`,
      {},
    );
    const volume = (data?.myStorageVolumePermissions ?? []).find((v: any) =>
      v.permissions.includes("CREATE"),
    );
    if (!volume) throw new Error("no storage volume allows creating folders");
    await client.query(
      `mutation($input: CreateVFolderInput!) {
        createVFolder(input: $input) { entityId }
      }`,
      {
        input: {
          name: folderName,
          storageVolumeId: volume.storageVolumeId,
          usageMode: "MODEL",
        },
      },
    );
    return volume.name as string;
  }, name);
}

/**
 * The name of a deployment preset the signed-in user can pick, used read-only.
 * The name must find one preset in the selector's "contains" search.
 */
export function availablePresetName(browser: Browser) {
  return browser
    .evaluate(async () => {
      const client = (globalThis as any).backendaiclient;
      const data = await client.query(
        `query { publicDeploymentRevisionPresets(limit: 100) {
          items { name rank }
        } }`,
        {},
      );
      const names: Array<{ name: string; rank: number }> =
        data?.publicDeploymentRevisionPresets?.items ?? [];
      const all = names.map((n) => n.name);
      const unique = names
        .filter(
          (n) =>
            all.filter((m) => m.toLowerCase().includes(n.name.toLowerCase()))
              .length === 1,
        )
        .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
      return unique[0]?.name ?? null;
    })
    .catch(() => null);
}

export type DeploymentPatch = {
  status?: string;
  withRevision?: boolean;
  desiredReplicaCount?: number;
  runningReplicaCount?: number;
};

const FAKE_REVISION_UUID = "00000000-0000-0000-0000-0000000000a1";

/**
 * From the next navigation on, rewrites the named deployment in every
 * `DeploymentDetailPageQuery` response, so the page's banners can be checked
 * for states a shell without a model cannot reach (ready, running replicas).
 * Nothing is written to the server.
 */
export async function patchDeploymentDetail(
  browser: Browser,
  name: string,
  patch: DeploymentPatch,
) {
  await browser.addInitScript(
    ({
      name,
      patch,
      revisionUuid,
    }: {
      name: string;
      patch: DeploymentPatch;
      revisionUuid: string;
    }) => {
      const originalFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const response = await originalFetch(input, init);
        const body = init?.body;
        if (
          typeof body !== "string" ||
          !/query\s+DeploymentDetailPageQuery\b/.test(body)
        ) {
          return response;
        }
        let json: any;
        try {
          json = await response.clone().json();
        } catch {
          return response;
        }
        const deployment = json?.data?.deployment;
        if (deployment?.name !== name) return response;
        if (patch.status) deployment.state = patch.status;
        if (patch.withRevision) deployment.currentRevisionId = revisionUuid;
        if (patch.desiredReplicaCount !== undefined) {
          deployment.desiredReplicaCount = patch.desiredReplicaCount;
        }
        if (patch.runningReplicaCount !== undefined) {
          deployment.runningReplicas = {
            totalCount: patch.runningReplicaCount,
          };
        }
        return new Response(JSON.stringify(json), {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      };
    },
    { name, patch, revisionUuid: FAKE_REVISION_UUID },
  );
}

/**
 * From the next navigation on, reports the named deployment as READY in every
 * `DeploymentListPageQuery` response: a shell without a revision stays
 * PENDING, and only a READY or HEALTHY deployment reads as paused.
 */
export async function reportDeploymentReadyInList(
  browser: Browser,
  name: string,
) {
  await browser.addInitScript((name: string) => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      const body = init?.body;
      if (
        typeof body !== "string" ||
        !body.includes("DeploymentListPageQuery")
      ) {
        return response;
      }
      let json: any;
      try {
        json = await response.clone().json();
      } catch {
        return response;
      }
      const markReady = (value: unknown): void => {
        if (!value || typeof value !== "object") return;
        const node = value as Record<string, any>;
        if (node.name === name && "state" in node) node.state = "READY";
        Object.values(node).forEach(markReady);
      };
      markReady(json);
      return new Response(JSON.stringify(json), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    };
  }, name);
}
