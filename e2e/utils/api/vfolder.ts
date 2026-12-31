/**
 * Folder fixtures created through the manager API, for specs whose subject is
 * not folder creation itself. Delete them with `purgeFixtureVFoldersViaApi`.
 */
import {
  createAccountApiContext,
  createAdminApiContext,
  gqlAdmin,
  purgeVFoldersByNameViaApi,
} from '../admin-api';
import {
  getE2EDomainName,
  getE2EProjectName,
  getE2EVFolderHost,
} from '../e2e-scope';
import { userInfo } from '../test-util';

type Account = { email: string; password: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const projectIds = new Map<string, Promise<string>>();

/** `/folders` takes the project's UUID, not its name. */
function resolveProjectId(project: string): Promise<string> {
  if (UUID_RE.test(project)) return Promise.resolve(project);
  let id = projectIds.get(project);
  if (!id) {
    id = (async () => {
      const api = await createAdminApiContext();
      try {
        const { groups } = await gqlAdmin<{
          groups: Array<{ id: string; name: string }>;
        }>(
          api,
          `query($domain: String) { groups(domain_name: $domain, is_active: true) { id name } }`,
          { domain: await getE2EDomainName(api) },
        );
        const found = groups?.find((g) => g.name === project)?.id;
        if (!found) throw new Error(`Project ${project} not found`);
        return found;
      } finally {
        await api.dispose();
      }
    })();
    id.catch(() => projectIds.delete(project));
    projectIds.set(project, id);
  }
  return id;
}

export interface CreateVFolderOptions {
  /** The owner (user folder) or creator (project folder); `userInfo.user` by default. */
  account?: Account;
  usageMode?: 'general' | 'model';
  /**
   * Create a project folder in this project (name or id) instead of a user
   * folder. `true` picks the e2e project. A team project's Data page lists a
   * user folder under its All (default) and My Project scopes, not under
   * Current Project.
   */
  project?: string | true;
  cloneable?: boolean;
}

/** Creates an empty folder named `name` (it must start with `e2e-`) and returns its id. */
export async function createVFolderViaApi(
  name: string,
  options: CreateVFolderOptions = {},
): Promise<string> {
  if (!name.startsWith('e2e-')) {
    throw new Error(`fixture folder "${name}" must start with "e2e-"`);
  }
  const account = options.account ?? userInfo.user;
  const project =
    options.project === true ? await getE2EProjectName() : options.project;
  const group = project ? await resolveProjectId(project) : undefined;
  const host = await getE2EVFolderHost(account);
  const api = await createAccountApiContext(account);
  try {
    const res = await api.post('/func/folders', {
      data: {
        name,
        host,
        usage_mode: options.usageMode ?? 'general',
        permission: 'rw',
        ...(group ? { group } : {}),
        ...(options.cloneable ? { cloneable: true } : {}),
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok() || !body?.id) {
      throw new Error(
        `Could not create folder "${name}" (${res.status()}): ${JSON.stringify(body).slice(0, 300)}`,
      );
    }
    return body.id;
  } finally {
    await api.dispose();
  }
}

/** Creates `names` as project folders of the e2e project; returns their ids in order. */
export async function createProjectVFoldersViaApi(
  names: string[],
  options: Omit<CreateVFolderOptions, 'project'> = {},
): Promise<string[]> {
  const ids: string[] = [];
  for (const name of names) {
    ids.push(await createVFolderViaApi(name, { ...options, project: true }));
  }
  return ids;
}

const personalProjects = new Map<string, Promise<string>>();

/** The name of `account`'s personal project, where its own folders are listed and shared. */
export function getPersonalProjectNameViaApi(
  account: Account = userInfo.user,
): Promise<string> {
  let name = personalProjects.get(account.email);
  if (!name) {
    name = (async () => {
      const api = await createAccountApiContext(account);
      try {
        const data = await gqlAdmin<{
          myUserV2: {
            projects: {
              edges: Array<{
                node: { basicInfo: { name: string; type: string } };
              }>;
            };
          };
        }>(
          api,
          `query { myUserV2 { projects(filter: { isActive: true }, limit: 1000) {
            edges { node { basicInfo { name type } } } } } }`,
        );
        const found = data.myUserV2.projects.edges.find(
          ({ node }) => node.basicInfo.type === 'PERSONAL',
        )?.node.basicInfo.name;
        if (!found) throw new Error(`${account.email} has no personal project`);
        return found;
      } finally {
        await api.dispose();
      }
    })();
    name.catch(() => personalProjects.delete(account.email));
    personalProjects.set(account.email, name);
  }
  return name;
}

/**
 * Cancels the pending shares `sharer` offered on folder `vfolderId`. Purging
 * a folder leaves them pending in the recipient's Invited Folders list.
 */
export async function cancelPendingVFolderSharesViaApi(
  vfolderId: string,
  sharer: Account = userInfo.user,
): Promise<void> {
  const normalize = (id: string) => id.replace(/-/g, '').toLowerCase();
  const api = await createAccountApiContext(sharer);
  try {
    const data = await gqlAdmin<{
      myEntityShares: {
        edges: Array<{ node: { entityId: string; targetEntityId: string } }>;
      };
    }>(
      api,
      `query { myEntityShares(sides: [SHARER], filter: { status: { equals: PENDING } }, limit: 100) {
        edges { node { entityId targetEntityId } } } }`,
    );
    for (const { node } of data.myEntityShares.edges) {
      if (normalize(node.targetEntityId) !== normalize(vfolderId)) continue;
      await gqlAdmin(
        api,
        `mutation($id: UUID!) { cancelEntityShare(id: $id) { share { id } } }`,
        { id: node.entityId },
      );
    }
  } finally {
    await api.dispose();
  }
}

/** The id of the live (not purged) folder named `name`, or `undefined`. */
export async function findVFolderIdViaApi(
  name: string,
): Promise<string | undefined> {
  const api = await createAdminApiContext();
  try {
    const data = await gqlAdmin<{
      vfolder_list: { items: Array<{ id: string; status: string }> };
    }>(
      api,
      `query($filter: String) {
        vfolder_list(limit: 10, offset: 0, filter: $filter) { items { id status } }
      }`,
      { filter: `name == ${JSON.stringify(name)}` },
    );
    return data.vfolder_list.items.find(
      ({ status }) => !/^delete-/.test(status),
    )?.id;
  } finally {
    await api.dispose();
  }
}

/** The auto-mounts the server records for folder `vfolderId`. */
export async function listVFolderAutoMountsViaApi(
  vfolderId: string,
): Promise<Array<{ scopeType: string; mountDestination: string }>> {
  const api = await createAdminApiContext();
  try {
    const data = await gqlAdmin<{
      vfolderV2: {
        vfolderAutoMounts: {
          edges: Array<{
            node: { scopeType: string; mountDestination: string };
          }>;
        };
      } | null;
    }>(
      api,
      `query($id: UUID!) {
        vfolderV2(vfolderId: $id) {
          vfolderAutoMounts(limit: 10) {
            edges { node { scopeType mountDestination } }
          }
        }
      }`,
      { id: vfolderId },
    );
    return (data.vfolderV2?.vfolderAutoMounts.edges ?? []).map((e) => e.node);
  } finally {
    await api.dispose();
  }
}

/**
 * Trashes and permanently deletes folders by id as their owner, without the
 * admin account: for `@smoke-user` specs, which have one role's credentials.
 * Best-effort: a refusal is logged, and the global teardown sweeps the folder.
 */
export async function purgeOwnVFoldersViaApi(
  ids: string[],
  account: { email: string; password: string } = userInfo.user,
): Promise<void> {
  const api = await createAccountApiContext(account);
  try {
    for (const id of ids) {
      const steps = [
        () => api.delete('/func/folders', { data: { vfolder_id: id } }),
        () =>
          api.post('/func/folders/delete-from-trash-bin', {
            data: { vfolder_id: id },
          }),
      ];
      for (const step of steps) {
        // One retry: the shared manager answers a transient 500 now and then.
        let res = await step();
        if (!res.ok()) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
          res = await step();
        }
        if (!res.ok()) {
          console.warn(
            `[vfolder] could not delete folder ${id} (${res.status()}); left to the teardown sweep`,
          );
          break;
        }
      }
    }
  } finally {
    await api.dispose();
  }
}

/**
 * `purgeVFoldersByNameViaApi`, retried once: the shared manager answers a
 * trash request with a transient 500 now and then, which a later call clears.
 */
export async function purgeFixtureVFoldersViaApi(
  names: string[],
): Promise<void> {
  try {
    await purgeVFoldersByNameViaApi(names);
  } catch (error) {
    console.warn(`[vfolder] retrying folder cleanup once: ${String(error)}`);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await purgeVFoldersByNameViaApi(names);
  }
}
