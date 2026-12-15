import type { Browser } from "@e2e-dev/web";
import { type App, expect } from "e2e";
import { assertAdminPart } from "./admin-part";
import { ensureClient } from "./cleanup";

/**
 * API helpers for the admin console's Environments page (`e2e-agent/admin/environment/`).
 * Every helper talks to the signed-in admin's in-page `backendaiclient`.
 */

export type RegistryState = {
  entityId: string;
  registryName: string;
  url: string;
  type: string;
  project: string | null;
  /** Related to the signed-in admin's domain: the "Enabled" switch. */
  enabled: boolean;
};

/** The registry named exactly `name`, or null when there is none. */
export function readRegistry(
  browser: Browser,
  name: string,
): Promise<RegistryState | null> {
  return browser.evaluate(async (name: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($filter: ContainerRegistryV2Filter, $domain: String!) {
        adminContainerRegistriesV2(filter: $filter, limit: 10, offset: 0) {
          edges { node {
            entityId registryName url type project
            currentDomain: domains(filter: { name: { equals: $domain } }) { count }
          } }
        }
      }`,
      {
        filter: { registryName: { equals: name } },
        domain: client._config.domainName,
      },
    );
    const nodes = (data?.adminContainerRegistriesV2?.edges ?? [])
      .map((e: any) => e?.node)
      .filter(Boolean);
    if (nodes.length > 1)
      throw new Error(`${nodes.length} registries named ${name}`);
    const node = nodes[0];
    if (!node) return null;
    return {
      entityId: String(node.entityId),
      registryName: String(node.registryName),
      url: String(node.url),
      type: String(node.type),
      project: node.project ?? null,
      enabled: (node.currentDomain?.count ?? 0) > 0,
    };
  }, name);
}

/** Every registry with the fields its list row shows, for read-only list checks. */
export function registryList(
  browser: Browser,
): Promise<{ name: string; url: string; rowText: string }[]> {
  return browser.evaluate(async () => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query { adminContainerRegistriesV2(limit: 100, offset: 0) {
        edges { node { registryName url type project username } }
      } }`,
      {},
    );
    return (data?.adminContainerRegistriesV2?.edges ?? [])
      .map((e: any) => e?.node)
      .filter((n: any) => typeof n?.registryName === "string")
      .map((n: any) => ({
        name: n.registryName,
        url: String(n.url ?? ""),
        rowText: [n.registryName, n.url, n.type, n.project, n.username]
          .filter(Boolean)
          .join(" "),
      }));
  });
}

export const registryNames = (browser: Browser): Promise<string[]> =>
  registryList(browser).then((list) => list.map((r) => r.name));

/**
 * Creates a docker registry the test owns, as the Add Registry dialog does
 * (no allowed projects, not related to the domain). Push `name` to
 * `registriesToCleanup` first; this throws outside the admin part.
 */
export async function createRegistry(
  app: App,
  browser: Browser,
  registry: { name: string; url: string; project: string },
): Promise<RegistryState> {
  assertAdminPart("createRegistry");
  await ensureClient(app, browser);
  await browser.evaluate(
    async (registry: { name: string; url: string; project: string }) => {
      const client = (globalThis as any).backendaiclient;
      const data = await client.query(
        `mutation($props: CreateContainerRegistryNodeInputV2!) {
          create_container_registry_node_v2(props: $props) {
            container_registry { row_id }
          }
        }`,
        {
          props: {
            registry_name: registry.name,
            url: registry.url,
            type: "docker",
            project: registry.project,
            is_global: false,
          },
        },
      );
      if (!data?.create_container_registry_node_v2?.container_registry) {
        throw new Error(`registry ${registry.name} was not created`);
      }
      return "created";
    },
    registry,
  );
  let state: RegistryState | null = null;
  await expect
    .poll(async () => (state = await readRegistry(browser, registry.name)), {
      timeout: 15_000,
    })
    .not.toBeNull();
  return state as unknown as RegistryState;
}

export type ImageRow = {
  /** The image UUID `imageSnapshots.capture` takes. */
  imageId: string;
  /** `<registry>/<namespace>:<tag>`, the Full Image Path column and the rescan toast. */
  canonical: string;
  architecture: string;
};

/**
 * The first ALIVE image of the Images tab's default view (newest first), so a
 * test pins the row the page opens on.
 */
export function firstListedImage(browser: Browser): Promise<ImageRow> {
  return browser.evaluate(async () => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($scope: ScopeField!) { image_nodes(scope_id: $scope, first: 1, offset: 0, order: "-created_at", filter_by_statuses: [ALIVE]) {
        edges { node { id registry namespace tag architecture } }
      } }`,
      // The scope the Images tab lists without a project (ImageList.tsx).
      { scope: `domain:${client._config.domainName}` },
    );
    const node = data?.image_nodes?.edges?.[0]?.node;
    if (!node) throw new Error("the image list is empty");
    const [, imageId] = atob(node.id).split(":");
    return {
      imageId,
      canonical: `${node.registry}/${node.namespace}:${node.tag}`,
      architecture: String(node.architecture),
    };
  });
}

/** The image's `ai.backend.service-ports` label value, or null when unset. */
export function servicePorts(
  browser: Browser,
  imageId: string,
): Promise<string | null> {
  return browser.evaluate(async (imageId: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($id: GlobalIDField!) { image_node(id: $id) { labels { key value } } }`,
      { id: btoa(`ImageNode:${imageId}`) },
    );
    const label = (data?.image_node?.labels ?? []).find(
      (l: any) => l?.key === "ai.backend.service-ports",
    );
    return label ? (label.value ?? "") : null;
  }, imageId);
}

/** Changes a test-owned registry's URL and project, as the Edit Registry dialog saves them. */
export async function updateRegistry(
  browser: Browser,
  entityId: string,
  props: { url: string; project: string },
): Promise<void> {
  assertAdminPart("updateRegistry");
  await browser.evaluate(
    async ({ entityId, props }) => {
      const client = (globalThis as any).backendaiclient;
      const data = await client.query(
        `mutation($id: String!, $props: ModifyContainerRegistryNodeInputV2!) {
          modify_container_registry_node_v2(id: $id, props: $props) {
            container_registry { row_id }
          }
        }`,
        { id: entityId, props },
      );
      if (!data?.modify_container_registry_node_v2?.container_registry) {
        throw new Error(`registry ${entityId} was not modified`);
      }
      return "modified";
    },
    { entityId, props },
  );
}
