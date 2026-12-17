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
      `query($filter: AdminContainerRegistryFilter) {
        adminContainerRegistries(filter: $filter, limit: 10) {
          items {
            entityId registryName url type
            namespaces(orderBy: [{ namespace: ASC }], limit: 1) { items { namespace } }
          }
        }
      }`,
      { filter: { registryName: { equals: name } } },
    );
    const nodes = data?.adminContainerRegistries?.items ?? [];
    if (nodes.length > 1)
      throw new Error(`${nodes.length} registries named ${name}`);
    const node = nodes[0];
    if (!node) return null;
    const links = await client.query(
      `query($filter: AdminDomainContainerRegistryFilter) {
        adminDomainContainerRegistries(filter: $filter, limit: 1) {
          totalCount
        }
      }`,
      {
        filter: {
          containerRegistryId: { equals: node.entityId },
          domainId: { equals: client._config.domainId },
        },
      },
    );
    return {
      entityId: String(node.entityId),
      registryName: String(node.registryName),
      url: String(node.url),
      type: String(node.type),
      // The project the registry serves is the name of its namespace.
      project: node.namespaces?.items?.[0]?.namespace ?? null,
      enabled: (links?.adminDomainContainerRegistries?.totalCount ?? 0) > 0,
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
      `query { adminContainerRegistries(limit: 100) {
        items { registryName url type namespaces(orderBy: [{ namespace: ASC }], limit: 1) { items { namespace } } }
      } }`,
      {},
    );
    return (data?.adminContainerRegistries?.items ?? [])
      .filter((n: any) => typeof n?.registryName === "string")
      .map((n: any) => ({
        name: n.registryName,
        url: String(n.url ?? ""),
        rowText: [
          n.registryName,
          n.url,
          n.type,
          n.namespaces?.items?.[0]?.namespace,
        ]
          .filter(Boolean)
          .join(" "),
      }));
  });
}

export const registryNames = (browser: Browser): Promise<string[]> =>
  registryList(browser).then((list) => list.map((r) => r.name));

/**
 * Creates a docker registry the test owns, as the Add Registry dialog does
 * (one namespace for the project, not related to the domain). Push `name` to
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
        `mutation($input: CreateContainerRegistryInput!) {
          adminCreateContainerRegistry(input: $input) { entityId }
        }`,
        {
          input: {
            registryName: registry.name,
            url: registry.url,
            type: "docker",
          },
        },
      );
      const registryId = data?.adminCreateContainerRegistry?.entityId;
      if (!registryId) {
        throw new Error(`registry ${registry.name} was not created`);
      }
      await client.query(
        `mutation($input: CreateContainerRegistryNamespaceInput!) {
          adminCreateContainerRegistryNamespace(input: $input) { entityId }
        }`,
        {
          input: {
            registryId,
            namespace: registry.project,
            isGlobal: false,
          },
        },
      );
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
 * The first READY image of the Images tab's default view (newest first), so a
 * test pins the row the page opens on.
 */
export function firstListedImage(browser: Browser): Promise<ImageRow> {
  return browser.evaluate(async () => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query { adminImages(
        filter: { state: { equals: READY } }
        orderBy: [{ createdAt: DESC }]
        limit: 1
      ) { items { entityId name architecture } } }`,
      {},
    );
    const image = data?.adminImages?.items?.[0];
    if (!image) throw new Error("the image list is empty");
    return {
      imageId: String(image.entityId),
      canonical: String(image.name),
      architecture: String(image.architecture),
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
      `query($id: UUID!) { image(id: $id) { labels { key value } } }`,
      { id: imageId },
    );
    const label = (data?.image?.labels ?? []).find(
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
        `mutation($id: UUID!, $input: UpdateContainerRegistryInput!) {
          updateContainerRegistry(id: $id, input: $input) { entityId }
        }`,
        { id: entityId, input: { url: props.url } },
      );
      if (!data?.updateContainerRegistry?.entityId) {
        throw new Error(`registry ${entityId} was not modified`);
      }
      const namespaces = await client.query(
        `query($id: UUID!) {
          containerRegistry(id: $id) { namespaces(orderBy: [{ namespace: ASC }], limit: 1) { items { entityId } } }
        }`,
        { id: entityId },
      );
      const namespaceId =
        namespaces?.containerRegistry?.namespaces?.items?.[0]?.entityId;
      if (!namespaceId) {
        throw new Error(`registry ${entityId} has no namespace`);
      }
      await client.query(
        `mutation($id: UUID!, $input: UpdateContainerRegistryNamespaceInput!) {
          updateContainerRegistryNamespace(id: $id, input: $input) { entityId }
        }`,
        { id: namespaceId, input: { namespace: props.project } },
      );
      return "modified";
    },
    { entityId, props },
  );
}
