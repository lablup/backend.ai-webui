/**
 * Data the project admin and admin console scenarios prepare and remove:
 * accounts, projects, sessions and deployments, all named `e2e-…` and made for
 * one test.
 */
import { apiGql, purgeUser } from './scenario-api';
import { loginAsCreatedAccount } from './test-util';
import { type APIRequestContext, expect, type Page } from '@playwright/test';
import { randomBytes } from 'crypto';

export type Cleanup = (remove: () => Promise<unknown>) => void;

export const uniqueName = (label: string) =>
  `e2e-${label}-${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;

const newPassword = () => `E2e-${randomBytes(9).toString('hex')}!1`;

export async function domainId(name = 'default'): Promise<string> {
  const { adminDomains } = await apiGql<{
    adminDomains: { items: { entityId: string; name: string }[] };
  }>(`{ adminDomains(limit: 100) { items { entityId name } } }`);
  const domain = adminDomains.items.find((d) => d.name === name);
  if (!domain) throw new Error(`no domain named ${name}`);
  return domain.entityId;
}

export async function resourceGroupId(): Promise<string> {
  const { adminResourceGroups } = await apiGql<{
    adminResourceGroups: { items: { entityId: string; name: string }[] };
  }>(`{ adminResourceGroups { items { entityId name } } }`);
  return adminResourceGroups.items.find((g) => g.name === 'default')!.entityId;
}

/**
 * An image an agent of the stack can run: READY, of the agents' architecture,
 * and not one a test registered (`e2e-`), which may be gone or unrunnable.
 */
export async function imageId(): Promise<string> {
  const { adminAgents } = await apiGql<{
    adminAgents: { items: { architecture: string }[] };
  }>(`{ adminAgents { items { architecture } } }`);
  const architectures = adminAgents.items.map((agent) => agent.architecture);
  const { adminImages } = await apiGql<{
    adminImages: {
      items: { entityId: string; name: string; architecture: string }[];
    };
  }>(
    `{ adminImages(filter: { state: { equals: READY } }, limit: 100) {
         items { entityId name architecture }
       } }`,
  );
  const image = adminImages.items.find(
    (item) =>
      architectures.includes(item.architecture) && !item.name.includes('e2e-'),
  );
  if (!image) {
    throw new Error(
      `No READY image without "e2e-" in its name matches the agents' architecture (${architectures.join(', ')})`,
    );
  }
  return image.entityId;
}

export async function myUserId(): Promise<string> {
  const { myUser } = await apiGql<{ myUser: { entityId: string } }>(
    `{ myUser { entityId } }`,
  );
  return myUser.entityId;
}

/** A user of this test, deleted and purged afterwards. */
export async function createUser(
  cleanup: Cleanup,
  label: string,
  input: { domainName?: string; role?: 'USER' | 'SUPERADMIN' } = {},
) {
  const username = uniqueName(label);
  const email = `${username}@example.com`;
  const password = newPassword();
  const { createUser: created } = await apiGql<{
    createUser: { entityId: string };
  }>(
    `mutation ($input: CreateUserInput!) {
       createUser(input: $input) { entityId }
     }`,
    {
      input: {
        domainId: await domainId(input.domainName),
        email,
        username,
        password,
        role: input.role ?? 'USER',
        needPasswordChange: false,
      },
    },
  );
  cleanup(() => purgeUser(created.entityId));
  return { entityId: created.entityId, email, username, password };
}

/** A project of this test that sessions and deployments can run in. */
export async function createProject(
  cleanup: Cleanup,
  label: string,
  domainName?: string,
) {
  const name = uniqueName(label);
  const { createProject: created } = await apiGql<{
    createProject: { entityId: string };
  }>(
    `mutation ($input: CreateProjectInput!) {
       createProject(input: $input) { entityId }
     }`,
    { input: { domainId: await domainId(domainName), name } },
  );
  const id = created.entityId;
  cleanup(async () => {
    await apiGql(`mutation ($id: UUID!) { deleteProject(id: $id) { state } }`, {
      id,
    });
    await apiGql(`mutation ($id: UUID!) { purgeProject(id: $id) { state } }`, {
      id,
    });
  });
  await apiGql(
    `mutation ($input: ProjectResourceGroupPairInput!) {
       linkProjectResourceGroup(input: $input) { __typename }
     }`,
    { input: { projectId: id, resourceGroupId: await resourceGroupId() } },
  );
  return { entityId: id, name };
}

export async function joinProject(
  projectId: string,
  userIds: string[],
  roleId?: string,
) {
  await apiGql(
    `mutation ($id: UUID!, $input: JoinProjectUsersInput!) {
       joinProjectUsers(id: $id, input: $input) { __typename }
     }`,
    { id: projectId, input: { userIds, roleId } },
  );
}

/** The role that makes its holder an admin of the project. */
async function projectAdminRoleId(projectId: string): Promise<string> {
  const { adminRoles } = await apiGql<{
    adminRoles: { items: { entityId: string; name: string }[] };
  }>(
    `query ($filter: AdminRoleFilter) {
       adminRoles(filter: $filter, limit: 20) { items { entityId name } }
     }`,
    { filter: { scopeId: { equals: projectId } } },
  );
  const role = adminRoles.items.find((r) => /admin/i.test(r.name));
  if (!role) {
    throw new Error(
      `no admin role among ${adminRoles.items.map((r) => r.name).join(', ')}`,
    );
  }
  return role.entityId;
}

/** A project of this test and a new account that administers it. */
export async function createProjectWithAdmin(cleanup: Cleanup, label: string) {
  const admin = await createUser(cleanup, `${label}-pa`);
  const project = await createProject(cleanup, label);
  await joinProject(
    project.entityId,
    [admin.entityId],
    await projectAdminRoleId(project.entityId),
  );
  return { admin, project };
}

export const signIn = (
  page: Page,
  request: APIRequestContext,
  account: { email: string; password: string },
) => loginAsCreatedAccount(page, request, account.email, account.password);

/** More CPU than any agent of the stack has, so the session stays pending. */
export const NO_ROOM = [
  { slotName: 'cpu', quantity: '512' },
  { slotName: 'mem', quantity: '268435456' },
];

const FINISHED = ['TERMINATED', 'CANCELLED'];

export async function sessionState(id: string) {
  const { adminSessions } = await apiGql<{
    adminSessions: { items: { state: string }[] };
  }>(
    `query ($filter: AdminSessionFilter) {
       adminSessions(filter: $filter, limit: 1) { items { state } }
     }`,
    { filter: { entityId: { equals: id } } },
  );
  return adminSessions.items[0]?.state;
}

/**
 * A session made by the superadmin, the smallest one unless `input` says
 * otherwise. Ended afterwards, when the agent's resources are free again.
 */
export async function createSession(
  cleanup: Cleanup,
  projectId: string,
  label: string,
  input: Record<string, unknown> = {},
) {
  const name = uniqueName(label);
  const { createSession: created } = await apiGql<{
    createSession: { entityId: string };
  }>(
    `mutation ($input: CreateSessionInput!) {
       createSession(input: $input) { entityId }
     }`,
    {
      input: {
        projectId,
        imageId: await imageId(),
        resourceGroupId: await resourceGroupId(),
        name,
        sessionType: 'INTERACTIVE',
        resources: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '268435456' },
        ],
        ...input,
      },
    },
  );
  const entityId = created.entityId;
  cleanup(async () => {
    if (!FINISHED.includes(await sessionState(entityId))) {
      await apiGql(
        `mutation ($id: UUID!) { terminateSession(id: $id, force: true) { entityId } }`,
        { id: entityId },
      );
    }
    await expect
      .poll(async () => FINISHED.includes(await sessionState(entityId)), {
        timeout: 60_000,
      })
      .toBe(true);
  });
  return { entityId, name };
}

export const waitForSessionState = (id: string, state: string) =>
  expect.poll(() => sessionState(id), { timeout: 60_000 }).toBe(state);

/** A list page narrowed by its own URL filter, so no other test's rows show. */
export const listUrl = (path: string, query: Record<string, unknown>) =>
  `${path}?${new URLSearchParams(
    Object.entries(query).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    ]),
  )}`;
