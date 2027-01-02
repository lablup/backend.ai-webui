/**
 * What the App Addresses scenarios prepare and read through the v2 API: an
 * account of the test with a session that serves apps at addresses of the local
 * stack. The stack's kernel image answers `main1 <port>` on the ports 8000 and
 * 8001. Everything is removed after the test.
 */
import {
  type AddressEndpoint,
  type AddressSet,
  getAddress,
  requireAddress,
} from './app-address-env';
import { extendTestTimeout } from './login-state';
import { createAccount, type ScenarioAccount } from './scenario-account';
import { uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';
import { resourceGroupId } from './scenario-project';
import { expect } from '@playwright/test';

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
