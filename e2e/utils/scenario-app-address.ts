/**
 * What the App Addresses scenarios prepare and read through the v2 API: an
 * account of the test with a session or a deployment that serves apps at
 * addresses of the local stack. The stack's kernel image answers `main1 <port>`
 * on the ports 8000 and 8001. Everything is removed after the test.
 */
import {
  type AddressEndpoint,
  type AddressSet,
  getAddress,
  requireAddress,
} from './app-address-env';
import { extendTestTimeout } from './login-state';
import { createAccount, type ScenarioAccount } from './scenario-account';
import { domainId, uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';
import {
  createModelFolder,
  deploymentContext,
  findDeployment,
  removeDeployment,
} from './scenario-deployment';
import { resourceGroupId } from './scenario-project';
import { expect, test } from '@playwright/test';

type Cleanup = (remove: () => Promise<unknown>) => void;

const FINISHED = ['TERMINATED', 'CANCELLED'];

export interface ServerFrontend {
  fieldId: string;
  ingressId: string;
  appName: string;
  subdomain: string;
  url: string | null;
  state: string;
  failureReason: string | null;
  ingressGatewayGroupName: string;
  ingressGatewayGroupPurpose: string;
  port: number;
  entityId: string;
  previousAddress: {
    ingressGatewayGroupName: string;
    subdomain: string;
    port: number;
  } | null;
}

export interface AppAddress {
  /** ID of the ingress frontend. */
  fieldId: string;
  ingressId: string;
  subdomain: string;
  url: string;
  /** The port of the app in the session. */
  appPort: number;
  endpoint: AddressEndpoint;
  /** The host of the address. */
  host: string;
}

export interface TokenRow {
  fieldId: string;
  userId: string | null;
  expiresAt: string;
}

/** The body the kernel serves at an address of the app. */
export const appBody = (address: AppAddress) => `main1 ${address.appPort}\n`;

/** The stack's group of the domain; the scenarios only read it. */
export async function ingressGatewayGroup(domain: string) {
  const { adminIngressGatewayGroups } = await apiGql<{
    adminIngressGatewayGroups: {
      items: {
        entityId: string;
        name: string;
        wildcardDomain: string | null;
      }[];
    };
  }>(
    `{ adminIngressGatewayGroups(limit: 100) {
         items { entityId name wildcardDomain }
       } }`,
  );
  const group = adminIngressGatewayGroups.items.find(
    (item) => item.wildcardDomain === domain,
  );
  if (!group) throw new Error(`no ingress gateway group of ${domain}`);
  return group;
}

async function kernelImageId(): Promise<string> {
  const { adminImages } = await apiGql<{
    adminImages: { items: { entityId: string }[] };
  }>(
    `{ adminImages(filter: { name: { contains: "bai-local-kernel" } }, limit: 1) {
         items { entityId }
       } }`,
  );
  if (!adminImages.items.length) {
    throw new Error('no kernel image of the local stack (bai-local-kernel)');
  }
  return adminImages.items[0].entityId;
}

/**
 * The addresses of one session or deployment, as the account's pages read them.
 * A superadmin reads the addresses of other tests in the project too.
 */
export async function listFrontends(
  account: ScenarioAccount,
  entityId: string,
): Promise<ServerFrontend[]> {
  const { project } = await apiGql<{
    project: { ingressFrontends: { items: ServerFrontend[] } };
  }>(
    `query ($id: UUID!) {
       project(id: $id) {
         ingressFrontends(limit: 100, orderBy: [{ createdAt: DESC }]) {
           items {
             fieldId ingressId appName subdomain url state failureReason
             ingressGatewayGroupName ingressGatewayGroupPurpose port entityId
             previousAddress { ingressGatewayGroupName subdomain port }
           }
         }
       }
     }`,
    { id: account.projectId },
    account,
  );
  return project.ingressFrontends.items.filter(
    (item) => item.entityId === entityId,
  );
}

/** The access tokens of the ingress, without their texts. */
export async function listTokens(
  account: ScenarioAccount,
  ingressId: string,
): Promise<TokenRow[]> {
  const { ingress } = await apiGql<{
    ingress: { accessTokens: { items: TokenRow[] } };
  }>(
    `query ($id: UUID!) {
       ingress(id: $id) {
         accessTokens(limit: 100) { items { fieldId userId expiresAt } }
       }
     }`,
    { id: ingressId },
    account,
  );
  return ingress.accessTokens.items;
}

/** A new token of the app; `token` is its text, never to be printed. */
export async function createToken(
  account: ScenarioAccount,
  ingressId: string,
  use: 'shared' | 'personal' = 'shared',
) {
  const mutation =
    use === 'personal'
      ? 'createMyIngressAccessToken'
      : 'createIngressAccessToken';
  const result = await apiGql<
    Record<string, { token: string; accessToken: TokenRow }>
  >(
    `mutation ($id: UUID!) {
       ${mutation}(ingressId: $id, input: {}) {
         token
         accessToken { fieldId userId expiresAt }
       }
     }`,
    { id: ingressId },
    account,
  );
  const { token, accessToken } = result[mutation];
  return { token, ...accessToken };
}

/** The status the address answers, or why it did not answer. */
export async function addressStatus(
  address: AppAddress,
  token?: string,
): Promise<number | string> {
  try {
    const { status } = await getAddress(
      address.endpoint,
      address.host,
      '/',
      token ? { Authorization: `Bearer ${token}` } : {},
    );
    return status;
  } catch (error) {
    return (error as Error).message;
  }
}

async function removeTokens(account: ScenarioAccount, ingressId: string) {
  for (const { fieldId } of await listTokens(account, ingressId)) {
    await apiGql(
      `mutation ($id: UUID!) { purgeIngressAccessToken(id: $id) { fieldId } }`,
      { id: fieldId },
    );
  }
}

/** Asks for the release; the worker removes an address after a minute. */
async function releaseAddresses(
  account: ScenarioAccount,
  entityId: string | undefined,
) {
  if (!entityId) return;
  for (const { fieldId, state } of await listFrontends(account, entityId)) {
    if (state === 'RELEASING') continue;
    await apiGql(
      `mutation ($id: UUID!) { purgeIngressFrontend(id: $id) { fieldId } }`,
      { id: fieldId },
    );
  }
}

async function findSession(name: string) {
  const { adminSessions } = await apiGql<{
    adminSessions: { items: { entityId: string; state: string }[] };
  }>(
    `query ($name: String!) {
       adminSessions(filter: { name: { equals: $name } }, limit: 1) {
         items { entityId state }
       }
     }`,
    { name },
  );
  return adminSessions.items[0];
}

/** The session of the name while it has not finished. */
async function runningSession(name: string) {
  const session = await findSession(name);
  return session && !FINISHED.includes(session.state) ? session : undefined;
}

async function terminateSession(name: string) {
  const session = await runningSession(name);
  if (!session) return;
  await apiGql(
    `mutation ($id: UUID!) { terminateSession(id: $id, force: true) { entityId } }`,
    { id: session.entityId },
  );
}

async function waitForNoAddresses(
  account: ScenarioAccount,
  entityId: string | undefined,
) {
  if (!entityId) return;
  await expect
    .poll(async () => (await listFrontends(account, entityId)).length, {
      timeout: 120_000,
    })
    .toBe(0);
}

/** Waits for each to its end: one failing must not cut the others short. */
async function settleAll(waits: Promise<unknown>[]) {
  const results = await Promise.allSettled(waits);
  const failures = results.flatMap((result) =>
    result.status === 'rejected' ? [result.reason] : [],
  );
  if (failures.length) {
    throw new AggregateError(failures, failures.join('\n'));
  }
}

/** Waits until the addresses are removed and the session has finished. */
async function waitForRemoval(account: ScenarioAccount, sessionName: string) {
  const sessionId = (await findSession(sessionName))?.entityId;
  await settleAll([
    waitForNoAddresses(account, sessionId),
    expect
      .poll(async () => (await runningSession(sessionName))?.state, {
        timeout: 60_000,
      })
      .toBeUndefined(),
  ]);
}

async function terminateDeployment(name: string) {
  const deployment = await findDeployment(name);
  if (!deployment || deployment.desiredState === 'TERMINATED') return;
  await apiGql(
    `mutation ($id: UUID!) { terminateDeployment(id: $id) { entityId } }`,
    { id: deployment.entityId },
  );
}

/** Waits until the worker has applied the addresses of the target. */
async function appliedFrontends(
  account: ScenarioAccount,
  entityId: string,
  count: number,
): Promise<ServerFrontend[]> {
  let frontends: ServerFrontend[] = [];
  await expect
    .poll(
      async () => {
        frontends = await listFrontends(account, entityId);
        return frontends
          .map(({ state, failureReason }) => failureReason ?? state)
          .join();
      },
      { timeout: 90_000 },
    )
    .toBe(Array(count).fill('APPLIED').join());
  return frontends;
}

const appAddressOf = (
  frontend: ServerFrontend,
  endpoint: AddressEndpoint,
  appPort: number,
): AppAddress => ({
  fieldId: frontend.fieldId,
  ingressId: frontend.ingressId,
  subdomain: frontend.subdomain,
  url: frontend.url!,
  appPort,
  endpoint,
  host: `${frontend.subdomain}.${endpoint.domain}`,
});

/**
 * A new account and its session with an address for each app, ready to answer:
 * a public one with the app, an authenticated one with a refusal. Skips the
 * test without the address variables.
 */
export async function createAppSession(
  cleanup: Cleanup,
  apps: { set: AddressSet; port: 8000 | 8001 }[],
) {
  const planned = apps.map((app) => ({
    ...app,
    endpoint: requireAddress(app.set),
  }));
  // The removal alone takes more than a minute.
  extendTestTimeout(150_000);
  const account = await createAccount(cleanup);
  const sessionName = uniqueName('app');
  const subdomain = (port: number) => `${sessionName}-${port}`;
  // Registered before the create, so a create that fails leaves nothing.
  // Newest first: both are asked for before either is waited for.
  cleanup(() => waitForRemoval(account, sessionName));
  cleanup(() => terminateSession(sessionName));
  cleanup(async () =>
    releaseAddresses(account, (await findSession(sessionName))?.entityId),
  );
  const { createSession } = await apiGql<{
    createSession: { entityId: string };
  }>(
    `mutation ($input: CreateSessionInput!) {
       createSession(input: $input) { entityId }
     }`,
    {
      input: {
        projectId: account.projectId,
        userId: account.userId,
        name: sessionName,
        sessionType: 'INTERACTIVE',
        imageId: await kernelImageId(),
        resourceGroupId: await resourceGroupId(),
        resources: [
          { slotName: 'cpu', quantity: '0.1' },
          { slotName: 'mem', quantity: '67108864' },
        ],
        runsImageCommand: true,
        preopenPorts: planned.map(({ port }) => port),
        ingressFrontends: await Promise.all(
          planned.map(async ({ port, endpoint }) => ({
            appName: String(port),
            ingressGatewayGroupId: (await ingressGatewayGroup(endpoint.domain))
              .entityId,
            subdomain: subdomain(port),
          })),
        ),
      },
    },
  );

  const frontends = await appliedFrontends(
    account,
    createSession.entityId,
    planned.length,
  );
  const addresses: AppAddress[] = planned.map(({ port, endpoint }) =>
    appAddressOf(
      frontends.find((f) => f.appName === String(port))!,
      endpoint,
      port,
    ),
  );
  for (const { ingressId } of addresses) {
    cleanup(() => removeTokens(account, ingressId));
  }

  // The Gateway takes a route a while after the address is applied.
  for (const [index, address] of addresses.entries()) {
    await expect
      .poll(() => addressStatus(address), { timeout: 60_000 })
      .toBe(planned[index].set === 'AUTH' ? 401 : 200);
  }
  return {
    account,
    sessionId: createSession.entityId,
    sessionName,
    addresses,
  };
}

/** An existing storage policy that lets its users mount folders in sessions. */
async function mountingStoragePolicyId() {
  const { adminStoragePolicies } = await apiGql<{
    adminStoragePolicies: {
      items: { entityId: string; permissions: string[] }[];
    };
  }>(`{ adminStoragePolicies(limit: 100) { items { entityId permissions } } }`);
  return adminStoragePolicies.items.find(({ permissions }) =>
    permissions.includes('MOUNT_IN_SESSION'),
  )?.entityId;
}

/**
 * A new superadmin and its deployment of one replica that serves port 8000 at a
 * public address, ready to answer. Only a superadmin may name the stack's image,
 * which no role reads. Skips the test without the address variables or a
 * storage policy that allows the mount of the model folder.
 */
export async function createAppDeployment(cleanup: Cleanup, set: 'A' | 'B') {
  const endpoint = requireAddress(set);
  const storagePolicyId = await mountingStoragePolicyId();
  test.skip(
    !storagePolicyId,
    'no storage policy allows mount_in_session for the model folder',
  );
  // The removal alone takes more than a minute.
  extendTestTimeout(150_000);
  // Registered first, so the account is removed after what it made.
  const account = await createAccount(cleanup, {
    role: 'SUPERADMIN',
    storagePolicyId,
  });
  const folder = await createModelFolder(cleanup);
  const { adminRuntimeVariants } = await apiGql<{
    adminRuntimeVariants: { items: { entityId: string; name: string }[] };
  }>(`{ adminRuntimeVariants(limit: 100) { items { entityId name } } }`);
  // `cmd` runs the image's command, serves port 8000 and has no health check.
  const variant = adminRuntimeVariants.items.find((v) => v.name === 'cmd')!;
  const name = uniqueName('app');
  // Registered before the create, so a create that fails leaves nothing.
  // Newest first: both are asked for before either is waited for.
  const deploymentId = async () => (await findDeployment(name))?.entityId;
  cleanup(async () => {
    // Read before the removal, which purges the deployment.
    const id = await deploymentId();
    // The server refuses the purge while an address is left.
    const removed = waitForNoAddresses(account, id);
    await settleAll([
      removed,
      removed.catch(() => {}).then(() => removeDeployment(name)),
    ]);
  });
  cleanup(() => terminateDeployment(name));
  cleanup(async () => releaseAddresses(account, await deploymentId()));
  const { createModelDeployment } = await apiGql<{
    createModelDeployment: { entityId: string };
  }>(
    `mutation ($input: CreateModelDeploymentInput!) {
       createModelDeployment(input: $input) { entityId }
     }`,
    {
      input: {
        projectId: account.projectId,
        resourceGroupId: await resourceGroupId(),
        name,
        replicaCount: 1,
        ingressFrontends: [
          {
            targetPort: 8000,
            ingressGatewayGroupId: (await ingressGatewayGroup(endpoint.domain))
              .entityId,
            subdomain: name,
          },
        ],
        initialRevision: {
          runtimeVariantId: variant.entityId,
          imageId: await kernelImageId(),
          clusterMode: 'SINGLE_NODE',
          clusterSize: 1,
          resourceSlots: [
            { slotName: 'cpu', quantity: '0.1' },
            { slotName: 'mem', quantity: '67108864' },
          ],
          modelMountConfig: { vfolderId: folder.id },
        },
      },
    },
    account,
  );
  const [frontend] = await appliedFrontends(
    account,
    createModelDeployment.entityId,
    1,
  );
  const address = appAddressOf(frontend, endpoint, 8000);
  cleanup(() => removeTokens(account, address.ingressId));
  // The address answers once the replica runs.
  await expect
    .poll(() => addressStatus(address), { timeout: 90_000 })
    .toBe(200);
  return {
    account,
    deploymentId: createModelDeployment.entityId,
    deploymentName: name,
    address,
  };
}

/**
 * A group of this test that a move to never finishes: it takes a token or a
 * login, and its ingress gateway names a Gateway that does not exist, so the
 * address waits for the ext_authz settings. Make it before the deployment, so
 * that it is removed after the addresses are released.
 */
export async function createUnappliedGroup(cleanup: Cleanup) {
  const { adminIngressGateways } = await apiGql<{
    adminIngressGateways: {
      items: {
        executionEnvironmentId: string;
        gateway: { namespace: string } | null;
      }[];
    };
  }>(
    `query ($groupId: UUID!) {
       adminIngressGateways(
         filter: { ingressGatewayGroupId: { equals: $groupId } }
         limit: 1
       ) { items { executionEnvironmentId gateway { namespace } } }
     }`,
    {
      groupId: (await ingressGatewayGroup(requireAddress('A').domain)).entityId,
    },
  );
  const [stack] = adminIngressGateways.items;
  const name = uniqueName('grp');
  const { adminCreateIngressGatewayGroup } = await apiGql<{
    adminCreateIngressGatewayGroup: { entityId: string };
  }>(
    `mutation ($input: CreateIngressGatewayGroupInput!) {
       adminCreateIngressGatewayGroup(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        purpose: 'AUTHENTICATED',
        network: 'EXTERNAL',
        wildcardDomain: `${name}.bai-local.test`,
      },
    },
  );
  const groupId = adminCreateIngressGatewayGroup.entityId;
  cleanup(() =>
    apiGql(
      `mutation ($id: UUID!) { purgeIngressGatewayGroup(id: $id) { entityId } }`,
      { id: groupId },
    ),
  );
  const { adminCreateIngressGateway } = await apiGql<{
    adminCreateIngressGateway: { entityId: string };
  }>(
    `mutation ($input: CreateIngressGatewayInput!) {
       adminCreateIngressGateway(input: $input) { entityId }
     }`,
    {
      input: {
        ingressGatewayGroupId: groupId,
        executionEnvironmentId: stack.executionEnvironmentId,
        kind: 'kubernetes',
        gateway: { namespace: stack.gateway!.namespace, name },
      },
    },
  );
  cleanup(() =>
    apiGql(
      `mutation ($id: UUID!) { purgeIngressGateway(id: $id) { entityId } }`,
      { id: adminCreateIngressGateway.entityId },
    ),
  );
  await apiGql(
    `mutation ($input: DomainIngressGatewayGroupPairInput!) {
       linkDomainIngressGatewayGroup(input: $input) { domainId }
     }`,
    { input: { domainId: await domainId(), ingressGatewayGroupId: groupId } },
  );
  await apiGql(
    `mutation ($input: ProjectIngressGatewayGroupPairInput!) {
       linkProjectIngressGatewayGroup(input: $input) { projectId }
     }`,
    {
      input: {
        projectId: (await deploymentContext()).projectId,
        ingressGatewayGroupId: groupId,
      },
    },
  );
  return { entityId: groupId, name };
}

/** The shares of the app, as its owner reads them. */
export async function listShares(account: ScenarioAccount, ingressId: string) {
  const { scopedEntityShares } = await apiGql<{
    scopedEntityShares: {
      items: {
        entityId: string;
        status: string;
        recipientEntityId: string | null;
        permissions: string[];
      }[];
    };
  }>(
    `query ($scope: EntityShareScope!) {
       scopedEntityShares(scope: $scope, limit: 10) {
         items { entityId status recipientEntityId permissions }
       }
     }`,
    { scope: { targets: [{ entityType: 'ingress', entityId: ingressId }] } },
    account,
  );
  return scopedEntityShares.items;
}

/** Cancels the pending shares of the app and revokes the accepted ones. */
export async function withdrawShares(
  account: ScenarioAccount,
  ingressId: string,
) {
  for (const { entityId, status } of await listShares(account, ingressId)) {
    if (status !== 'PENDING' && status !== 'ACCEPTED') continue;
    const mutation =
      status === 'PENDING' ? 'cancelEntityShare' : 'revokeEntityShare';
    await apiGql(
      `mutation ($id: UUID!) { ${mutation}(id: $id) { id } }`,
      { id: entityId },
      account,
    );
  }
}
