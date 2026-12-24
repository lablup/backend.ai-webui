/**
 * API creators for the RBAC specs' fixtures. Remove a created role with
 * `purgeRolesByNameViaApi` or a `role` test resource; assignments follow it.
 */
import { gqlAdmin } from '../admin-api';
import { getE2EDomainName } from '../e2e-scope';
import type { APIRequestContext } from '@playwright/test';

function toRawId(id: string): string {
  if (/^[0-9a-f-]{36}$/i.test(id)) return id;
  const decoded = Buffer.from(id, 'base64').toString('utf8');
  return decoded.includes(':') ? decoded.split(':')[1] : id;
}

/** The raw UUID of the e2e admin's domain, as the role modal's Domain scope sends it. */
export async function getE2EDomainId(api: APIRequestContext): Promise<string> {
  const domainName = await getE2EDomainName(api);
  const data = await gqlAdmin<{ domainV2: { entityId: string } | null }>(
    api,
    `query($n: String!) { domainV2(domainName: $n) { entityId } }`,
    { n: domainName },
  );
  if (!data.domainV2?.entityId) {
    throw new Error(`Domain ${domainName} not found`);
  }
  return data.domainV2.entityId;
}

export interface CreatedRole {
  /** Raw UUID, for mutations. */
  id: string;
  /** Relay id, as the RBAC page's `roleDetail` URL parameter takes it. */
  globalId: string;
}

/** Creates a custom Domain-scoped role, as the Create Role modal does. */
export async function createRoleViaApi(
  api: APIRequestContext,
  options: { name: string; description?: string },
): Promise<CreatedRole> {
  const data = await gqlAdmin<{ adminCreateRole: { id: string } }>(
    api,
    `mutation($input: CreateRoleInput!) { adminCreateRole(input: $input) { id } }`,
    {
      input: {
        name: options.name,
        description: options.description ?? null,
        autoAssign: false,
        scope: { scopeType: 'DOMAIN', scopeId: await getE2EDomainId(api) },
      },
    },
  );
  const globalId = data.adminCreateRole.id;
  return { id: toRawId(globalId), globalId };
}

/**
 * The RBAC Roles tab already filtered to role names containing `name`, and
 * with the role's drawer open when `roleDetail` (its Relay id) is given.
 */
export function rbacRolesPath(
  name: string,
  options: { roleDetail?: string; status?: 'ACTIVE' | 'DELETED' } = {},
): string {
  const params = new URLSearchParams({
    tab: 'roles',
    filter: JSON.stringify({ name: { contains: name } }),
  });
  if (options.status) params.set('status', options.status);
  if (options.roleDetail) params.set('roleDetail', options.roleDetail);
  return `admin/rbac?${params}`;
}

/** Assigns `roleId` to every user in `userIds` (raw UUIDs); throws on any refusal. */
export async function assignRoleViaApi(
  api: APIRequestContext,
  roleId: string,
  userIds: string[],
): Promise<void> {
  const { adminBulkAssignRole } = await gqlAdmin<{
    adminBulkAssignRole: { failed: Array<{ message: string }> };
  }>(
    api,
    `mutation($input: BulkAssignRoleInput!) {
      adminBulkAssignRole(input: $input) { failed { message } }
    }`,
    { input: { roleId: toRawId(roleId), userIds } },
  );
  if (adminBulkAssignRole.failed.length > 0) {
    throw new Error(
      `Role assignment refused: ${JSON.stringify(adminBulkAssignRole.failed)}`,
    );
  }
}

/** Raw UUIDs of the users with these emails. */
export async function getUserIdsByEmail(
  api: APIRequestContext,
  emails: string[],
): Promise<Record<string, string>> {
  const { adminUsersV2 } = await gqlAdmin<{
    adminUsersV2: {
      edges: Array<{ node: { id: string; basicInfo: { email: string } } }>;
    };
  }>(
    api,
    `query ($emails: [String!]) {
      adminUsersV2(filter: { email: { in: $emails } }) {
        edges { node { id basicInfo { email } } }
      }
    }`,
    { emails },
  );
  const ids = Object.fromEntries(
    adminUsersV2.edges.map((e) => [e.node.basicInfo.email, toRawId(e.node.id)]),
  );
  const missing = emails.filter((email) => !ids[email]);
  if (missing.length > 0) throw new Error(`Users not found: ${missing}`);
  return ids;
}
