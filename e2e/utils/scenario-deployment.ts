/**
 * What the Deployment and Chat scenario tests prepare and read through the v2
 * API (superadmin, `default` project). The kernel image of the stack only
 * sleeps, and the `nim` runtime has no start command, so replicas run.
 */
import { apiGql } from './scenario-api';
import { expect, test } from '@playwright/test';

type Cleanup = (remove: () => Promise<unknown>) => void;

export const uniqueName = (label: string) =>
  `e2e-${label}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

/** The least a replica asks for: one CPU and 256 MiB. */
const MEMORY_BYTES = '268435456';
const RESOURCE_SLOTS = [
  { slotName: 'cpu', quantity: '1' },
  { slotName: 'mem', quantity: MEMORY_BYTES },
];

/** The IDs a deployment is made of. */
export async function deploymentContext() {
  const { myProjects, adminImages, adminRuntimeVariants } = await apiGql<{
    myProjects: { items: { entityId: string; name: string }[] };
    adminImages: { items: { entityId: string; image: string }[] };
    adminRuntimeVariants: { items: { entityId: string; name: string }[] };
  }>(`{ myProjects { items { entityId name } }
        adminImages(filter: { state: { equals: READY } }, limit: 20) {
          items { entityId image }
        }
        adminRuntimeVariants(limit: 100) { items { entityId name } } }`);
  const projectId = myProjects.items.find(
    (p) => p.name === 'default',
  )!.entityId;
  const { scopedResourceGroups } = await apiGql<{
    scopedResourceGroups: { items: { entityId: string; name: string }[] };
  }>(
    `query ($projectIds: [UUID!]) {
       scopedResourceGroups(scope: { projectIds: $projectIds }, limit: 100) {
         items { entityId name }
       }
     }`,
    { projectIds: [projectId] },
  );
  return {
    projectId,
    resourceGroupId: scopedResourceGroups.items.find(
      (group) => group.name === 'default',
    )!.entityId,
    imageId: adminImages.items[0].entityId,
    imageName: adminImages.items[0].image,
    runtimeVariantId: adminRuntimeVariants.items.find(
      (variant) => variant.name === 'nim',
    )!.entityId,
  };
}

/** An empty model folder in the `default` project, removed for good afterwards. */
export async function createModelFolder(cleanup: Cleanup) {
  const name = uniqueName('model');
  const { myStorageVolumePermissions } = await apiGql<{
    myStorageVolumePermissions: { storageVolumeId: string }[];
  }>(`{ myStorageVolumePermissions { storageVolumeId } }`);
  const { projectId } = await deploymentContext();
  const { createVFolder } = await apiGql<{
    createVFolder: { entityId: string };
  }>(
    `mutation ($input: CreateVFolderInput!) {
       createVFolder(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        projectId,
        usageMode: 'MODEL',
        storageVolumeId: myStorageVolumePermissions[0].storageVolumeId,
      },
    },
  );
  const id = createVFolder.entityId;
  cleanup(async () => {
    // A folder still being created refuses the delete, so ask until it takes.
    await expect
      .poll(
        () =>
          apiGql(
            `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
            { id },
          ).then(
            () => 'deleted',
            (error: Error) => error.message,
          ),
        { timeout: 60_000 },
      )
      .toBe('deleted');
    await apiGql(
      `mutation ($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
      { id },
    );
  });
  // A revision can mount only a folder that is ready.
  await expect
    .poll(
      async () => {
        const { adminVFolders } = await apiGql<{
          adminVFolders: { items: { state: string }[] };
        }>(
          `query ($name: String!) {
             adminVFolders(filter: { name: { equals: $name } }, limit: 1) {
               items { state }
             }
           }`,
          { name },
        );
        return adminVFolders.items[0]?.state;
      },
      { timeout: 60_000 },
    )
    .toBe('READY');
  return { id, name };
}

export type ServerDeployment = {
  entityId: string;
  name: string;
  state: string;
  desiredState: string | null;
  url: string | null;
  managedBy: string | null;
  desiredReplicaCount: number | null;
  replicaCount: number;
  currentRevision: ServerRevision | null;
  targetRevisionId: string | null;
  revisions: { items: ServerRevision[] };
  replicas: { items: { fieldId: string; state: string; traffic: string }[] };
  autoScalingRules: {
    items: {
      metricPresetId: string;
      minThreshold: string | null;
      maxThreshold: string | null;
      stepSize: number;
      cooldownSeconds: number;
      minReplicas: number | null;
      maxReplicas: number | null;
    }[];
  };
};

export type ServerRevision = {
  fieldId: string;
  revisionNumber: number;
  image: { name: string } | null;
  modelMountConfig: { vfolderId: string } | null;
  resourceSlots: { slotName: string; quantity: string }[] | null;
  environ: Record<string, string> | null;
};

const REVISION_FIELDS = `fieldId revisionNumber image { name }
  modelMountConfig { vfolderId }
  resourceSlots { slotName quantity }
  environ`;

/** The deployment of this name, or `undefined`. */
export async function findDeployment(
  name: string,
): Promise<ServerDeployment | undefined> {
  const { adminDeployments } = await apiGql<{
    adminDeployments: { items: ServerDeployment[] };
  }>(
    `query ($name: String!) {
       adminDeployments(filter: { name: { equals: $name } }, limit: 1) {
         items {
           entityId name state desiredState url managedBy
           desiredReplicaCount replicaCount targetRevisionId
           currentRevision { ${REVISION_FIELDS} }
           revisions { items { ${REVISION_FIELDS} } }
           replicas { items { fieldId state traffic } }
           autoScalingRules {
             items {
               metricPresetId minThreshold maxThreshold stepSize
               cooldownSeconds minReplicas maxReplicas
             }
           }
         }
       }
     }`,
    { name },
  );
  return adminDeployments.items[0];
}

/** Only what removing needs, so a wrong field in a check cannot stop it. */
async function findDeploymentState(name: string) {
  const { adminDeployments } = await apiGql<{
    adminDeployments: {
      items: Pick<ServerDeployment, 'entityId' | 'state' | 'desiredState'>[];
    };
  }>(
    `query ($name: String!) {
       adminDeployments(filter: { name: { equals: $name } }, limit: 1) {
         items { entityId state desiredState }
       }
     }`,
    { name },
  );
  return adminDeployments.items[0];
}

/** Ends the deployment of this name and waits for its replicas to go. */
export async function removeDeployment(name: string) {
  const deployment = await findDeploymentState(name);
  if (!deployment) return;
  // Replicas of a loaded stack can take minutes to go.
  test.info().setTimeout(test.info().timeout + 150_000);
  if (deployment.desiredState !== 'TERMINATED') {
    await apiGql(
      `mutation ($id: UUID!) { terminateDeployment(id: $id) { entityId } }`,
      { id: deployment.entityId },
    );
  }
  await expect
    .poll(
      async () => (await findDeploymentState(name))?.state ?? 'TERMINATED',
      {
        timeout: 150_000,
      },
    )
    .toBe('TERMINATED');
}

/** A model revision on the folder, at the least resources. */
export async function revisionInput(
  folderId: string,
  environ?: Record<string, string>,
) {
  const { imageId, runtimeVariantId } = await deploymentContext();
  return {
    runtimeVariantId,
    imageId,
    clusterMode: 'SINGLE_NODE',
    clusterSize: 1,
    resourceSlots: RESOURCE_SLOTS,
    modelMountConfig: { vfolderId: folderId },
    ...(environ && { environ }),
  };
}

/**
 * A model deployment with its first revision current. With no replicas nothing
 * is scheduled.
 */
export async function createDeployment(
  cleanup: Cleanup,
  {
    folderId,
    replicas = 0,
    environ,
  }: {
    folderId: string;
    replicas?: number;
    environ?: Record<string, string>;
  },
) {
  const { projectId, resourceGroupId } = await deploymentContext();
  const name = uniqueName('dep');
  cleanup(() => removeDeployment(name));
  const { createModelDeployment } = await apiGql<{
    createModelDeployment: { entityId: string };
  }>(
    `mutation ($input: CreateModelDeploymentInput!) {
       createModelDeployment(input: $input) { entityId }
     }`,
    {
      input: {
        projectId,
        resourceGroupId,
        name,
        replicaCount: replicas,
        initialRevision: await revisionInput(folderId, environ),
      },
    },
  );
  await expect
    .poll(
      async () =>
        (await findDeployment(name))?.currentRevision?.revisionNumber ?? null,
      { timeout: 60_000 },
    )
    .toBe(1);
  return { id: createModelDeployment.entityId, name };
}

/** Adds a revision and, unless told not to, waits for it to become current. */
export async function addRevision(
  deployment: { id: string; name: string },
  folderId: string,
  environ: Record<string, string>,
) {
  await apiGql(
    `mutation ($id: UUID!, $input: AddModelRevisionInput!) {
       addModelRevision(modelDeploymentId: $id, input: $input) {
         deploymentRevision { id }
       }
     }`,
    {
      id: deployment.id,
      input: { ...(await revisionInput(folderId, environ)), activate: true },
    },
  );
  await expect
    .poll(
      async () =>
        (await findDeployment(deployment.name))?.currentRevision
          ?.revisionNumber,
      { timeout: 60_000 },
    )
    .toBe(2);
}

/**
 * A deployment preset for the `nim` runtime, public like every preset, so only
 * a test on the dedicated admin server makes one. Removed afterwards.
 */
export async function createRevisionPreset(cleanup: Cleanup) {
  const { imageId, runtimeVariantId } = await deploymentContext();
  const name = uniqueName('preset');
  // Unlike `MEMORY_BYTES`, so a revision made from the preset is told apart.
  const memoryBytes = 2 * Number(MEMORY_BYTES);
  const { adminCreateDeploymentRevisionPreset } = await apiGql<{
    adminCreateDeploymentRevisionPreset: { entityId: string };
  }>(
    `mutation ($input: CreateDeploymentRevisionPresetInput!) {
       adminCreateDeploymentRevisionPreset(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        runtimeVariantId,
        imageId,
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceSlots: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: String(memoryBytes) },
        ],
        deploymentDefaults: {
          replicaCount: 1,
          openToPublic: false,
          strategy: 'rolling',
        },
      },
    },
  );
  cleanup(() =>
    apiGql(
      `mutation ($id: UUID!) {
         purgeDeploymentRevisionPreset(id: $id) { entityId }
       }`,
      { id: adminCreateDeploymentRevisionPreset.entityId },
    ),
  );
  return { name, memoryBytes };
}

/** The deployment's detail page, as `navigateTo` takes it. */
export const detailPath = (deploymentId: string) =>
  `project/default/deployments/${deploymentId}`;
