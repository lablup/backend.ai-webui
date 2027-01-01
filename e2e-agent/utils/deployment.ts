import type { Browser } from "@e2e-dev/web";

export type DeploymentInfo = {
  id: string;
  status: string;
  desiredReplicaCount: number | null;
  /** A current or a deploying revision is attached. */
  hasRevision: boolean;
};

// Soft-deleted deployments stay listed as STOPPING, then STOPPED.
const GONE = ["STOPPING", "STOPPED"];

// Finds the signed-in user's live deployment named `name` and, with `remove`,
// deletes it. `deleteModelDeployment` takes the raw UUID, not the global id.
function deploymentOp(
  browser: Browser,
  name: string,
  remove: boolean,
): Promise<{ info?: DeploymentInfo | null; result: string }> {
  return browser.evaluate(
    async ({
      deploymentName,
      remove,
      gone,
    }: {
      deploymentName: string;
      remove: boolean;
      gone: string[];
    }): Promise<any> => {
      const client = (globalThis as any).backendaiclient;
      if (client?.ready !== true) {
        return { info: undefined, result: "not ready" };
      }
      const data = await client.query(
        `query($filter: DeploymentFilter) {
          myDeployments(filter: $filter, limit: 50) {
            edges { node {
              id
              metadata { name status }
              replicaState { desiredReplicaCount }
              currentRevision { id }
              deployingRevision { id }
            } }
          }
        }`,
        { filter: { name: { equals: deploymentName } } },
      );
      const nodes = (data?.myDeployments?.edges ?? [])
        .map((edge: any) => edge?.node)
        .filter(
          (node: any) =>
            node?.metadata?.name === deploymentName &&
            !gone.includes(node?.metadata?.status),
        );
      if (nodes.length === 0) return { info: null, result: "already gone" };
      const node = nodes[0];
      const info = {
        id: node.id as string,
        status: node.metadata.status as string,
        desiredReplicaCount: (node.replicaState?.desiredReplicaCount ??
          null) as number | null,
        hasRevision:
          node.currentRevision != null || node.deployingRevision != null,
      };
      if (!remove) return { info, result: "found" };
      const results: string[] = [];
      for (const n of nodes) {
        const raw = atob(n.id).split(":").pop();
        try {
          await client.query(
            `mutation($id: ID!) { deleteModelDeployment(input: { id: $id }) { id } }`,
            { id: raw },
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
 * Creates a model-type folder owned by the signed-in user on the default
 * host. A revision needs a model folder; an empty one is enough to submit.
 */
export function createModelFolder(browser: Browser, name: string) {
  return browser.evaluate(async (folderName: string) => {
    const client = (globalThis as any).backendaiclient;
    const host = (await client.vfolder.list_hosts())?.default;
    await client.vfolder.create(
      folderName,
      host,
      "",
      "model",
      "rw",
      false,
      false,
    );
    return host as string;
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
        `query { deploymentRevisionPresets(limit: 100) {
          edges { node { name rank } }
        } }`,
        {},
      );
      const names: Array<{ name: string; rank: number }> = (
        data?.deploymentRevisionPresets?.edges ?? []
      ).map((edge: any) => edge.node);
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
      const fakeRevision = {
        id: btoa(`ModelRevision:${revisionUuid}`),
        fieldId: revisionUuid,
        revisionNumber: 1,
        createdAt: "2026-01-01T00:00:00+00:00",
        revisionPresetId: null,
        clusterConfig: { mode: "SINGLE_NODE", size: 1 },
        resourceConfig: { resourceOpts: null },
        resourceSlots: [],
        modelRuntimeConfig: {
          runtimeVariantId: "00000000-0000-0000-0000-0000000000a2",
          runtimeVariant: null,
          inferenceRuntimeConfig: null,
          environ: null,
          runtimeVariantPresetValues: [],
        },
        modelMountConfig: null,
        modelDefinition: null,
        extraMounts: [],
        imageV2: null,
      };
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
        if (deployment?.metadata?.name !== name) return response;
        if (patch.status) deployment.metadata.status = patch.status;
        if (patch.withRevision) deployment.currentRevision = fakeRevision;
        if (patch.desiredReplicaCount !== undefined) {
          deployment.replicaState = {
            ...deployment.replicaState,
            desiredReplicaCount: patch.desiredReplicaCount,
          };
        }
        if (patch.runningReplicaCount !== undefined) {
          deployment.runningReplicas = { count: patch.runningReplicaCount };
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
        if (node.metadata?.name === name) node.metadata.status = "READY";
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
