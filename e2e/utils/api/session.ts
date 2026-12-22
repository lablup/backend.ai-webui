import { createAdminApiContext, gqlAdmin } from '../admin-api';

/**
 * Resource groups any project of `email` can reach, or `undefined` when the
 * manager cannot answer (`accessible_scaling_groups` is missing), so callers
 * fall back to probing the UI.
 */
export async function listUserResourceGroupsViaApi(
  email: string,
): Promise<string[] | undefined> {
  const api = await createAdminApiContext();
  try {
    const { user } = await gqlAdmin<{
      user: { groups: Array<{ id: string }> } | null;
    }>(api, `query($e: String) { user(email: $e) { groups { id } } }`, {
      e: email,
    });
    const names = new Set<string>();
    for (const { id } of user?.groups ?? []) {
      const data = await gqlAdmin<{
        accessible_scaling_groups: Array<{ name: string; is_active: boolean }>;
      }>(
        api,
        `query($p: UUID!) { accessible_scaling_groups(project_id: $p) { name is_active } }`,
        { p: id },
      );
      for (const group of data.accessible_scaling_groups ?? []) {
        if (group.is_active) names.add(group.name);
      }
    }
    return [...names];
  } catch {
    return undefined;
  } finally {
    await api.dispose();
  }
}

type ImageRow = {
  name: string;
  tag: string;
  registry: string;
  architecture: string;
  installed: boolean;
};

let installedImage: Promise<string | undefined> | undefined;

/**
 * An installed image a plain interactive session can start from without a
 * pull, as `registry/name:tag@arch`; plain Python first.
 */
export function findInstalledSessionImage(): Promise<string | undefined> {
  installedImage ??= (async () => {
    const api = await createAdminApiContext();
    try {
      const { images } = await gqlAdmin<{ images: ImageRow[] }>(
        api,
        `query { images(is_operation: false) { name tag registry architecture installed } }`,
      );
      const installed = images.filter(
        (image) => image.installed && !/sftp/.test(image.name),
      );
      const image =
        installed.find((i) => /\/python$/.test(i.name)) ??
        installed.find((i) => /python/.test(i.name)) ??
        installed[0];
      return image
        ? `${image.registry}/${image.name}:${image.tag}@${image.architecture}`
        : undefined;
    } finally {
      await api.dispose();
    }
  })();
  return installedImage;
}

const computeChecks = new Map<string, Promise<string | undefined>>();

/**
 * Why this server cannot start a 1 CPU / 1 GiB session in `resourceGroup`, or
 * `undefined` when an ALIVE agent there has room and a session image
 * (`findInstalledSessionImage`) is installed. An API error rejects instead of
 * becoming a skip reason. Answered once per worker.
 */
export function computeSessionBlocker(
  resourceGroup = 'default',
): Promise<string | undefined> {
  const cached = computeChecks.get(resourceGroup);
  if (cached) return cached;
  const check = (async () => {
    const api = await createAdminApiContext();
    try {
      const [{ agents }, image] = await Promise.all([
        gqlAdmin<{
          agents: Array<{
            scaling_group: string;
            available_slots: string;
            occupied_slots: string;
          }>;
        }>(
          api,
          `query { agents(status: "ALIVE") { scaling_group available_slots occupied_slots } }`,
        ),
        findInstalledSessionImage(),
      ]);
      const free = (agent: (typeof agents)[number], slot: string) =>
        Number(JSON.parse(agent.available_slots || '{}')[slot] ?? 0) -
        Number(JSON.parse(agent.occupied_slots || '{}')[slot] ?? 0);
      const roomy = agents.filter(
        (agent) =>
          agent.scaling_group === resourceGroup &&
          free(agent, 'cpu') >= 1 &&
          free(agent, 'mem') >= 1024 ** 3,
      );
      if (roomy.length === 0) {
        return `no ALIVE agent in resource group "${resourceGroup}" has 1 CPU and 1 GiB free`;
      }
      if (!image) return 'no session image is installed on any agent';
      return undefined;
    } finally {
      await api.dispose();
    }
  })();
  computeChecks.set(resourceGroup, check);
  return check;
}

/** Namespaces of the images named `key` (`stable` for `cr.backend.ai/stable/python`). */
export async function listImageNamespacesViaApi(
  key: string,
): Promise<string[]> {
  const api = await createAdminApiContext();
  try {
    const { images } = await gqlAdmin<{ images: Array<{ name: string }> }>(
      api,
      `query { images(is_operation: false) { name } }`,
    );
    return [
      ...new Set(
        images
          .map(({ name }) => name.split('/'))
          .filter((segments) => segments[segments.length - 1] === key)
          .map((segments) => segments.slice(0, -1).join('/')),
      ),
    ];
  } finally {
    await api.dispose();
  }
}
