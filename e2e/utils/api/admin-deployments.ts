/**
 * API creators for the admin deployment specs' fixtures (model cards, model
 * store folders, Prometheus query presets), each paired with its delete.
 */
import {
  createAdminApiContext,
  gqlAdmin,
  purgePrometheusQueryPresetsByNameViaApi,
  purgeVFoldersByNameViaApi,
} from '../admin-api';
import { getE2EDomainName, getE2EVFolderHost } from '../e2e-scope';
import { userInfo } from '../test-util';
import type { APIRequestContext } from '@playwright/test';

/** The raw UUID of the active MODEL_STORE project the model card page uses. */
export async function getModelStoreProjectId(
  api: APIRequestContext,
): Promise<string> {
  const { groups } = await gqlAdmin<{
    groups: Array<{ id: string; name: string }>;
  }>(
    api,
    `query($domain: String) {
      groups(domain_name: $domain, is_active: true, type: ["MODEL_STORE"]) { id name }
    }`,
    { domain: await getE2EDomainName(api) },
  );
  // A cluster may keep its only model store in another domain.
  const project =
    groups[0] ??
    (
      await gqlAdmin<{ groups: Array<{ id: string; name: string }> }>(
        api,
        `query { groups(is_active: true, type: ["MODEL_STORE"]) { id name } }`,
      )
    ).groups[0];
  if (!project) throw new Error('No active MODEL_STORE project on the server');
  return project.id;
}

/**
 * Creates a `model` folder in the model store project, as the card modal's
 * "+" does. Delete it with `purgeVFoldersByNameViaApi`.
 */
export async function createModelStoreFolderViaApi(
  api: APIRequestContext,
  name: string,
  projectId?: string,
): Promise<string> {
  const group = projectId ?? (await getModelStoreProjectId(api));
  const res = await api.post('/func/folders', {
    data: {
      name,
      host: await getE2EVFolderHost(userInfo.admin),
      usage_mode: 'model',
      permission: 'rw',
      group,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok() || !body?.id) {
    throw new Error(
      `Could not create model store folder "${name}" (${res.status()}): ${JSON.stringify(body).slice(0, 300)}`,
    );
  }
  return body.id;
}

export interface ModelCardFixture {
  /** Raw UUID of the card. */
  id: string;
  name: string;
  folderName: string;
}

/**
 * Creates a model card named `name` on a new model store folder named
 * `folderName`, or on the existing folder `vfolderId`. Remove both with
 * `deleteModelCardsByNameViaApi`.
 */
export async function createModelCardViaApi(
  api: APIRequestContext,
  options: {
    name: string;
    folderName: string;
    vfolderId?: string;
    title?: string;
    accessLevel?: 'PUBLIC' | 'INTERNAL';
  },
): Promise<ModelCardFixture> {
  const projectId = await getModelStoreProjectId(api);
  const vfolderId =
    options.vfolderId ??
    (await createModelStoreFolderViaApi(api, options.folderName, projectId));
  const data = await gqlAdmin<{
    adminCreateModelCardV2: { modelCard: { id: string } };
  }>(
    api,
    `mutation($input: CreateModelCardV2Input!) {
      adminCreateModelCardV2(input: $input) { modelCard { id } }
    }`,
    {
      input: {
        name: options.name,
        vfolderId,
        modelStoreProjectId: projectId,
        title: options.title ?? null,
        accessLevel: options.accessLevel ?? 'INTERNAL',
      },
    },
  );
  const globalId = data.adminCreateModelCardV2.modelCard.id;
  const decoded = Buffer.from(globalId, 'base64').toString('utf8');
  return {
    id: decoded.includes(':') ? decoded.split(':')[1] : globalId,
    name: options.name,
    folderName: options.folderName,
  };
}

/**
 * Creates `count` model cards in parallel; names are `<prefix>-<i>`, folders
 * `<prefix>-folder-<i>`, or one `<prefix>-folder` for all with `sharedFolder`.
 */
export async function createModelCardsViaApi(
  prefix: string,
  count: number,
  { sharedFolder = false }: { sharedFolder?: boolean } = {},
): Promise<ModelCardFixture[]> {
  const api = await createAdminApiContext();
  try {
    const sharedFolderName = `${prefix}-folder`;
    const vfolderId = sharedFolder
      ? await createModelStoreFolderViaApi(
          api,
          sharedFolderName,
          await getModelStoreProjectId(api),
        )
      : undefined;
    return await Promise.all(
      Array.from({ length: count }, (_, i) =>
        createModelCardViaApi(api, {
          name: count === 1 ? prefix : `${prefix}-${i + 1}`,
          folderName:
            sharedFolder || count === 1
              ? sharedFolderName
              : `${prefix}-folder-${i + 1}`,
          vfolderId,
        }),
      ),
    );
  } finally {
    await api.dispose();
  }
}

/** Model cards the Admin Model Card tab lists: the admin's domain (it pages by 10). */
export async function countModelCardsViaApi(): Promise<number> {
  const api = await createAdminApiContext();
  try {
    const data = await gqlAdmin<{
      adminModelCardsV2: { count: number } | null;
    }>(
      api,
      `query($filter: ModelCardV2Filter) {
        adminModelCardsV2(filter: $filter, limit: 1, offset: 0) { count }
      }`,
      { filter: { domainName: { equals: await getE2EDomainName(api) } } },
    );
    return data.adminModelCardsV2?.count ?? 0;
  } finally {
    await api.dispose();
  }
}

async function listModelCardIdsByName(
  api: APIRequestContext,
  name: string,
): Promise<string[]> {
  const data = await gqlAdmin<{
    adminModelCardsV2: { edges: Array<{ node: { id: string } }> } | null;
  }>(
    api,
    `query($filter: ModelCardV2Filter) {
      adminModelCardsV2(filter: $filter, limit: 100, offset: 0) {
        edges { node { id } }
      }
    }`,
    { filter: { name: { equals: name } } },
  );
  return (data.adminModelCardsV2?.edges ?? []).map(({ node }) => {
    const decoded = Buffer.from(node.id, 'base64').toString('utf8');
    return decoded.includes(':') ? decoded.split(':')[1] : node.id;
  });
}

/**
 * Deletes every model card named exactly one of `names` (a missing one is not
 * an error), then purges `folderNames`. Throws when anything is left.
 */
export async function deleteModelCardsByNameViaApi(
  names: string[],
  folderNames: string[] = [],
): Promise<void> {
  const failures: string[] = [];
  if (names.length > 0) {
    const api = await createAdminApiContext();
    try {
      for (const name of names) {
        if (!name.startsWith('e2e-')) {
          failures.push(`refusing to delete non-e2e model card "${name}"`);
          continue;
        }
        try {
          for (const id of await listModelCardIdsByName(api, name)) {
            await gqlAdmin(
              api,
              `mutation($id: UUID!) { adminDeleteModelCardV2(id: $id) { id } }`,
              { id },
            );
          }
        } catch (error) {
          failures.push(
            `model card "${name}": ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }
    } finally {
      await api.dispose();
    }
  }
  if (folderNames.length > 0) {
    // A just-deleted card can hold its folder in delete-pending for a while.
    const deadline = Date.now() + 90_000;
    for (;;) {
      try {
        await purgeVFoldersByNameViaApi(folderNames);
        break;
      } catch (error) {
        if (Date.now() >= deadline) {
          failures.push(error instanceof Error ? error.message : String(error));
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
  }
  if (failures.length > 0) {
    throw new Error(`Model card cleanup failed:\n${failures.join('\n')}`);
  }
}

/**
 * Creates a Prometheus query preset (auto-scaling rule preset). Remove it with
 * `purgePrometheusQueryPresetsByNameViaApi` or a `prometheusQueryPreset`
 * test resource.
 */
export async function createPrometheusPresetViaApi(
  api: APIRequestContext,
  options: {
    name: string;
    metricName: string;
    queryTemplate: string;
    description?: string;
    timeWindow?: string;
    filterLabels?: string[];
    groupLabels?: string[];
  },
): Promise<{ id: string; name: string }> {
  const data = await gqlAdmin<{
    adminCreatePrometheusQueryPreset: {
      preset: { entityId: string; name: string };
    };
  }>(
    api,
    `mutation($input: CreateQueryDefinitionInput!) {
      adminCreatePrometheusQueryPreset(input: $input) {
        preset { entityId name }
      }
    }`,
    {
      input: {
        name: options.name,
        description: options.description ?? null,
        metricName: options.metricName,
        queryTemplate: options.queryTemplate,
        timeWindow: options.timeWindow ?? null,
        options: {
          filterLabels: options.filterLabels ?? [],
          groupLabels: options.groupLabels ?? [],
        },
      },
    },
  );
  const { entityId, name } = data.adminCreatePrometheusQueryPreset.preset;
  return { id: entityId, name };
}

export { purgePrometheusQueryPresetsByNameViaApi };

/**
 * Creates a deployment with no revision and `replicaCount` replicas, as the
 * Create Deployment modal does. Returns its raw UUID; remove it with a
 * `deployment` test resource or `deleteDeploymentViaApi`.
 */
export async function createDeploymentShellViaApi(
  api: APIRequestContext,
  options: {
    name: string;
    domainName: string;
    projectName: string;
    replicaCount?: number;
  },
): Promise<string> {
  const { groups } = await gqlAdmin<{
    groups: Array<{ id: string; name: string }>;
  }>(api, `query($d: String) { groups(domain_name: $d) { id name } }`, {
    d: options.domainName,
  });
  const projectId = groups.find((g) => g.name === options.projectName)?.id;
  if (!projectId) throw new Error(`Project ${options.projectName} not found`);
  const { scaling_groups_for_user_group: resourceGroups } = await gqlAdmin<{
    scaling_groups_for_user_group: Array<{ name: string }>;
  }>(
    api,
    `query($g: String!) {
      scaling_groups_for_user_group(user_group: $g, is_active: true) { name }
    }`,
    { g: projectId },
  );
  // A project with no resource group of its own uses its domain's.
  const candidates = resourceGroups.length
    ? resourceGroups
    : (
        await gqlAdmin<{ scaling_groups_for_domain: Array<{ name: string }> }>(
          api,
          `query($d: String!) {
            scaling_groups_for_domain(domain: $d, is_active: true) { name }
          }`,
          { d: options.domainName },
        )
      ).scaling_groups_for_domain;
  const names = candidates.map((g) => g.name).sort();
  const resourceGroupName = names.includes('default') ? 'default' : names[0];
  if (!resourceGroupName) {
    throw new Error(`Project ${options.projectName} has no resource group`);
  }
  const created = await gqlAdmin<{
    createModelDeployment: { deployment: { entityId: string } };
  }>(
    api,
    `mutation($input: CreateDeploymentInput!) {
      createModelDeployment(input: $input) { deployment { entityId } }
    }`,
    {
      input: {
        metadata: {
          projectId,
          domainName: options.domainName,
          resourceGroupName,
          name: options.name,
        },
        networkAccess: { openToPublic: false },
        defaultDeploymentStrategy: { type: 'ROLLING' },
        replicaCount: options.replicaCount ?? 0,
        initialRevision: null,
      },
    },
  );
  return created.createModelDeployment.deployment.entityId;
}

/**
 * Deletes every runtime variant preset (runtime parameter) named exactly one
 * of `names`; a missing one is not an error. Throws when a delete fails.
 */
export async function deleteRuntimeVariantPresetsByNameViaApi(
  names: string[],
): Promise<void> {
  if (names.length === 0) return;
  const api = await createAdminApiContext();
  const failures: string[] = [];
  try {
    for (const name of names) {
      if (!name.startsWith('e2e-')) {
        failures.push(`refusing to delete non-e2e runtime parameter "${name}"`);
        continue;
      }
      try {
        const data = await gqlAdmin<{
          runtimeVariantPresets: {
            edges: Array<{ node: { entityId: string } }>;
          } | null;
        }>(
          api,
          `query($filter: RuntimeVariantPresetFilter) {
            runtimeVariantPresets(filter: $filter, limit: 50, offset: 0) {
              edges { node { entityId } }
            }
          }`,
          { filter: { name: { equals: name } } },
        );
        for (const { node } of data.runtimeVariantPresets?.edges ?? []) {
          await gqlAdmin(
            api,
            `mutation($id: UUID!) { adminDeleteRuntimeVariantPreset(id: $id) { id } }`,
            { id: node.entityId },
          );
        }
      } catch (error) {
        failures.push(
          `runtime parameter "${name}": ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  } finally {
    await api.dispose();
  }
  if (failures.length > 0) {
    throw new Error(
      `Runtime parameter cleanup failed:\n${failures.join('\n')}`,
    );
  }
}
