/**
 * What the Deployment and Chat scenario tests prepare and read through the v2
 * API (superadmin, `default` project). The kernel image of the stack only
 * sleeps, and the `nim` runtime has no start command, so replicas run.
 */
import { findFolders, removeFolders, uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';
import { type Cleanup, imageId } from './scenario-project';
import { expect, type Page, test } from '@playwright/test';

export { uniqueName };

/** The least a replica asks for: one CPU and 256 MiB. */
const MEMORY_BYTES = '268435456';
const RESOURCE_SLOTS = [
  { slotName: 'cpu', quantity: '1' },
  { slotName: 'mem', quantity: MEMORY_BYTES },
];

async function defaultProjectId() {
  const { myProjects } = await apiGql<{
    myProjects: { items: { entityId: string; name: string }[] };
  }>(`{ myProjects(limit: 100) { items { entityId name } } }`);
  return myProjects.items.find((p) => p.name === 'default')!.entityId;
}

/** The IDs a deployment is made of. */
export async function deploymentContext() {
  const projectId = await defaultProjectId();
  const { adminRuntimeVariants } = await apiGql<{
    adminRuntimeVariants: { items: { entityId: string; name: string }[] };
  }>(`{ adminRuntimeVariants(limit: 100) { items { entityId name } } }`);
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
    imageId: await imageId(),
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
  const projectId = await defaultProjectId();
  cleanup(() => removeFolders(name));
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
  // A revision can mount only a folder that is ready.
  await expect
    .poll(async () => (await findFolders(name))[0]?.state, { timeout: 60_000 })
    .toBe('READY');
  return { id: createVFolder.entityId, name };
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
  image: { name: string; architecture: string } | null;
  resourceSlots: { slotName: string; quantity: string }[] | null;
  environ: Record<string, string> | null;
};

const REVISION_FIELDS = `fieldId revisionNumber image { name architecture }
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

/** The model folder of the current revision; only a model deployment has one. */
export async function currentModelFolderId(deploymentId: string) {
  const { modelDeployment } = await apiGql<{
    modelDeployment: {
      currentRevision: { modelMountConfig: { vfolderId: string } } | null;
    };
  }>(
    `query ($id: UUID!) {
       modelDeployment(id: $id) {
         currentRevision { modelMountConfig { vfolderId } }
       }
     }`,
    { id: deploymentId },
  );
  return modelDeployment.currentRevision?.modelMountConfig.vfolderId;
}

/** Only what removing needs, so a wrong field in a check cannot stop it. */
async function findDeploymentState(name: string) {
  const { adminDeployments } = await apiGql<{
    adminDeployments: {
      items: Pick<
        ServerDeployment,
        'entityId' | 'state' | 'desiredState' | 'managedBy'
      >[];
    };
  }>(
    `query ($name: String!) {
       adminDeployments(filter: { name: { equals: $name } }, limit: 1) {
         items { entityId state desiredState managedBy }
       }
     }`,
    { name },
  );
  return adminDeployments.items[0];
}

/**
 * Ends the deployment of this name and waits for its replicas to go. A model
 * deployment is then deleted for good.
 */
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
  if (deployment.managedBy === 'MODEL_DEPLOYMENT') {
    await apiGql(
      `mutation ($id: UUID!) { purgeModelDeployment(id: $id) { entityId } }`,
      { id: deployment.entityId },
    );
  }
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

async function removeRevisionPreset(name: string) {
  const { adminDeploymentRevisionPresets } = await apiGql<{
    adminDeploymentRevisionPresets: { items: { entityId: string }[] };
  }>(
    `query ($name: String!) {
       adminDeploymentRevisionPresets(
         filter: { name: { equals: $name } }
         limit: 1
       ) { items { entityId } }
     }`,
    { name },
  );
  const preset = adminDeploymentRevisionPresets.items[0];
  if (!preset) return;
  await apiGql(
    `mutation ($id: UUID!) {
       purgeDeploymentRevisionPreset(id: $id) { entityId }
     }`,
    { id: preset.entityId },
  );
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
  // Registered first, so a create that fails or times out leaves nothing.
  cleanup(() => removeRevisionPreset(name));
  await apiGql(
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
  return { name, memoryBytes };
}

/** Picks an option of a searchable select in a deployment or chat form. */
export async function pickOption(
  page: Page,
  fieldLabel: string,
  optionName: string,
) {
  const field = page.getByRole('combobox', { name: fieldLabel, exact: true });
  await field.click();
  const popup = page.getByRole('dialog', { name: fieldLabel, exact: true });
  await popup
    .getByRole('combobox', { name: 'Search options' })
    .fill(optionName);
  // The server answers the search. A click before that misses the option,
  // which moves as the list narrows, and closes the popup.
  const options = popup.getByRole('option');
  await expect(options).toHaveCount(1, { timeout: 15_000 });
  await expect(options).toContainText(optionName);
  await options.click();
  await expect(popup).toBeHidden();
  await expect(field).toContainText(optionName);
}

/** The deployment's detail page, as `navigateTo` takes it. */
export const detailPath = (deploymentId: string) =>
  `project/default/deployments/${deploymentId}`;
