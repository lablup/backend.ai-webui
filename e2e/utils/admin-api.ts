import { userInfo, webServerEndpoint } from './test-util';
import { request, type APIRequestContext } from '@playwright/test';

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
  const api = await request.newContext({ baseURL: webServerEndpoint });
  const res = await api.post('/server/login', {
    data: {
      username: userInfo.admin.email,
      password: userInfo.admin.password,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok() || !body?.authenticated) {
    await api.dispose();
    // Only surface a minimal, known-safe subset of the response — never dump
    // the full login body into CI logs (it may gain sensitive fields later).
    throw new Error(
      `Admin API login failed (status=${res.status()}, authenticated=${String(
        body?.authenticated ?? false,
      )})`,
    );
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

/** Ends a sweep before the teardown's 600s timeout would fail the whole run. */
const SWEEP_BUDGET_MS = 8 * 60 * 1000;

/**
 * True only when `createdAt` is a readable time more than `minAgeMs` ago. A
 * missing or unreadable time counts as new, so a sweep keeps what it cannot date.
 */
function isOlderThan(
  createdAt: string | null | undefined,
  minAgeMs: number,
): boolean {
  const created = new Date(createdAt ?? NaN).getTime();
  return Number.isFinite(created) && Date.now() - created > minAgeMs;
}

/**
 * Lists every user whose email matches `pattern`, across all statuses
 * (`is_active: null` returns active + inactive). Pagination-immune.
 */
export async function listUsersByPattern(
  api: APIRequestContext,
  pattern: RegExp,
): Promise<Array<{ email: string; created_at: string | null }>> {
  const data = await gqlAdmin<{
    users: Array<{ email: string; created_at: string | null }>;
  }>(api, `query { users(is_active: null) { email created_at } }`);
  return (data.users ?? []).filter((u) => pattern.test(u.email));
}

/**
 * Permanently removes a single user by email: deactivate, then purge (with
 * shared vfolders). Deactivating first keeps purge well-defined regardless of
 * the user's current status. Defensive — a missing/already-gone user does not
 * throw, so teardown never masks the real test result. See FR-3138.
 *
 * @returns `true` if the purge mutation reported `ok`, `false` if the user did
 * not exist or the server rejected the purge (`ok: false`). A rejected purge is
 * surfaced via `console.warn` rather than thrown, so teardown never masks the
 * real test result while still making a silent cleanup failure visible.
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

  // Deactivate first so purge is well-defined irrespective of current status.
  await gqlAdmin(
    api,
    `mutation($email: String!, $props: ModifyUserInput!) {
      modify_user(email: $email, props: $props) { ok msg }
    }`,
    { email, props: { status: 'inactive' } },
  ).catch(() => {
    /* already inactive or transient — purge below still applies */
  });

  const result = await gqlAdmin<{
    purge_user?: { ok?: boolean; msg?: string };
  }>(
    api,
    `mutation($email: String!, $props: PurgeUserInput!) {
      purge_user(email: $email, props: $props) { ok msg }
    }`,
    { email, props: { purge_shared_vfolders: true } },
  );

  // The mutation can return HTTP 200 with `ok: false` (permission/validation
  // failure). Treat that as an unsuccessful purge instead of reporting success.
  const ok = result?.purge_user?.ok === true;
  if (!ok) {
    console.warn(
      `purge_user did not succeed for ${email}: ${
        result?.purge_user?.msg ?? 'unknown reason'
      }`,
    );
  }
  return ok;
}

/**
 * Purges every user whose email matches `pattern` and that is older than
 * `minAgeMs`. A purge cannot be undone, so the gate is a day: no run lasts that
 * long, and another run's account is never taken while it is in use.
 */
export async function sweepStaleUsersViaApi(
  api: APIRequestContext,
  pattern: RegExp,
  minAgeMs = 24 * 60 * 60 * 1000,
): Promise<number> {
  const stale = (await listUsersByPattern(api, pattern)).filter((user) =>
    isOlderThan(user.created_at, minAgeMs),
  );
  const deadline = Date.now() + SWEEP_BUDGET_MS;
  let purged = 0;
  for (const [index, { email }] of stale.entries()) {
    if (Date.now() > deadline) {
      console.warn(
        `[sweepStaleUsers] out of time, ${stale.length - index} left`,
      );
      break;
    }
    if (await purgeUserViaApi(api, email)) purged++;
  }
  return purged;
}

/**
 * Purges the profile-test users a hard-killed run left behind. Only those past
 * the age limit: a newer one may belong to another run that is still going.
 */
export async function sweepProfileTestUsersViaApi(
  api: APIRequestContext,
  pattern: RegExp = /^e2e-profile-[a-z0-9]+@lablup\.com$/i,
): Promise<number> {
  const purged = await sweepStaleUsersViaApi(api, pattern);
  if (purged > 0) {
    console.log(
      `Swept ${purged} stale profile-test user(s) matching ${pattern}`,
    );
  }
  return purged;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Strawberry Node ids are base64 `TypeName:<uuid>` global ids, but
 * `deleteModelDeployment`'s input takes the raw UUID (the same decode
 * documented on `toRawUUID` in deployment-fixtures.ts — duplicated here
 * rather than imported so this foundational, dependency-free module doesn't
 * take on a dependency on a higher-level fixture module).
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

/** `deleteModelDeployment` is a soft-delete: the row stays with these statuses. */
const LIVE_DEPLOYMENT_STATUS_FILTER = { notIn: ['STOPPING', 'STOPPED'] };

/**
 * Lists every live deployment whose display name matches `pattern`.
 * `limit: 300` comfortably covers realistic leak volumes without needing offset
 * pagination. Soft-deleted deployments are filtered out server-side, so the
 * stopped rows of earlier runs cannot fill the window and hide a live leak.
 */
export async function listLiveDeploymentsByPattern(
  api: APIRequestContext,
  pattern: RegExp,
): Promise<Array<{ id: string; name: string; createdAt: string }>> {
  const data = await gqlAdmin<{
    adminDeployments: {
      edges: Array<{
        node: { id: string; metadata: { name: string; createdAt: string } };
      }>;
    };
  }>(
    api,
    `query($filter: DeploymentFilter) {
      adminDeployments(filter: $filter, limit: 300) {
        edges { node { id metadata { name createdAt } } }
      }
    }`,
    { filter: { status: LIVE_DEPLOYMENT_STATUS_FILTER } },
  );
  return (data.adminDeployments?.edges ?? [])
    .map(({ node }) => ({
      id: node.id,
      name: node.metadata.name,
      createdAt: node.metadata.createdAt,
    }))
    .filter((d) => pattern.test(d.name));
}

/**
 * Deletes a single deployment by its (possibly base64 global) id via
 * `deleteModelDeployment`. This is a soft-delete on the manager side (status
 * transitions to STOPPED), so it is safe to call even on an
 * already-terminated deployment. Defensive: swallows a GraphQL error and
 * returns `false` rather than throwing, so one bad id never blocks the rest
 * of a sweep.
 */
export async function deleteDeploymentViaApi(
  api: APIRequestContext,
  id: string,
): Promise<boolean> {
  try {
    await gqlAdmin(
      api,
      `mutation($id: ID!) { deleteModelDeployment(input: { id: $id }) { id } }`,
      { id: toRawUUID(id) },
    );
    return true;
  } catch (error) {
    console.warn(`[admin-api] could not delete deployment id=${id}:`, error);
    return false;
  }
}

/**
 * Sweep-deletes every live deployment whose display name matches `pattern` — by
 * default the `e2e-plan-*` / `e2e-token-*` shells the deployment specs
 * create (deployment-lifecycle.spec.ts / deployment-access-token.spec.ts) —
 * and that is older than `minAgeMs`, so a concurrent run's in-use deployments
 * survive.
 * These names are NOT covered by sweepServices'/sweepVFolders' `/e2e-svc-/`
 * `/e2e-mod-/` patterns in global-cleanup.teardown.ts, and the per-test
 * `cleanupDeploymentSafely` (a UI-delete flow, same fragility as the test
 * body it backstops) can itself fail when a test already failed mid-modal —
 * leaking a PENDING deployment with no other safety net. API-based and
 * pagination-immune for the same reason `sweepProfileTestUsersViaApi` is.
 * Returns the number of deployments deleted.
 */
export async function sweepLeftoverDeploymentsViaApi(
  api: APIRequestContext,
  pattern: RegExp = /^e2e-(plan|token)-/i,
  minAgeMs = 60 * 60 * 1000,
): Promise<number> {
  const matches = await listLiveDeploymentsByPattern(api, pattern);
  const stale = matches.filter(({ createdAt }) =>
    isOlderThan(createdAt, minAgeMs),
  );
  const deadline = Date.now() + SWEEP_BUDGET_MS;
  let deleted = 0;
  for (const [index, { id }] of stale.entries()) {
    if (Date.now() > deadline) {
      console.warn(
        `[sweepLeftoverDeployments] out of time, ${stale.length - index} left`,
      );
      break;
    }
    if (await deleteDeploymentViaApi(api, id)) deleted++;
  }
  if (deleted > 0) {
    console.log(`Swept ${deleted} leftover deployment(s) matching ${pattern}`);
  }
  return deleted;
}

// Past the trash: the manager is deleting it or already has, so nothing is left to do.
const PURGED_VFOLDER_STATUSES = new Set([
  'delete-ongoing',
  'delete-complete',
  'delete-error',
]);
const VFOLDER_PURGE_DEADLINE_MS = 15_000;
const VFOLDER_PURGE_POLL_MS = 500;

interface VFolderRow {
  id: string;
  name: string;
  status: string;
  created_at: string | null;
}

async function listVFolders(
  api: APIRequestContext,
  filter: string,
): Promise<VFolderRow[]> {
  const data = await gqlAdmin<{ vfolder_list: { items: VFolderRow[] } }>(
    api,
    `query($filter: String) {
      vfolder_list(limit: 500, offset: 0, filter: $filter) {
        items { id name status created_at }
      }
    }`,
    { filter },
  );
  return data.vfolder_list.items;
}

/** Moves one folder to the trash when it is not there yet, then deletes it for good. */
async function purgeVFolderViaApi(
  api: APIRequestContext,
  { id, name }: VFolderRow,
): Promise<void> {
  // Another folder may have the same name, so the id picks the one to delete.
  const readStatus = async () =>
    (await listVFolders(api, `name == ${JSON.stringify(name)}`)).find(
      (folder) => folder.id === id,
    )?.status;
  const deadline = Date.now() + VFOLDER_PURGE_DEADLINE_MS;
  for (;;) {
    const status = await readStatus();
    if (!status || PURGED_VFOLDER_STATUSES.has(status)) return;
    const res =
      status === 'delete-pending'
        ? await api.post('/func/folders/delete-from-trash-bin', {
            data: { vfolder_id: id },
          })
        : await api.delete('/func/folders', { data: { vfolder_id: id } });
    // Only a folder the manager moved on meanwhile is worth another look.
    if (!res.ok() && (await readStatus()) === status) {
      throw new Error(`${status}: ${res.status()} ${await res.text()}`);
    }
    if (Date.now() >= deadline) throw new Error(`still ${status}`);
    await new Promise((resolve) => setTimeout(resolve, VFOLDER_PURGE_POLL_MS));
  }
}

/**
 * Permanently deletes the `e2e-*` / `.e2e-*` folders older than `minAgeMs`: the
 * leftovers of an earlier run. A day, because no spec keeps a folder that long.
 * Best-effort: a folder the manager refuses (still mounted) is skipped.
 */
export async function sweepStaleE2EVFoldersViaApi(
  api: APIRequestContext,
  minAgeMs = 24 * 60 * 60 * 1000,
): Promise<number> {
  const folders = await listVFolders(
    api,
    '((name ilike "e2e-%") | (name ilike ".e2e-%")) & (status != "delete-complete")',
  );
  const stale = folders.filter(
    ({ status, created_at }) =>
      !PURGED_VFOLDER_STATUSES.has(status) && isOlderThan(created_at, minAgeMs),
  );
  const deadline = Date.now() + SWEEP_BUDGET_MS;
  let removed = 0;
  for (const [index, folder] of stale.entries()) {
    if (Date.now() > deadline) {
      console.warn(
        `[sweepStaleE2EVFolders] out of time, ${stale.length - index} left`,
      );
      break;
    }
    try {
      await purgeVFolderViaApi(api, folder);
      removed++;
    } catch (error) {
      console.warn(
        `[admin-api] could not remove folder "${folder.name}" (skipping): ${String(error).slice(0, 300)}`,
      );
    }
  }
  return removed;
}
