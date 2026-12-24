/**
 * API setup for the project deployment specs: model/general folders (with
 * files), deployment shells and zero-replica deployments, so a spec drives
 * only the screen under test. Pair each create with the delete named on it.
 */
import {
  deleteDeploymentViaApi,
  gqlAdmin,
  purgeVFoldersByNameViaApi,
} from '../admin-api';
import { getE2EDomainName, getE2EProjectName } from '../e2e-scope';
import { expect, type APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const FIXTURES_DIR = path.join(__dirname, '..', '..', 'fixtures', 'serving');

/** The GPU-free mock server `deployment-fixtures` uploads through the explorer. */
export const DEPLOYMENT_FIXTURE_FILES = [
  'mock_openai_server.py',
  'model-definition.yaml',
  'start.sh',
];

export function toRawUUID(id: string): string {
  if (UUID_RE.test(id)) return id;
  const raw = Buffer.from(id, 'base64').toString('utf-8').split(':').pop();
  if (!raw || !UUID_RE.test(raw)) {
    throw new Error(`Cannot extract a raw UUID from id "${id}"`);
  }
  return raw;
}

export function uniqueSuffix(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface ProjectScope {
  domainName: string;
  projectId: string;
  projectName: string;
  resourceGroup: string;
}

/**
 * The e2e project and a resource group it may deploy to. Some managers only
 * associate resource groups with the domain, so `scaling_groups_for_user_group`
 * is empty there; `accessible_scaling_groups` resolves both cases.
 */
export async function resolveProjectScope(
  api: APIRequestContext,
): Promise<ProjectScope> {
  const domainName = await getE2EDomainName(api);
  const projectName = await getE2EProjectName(api);
  const { groups } = await gqlAdmin<{
    groups: Array<{ id: string; name: string }>;
  }>(api, `query($d: String) { groups(domain_name: $d) { id name } }`, {
    d: domainName,
  });
  const projectId = groups.find((g) => g.name === projectName)?.id;
  if (!projectId) throw new Error(`Project ${projectName} not found`);

  const names = new Set<string>();
  const queries: Array<[string, string, Record<string, string>]> = [
    [
      'scaling_groups_for_user_group',
      `query($g: String!) { r: scaling_groups_for_user_group(user_group: $g, is_active: true) { name } }`,
      { g: projectId },
    ],
    [
      'accessible_scaling_groups',
      `query($g: UUID!) { r: accessible_scaling_groups(project_id: $g) { name is_active } }`,
      { g: projectId },
    ],
  ];
  for (const [, query, variables] of queries) {
    if (names.size > 0) break;
    const data = await gqlAdmin<{
      r: Array<{ name: string; is_active?: boolean }> | null;
    }>(api, query, variables).catch(() => ({ r: null }));
    for (const g of data.r ?? []) {
      if (g.is_active !== false) names.add(g.name);
    }
  }
  const sorted = [...names].sort();
  const resourceGroup = sorted.includes('default') ? 'default' : sorted[0];
  if (!resourceGroup) {
    throw new Error(`Project ${projectName} has no active resource group`);
  }
  return { domainName, projectId, projectName, resourceGroup };
}

async function vfolderHost(api: APIRequestContext): Promise<string> {
  const res = await api.get('/func/folders/_/hosts');
  const body = await res.json().catch(() => ({}));
  if (!res.ok() || !body?.default) {
    throw new Error(`Could not read vfolder hosts (${res.status()})`);
  }
  return body.default;
}

/**
 * Creates a folder owned by the signed-in account and returns its id. Remove
 * it with `purgeVFoldersByNameViaApi` (or `purgeFoldersAfterDeployments`).
 */
export async function createVFolderViaApi(
  api: APIRequestContext,
  name: string,
  usageMode: 'model' | 'general',
): Promise<string> {
  if (!name.startsWith('e2e-')) {
    throw new Error(`e2e folder names start with "e2e-": ${name}`);
  }
  const res = await api.post('/func/folders', {
    data: {
      name,
      host: await vfolderHost(api),
      usage_mode: usageMode,
      permission: 'rw',
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok() || !body?.id) {
    throw new Error(
      `Could not create folder "${name}" (${res.status()}): ${JSON.stringify(body).slice(0, 300)}`,
    );
  }
  return body.id;
}

/** Uploads files into a folder through the storage proxy's tus endpoint. */
export async function uploadFilesViaApi(
  api: APIRequestContext,
  folderName: string,
  files: Array<{ path: string; content: Buffer | string }>,
): Promise<void> {
  for (const file of files) {
    const content = Buffer.from(file.content);
    const res = await api.post(
      `/func/folders/${encodeURIComponent(folderName)}/request-upload`,
      { data: { path: file.path, size: content.length } },
    );
    const body = await res.json().catch(() => ({}));
    if (!res.ok() || !body?.url || !body?.token) {
      throw new Error(
        `Could not request an upload of ${file.path} (${res.status()})`,
      );
    }
    const url = `${body.url}?${new URLSearchParams({ token: body.token })}`;
    const put = await api.patch(url, {
      headers: {
        'Tus-Resumable': '1.0.0',
        'Upload-Offset': '0',
        'Content-Type': 'application/offset+octet-stream',
      },
      data: content,
    });
    if (!put.ok()) {
      throw new Error(`Upload of ${file.path} failed (${put.status()})`);
    }
  }
}

/**
 * Creates a model folder seeded with the mock-server fixtures (`files`, all
 * of them by default). `yamlContent` replaces `model-definition.yaml`.
 */
export async function createModelFolderWithFixturesViaApi(
  api: APIRequestContext,
  name: string,
  options: { yamlContent?: string; files?: string[] } = {},
): Promise<string> {
  const id = await createVFolderViaApi(api, name, 'model');
  await uploadFilesViaApi(
    api,
    name,
    (options.files ?? DEPLOYMENT_FIXTURE_FILES).map((file) => ({
      path: file,
      content:
        file === 'model-definition.yaml' && options.yamlContent !== undefined
          ? options.yamlContent
          : fs.readFileSync(path.join(FIXTURES_DIR, file)),
    })),
  );
  return id;
}

/**
 * Creates a deployment with no revision, as the Create Deployment dialog does
 * (one replica, private), and returns its raw UUID. Delete it with
 * `deleteDeploymentViaApi` or a `createTestResources` registration.
 */
export async function createDeploymentShellViaApi(
  api: APIRequestContext,
  name: string,
  options: { replicaCount?: number; scope?: ProjectScope } = {},
): Promise<string> {
  const scope = options.scope ?? (await resolveProjectScope(api));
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
          projectId: scope.projectId,
          domainName: scope.domainName,
          resourceGroupName: scope.resourceGroup,
          name,
        },
        networkAccess: { openToPublic: false },
        defaultDeploymentStrategy: { type: 'ROLLING' },
        replicaCount: options.replicaCount ?? 1,
        initialRevision: null,
      },
    },
  );
  return created.createModelDeployment.deployment.entityId;
}

/**
 * Creates a zero-replica deployment whose current revision (custom runtime, a
 * registered image, cpu/mem only) is activated, so nothing is scheduled.
 * Same as `admin-api`'s `createDeploymentWithRevisionViaApi`, with the
 * resource-group lookup of `resolveProjectScope`.
 */
export async function createDeploymentWithRevisionViaApi(
  api: APIRequestContext,
  options: {
    name: string;
    modelFolderId: string;
    /** Called with the raw UUID as soon as it exists, before activation. */
    onCreated?: (id: string) => void;
  },
): Promise<{ id: string; imageReference: string }> {
  const scope = await resolveProjectScope(api);
  const [rv, img] = await Promise.all([
    gqlAdmin<{
      runtimeVariants: { edges: Array<{ node: { id: string; name: string } }> };
    }>(
      api,
      `query { runtimeVariants(limit: 100) { edges { node { id name } } } }`,
    ),
    gqlAdmin<{
      images: Array<{ id: string; name: string; installed: boolean }>;
    }>(api, `query { images(is_operation: false) { id name installed } }`),
  ]);
  const variant = rv.runtimeVariants.edges.find(
    (e) => e.node.name === 'custom',
  )?.node;
  const images = [...(img.images ?? [])].sort(
    (a, b) => Number(b.installed) - Number(a.installed),
  );
  const image =
    images.find((i) => i.name === 'bai/ngc-pytorch') ??
    images.find((i) => /python/i.test(i.name));
  if (!variant || !image) {
    throw new Error(
      `Cannot create deployment: customRuntime=${!!variant} image=${!!image}`,
    );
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
          projectId: scope.projectId,
          domainName: scope.domainName,
          resourceGroupName: scope.resourceGroup,
          name: options.name,
        },
        networkAccess: { openToPublic: false },
        defaultDeploymentStrategy: { type: 'ROLLING' },
        replicaCount: 0,
        initialRevision: {
          clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
          resourceConfig: {
            resourceSlots: {
              entries: [
                { resourceType: 'cpu', quantity: '1' },
                { resourceType: 'mem', quantity: '1073741824' },
              ],
            },
          },
          image: { id: toRawUUID(image.id) },
          modelRuntimeConfig: { runtimeVariantId: toRawUUID(variant.id) },
          modelMountConfig: {
            vfolderId: options.modelFolderId,
            mountDestination: '/models',
          },
        },
      },
    },
  );
  const id = created.createModelDeployment.deployment.entityId;
  options.onCreated?.(id);

  type Read = {
    deployment: {
      currentRevision: {
        imageV2: { identity: { canonicalName: string; architecture: string } };
      } | null;
      revisionHistory: { edges: Array<{ node: { id: string } }> };
    } | null;
  };
  let activated = false;
  let result: { id: string; imageReference: string } | undefined;
  // The stored initial revision becomes current only once activated.
  await expect(async () => {
    const { deployment } = await gqlAdmin<Read>(
      api,
      `query($id: ID!) {
        deployment(id: $id) {
          currentRevision { imageV2 { identity { canonicalName architecture } } }
          revisionHistory(limit: 1) { edges { node { id } } }
        }
      }`,
      { id: Buffer.from(`ModelDeployment:${id}`).toString('base64') },
    );
    const identity = deployment?.currentRevision?.imageV2?.identity;
    if (identity?.canonicalName) {
      result = {
        id,
        imageReference: identity.architecture
          ? `${identity.canonicalName}@${identity.architecture}`
          : identity.canonicalName,
      };
      return;
    }
    const revisionId = deployment?.revisionHistory.edges[0]?.node.id;
    if (!activated && revisionId) {
      await gqlAdmin(
        api,
        `mutation($input: ActivateRevisionInput!) {
          activateDeploymentRevision(input: $input) { activatedRevisionId }
        }`,
        { input: { deploymentId: id, revisionId: toRawUUID(revisionId) } },
      );
      activated = true;
    }
    throw new Error(`deployment ${id} has no current revision yet`);
  }).toPass({ timeout: 120_000, intervals: [1000, 2000, 3000] });
  return result!;
}

/** `status` / `healthStatus` of each replica of the live deployment named `name`. */
export async function listReplicaStatesViaApi(
  api: APIRequestContext,
  name: string,
): Promise<Array<{ status: string; healthStatus: string }>> {
  const data = await gqlAdmin<{
    adminDeployments: {
      edges: Array<{
        node: {
          replicas: {
            edges: Array<{ node: { status: string; healthStatus: string } }>;
          } | null;
        };
      }>;
    } | null;
  }>(
    api,
    `query($filter: DeploymentFilter) {
      adminDeployments(filter: $filter, limit: 5, offset: 0) {
        edges { node { replicas(limit: 20, offset: 0) {
          edges { node { status healthStatus } }
        } } }
      }
    }`,
    {
      filter: {
        name: { equals: name },
        status: { notIn: ['STOPPING', 'STOPPED'] },
      },
    },
  );
  return (data.adminDeployments?.edges ?? []).flatMap(
    ({ node }) => node.replicas?.edges.map((edge) => edge.node) ?? [],
  );
}

/**
 * Deletes the deployments by id, then purges the folders; a soft-deleted
 * deployment can hold its mounts for a moment, so the purge retries.
 */
export async function deleteDeploymentsAndPurgeFolders(
  api: APIRequestContext,
  deploymentIds: string[],
  folderNames: string[],
): Promise<void> {
  for (const id of deploymentIds) {
    if (!(await deleteDeploymentViaApi(api, id))) {
      console.warn(`[project-deployments] could not delete deployment ${id}`);
    }
  }
  await Promise.all(
    folderNames.map((name) =>
      expect(() => purgeVFoldersByNameViaApi([name])).toPass({
        timeout: 90_000,
        intervals: [2000, 5000],
      }),
    ),
  );
}
