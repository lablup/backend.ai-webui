import {
  createAccountApiContext,
  findDomainIdViaApi,
  gqlAdmin,
} from './admin-api';
import { userInfo } from './test-util';
import type { APIRequestContext } from '@playwright/test';

/**
 * Resolves the domain, project and storage host the e2e accounts actually
 * live in, instead of assuming the `default` domain / project and the `local`
 * storage host. The accounts sit in `default` on some clusters and in another
 * domain (e.g. `frontend`) on others, so a hard-coded name fails there.
 *
 * Each value is looked up once per worker and cached. There is no literal
 * fallback: if a lookup fails, the helper throws, so a misconfigured run fails
 * loudly instead of silently testing the wrong scope.
 *
 * Overrides: `E2E_DOMAIN_NAME`, `E2E_PROJECT_NAME`.
 */

let domainNamePromise: Promise<string> | undefined;
let projectNamePromise: Promise<string> | undefined;
const vfolderHostPromises = new Map<string, Promise<string>>();

/**
 * Caches `load` per worker. A rejected lookup is not cached, so the next
 * caller retries it.
 */
function cached(
  get: () => Promise<string> | undefined,
  set: (value: Promise<string> | undefined) => void,
  load: () => Promise<string>,
): Promise<string> {
  const existing = get();
  if (existing) return existing;
  const loading = load().catch((error) => {
    set(undefined);
    throw error;
  });
  set(loading);
  return loading;
}

/**
 * Runs `fn` with `api` when given, otherwise with a fresh admin API context
 * that is disposed afterwards.
 */
async function withAdminApi<T>(
  api: APIRequestContext | undefined,
  fn: (api: APIRequestContext) => Promise<T>,
): Promise<T> {
  if (api) return fn(api);
  const ownApi = await createAccountApiContext(userInfo.admin);
  try {
    return await fn(ownApi);
  } finally {
    await ownApi.dispose();
  }
}

/**
 * The domain of the signed-in e2e admin, read from its own user record. The
 * regular e2e users are expected to share it.
 */
export function getE2EDomainName(api?: APIRequestContext): Promise<string> {
  const override = process.env.E2E_DOMAIN_NAME?.trim();
  if (override) return Promise.resolve(override);
  return cached(
    () => domainNamePromise,
    (value) => (domainNamePromise = value),
    () =>
      withAdminApi(api, async (adminApi) => {
        const data = await gqlAdmin<{
          myUser: { domain: { name: string } | null } | null;
        }>(adminApi, `query { myUser { domain { name } } }`);
        const domainName = data.myUser?.domain?.name;
        if (!domainName) {
          throw new Error(
            `Could not resolve the e2e domain: the admin ${userInfo.admin.email} has no domain. Set E2E_DOMAIN_NAME to override.`,
          );
        }
        return domainName;
      }),
  );
}

/**
 * An active GENERAL project in the e2e domain that the admin belongs to.
 * Prefers one the regular e2e user also belongs to (the accounts' common
 * project), then the first by name.
 */
export function getE2EProjectName(api?: APIRequestContext): Promise<string> {
  const override = process.env.E2E_PROJECT_NAME?.trim();
  if (override) return Promise.resolve(override);
  return cached(
    () => projectNamePromise,
    (value) => (projectNamePromise = value),
    () =>
      withAdminApi(api, async (adminApi) => {
        const domainName = await getE2EDomainName(adminApi);
        const memberships = async (email: string) => {
          const data = await gqlAdmin<{
            adminUsers: {
              items: Array<{
                projects: { items: Array<{ entityId: string }> };
              }>;
            };
          }>(
            adminApi,
            `query($email: String!) {
              adminUsers(filter: { email: { equals: $email } }, limit: 1) {
                items { projects(limit: 1000) { items { entityId } } }
              }
            }`,
            { email },
          );
          return new Set(
            (data.adminUsers.items[0]?.projects.items ?? []).map(
              (p) => p.entityId,
            ),
          );
        };
        const [adminGroups, userGroups, projects] = await Promise.all([
          memberships(userInfo.admin.email),
          memberships(userInfo.user.email),
          gqlAdmin<{
            adminProjects: {
              items: Array<{ entityId: string; name: string }>;
            };
          }>(
            adminApi,
            `query($domainId: UUID!) {
              adminProjects(
                filter: {
                  type: { equals: GENERAL }
                  domainId: { equals: $domainId }
                }
                limit: 1000
              ) { items { entityId name } }
            }`,
            { domainId: await findDomainIdViaApi(adminApi, domainName) },
          ).then((data) => data.adminProjects.items),
        ]);
        const candidates = projects
          .filter((p) => adminGroups.has(p.entityId))
          .sort((a, b) => a.name.localeCompare(b.name));
        const project =
          candidates.find((p) => userGroups.has(p.entityId)) ?? candidates[0];
        if (!project) {
          throw new Error(
            `Could not resolve the e2e project: the admin ${userInfo.admin.email} belongs to no active GENERAL project in domain "${domainName}". Set E2E_PROJECT_NAME to override.`,
          );
        }
        return project.name;
      }),
  );
}

/**
 * The storage volumes `account` may create folders on, read from its own
 * `myStorageVolumePermissions`.
 */
async function createableStorageVolumes(account: {
  email: string;
  password: string;
}): Promise<Array<{ storageVolumeId: string; name: string }>> {
  const api = await createAccountApiContext(account);
  try {
    const data = await gqlAdmin<{
      myStorageVolumePermissions: Array<{
        storageVolumeId: string;
        name: string;
        permissions: string[];
      }>;
    }>(
      api,
      `query { myStorageVolumePermissions { storageVolumeId name permissions } }`,
    );
    return data.myStorageVolumePermissions
      .filter((volume) => volume.permissions.includes('CREATE'))
      .sort((a, b) => a.name.localeCompare(b.name));
  } finally {
    await api.dispose();
  }
}

/**
 * A storage volume `account` may create folders on: its name, which the
 * folder form lists. Prefers the second volume by name so a test that picks a
 * location really changes the selection; falls back to the only one.
 */
export function getE2EVFolderHost(
  account: { email: string; password: string } = userInfo.user,
): Promise<string> {
  return cached(
    () => vfolderHostPromises.get(account.email),
    (value) =>
      value
        ? vfolderHostPromises.set(account.email, value)
        : vfolderHostPromises.delete(account.email),
    async () => {
      const volumes = await createableStorageVolumes(account);
      const volume = volumes[1] ?? volumes[0];
      if (!volume) {
        throw new Error(
          `Could not resolve a storage volume: ${account.email} may create folders on none.`,
        );
      }
      return volume.name;
    },
  );
}

/** The id of the storage volume `getE2EVFolderHost` names. */
export async function getE2EStorageVolumeId(
  account: { email: string; password: string } = userInfo.user,
): Promise<string> {
  const name = await getE2EVFolderHost(account);
  const volume = (await createableStorageVolumes(account)).find(
    (v) => v.name === name,
  );
  if (!volume) throw new Error(`Storage volume ${name} is gone.`);
  return volume.storageVolumeId;
}
