import type { Browser } from "@e2e-dev/web";
import { type App, expect } from "e2e";

export interface SessionImage {
  /** Image reference without the tag, e.g. `cr.backend.ai/multiarch/python`. */
  environment: string;
  /** Full reference with architecture, e.g. `cr.backend.ai/multiarch/python:3.13-ubuntu24.04@x86_64`. */
  version: string;
}

type AgentRow = { id: string };
type ImageRow = {
  /** The path of the image in its registry, with the project. */
  image: string;
  registryHost: string;
  tag: string | null;
  architecture: string;
  accelerators: string[];
  installedAgentIds: string[];
  labels: Array<{ key: string; value: string }> | null;
};

// The image fields every lookup reads; `installedAgents` stands for "installed".
const IMAGE_FIELDS = `image registryHost tag architecture accelerators
  labels { key value }
  installedAgents(limit: 100) { items { entityId } }`;

const toImageRow = (node: any): ImageRow => ({
  image: node.image,
  registryHost: node.registryHost,
  tag: node.tag,
  architecture: node.architecture,
  accelerators: node.accelerators ?? [],
  installedAgentIds: (node.installedAgents?.items ?? []).map(
    (agent: any) => agent.entityId,
  ),
  labels: node.labels ?? null,
});

/**
 * Picks an image that every alive agent in `resourceGroup` already has and
 * that is not built for an accelerator, so a session on it can reach RUNNING
 * without pulling or a GPU. The session launcher's default environment does
 * not guarantee that: it lists accelerator-dedicated images first, and those
 * are installed only on GPU agents.
 *
 * `E2E_DEFAULT_IMAGE` (the Playwright suite's override, `registry/path:tag` or
 * `...@arch`) wins when set. There is no literal fallback: if nothing fits,
 * this throws so the run fails on the environment, not on a stuck session.
 */
export async function findRunnableImage(
  app: App,
  browser: Browser,
  resourceGroup: string,
): Promise<SessionImage> {
  const override = process.env.E2E_DEFAULT_IMAGE?.trim();
  if (override) {
    const [ref, arch = "x86_64"] = override.split("@");
    return {
      environment: ref.slice(0, ref.lastIndexOf(":")),
      version: `${ref}@${arch}`,
    };
  }

  await app.open("/start");
  await expect
    .poll(
      () =>
        browser
          .evaluate(() => (globalThis as any).backendaiclient?.ready === true)
          .catch(() => false),
      { timeout: 30_000 },
    )
    .toBe(true);

  const { agents, images } = (await browser.evaluate(
    async ({ group, fields }: { group: string; fields: string }) => {
      const client = (globalThis as any).backendaiclient;
      const groupData = await client.query(
        `query ($name: String!) {
          adminResourceGroups(filter: { name: { equals: $name } }, limit: 1) {
            items { entityId }
          }
        }`,
        { name: group },
      );
      const groupId = groupData.adminResourceGroups.items[0]?.entityId;
      const agentData = groupId
        ? await client.query(
            `query ($groupId: UUID!) {
              adminAgents(
                filter: {
                  status: { equals: ALIVE }
                  resourceGroupId: { equals: $groupId }
                }
                limit: 100
              ) { items { entityId } }
            }`,
            { groupId },
          )
        : { adminAgents: { items: [] } };
      const items: any[] = [];
      for (let offset = 0; ; offset += 100) {
        const page = await client.query(
          `query ($offset: Int!) { adminImages(limit: 100, offset: $offset) { totalCount items { ${fields} } } }`,
          { offset },
        );
        items.push(...page.adminImages.items);
        if (offset + 100 >= page.adminImages.totalCount) break;
      }
      const imageData = { adminImages: { items } };
      return {
        agents: agentData.adminAgents.items.map((agent: any) => ({
          id: agent.entityId,
        })),
        images: imageData.adminImages.items,
      };
    },
    { group: resourceGroup, fields: IMAGE_FIELDS },
  )) as { agents: AgentRow[]; images: unknown[] };

  const agentIds = agents.map((agent) => agent.id);
  if (agentIds.length === 0) {
    throw new Error(
      `e2e-agent: resource group "${resourceGroup}" has no alive agent`,
    );
  }
  const candidates = images
    .map(toImageRow)
    .filter((image) =>
      agentIds.every((id) => image.installedAgentIds.includes(id)),
    )
    .filter(
      (image) =>
        image.accelerators.length === 0 &&
        !image.labels?.some((label) => label.key === "ai.backend.accelerators"),
    )
    .map((image) => {
      const environment = `${image.registryHost}/${image.image}`;
      return {
        environment,
        version: `${environment}:${image.tag}@${image.architecture}`,
      };
    })
    .sort((a, b) => a.version.localeCompare(b.version));
  if (candidates.length === 0) {
    throw new Error(
      `e2e-agent: no installed non-accelerator image is on every alive agent of "${resourceGroup}" (${agentIds.join(", ")}); set E2E_DEFAULT_IMAGE`,
    );
  }
  return candidates[0];
}

/**
 * Picks an environment none of whose images is installed or private, so the
 * session launcher lists it only when `showNonInstalledImages` is on.
 * `environment` is the name the launcher shows (image metadata, else the
 * last path segment), chosen so no installed environment shares it; `image`
 * is one of its images as `registry/namespace:tag@arch`, and `imageKeyword`
 * the last path segment, which the Environments page's "Image" filter matches.
 */
export async function findNotInstalledEnvironment(browser: Browser) {
  await expect
    .poll(
      () =>
        browser
          .evaluate(() => (globalThis as any).backendaiclient?.ready === true)
          .catch(() => false),
      { timeout: 30_000 },
    )
    .toBe(true);
  const { images, imageInfo } = (await browser.evaluate(
    async (fields: string) => {
      const client = (globalThis as any).backendaiclient;
      const items: any[] = [];
      for (let offset = 0; ; offset += 100) {
        const page = await client.query(
          `query ($offset: Int!) { adminImages(limit: 100, offset: $offset) { totalCount items { ${fields} } } }`,
          { offset },
        );
        items.push(...page.adminImages.items);
        if (offset + 100 >= page.adminImages.totalCount) break;
      }
      const data = { adminImages: { items } };
      const metadata = await fetch("/resources/image_metadata.json")
        .then((res) => res.json())
        .catch(() => ({}));
      return {
        images: data.adminImages.items,
        imageInfo: metadata.imageInfo ?? {},
      };
    },
    IMAGE_FIELDS,
  )) as {
    images: unknown[];
    imageInfo: Record<
      string,
      { name?: string; label?: Array<{ tag?: string }> }
    >;
  };
  const rows = images.map((node) => {
    const row = toImageRow(node);
    return { ...row, installed: row.installedAgentIds.length > 0 };
  });

  const groups = new Map<string, typeof rows>();
  for (const image of rows) {
    const key = `${image.registryHost}/${image.image}`;
    groups.set(key, [...(groups.get(key) ?? []), image]);
  }
  const displayName = (environment: string) => {
    const segments = environment.split("/");
    return imageInfo[segments[2]]?.name ?? segments[segments.length - 1];
  };
  // Everything the launcher option of an installed environment is searched by:
  // path, display name, metadata tags and accelerators.
  const installedLabels = [...groups]
    .filter(([, group]) => group.some((image) => image.installed))
    .map(([environment, group]) =>
      [
        environment,
        displayName(environment),
        ...(imageInfo[environment.split("/")[2]]?.label ?? []).map(
          (label) => label.tag ?? "",
        ),
        ...group.flatMap((image) => [
          ...image.accelerators,
          ...(image.labels ?? []).map((label) => label.value),
        ]),
      ]
        .join(" ")
        .toLowerCase(),
    );
  const isPrivate = (image: ImageRow) =>
    image.labels?.some(
      (label) =>
        label.key === "ai.backend.features" &&
        label.value.split(" ").includes("private"),
    );
  const candidates = [...groups]
    .filter(([, group]) =>
      group.every((image) => !image.installed && !isPrivate(image)),
    )
    .map(([environment, group]) => {
      const image = group
        .map((i) => `${environment}:${i.tag}@${i.architecture}`)
        .sort()[0];
      return {
        environment: displayName(environment),
        image,
        imageKeyword: environment.split("/").pop() ?? environment,
      };
    })
    .filter(
      ({ environment }) =>
        environment.length >= 3 &&
        !installedLabels.some((label) =>
          label.includes(environment.toLowerCase()),
        ),
    )
    .sort((a, b) => a.environment.localeCompare(b.environment));
  if (candidates.length === 0) {
    throw new Error(
      "e2e-agent: no environment has only non-installed images under a name no installed environment shares",
    );
  }
  return candidates[0];
}

/** Whether the manager reports the image (full name) as installed. */
export async function isImageInstalled(browser: Browser, fullName: string) {
  return browser.evaluate(
    async ({ target, fields }: { target: string; fields: string }) => {
      const client = (globalThis as any).backendaiclient;
      const items: any[] = [];
      for (let offset = 0; ; offset += 100) {
        const page = await client.query(
          `query ($offset: Int!) { adminImages(limit: 100, offset: $offset) { totalCount items { ${fields} } } }`,
          { offset },
        );
        items.push(...page.adminImages.items);
        if (offset + 100 >= page.adminImages.totalCount) break;
      }
      const data = { adminImages: { items } };
      const image = data.adminImages.items.find(
        (i: any) =>
          `${i.registryHost}/${i.image}:${i.tag}@${i.architecture}` === target,
      );
      return image ? (image.installedAgents?.items?.length ?? 0) > 0 : "absent";
    },
    { target: fullName, fields: IMAGE_FIELDS },
  );
}
