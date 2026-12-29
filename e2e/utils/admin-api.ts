import {
  accountLabel,
  dropLoginState,
  extendTestTimeout,
  isAnonymousRateLimit,
  isAuthSpec,
  loginProblem,
  loginStateFile,
  rateLimitWaitMs,
  readLoginState,
  writeLoginState,
} from './login-state';
import { userInfo, webServerEndpoint } from './test-util';
import { expect, request, type APIRequestContext } from '@playwright/test';

/**
 * Admin-side GraphQL helpers used by E2E scaffolding (setup/teardown).
 *
 * These talk to the manager directly over HTTP instead of driving the
 * credential UI. The credential table is paginated (100 rows/page), so any
 * UI-based "find this user and delete it" loop silently misses off-page rows
 * and can hang. The admin GraphQL `users` query returns the *full* user list
 * regardless of pagination, which makes cleanup deterministic and
 * pagination-immune — a hard requirement for guaranteed teardown. See FR-3138.
 */

/**
 * Creates an authenticated admin `APIRequestContext`.
 *
 * Logs in via `/server/login` (plain JSON — the browser-side AES payload
 * encryption is optional and not required for the server session) so the
 * returned context carries the manager session cookie for subsequent
 * `/func/admin/gql` calls. The caller owns the context and must `dispose()` it.
 */
export async function createAdminApiContext(): Promise<APIRequestContext> {
  return createAccountApiContext(userInfo.admin, 'Admin');
}

/**
 * Same as `createAdminApiContext`, signed in as `account` instead — for reads
 * that must reflect what that account itself is allowed (e.g. its storage
 * hosts). The caller owns the context and must `dispose()` it.
 *
 * A standard account (`userInfo`) reuses the worker's saved API session, as
 * the `loginAs*` helpers do; other accounts and `fresh` always log in.
 */
export async function createAccountApiContext(
  account: { email: string; password: string },
  label = account.email,
  options: { fresh?: boolean } = {},
): Promise<APIRequestContext> {
  const shared =
    !options.fresh &&
    !isAuthSpec() &&
    Object.values(userInfo).some(({ email }) => email === account.email);
  const stateFile = shared
    ? loginStateFile(webServerEndpoint, account.email, 'api')
    : undefined;
  const saved = stateFile
    ? readLoginState(stateFile, account.password)
    : undefined;
  if (stateFile && saved) {
    const api = await request.newContext({
      baseURL: webServerEndpoint,
      storageState: saved.state,
    });
    const check = await api.post('/server/login-check').catch(() => undefined);
    const checked = check?.ok() ? await check.json().catch(() => ({})) : {};
    if (checked?.authenticated === true) return api;
    await api.dispose();
    // Only a definite "not signed in" drops the state; a failed check retries.
    if (checked?.authenticated === false) dropLoginState(stateFile);
    console.log(
      `[login-cache] ${checked?.authenticated === false ? 'stale' : 'unchecked'} API state for account ${accountLabel(account.email)}; logging in again`,
    );
  }
  const api = await request.newContext({ baseURL: webServerEndpoint });
  const submit = () =>
    api.post('/server/login', {
      data: {
        username: account.email,
        password: account.password,
      },
    });
  let res = await submit();
  const first = loginProblem(await res.json().catch(() => ({})));
  if (isAnonymousRateLimit(res.status(), first.type, first.title)) {
    // The manager's per-IP anonymous window: wait for its reset, retry once.
    const waitMs = rateLimitWaitMs(res.headers());
    console.log(
      `[login] rate limited (429) on API login for account ${accountLabel(account.email)}; waiting ${Math.round(waitMs / 1000)}s, then retrying once`,
    );
    extendTestTimeout(waitMs);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    res = await submit();
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok() || !body?.authenticated) {
    await api.dispose();
    // Only surface a minimal, known-safe subset of the response — never dump
    // the full login body into CI logs (it may gain sensitive fields later).
    throw new Error(
      `${label} API login failed (status=${res.status()}, authenticated=${String(
        body?.authenticated ?? false,
      )})`,
    );
  }
  console.log(
    `[login-cache] real API login for account ${accountLabel(account.email)}`,
  );
  if (stateFile) {
    writeLoginState(stateFile, await api.storageState(), account.password);
  }
  return api;
}

/**
 * Runs an admin GraphQL operation and returns its `data`. Throws on transport
 * errors or GraphQL `errors`, so callers can decide whether to swallow them.
 */
export async function gqlAdmin<T = any>(
  api: APIRequestContext,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const res = await api.post('/func/admin/gql', {
    data: { query, variables },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok() || json?.errors) {
    throw new Error(
      `GraphQL error (${res.status()}): ${JSON.stringify(json?.errors ?? json).slice(0, 300)}`,
    );
  }
  return json.data as T;
}

const ADMIN_PAGE_SIZE = 100;

/**
 * Reads every page of an admin search (v2 rejects a `limit` above 100).
 * `args` holds the arguments before `limit` (end with a space or newline).
 */
async function gqlAdminAllPages<T>(
  api: APIRequestContext,
  rootField: string,
  {
    args = '',
    variableDeclarations = '',
    variables = {},
    selection,
  }: {
    args?: string;
    variableDeclarations?: string;
    variables?: Record<string, unknown>;
    selection: string;
  },
): Promise<T[]> {
  const found: T[] = [];
  for (let offset = 0; ; offset += ADMIN_PAGE_SIZE) {
    const data = await gqlAdmin<Record<string, { items: T[] }>>(
      api,
      `query($offset: Int!${variableDeclarations}) {
        ${rootField}(${args} limit: ${ADMIN_PAGE_SIZE}, offset: $offset) {
          items { ${selection} }
        }
      }`,
      { ...variables, offset },
    );
    const items = data[rootField]?.items ?? [];
    found.push(...items);
    if (items.length < ADMIN_PAGE_SIZE) return found;
  }
}

/**
 * Lists every user whose email matches `pattern`, active and inactive
 * (`adminUsers` without a state condition returns the `READY` users).
 * Reads every page, so the match is pagination-immune.
 */
export async function listUsersByPattern(
  api: APIRequestContext,
  pattern: RegExp,
): Promise<Array<{ email: string; entityId: string; createdAt: string }>> {
  const found: Array<{ email: string; entityId: string; createdAt: string }> =
    [];
  for (let offset = 0; ; offset += ADMIN_PAGE_SIZE) {
    const data = await gqlAdmin<{
      adminUsers: {
        items: Array<{ email: string; entityId: string; createdAt: string }>;
      };
    }>(
      api,
      `query($limit: Int!, $offset: Int!) {
        adminUsers(
          orderBy: [{ createdAt: ASC }]
          limit: $limit
          offset: $offset
        ) { items { email entityId createdAt } }
      }`,
      { limit: ADMIN_PAGE_SIZE, offset },
    );
    const items = data.adminUsers?.items ?? [];
    found.push(...items.filter((u) => pattern.test(u.email)));
    if (items.length < ADMIN_PAGE_SIZE) return found;
  }
}

/**
 * Permanently removes a single user by email: soft delete, then purge. A
 * missing/already-gone user does not throw, so teardown never masks the real
 * test result. See FR-3138.
 *
 * @returns `true` if the purge mutation returned the user, `false` if the
 * user did not exist or the server rejected the purge. A rejected purge is
 * surfaced via `console.warn` rather than thrown.
 */
export async function purgeUserViaApi(
  api: APIRequestContext,
  email: string,
): Promise<boolean> {
  const existing = await listUsersByPattern(
    api,
    new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
  );
  if (existing.length === 0) return false;
  const { entityId } = existing[0];

  await gqlAdmin(
    api,
    `mutation($id: UUID!) { deleteUser(id: $id) { entityId } }`,
    { id: entityId },
  ).catch(() => {
    /* already deleted or transient — purge below still applies */
  });

  try {
    const result = await gqlAdmin<{ purgeUser?: { entityId?: string } }>(
      api,
      `mutation($id: UUID!) { purgeUser(id: $id) { entityId } }`,
      { id: entityId },
    );
    return Boolean(result?.purgeUser?.entityId);
  } catch (error) {
    console.warn(`purgeUser did not succeed for ${email}:`, error);
    return false;
  }
}

/**
 * Sweep-purges every disposable profile-test user whose email matches
 * `pattern`. Used both as a `beforeAll` catch-all (so a previous hard-killed
 * run cannot leak its `e2e-profile-<id>@lablup.com` account) and as an
 * `afterAll` belt-and-suspenders. Returns the number of accounts purged.
 */
export async function sweepProfileTestUsersViaApi(
  api: APIRequestContext,
  pattern: RegExp = /^e2e-profile-[a-z0-9]+@lablup\.com$/i,
): Promise<number> {
  const matches = await listUsersByPattern(api, pattern);
  let purged = 0;
  for (const { email } of matches) {
    if (await purgeUserViaApi(api, email)) purged++;
  }
  if (purged > 0) {
    console.log(
      `Swept ${purged} stale profile-test user(s) matching ${pattern}`,
    );
  }
  return purged;
}

/**
 * Creates a resource policy capped at `totalResourceSlots` (e.g.
 * `{ cpu: '0', mem: '0' }`) and returns its id. Pair it with
 * `deleteKeypairResourcePolicyViaApi`.
 */
export async function createKeypairResourcePolicyViaApi(
  api: APIRequestContext,
  name: string,
  totalResourceSlots: Record<string, string>,
): Promise<string> {
  const data = await gqlAdmin<{
    adminCreateResourcePolicy: { entityId: string } | null;
  }>(
    api,
    `mutation($input: CreateResourcePolicyInput!) {
      adminCreateResourcePolicy(input: $input) { entityId }
    }`,
    {
      input: {
        name,
        defaultForUnspecified: 'UNLIMITED',
        totalResourceSlots: Object.entries(totalResourceSlots).map(
          ([slotName, quantity]) => ({ slotName, quantity }),
        ),
        maxConcurrentSessions: 1,
        maxContainersPerSession: 1,
      },
    },
  );
  const id = data.adminCreateResourcePolicy?.entityId;
  if (!id) throw new Error(`adminCreateResourcePolicy failed for ${name}`);
  return id;
}

/** The id of the resource policy named `name`, or null. */
async function findResourcePolicyId(
  api: APIRequestContext,
  name: string,
): Promise<string | null> {
  const policies = await gqlAdminAllPages<{ entityId: string; name: string }>(
    api,
    'adminResourcePolicies',
    {
      args: 'filter: { name: { equals: $name } }',
      variableDeclarations: ', $name: String!',
      variables: { name },
      selection: 'entityId name',
    },
  );
  return policies.find((p) => p.name === name)?.entityId ?? null;
}

/**
 * Deletes a resource policy by name. Returns `false` instead of throwing so
 * teardown never masks the test result.
 */
export async function deleteKeypairResourcePolicyViaApi(
  api: APIRequestContext,
  name: string,
): Promise<boolean> {
  try {
    const id = await findResourcePolicyId(api, name);
    if (!id) return false;
    const data = await gqlAdmin<{
      purgeResourcePolicy: { entityId: string } | null;
    }>(
      api,
      `mutation($id: UUID!) { purgeResourcePolicy(id: $id) { entityId } }`,
      { id },
    );
    if (!data.purgeResourcePolicy?.entityId) {
      console.warn(
        `[admin-api] purgeResourcePolicy did not succeed for ${name}`,
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn(
      `[admin-api] could not delete resource policy ${name}:`,
      error,
    );
    return false;
  }
}

/**
 * Deletes resource policies matching `pattern` that are older than
 * `minAgeMs`, so a hard-killed run cannot leak them. Stale users matching the
 * same pattern are purged first, since a policy in use cannot be purged.
 */
export async function sweepStaleKeypairResourcePoliciesViaApi(
  api: APIRequestContext,
  pattern: RegExp,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const policies = await gqlAdminAllPages<{ name: string; createdAt: string }>(
    api,
    'adminResourcePolicies',
    { selection: 'name createdAt' },
  );
  const stale = policies.filter((p) => {
    const createdAt = new Date(p.createdAt).getTime();
    return (
      pattern.test(p.name) &&
      Number.isFinite(createdAt) &&
      Date.now() - createdAt > minAgeMs
    );
  });
  if (stale.length === 0) return 0;
  for (const { email, createdAt } of await listUsersByPattern(api, pattern)) {
    const created = new Date(createdAt).getTime();
    if (Number.isFinite(created) && Date.now() - created > minAgeMs) {
      await purgeUserViaApi(api, email);
    }
  }
  let deleted = 0;
  for (const { name } of stale) {
    if (await deleteKeypairResourcePolicyViaApi(api, name)) deleted++;
  }
  return deleted;
}

/** The id of the domain named `name`. Throws when there is none. */
export async function findDomainIdViaApi(
  api: APIRequestContext,
  name: string,
): Promise<string> {
  const data = await gqlAdmin<{
    adminDomains: { items: Array<{ entityId: string }> };
  }>(
    api,
    `query($name: String!) {
      adminDomains(filter: { name: { equals: $name } }, limit: 1) {
        items { entityId }
      }
    }`,
    { name },
  );
  const id = data.adminDomains.items[0]?.entityId;
  if (!id) throw new Error(`Domain ${name} not found`);
  return id;
}

/** The id of the project `projectName` of the domain `domainId`. */
export async function findProjectIdViaApi(
  api: APIRequestContext,
  domainId: string,
  projectName: string,
): Promise<string> {
  const data = await gqlAdmin<{
    adminProjects: { items: Array<{ entityId: string }> };
  }>(
    api,
    `query($domainId: UUID!, $name: String!) {
      adminProjects(
        filter: { domainId: { equals: $domainId }, name: { equals: $name } }
        limit: 1
      ) { items { entityId } }
    }`,
    { domainId, name: projectName },
  );
  const id = data.adminProjects.items[0]?.entityId;
  if (!id) throw new Error(`Project ${projectName} not found`);
  return id;
}

/**
 * Creates an active user in `domainName` that belongs to the projects
 * `projectIds` (raw UUIDs, possibly none) and returns its id. A `resourcePolicyId`
 * puts the user under that policy. Pair it with `purgeUserViaApi`.
 */
export async function createUserWithProjectsViaApi(
  api: APIRequestContext,
  user: {
    email: string;
    password: string;
    domainName: string;
    username?: string;
    projectIds?: string[];
    resourcePolicyId?: string | null;
    isActive?: boolean;
  },
): Promise<string> {
  const domainId = await findDomainIdViaApi(api, user.domainName);
  const created = await gqlAdmin<{ createUser: { entityId: string } | null }>(
    api,
    `mutation($input: CreateUserInput!) {
      createUser(input: $input) { entityId }
    }`,
    {
      input: {
        email: user.email,
        username: user.username ?? user.email.split('@')[0],
        password: user.password,
        needPasswordChange: false,
        domainId,
        projectIds: user.projectIds ?? [],
        ...(user.isActive === undefined ? {} : { isActive: user.isActive }),
        ...(user.resourcePolicyId
          ? { resourcePolicyId: user.resourcePolicyId }
          : {}),
      },
    },
  );
  const id = created.createUser?.entityId;
  if (!id) throw new Error(`createUser failed for ${user.email}`);
  return id;
}

/**
 * Creates an active user in `domainName` and `projectName`. With
 * `keypairResourcePolicy` (the name of a resource policy), the user is
 * created under that policy. Pair it with `purgeUserViaApi`.
 */
export async function createUserViaApi(
  api: APIRequestContext,
  user: {
    email: string;
    password: string;
    domainName: string;
    projectName: string;
    keypairResourcePolicy?: string;
  },
): Promise<void> {
  const domainId = await findDomainIdViaApi(api, user.domainName);
  const projectId = await findProjectIdViaApi(api, domainId, user.projectName);
  let resourcePolicyId: string | null = null;
  if (user.keypairResourcePolicy) {
    resourcePolicyId = await findResourcePolicyId(
      api,
      user.keypairResourcePolicy,
    );
    if (!resourcePolicyId) {
      throw new Error(
        `Resource policy ${user.keypairResourcePolicy} not found`,
      );
    }
  }
  await createUserWithProjectsViaApi(api, {
    email: user.email,
    password: user.password,
    domainName: user.domainName,
    projectIds: [projectId],
    resourcePolicyId,
  });
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Node ids are base64 `TypeName:<uuid>` global ids, but the mutations take the
 * raw UUID. Duplicated here rather than imported from deployment-fixtures.ts
 * so this foundational module does not depend on a higher-level fixture module.
 */
function toRawUUID(id: string): string {
  if (UUID_RE.test(id)) return id;
  const decoded = Buffer.from(id, 'base64').toString('utf-8');
  const raw = decoded.split(':').pop() ?? '';
  if (!UUID_RE.test(raw)) {
    throw new Error(`Cannot extract a raw UUID from id "${id}" ("${decoded}")`);
  }
  return raw;
}

/**
 * Deployment states that mean the deployment is already gone or going away.
 * `terminateDeployment` is a soft delete (the row stays, as TERMINATING then
 * TERMINATED), so sweeps and per-test cleanup skip these instead of
 * re-terminating them and over-counting.
 */
const TERMINAL_DEPLOYMENT_STATES = new Set(['TERMINATING', 'TERMINATED']);

/** Server-side filter that leaves terminated deployments out of a listing. */
const LIVE_DEPLOYMENT_STATE_FILTER = { notIn: ['TERMINATING', 'TERMINATED'] };

/**
 * What a cleanup still has to remove: the live deployments, and every model
 * deployment, since a terminated one stays until it is purged.
 */
const REMOVABLE_DEPLOYMENT_FILTER = {
  OR: [
    { state: LIVE_DEPLOYMENT_STATE_FILTER },
    { managedBy: { equals: 'MODEL_DEPLOYMENT' } },
  ],
};

const isRemovableDeployment = (d: {
  state: string;
  managedBy: string | null;
}) =>
  d.managedBy === 'MODEL_DEPLOYMENT' ||
  !TERMINAL_DEPLOYMENT_STATES.has(d.state);

/**
 * Lists every deployment whose name matches `pattern`, reading every page.
 * With `removableOnly`, terminated general deployments are filtered out
 * server-side, so the accumulated rows of earlier runs do not slow the read.
 */
export async function listDeploymentsByPattern(
  api: APIRequestContext,
  pattern: RegExp,
  options: { removableOnly?: boolean } = {},
): Promise<
  Array<{
    id: string;
    name: string;
    status: string;
    managedBy: string | null;
    createdAt: string;
  }>
> {
  const deployments = await gqlAdminAllPages<{
    entityId: string;
    name: string;
    state: string;
    managedBy: string | null;
    createdAt: string;
  }>(api, 'adminDeployments', {
    args: 'filter: $filter,',
    variableDeclarations: ', $filter: AdminDeploymentFilter',
    variables: {
      filter: options.removableOnly ? REMOVABLE_DEPLOYMENT_FILTER : null,
    },
    selection: 'entityId name state managedBy createdAt',
  });
  return deployments
    .filter((d) => !options.removableOnly || isRemovableDeployment(d))
    .map((d) => ({
      id: d.entityId,
      name: d.name,
      status: d.state,
      managedBy: d.managedBy,
      createdAt: d.createdAt,
    }))
    .filter((d) => pattern.test(d.name));
}

/**
 * Terminates a single deployment by id via `terminateDeployment`, which is
 * safe on an already-terminated one. A model deployment is then waited for and
 * purged; a general one stays as TERMINATED. Defensive: warns and returns
 * `false` rather than throwing, so one bad id never blocks a sweep.
 */
export async function deleteDeploymentViaApi(
  api: APIRequestContext,
  id: string,
): Promise<boolean> {
  try {
    const rawId = toRawUUID(id);
    const { terminateDeployment } = await gqlAdmin<{
      terminateDeployment: { managedBy: string | null };
    }>(
      api,
      `mutation($id: UUID!) { terminateDeployment(id: $id) { managedBy } }`,
      { id: rawId },
    );
    if (terminateDeployment.managedBy === 'MODEL_DEPLOYMENT') {
      // A purge is refused until the replicas are gone, which can take minutes.
      // The test timeout is left alone: from a hook it could only be shortened.
      await expect
        .poll(
          // A failed read is retried; `expect.poll` would stop on a throw.
          () =>
            gqlAdmin<{ deployment: { state: string } }>(
              api,
              `query($id: UUID!) { deployment(id: $id) { state } }`,
              { id: rawId },
            ).then(
              ({ deployment }) => deployment.state,
              (error) => String(error),
            ),
          { timeout: 150_000 },
        )
        .toBe('TERMINATED');
      await gqlAdmin(
        api,
        `mutation($id: UUID!) { purgeModelDeployment(id: $id) { entityId } }`,
        { id: rawId },
      );
    }
    return true;
  } catch (error) {
    console.warn(`[admin-api] could not delete deployment id=${id}:`, error);
    return false;
  }
}

/** Looks a deployment up by its exact name, server-side. */
export async function findDeploymentByName(
  api: APIRequestContext,
  name: string,
): Promise<{ id: string; status: string } | null> {
  const data = await gqlAdmin<{
    adminDeployments: { items: Array<{ entityId: string; state: string }> };
  }>(
    api,
    `query($name: String!) {
      adminDeployments(filter: { name: { equals: $name } }, limit: 1) {
        items { entityId state }
      }
    }`,
    { name },
  );
  const node = data.adminDeployments?.items?.[0];
  return node ? { id: node.entityId, status: node.state } : null;
}

/** Replaces a deployment's tags via `updateDeployment`. */
export async function setDeploymentTagsViaApi(
  api: APIRequestContext,
  id: string,
  tags: string[],
): Promise<void> {
  await gqlAdmin(
    api,
    `mutation($id: UUID!, $input: UpdateDeploymentInput!) {
      updateDeployment(id: $id, input: $input) { entityId }
    }`,
    { id: toRawUUID(id), input: { tags } },
  );
}

/**
 * Removes every deployment named exactly `name` that is still to be removed
 * (`REMOVABLE_DEPLOYMENT_FILTER`). Used by `createTestResources().cleanup()`.
 * Returns how many it found and how many of those it removed; `found: 0`
 * means the deployment was already gone (not an error), and `deleted < found`
 * means a removal failed. Throws only when the lookup itself fails; a failed
 * removal is reported through `deleteDeploymentViaApi`'s warning.
 */
export async function deleteDeploymentsByNameViaApi(
  api: APIRequestContext,
  name: string,
): Promise<{ found: number; deleted: number }> {
  const data = await gqlAdmin<{
    adminDeployments: {
      items: Array<{
        entityId: string;
        state: string;
        managedBy: string | null;
      }>;
    };
  }>(
    api,
    `query($filter: AdminDeploymentFilter) {
      adminDeployments(filter: $filter, limit: 50) {
        items { entityId state managedBy }
      }
    }`,
    {
      filter: { name: { equals: name }, ...REMOVABLE_DEPLOYMENT_FILTER },
    },
  );
  const targets = (data.adminDeployments?.items ?? []).filter(
    isRemovableDeployment,
  );
  let deleted = 0;
  for (const { entityId } of targets) {
    if (await deleteDeploymentViaApi(api, entityId)) deleted++;
  }
  return { found: targets.length, deleted };
}

/**
 * Display-name prefixes of the deployments e2e specs create:
 * `e2e-plan-*` / `e2e-token-*` (deployment-lifecycle / deployment-access-token
 * / preset-integration) and the ticket-scoped `e2e-fr<N>-*` / `e2e-gh<N>-*`
 * shells (add-revision-command-shell / add-revision-runtime-defaults).
 */
export const E2E_DEPLOYMENT_PATTERN = /^e2e-(plan|token|fr\d+|gh\d+)-/i;

/**
 * Sweep-deletes every removable deployment whose display name matches `pattern` —
 * by default every e2e deployment prefix in `E2E_DEPLOYMENT_PATTERN` — and that
 * is older than `minAgeMs`, so a concurrent run's in-use deployments survive
 * (same age gate as `sweepStaleProjectsViaApi`). These
 * names are NOT covered by sweepServices'/sweepVFolders' `/e2e-svc-/`
 * `/e2e-mod-/` patterns in global-cleanup.teardown.ts, and a per-test
 * UI-delete flow (same fragility as the test body it backstops) can itself
 * fail when a test already failed mid-modal — leaking a PENDING deployment.
 * A terminated general deployment is skipped, while a terminated model
 * deployment is purged. Runs in a test body, whose timeout it extends.
 * API-based and pagination-immune for the same reason
 * `sweepProfileTestUsersViaApi` is.
 */
export async function sweepLeftoverDeploymentsViaApi(
  api: APIRequestContext,
  pattern: RegExp = E2E_DEPLOYMENT_PATTERN,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const matches = await listDeploymentsByPattern(api, pattern, {
    removableOnly: true,
  });
  const stale = matches.filter(({ createdAt }) => {
    const created = new Date(createdAt).getTime();
    return Number.isFinite(created) && Date.now() - created > minAgeMs;
  });
  let deleted = 0;
  for (const { id, managedBy } of stale) {
    if (managedBy === 'MODEL_DEPLOYMENT') extendTestTimeout(150_000);
    if (await deleteDeploymentViaApi(api, id)) deleted++;
  }
  if (deleted > 0) {
    console.log(`Swept ${deleted} leftover deployment(s) matching ${pattern}`);
  }
  return deleted;
}

/**
 * Creates an empty folder owned by the signed-in account on `storageVolumeId`
 * and returns its id. Delete it with `purgeVFolderByIdViaApi` or
 * `purgeVFoldersByNameViaApi`.
 */
export async function createVFolderViaApi(
  api: APIRequestContext,
  name: string,
  storageVolumeId: string,
  usageMode: 'GENERAL' | 'MODEL' | 'DATA' = 'GENERAL',
): Promise<string> {
  const data = await gqlAdmin<{ createVFolder: { entityId: string } | null }>(
    api,
    `mutation($input: CreateVFolderInput!) {
      createVFolder(input: $input) { entityId }
    }`,
    { input: { name, storageVolumeId, usageMode } },
  );
  const id = data.createVFolder?.entityId;
  if (!id) throw new Error(`Could not create folder "${name}"`);
  return id;
}

/** Creates an empty `model` folder; see `createVFolderViaApi`. */
export const createModelVFolderViaApi = (
  api: APIRequestContext,
  name: string,
  storageVolumeId: string,
) => createVFolderViaApi(api, name, storageVolumeId, 'MODEL');

/**
 * Best-effort: soft-deletes the folder `id` of the signed-in account, then
 * purges it, so nothing is left on the shared server. Never throws.
 */
export async function purgeVFolderByIdViaApi(
  api: APIRequestContext,
  id: string,
): Promise<void> {
  for (const mutation of ['deleteVFolder', 'purgeVFolder']) {
    await gqlAdmin(
      api,
      `mutation($id: UUID!) { ${mutation}(id: $id) { entityId } }`,
      { id },
    ).catch((error) =>
      console.warn(`[admin-api] ${mutation} of folder ${id} failed:`, error),
    );
  }
}

/** The id of the signed-in account's folder named `name`, or undefined. */
export async function findMyVFolderIdByName(
  api: APIRequestContext,
  name: string,
): Promise<string | undefined> {
  const data = await gqlAdmin<{
    myVFolders: { items: Array<{ entityId: string }> };
  }>(
    api,
    `query($name: String!) {
      myVFolders(filter: { name: { equals: $name } }, limit: 1) {
        items { entityId }
      }
    }`,
    { name },
  );
  return data.myVFolders.items[0]?.entityId;
}

export interface DeploymentWithRevision {
  /** Raw UUID, as the `/deployments/:id` route takes it. */
  id: string;
  /** The current revision's image as `canonicalName@architecture`. */
  imageReference: string;
}

/**
 * Creates a model deployment in `projectName` with zero replicas and an activated
 * current revision (custom runtime, a registered image, cpu/mem only), so
 * nothing is scheduled. Delete it with `deleteDeploymentViaApi`.
 */
export async function createDeploymentWithRevisionViaApi(
  api: APIRequestContext,
  options: {
    name: string;
    domainName: string;
    projectName: string;
    modelFolderId: string;
    /** Called with the raw UUID as soon as it exists, before activation. */
    onCreated?: (id: string) => void;
  },
): Promise<DeploymentWithRevision> {
  const { adminProjects } = await gqlAdmin<{
    adminProjects: { items: Array<{ entityId: string }> };
  }>(
    api,
    `query($name: String!) {
      adminProjects(filter: { name: { equals: $name } }, limit: 1) {
        items { entityId }
      }
    }`,
    { name: options.projectName },
  );
  const projectId = adminProjects.items[0]?.entityId;
  if (!projectId) throw new Error(`Project ${options.projectName} not found`);

  const [rg, rv, img] = await Promise.all([
    gqlAdmin<{
      scopedResourceGroups: {
        items: Array<{ entityId: string; name: string }>;
      };
    }>(
      api,
      `query($projectIds: [UUID!]) {
        scopedResourceGroups(scope: { projectIds: $projectIds }, limit: 100) {
          items { entityId name }
        }
      }`,
      { projectIds: [projectId] },
    ),
    gqlAdmin<{
      adminRuntimeVariants: {
        items: Array<{ entityId: string; name: string }>;
      };
    }>(
      api,
      `query { adminRuntimeVariants(limit: 100) { items { entityId name } } }`,
    ),
    gqlAdmin<{
      adminImages: { items: Array<{ entityId: string; image: string }> };
    }>(
      api,
      `query { adminImages(filter: { state: { equals: READY }, OR: [{ image: { equals: "bai/ngc-pytorch" } }, { image: { iContains: "python" } }] }, limit: 100) {
        items { entityId image }
      } }`,
    ),
  ]);
  const resourceGroup = [...rg.scopedResourceGroups.items].sort((a, b) =>
    a.name.localeCompare(b.name),
  )[0];
  const variant = rv.adminRuntimeVariants.items.find(
    (v) => v.name === 'custom',
  );
  // Same image family as deployment-fixtures' preset.
  const images = img.adminImages.items;
  const image =
    images.find((i) => i.image === 'bai/ngc-pytorch') ??
    images.find((i) => /python/i.test(i.image));
  if (!resourceGroup || !variant || !image) {
    throw new Error(
      `Cannot create deployment: resourceGroup=${!!resourceGroup} customRuntime=${!!variant} image=${!!image}`,
    );
  }

  const created = await gqlAdmin<{
    createModelDeployment: { entityId: string };
  }>(
    api,
    `mutation($input: CreateModelDeploymentInput!) {
      createModelDeployment(input: $input) { entityId }
    }`,
    {
      input: {
        projectId,
        resourceGroupId: resourceGroup.entityId,
        name: options.name,
        openToPublic: false,
        strategy: 'rolling',
        replicaCount: 0,
        initialRevision: {
          clusterMode: 'SINGLE_NODE',
          clusterSize: 1,
          resourceSlots: [
            { slotName: 'cpu', quantity: '1' },
            { slotName: 'mem', quantity: '1073741824' },
          ],
          imageId: image.entityId,
          runtimeVariantId: variant.entityId,
          modelMountConfig: {
            vfolderId: options.modelFolderId,
            mountDestination: '/models',
          },
        },
      },
    },
  );
  const id = created.createModelDeployment.entityId;
  options.onCreated?.(id);

  type Revision = {
    fieldId: string;
    deploymentRevision: {
      image: { name: string; architecture: string } | null;
    } | null;
  };
  type Read = {
    modelDeployment: {
      currentRevision: Revision | null;
      revisions: { items: Revision[] };
    } | null;
  };
  const read = () =>
    gqlAdmin<Read>(
      api,
      `query($id: UUID!) {
        modelDeployment(id: $id) {
          currentRevision {
            fieldId
            deploymentRevision { image { name architecture } }
          }
          revisions(limit: 1) {
            items {
              fieldId
              deploymentRevision { image { name architecture } }
            }
          }
        }
      }`,
      { id },
    );
  // The initial revision is only stored; activating it makes it current a few
  // seconds to a minute later, even with zero replicas. Transient errors retry.
  const deadline = Date.now() + 120_000;
  let activated = false;
  let lastError: string;
  for (;;) {
    try {
      const { modelDeployment } = await read();
      lastError = '';
      const currentImage =
        modelDeployment?.currentRevision?.deploymentRevision?.image;
      if (currentImage?.name) {
        return {
          id,
          imageReference: currentImage.architecture
            ? `${currentImage.name}@${currentImage.architecture}`
            : currentImage.name,
        };
      }
      const revisionId = modelDeployment?.revisions.items[0]?.fieldId;
      if (!activated && revisionId) {
        await gqlAdmin(
          api,
          `mutation($id: UUID!, $input: ActivateModelRevisionInput!) {
            activateModelRevision(modelDeploymentId: $id, input: $input) {
              entityId
            }
          }`,
          { id, input: { revisionId } },
        );
        activated = true;
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (Date.now() > deadline) {
      throw new Error(
        `Deployment ${id} got no current revision within 120s (activated=${activated}) ${lastError}`.trim(),
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

// The worker is making the folder; no delete can succeed until it is done.
const TRANSITIONAL_VFOLDER_STATES = new Set(['CREATING']);
// The folder is gone or being purged by the worker, so nothing is left to do.
const PURGING_VFOLDER_STATE = 'PURGING';
const VFOLDER_PURGE_DEADLINE_MS = 15_000;
const VFOLDER_PURGE_POLL_MS = 500;

async function listVFoldersByName(
  api: APIRequestContext,
  name: string,
): Promise<Array<{ id: string; state: string }>> {
  const data = await gqlAdmin<{
    adminVFolders: { items: Array<{ entityId: string; state: string }> };
  }>(
    api,
    `query($name: String!) {
      adminVFolders(
        filter: {
          name: { equals: $name }
          state: { in: [CREATING, READY, FAILED, DELETED] }
        }
        limit: 100
      ) { items { entityId state } }
    }`,
    { name },
  );
  return data.adminVFolders.items.map(({ entityId, state }) => ({
    id: entityId,
    state,
  }));
}

async function purgeVFolderViaApi(
  api: APIRequestContext,
  name: string,
): Promise<void> {
  const listRemaining = async () =>
    (await listVFoldersByName(api, name)).filter(
      ({ state }) => state !== PURGING_VFOLDER_STATE,
    );
  const deadline = Date.now() + VFOLDER_PURGE_DEADLINE_MS;
  let lastFailure = '';
  for (;;) {
    const remaining = await listRemaining();
    if (remaining.length === 0) return;
    for (const { id, state } of remaining) {
      if (TRANSITIONAL_VFOLDER_STATES.has(state)) continue;
      const step = state === 'DELETED' ? 'purge' : 'delete';
      try {
        await gqlAdmin(
          api,
          step === 'delete'
            ? `mutation($id: UUID!) { deleteVFolder(id: $id) { entityId } }`
            : `mutation($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
          { id },
        );
        continue;
      } catch (error) {
        lastFailure = `${step} of folder "${name}" (${id}) failed: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
      // Only a folder the worker moved on meanwhile is worth another look.
      const current = (await listVFoldersByName(api, name)).find(
        (folder) => folder.id === id,
      );
      if (current?.state === state) throw new Error(lastFailure);
    }
    if (Date.now() >= deadline) {
      const left = await listRemaining();
      if (left.length === 0) return;
      const states = left.map((f) => `${f.id}: ${f.state}`).join(', ');
      throw new Error(
        `folder "${name}" not deleted after ${VFOLDER_PURGE_DEADLINE_MS}ms (${states}) ${lastFailure}`.trim(),
      );
    }
    await new Promise((resolve) => setTimeout(resolve, VFOLDER_PURGE_POLL_MS));
  }
}

/**
 * Permanently deletes the e2e folders named exactly `names`, whatever their
 * current state; a name with no folder is not an error. Trashed folders still
 * count toward `max_vfolder_count`, so both steps must succeed. Tries every
 * name, then throws: a leak fills the project's quota for later runs.
 */
export async function purgeVFoldersByNameViaApi(
  names: string[],
): Promise<void> {
  if (names.length === 0) return;
  const api = await createAdminApiContext();
  const failures: string[] = [];
  try {
    for (const name of names) {
      try {
        if (!name.startsWith('e2e-')) {
          throw new Error(`refusing to purge non-e2e folder "${name}"`);
        }
        await purgeVFolderViaApi(api, name);
      } catch (error) {
        failures.push(error instanceof Error ? error.message : String(error));
      }
    }
  } finally {
    await api.dispose();
  }
  if (failures.length > 0) {
    throw new Error(`Folder cleanup failed:\n${failures.join('\n')}`);
  }
}

interface PrometheusQueryPresetRow {
  entityId: string;
  name: string;
  createdAt: string;
}

/**
 * Lists metric presets (auto-scaling rule presets) matching a server-side
 * name filter, paging with limit/offset in creation order, before anything is
 * purged.
 */
async function listPrometheusQueryPresets(
  api: APIRequestContext,
  name: { equals: string } | { startsWith: string },
): Promise<PrometheusQueryPresetRow[]> {
  const pageSize = 100;
  const rows: PrometheusQueryPresetRow[] = [];
  for (let offset = 0; offset < 10_000; offset += pageSize) {
    const data = await gqlAdmin<{
      adminMetricPresets: { items: PrometheusQueryPresetRow[] } | null;
    }>(
      api,
      `query($filter: AdminMetricPresetFilter, $limit: Int, $offset: Int) {
        adminMetricPresets(
          filter: $filter
          orderBy: [{ createdAt: ASC }]
          limit: $limit
          offset: $offset
        ) {
          items { entityId name createdAt }
        }
      }`,
      { filter: { name }, limit: pageSize, offset },
    );
    const page = data.adminMetricPresets?.items ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

/**
 * Purges one metric preset by its raw UUID with `purgeMetricPreset` (what the
 * preset list's Delete action uses). Defensive: returns `false` and warns
 * instead of throwing.
 */
export async function purgePrometheusQueryPresetViaApi(
  api: APIRequestContext,
  entityId: string,
): Promise<boolean> {
  try {
    const data = await gqlAdmin<{
      purgeMetricPreset: { entityId: string } | null;
    }>(
      api,
      `mutation($id: UUID!) { purgeMetricPreset(id: $id) { entityId } }`,
      { id: entityId },
    );
    return !!data.purgeMetricPreset?.entityId;
  } catch (error) {
    console.warn(
      `[admin-api] could not purge metric preset ${entityId}:`,
      error,
    );
    return false;
  }
}

/**
 * Purges every metric preset named exactly `name`. `found: 0` means it was
 * already gone (not an error). Throws only when the lookup fails.
 */
export async function purgePrometheusQueryPresetsByNameViaApi(
  api: APIRequestContext,
  name: string,
): Promise<{ found: number; deleted: number }> {
  const matches = await listPrometheusQueryPresets(api, { equals: name });
  let deleted = 0;
  for (const { entityId } of matches) {
    if (await purgePrometheusQueryPresetViaApi(api, entityId)) deleted++;
  }
  return { found: matches.length, deleted };
}

/**
 * Purges metric presets whose name starts with `prefix` and that are older
 * than `minAgeMs` — the global-cleanup backstop for `e2e-preset-*` presets a
 * hard-killed run left behind. The age gate leaves a concurrent run's fresh
 * presets alone. Returns the number purged.
 */
export async function sweepStalePrometheusQueryPresetsViaApi(
  api: APIRequestContext,
  prefix = 'e2e-preset-',
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const rows = await listPrometheusQueryPresets(api, { startsWith: prefix });
  const stale = rows.filter((row) => {
    const createdAt = new Date(row.createdAt).getTime();
    return (
      row.name.startsWith(prefix) &&
      Number.isFinite(createdAt) &&
      Date.now() - createdAt > minAgeMs
    );
  });
  let purged = 0;
  for (const { entityId } of stale) {
    if (await purgePrometheusQueryPresetViaApi(api, entityId)) purged++;
  }
  if (purged > 0) {
    console.log(
      `Swept ${purged} stale metric preset(s) starting with "${prefix}"`,
    );
  }
  return purged;
}

export interface RoleRow {
  id: string;
  name: string;
  source: string;
  status: string;
  createdAt: string;
}

/**
 * Custom roles only: sweeps and by-name cleanup must never reach a system role.
 * Every state is requested explicitly, so a soft-deleted role left behind by a
 * killed run is found whatever the default listing returns.
 */
export async function listCustomRolesViaApi(
  api: APIRequestContext,
  name: { equals: string } | { startsWith: string },
): Promise<RoleRow[]> {
  const pageSize = 100;
  const rows: RoleRow[] = [];
  for (let offset = 0; offset < 10_000; offset += pageSize) {
    const data = await gqlAdmin<{
      adminRoles: {
        items: Array<{
          entityId: string;
          name: string;
          source: string;
          state: string;
          createdAt: string;
        }>;
      } | null;
    }>(
      api,
      `query($filter: AdminRoleFilter, $limit: Int, $offset: Int) {
        adminRoles(
          filter: $filter
          orderBy: [{ createdAt: ASC }]
          limit: $limit
          offset: $offset
        ) {
          items { entityId name source state createdAt }
        }
      }`,
      {
        filter: {
          name,
          source: { equals: 'CUSTOM' },
          state: { in: ['READY', 'DELETED'] },
        },
        limit: pageSize,
        offset,
      },
    );
    const page = (data.adminRoles?.items ?? []).map((role) => ({
      id: role.entityId,
      name: role.name,
      source: role.source,
      status: role.state,
      createdAt: role.createdAt,
    }));
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows.filter((row) => row.source === 'CUSTOM');
}

/**
 * Soft-deletes a role unless it already is, then purges it. Assignments and
 * permissions go with it by FK cascade, so they cannot block the purge.
 *
 * Defensive: returns `false` and warns instead of throwing.
 */
export async function purgeRoleViaApi(
  api: APIRequestContext,
  role: Pick<RoleRow, 'id' | 'status'>,
): Promise<boolean> {
  try {
    const id = toRawUUID(role.id);
    if (role.status !== 'DELETED') {
      await gqlAdmin(
        api,
        `mutation($id: UUID!) { deleteRole(id: $id) { entityId } }`,
        { id },
      );
    }
    const data = await gqlAdmin<{ purgeRole: { entityId: string } | null }>(
      api,
      `mutation($id: UUID!) { purgeRole(id: $id) { entityId } }`,
      { id },
    );
    return !!data.purgeRole?.entityId;
  } catch (error) {
    console.warn(`[admin-api] could not purge role ${role.id}:`, error);
    return false;
  }
}

/**
 * Purges every custom role named exactly `name`, in any status. `found: 0`
 * means it was already gone (not an error). Throws only when the lookup fails.
 */
export async function purgeRolesByNameViaApi(
  api: APIRequestContext,
  name: string,
): Promise<{ found: number; deleted: number }> {
  const matches = await listCustomRolesViaApi(api, { equals: name });
  let deleted = 0;
  for (const role of matches) {
    if (await purgeRoleViaApi(api, role)) deleted++;
  }
  return { found: matches.length, deleted };
}

/**
 * Name prefixes of the roles the e2e specs create: `e2e-role-*` (including
 * `e2e-role-edited-*`, rbac-role-crud), `e2e-detail-role-*`, `e2e-scope-role-*`,
 * `e2e-granted-role-*` (rbac-role-detail), and `e2e-skip-role-*` (the closed
 * #10783, whose runs may have left some).
 */
export const E2E_ROLE_PATTERN =
  /^e2e-(role|detail-role|scope-role|granted-role|skip-role)-/;

/**
 * Purges custom roles matching `pattern` that are older than `minAgeMs` — the
 * global-cleanup backstop for roles a hard-killed run left behind. The age gate
 * leaves a concurrent run's fresh roles alone. Returns the number purged.
 */
export async function sweepStaleRolesViaApi(
  api: APIRequestContext,
  pattern: RegExp = E2E_ROLE_PATTERN,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const rows = await listCustomRolesViaApi(api, { startsWith: 'e2e-' });
  const stale = rows.filter((row) => {
    const createdAt = new Date(row.createdAt).getTime();
    return (
      pattern.test(row.name) &&
      Number.isFinite(createdAt) &&
      Date.now() - createdAt > minAgeMs
    );
  });
  let purged = 0;
  for (const role of stale) {
    if (await purgeRoleViaApi(api, role)) purged++;
  }
  if (purged > 0) {
    console.log(`Swept ${purged} stale e2e role(s) matching ${pattern}`);
  }
  return purged;
}

/**
 * Creates a GENERAL project in `domainName` (default: the first member's
 * domain; one of the two is required) and adds `memberEmails` to it. Returns
 * the project's raw UUID for `purgeProjectViaApi`. `isActive: false` is not
 * supported: a v2 project has no inactive state, so the option is ignored.
 */
export async function createProjectViaApi(
  api: APIRequestContext,
  name: string,
  options: {
    memberEmails?: string[];
    isActive?: boolean;
    domainName?: string;
  } = {},
): Promise<string> {
  const members = await Promise.all(
    (options.memberEmails ?? []).map(async (email) => {
      const data = await gqlAdmin<{
        adminUsers: {
          items: Array<{ entityId: string; domain: { name: string } | null }>;
        };
      }>(
        api,
        `query($email: String!) {
          adminUsers(filter: { email: { equals: $email } }, limit: 1) {
            items { entityId domain { name } }
          }
        }`,
        { email },
      );
      const user = data.adminUsers.items[0];
      if (!user) throw new Error(`User ${email} not found`);
      return user;
    }),
  );
  const domainName = options.domainName ?? members[0]?.domain?.name;
  if (!domainName) {
    // No literal fallback: the e2e accounts are not in `default` everywhere.
    // Pass `getE2EDomainName()` (e2e-scope.ts) for a project without members.
    throw new Error(
      `createProjectViaApi("${name}") needs domainName or memberEmails`,
    );
  }
  const domainId = await findDomainIdViaApi(api, domainName);
  const created = await gqlAdmin<{
    createProject: { entityId: string } | null;
  }>(
    api,
    `mutation($input: CreateProjectInput!) {
      createProject(input: $input) { entityId }
    }`,
    { input: { domainId, name } },
  );
  const gid = created.createProject?.entityId;
  if (!gid) throw new Error(`createProject failed for ${name}`);
  if (members.length > 0) {
    try {
      await gqlAdmin(
        api,
        `mutation($id: UUID!, $input: JoinProjectUsersInput!) {
          joinProjectUsers(id: $id, input: $input) { changedUserIds }
        }`,
        { id: gid, input: { userIds: members.map((m) => m.entityId) } },
      );
    } catch (error) {
      await purgeProjectViaApi(api, gid);
      throw error;
    }
  }
  return gid;
}

/**
 * Deletes then purges a project. Defensive like `purgeUserViaApi`: returns
 * `false` instead of throwing so teardown never masks the test result.
 */
export async function purgeProjectViaApi(
  api: APIRequestContext,
  gid: string,
): Promise<boolean> {
  await gqlAdmin(
    api,
    `mutation($id: UUID!) { deleteProject(id: $id) { entityId } }`,
    { id: gid },
  ).catch(() => {
    /* already deleted — purge below still applies */
  });
  try {
    const result = await gqlAdmin<{
      purgeProject: { entityId: string } | null;
    }>(api, `mutation($id: UUID!) { purgeProject(id: $id) { entityId } }`, {
      id: gid,
    });
    return !!result.purgeProject?.entityId;
  } catch (error) {
    console.warn(`[admin-api] could not purge project ${gid}:`, error);
    return false;
  }
}

/** Every project, in any state but being purged. */
async function listProjectsViaApi(
  api: APIRequestContext,
): Promise<Array<{ entityId: string; name: string; createdAt: string }>> {
  const rows: Array<{ entityId: string; name: string; createdAt: string }> = [];
  for (let offset = 0; ; offset += ADMIN_PAGE_SIZE) {
    const data = await gqlAdmin<{
      adminProjects: {
        items: Array<{ entityId: string; name: string; createdAt: string }>;
      };
    }>(
      api,
      `query($limit: Int!, $offset: Int!) {
        adminProjects(
          filter: { state: { in: [READY, DELETED] } }
          orderBy: [{ createdAt: ASC }]
          limit: $limit
          offset: $offset
        ) { items { entityId name createdAt } }
      }`,
      { limit: ADMIN_PAGE_SIZE, offset },
    );
    rows.push(...data.adminProjects.items);
    if (data.adminProjects.items.length < ADMIN_PAGE_SIZE) return rows;
  }
}

/**
 * Purges every project (any state) named exactly `name`. `found: 0` means it
 * was already gone (not an error). Throws only when the lookup fails.
 */
export async function purgeProjectsByNameViaApi(
  api: APIRequestContext,
  name: string,
): Promise<{ found: number; deleted: number }> {
  const matches = (await listProjectsViaApi(api)).filter(
    (g) => g.name === name,
  );
  let deleted = 0;
  for (const { entityId } of matches) {
    if (await purgeProjectViaApi(api, entityId)) deleted++;
  }
  return { found: matches.length, deleted };
}

/**
 * Purges projects matching `pattern` that are older than `minAgeMs`, so a
 * hard-killed run cannot leak them while a concurrent worker's fresh
 * fixtures are left alone.
 */
export async function sweepStaleProjectsViaApi(
  api: APIRequestContext,
  pattern: RegExp,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const stale = (await listProjectsViaApi(api)).filter((g) => {
    const createdAt = new Date(g.createdAt).getTime();
    return (
      pattern.test(g.name) &&
      Number.isFinite(createdAt) &&
      Date.now() - createdAt > minAgeMs
    );
  });
  let purged = 0;
  for (const { entityId } of stale) {
    if (await purgeProjectViaApi(api, entityId)) purged++;
  }
  return purged;
}

/**
 * Creates an active, public, empty resource group (no agents) so a test can
 * edit its options without touching the groups other specs schedule on.
 */
export async function createResourceGroupViaApi(
  api: APIRequestContext,
  name: string,
  description = 'e2e',
): Promise<void> {
  const data = await gqlAdmin<{
    adminCreateResourceGroup: { entityId: string } | null;
  }>(
    api,
    `mutation($input: CreateResourceGroupInput!) {
      adminCreateResourceGroup(input: $input) { entityId }
    }`,
    { input: { name, description, isActive: true, isPublic: true } },
  );
  if (!data.adminCreateResourceGroup?.entityId) {
    throw new Error(`adminCreateResourceGroup failed for ${name}`);
  }
}

/** The id of the resource group named `name`, or null. */
async function findResourceGroupId(
  api: APIRequestContext,
  name: string,
): Promise<string | null> {
  const data = await gqlAdmin<{
    adminResourceGroups: { items: Array<{ entityId: string }> };
  }>(
    api,
    `query($name: String!) {
      adminResourceGroups(filter: { name: { equals: $name } }, limit: 1) {
        items { entityId }
      }
    }`,
    { name },
  );
  return data.adminResourceGroups.items[0]?.entityId ?? null;
}

/**
 * Purges a resource group. Returns `false` instead of throwing so teardown
 * never masks the test result.
 */
export async function deleteResourceGroupViaApi(
  api: APIRequestContext,
  name: string,
): Promise<boolean> {
  try {
    const id = await findResourceGroupId(api, name);
    if (!id) return false;
    const data = await gqlAdmin<{
      purgeResourceGroup: { entityId: string } | null;
    }>(
      api,
      `mutation($id: UUID!) { purgeResourceGroup(id: $id) { entityId } }`,
      { id },
    );
    return !!data.purgeResourceGroup?.entityId;
  } catch (error) {
    console.warn(`[admin-api] could not delete resource group ${name}:`, error);
    return false;
  }
}

/**
 * Deletes resource groups matching `pattern` that are older than `minAgeMs`,
 * so a hard-killed run cannot leak them.
 */
export async function sweepStaleResourceGroupsViaApi(
  api: APIRequestContext,
  pattern: RegExp,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const groups = await gqlAdminAllPages<{ name: string; createdAt: string }>(
    api,
    'adminResourceGroups',
    { selection: 'name createdAt' },
  );
  const stale = groups.filter((g) => {
    const createdAt = new Date(g.createdAt).getTime();
    return (
      pattern.test(g.name) &&
      Number.isFinite(createdAt) &&
      Date.now() - createdAt > minAgeMs
    );
  });
  let deleted = 0;
  for (const { name } of stale) {
    if (await deleteResourceGroupViaApi(api, name)) deleted++;
  }
  return deleted;
}
