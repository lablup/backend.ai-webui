/**
 * Data the admin console scenarios prepare and remove: domains, users,
 * projects, folders and resource policies, all named `e2e-…` and made for one
 * test.
 */
import { apiGql } from './scenario-api';
import {
  loginAsCreatedAccount,
  navigateTo,
  webServerEndpoint,
} from './test-util';
import { type Browser, expect, type Page } from '@playwright/test';
import { randomBytes } from 'crypto';

type Cleanup = (remove: () => Promise<unknown>) => void;

export const uniqueName = (label: string) =>
  `e2e-${label}-${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;

export const newPassword = () => `E2e-${randomBytes(9).toString('hex')}!1`;

export async function domainId(name = 'default'): Promise<string> {
  const { adminDomains } = await apiGql<{
    adminDomains: { items: { entityId: string; name: string }[] };
  }>(`{ adminDomains(limit: 100) { items { entityId name } } }`);
  const domain = adminDomains.items.find((d) => d.name === name);
  if (!domain) throw new Error(`no domain named ${name}`);
  return domain.entityId;
}

/** The user with this email, deleted ones included. */
export async function findUser(email: string) {
  const { adminUsers } = await apiGql<{
    adminUsers: {
      items: {
        entityId: string;
        email: string;
        username: string;
        fullName: string | null;
        role: string;
        state: string;
        desiredState: string | null;
        isActive: boolean;
        resourcePolicyId: string;
        allowedClientIps: string[] | null;
        projects: { items: { entityId: string; name: string }[] };
      }[];
    };
  }>(
    `query ($filter: AdminUserFilter) {
       adminUsers(filter: $filter, limit: 1) {
         items {
           entityId email username fullName role state desiredState isActive
           resourcePolicyId allowedClientIps
           projects(filter: { type: { equals: GENERAL } }, limit: 100) {
             items { entityId name }
           }
         }
       }
     }`,
    {
      filter: {
        email: { equals: email },
        state: { in: ['READY', 'DELETED', 'PURGING'] },
      },
    },
  );
  return adminUsers.items[0];
}

export async function removeUser(email: string) {
  const user = await findUser(email);
  if (!user) return;
  const variables = { id: user.entityId };
  if (user.state === 'READY' && !user.desiredState) {
    await apiGql(
      `mutation ($id: UUID!) { deleteUser(id: $id) { state } }`,
      variables,
    );
  }
  if (user.state !== 'PURGING' && user.desiredState !== 'PURGED') {
    await apiGql(
      `mutation ($id: UUID!) { purgeUser(id: $id) { state } }`,
      variables,
    );
  }
  await expect.poll(() => findUser(email), { timeout: 30_000 }).toBeUndefined();
}

/** A domain of this test, for the objects that must be outside `default`. */
export async function createDomain(cleanup: Cleanup, label: string) {
  const name = uniqueName(label);
  const { adminCreateDomain } = await apiGql<{
    adminCreateDomain: { entityId: string };
  }>(
    `mutation ($input: CreateDomainInput!) {
       adminCreateDomain(input: $input) { entityId }
     }`,
    { input: { name } },
  );
  const id = adminCreateDomain.entityId;
  cleanup(async () => {
    await apiGql(
      `mutation ($id: UUID!) { deleteDomain(id: $id) { entityId } }`,
      {
        id,
      },
    );
    await apiGql(
      `mutation ($id: UUID!) { purgeDomain(id: $id) { entityId } }`,
      {
        id,
      },
    );
  });
  return { entityId: id, name };
}

export async function createUser(
  cleanup: Cleanup,
  label: string,
  input: { domainName?: string; projectIds?: string[] } = {},
) {
  const username = uniqueName(label);
  const email = `${username}@example.com`;
  const password = newPassword();
  cleanup(() => removeUser(email));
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
        needPasswordChange: false,
        projectIds: input.projectIds,
      },
    },
  );
  return { entityId: created.entityId, email, username, password };
}

/** The HTTP status of a password sign-in: 200, 401 or 429 (blocked). */
export async function signInStatus(email: string, password: string) {
  const response = await fetch(`${webServerEndpoint}/api/v2/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: 'password', username: email, password }),
  });
  return response.status;
}

/** Another browser, signed in as `email`; closed when the test ends. */
export async function signInAs(
  browser: Browser,
  cleanup: Cleanup,
  email: string,
  password: string,
): Promise<Page> {
  const context = await browser.newContext();
  cleanup(() => context.close());
  const page = await context.newPage();
  await loginAsCreatedAccount(page, context.request, email, password);
  return page;
}

/** The project with this name, deleted ones included. */
export async function findProject(name: string) {
  const { adminProjects } = await apiGql<{
    adminProjects: {
      items: {
        entityId: string;
        name: string;
        description: string | null;
        state: string;
        desiredState: string | null;
        resourcePolicyId: string;
        users: { items: { entityId: string }[] };
      }[];
    };
  }>(
    `query ($filter: AdminProjectFilter) {
       adminProjects(filter: $filter, limit: 1) {
         items {
           entityId name description state desiredState resourcePolicyId
           users(limit: 100) { items { entityId } }
         }
       }
     }`,
    {
      filter: {
        name: { equals: name },
        state: { in: ['READY', 'DELETED', 'PURGING'] },
      },
    },
  );
  return adminProjects.items[0];
}

export async function removeProject(name: string) {
  const project = await findProject(name);
  if (!project) return;
  const variables = { id: project.entityId };
  if (project.state === 'READY' && !project.desiredState) {
    await apiGql(
      `mutation ($id: UUID!) { deleteProject(id: $id) { state } }`,
      variables,
    );
  }
  if (project.state !== 'PURGING' && project.desiredState !== 'PURGED') {
    await apiGql(
      `mutation ($id: UUID!) { purgeProject(id: $id) { state } }`,
      variables,
    );
  }
  await expect
    .poll(() => findProject(name), { timeout: 30_000 })
    .toBeUndefined();
}

export async function createProject(cleanup: Cleanup, label: string) {
  const name = uniqueName(label);
  cleanup(() => removeProject(name));
  const { createProject: created } = await apiGql<{
    createProject: { entityId: string };
  }>(
    `mutation ($input: CreateProjectInput!) {
       createProject(input: $input) { entityId }
     }`,
    { input: { domainId: await domainId(), name } },
  );
  return { entityId: created.entityId, name };
}

/** A resource policy of the test's own, to give to users or projects. */
export async function createResourcePolicy(cleanup: Cleanup, label: string) {
  const name = uniqueName(label);
  const { adminCreateResourcePolicy } = await apiGql<{
    adminCreateResourcePolicy: { entityId: string };
  }>(
    `mutation ($input: CreateResourcePolicyInput!) {
       adminCreateResourcePolicy(input: $input) { entityId }
     }`,
    { input: { name, totalResourceSlots: [] } },
  );
  const id = adminCreateResourcePolicy.entityId;
  cleanup(() =>
    apiGql(
      `mutation ($input: PartialBulkPurgeResourcePolicyInput!) {
         partialBulkPurgeResourcePolicy(input: $input) { failed { message } }
       }`,
      { input: { ids: [id] } },
    ),
  );
  return { entityId: id, name };
}

const FOLDER_STATES = ['CREATING', 'READY', 'FAILED', 'DELETED', 'PURGING'];

/** The folders with this name, whatever their state. */
export async function findFolders(name: string) {
  const { adminVFolders } = await apiGql<{
    adminVFolders: {
      items: {
        entityId: string;
        state: string;
        desiredState: string | null;
        projectId: string | null;
      }[];
    };
  }>(
    `query ($filter: AdminVFolderFilter) {
       adminVFolders(filter: $filter, limit: 10) {
         items { entityId state desiredState projectId }
       }
     }`,
    { filter: { name: { equals: name }, state: { in: FOLDER_STATES } } },
  );
  return adminVFolders.items;
}

export async function removeFolders(name: string) {
  await expect
    .poll(async () => (await findFolders(name)).map((folder) => folder.state), {
      timeout: 30_000,
    })
    .not.toContain('CREATING');
  for (const folder of await findFolders(name)) {
    const variables = { id: folder.entityId };
    if (folder.state === 'READY' || folder.state === 'FAILED') {
      await apiGql(
        `mutation ($id: UUID!) { deleteVFolder(id: $id) { state } }`,
        variables,
      );
    }
    if (folder.state !== 'PURGING' && folder.desiredState !== 'PURGED') {
      await apiGql(
        `mutation ($id: UUID!) { purgeVFolder(id: $id) { state } }`,
        variables,
      );
    }
  }
  await expect
    .poll(() => findFolders(name), { timeout: 30_000 })
    .toHaveLength(0);
}

/** A ready folder in `account`'s personal project. */
export async function createOwnFolder(
  cleanup: Cleanup,
  label: string,
  account: { email: string; password: string },
) {
  const name = uniqueName(label);
  const { myStorageVolumePermissions } = await apiGql<{
    myStorageVolumePermissions: { storageVolumeId: string }[];
  }>(`{ myStorageVolumePermissions { storageVolumeId } }`, undefined, account);
  cleanup(() => removeFolders(name));
  await apiGql(
    `mutation ($input: CreateVFolderInput!) {
       createVFolder(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        storageVolumeId: myStorageVolumePermissions[0]?.storageVolumeId,
      },
    },
    account,
  );
  await expect
    .poll(async () => (await findFolders(name))[0]?.state, { timeout: 30_000 })
    .toBe('READY');
  return name;
}

const withQuery = (path: string, query: Record<string, unknown>) =>
  `${path}?${new URLSearchParams(
    Object.entries(query).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    ]),
  )}`;

/** A list page narrowed by its own URL filter, so no other test's rows show. */
export const openList = (
  page: Page,
  path: 'admin/users' | 'admin/project' | 'admin/data',
  query: Record<string, unknown>,
) => navigateTo(page, withQuery(path, query));
