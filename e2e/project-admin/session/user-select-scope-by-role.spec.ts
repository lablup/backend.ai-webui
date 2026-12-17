// FR-4119: the project-admin session page lists the project's members. The
// admin console half is in e2e/admin/session/admin-user-select-scope-by-role.spec.ts.
import {
  createAdminApiContext,
  createProjectViaApi,
  gqlAdmin,
  purgeProjectViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName } from '../../utils/e2e-scope';
import {
  loginAsUser,
  logout,
  navigateTo,
  userInfo,
} from '../../utils/test-util';
import {
  recordUserSelectOperations,
  searchAndPickUser,
} from '../../utils/user-select-util';
import test, { APIRequestContext, expect } from '@playwright/test';

test.describe(
  'User picker - Users each role can list',
  {
    tag: [
      '@user',
      '@admin',
      '@critical',
      '@functional',
      '@requires-manager-v26.9',
    ],
  },
  () => {
    test.describe('Project admin', () => {
      const projectName = `e2e-user-select-${Date.now()}`;
      let api: APIRequestContext;
      let projectId: string;
      let roleId: string;
      let projectAdminId: string;
      let memberIds: Array<string> = [];

      /** Creates the project, adds two members and makes the first its admin. */
      async function seedProject() {
        api = await createAdminApiContext();
        // The e2e accounts' domain: it is not `default` on every server.
        const domainName = await getE2EDomainName(api);
        projectId = await createProjectViaApi(api, projectName, { domainName });

        const { adminUsers } = await gqlAdmin<{
          adminUsers: { items: Array<{ entityId: string; email: string }> };
        }>(
          api,
          `query ($emails: [String!]) {
            adminUsers(filter: { email: { in: $emails } }, limit: 100) {
              items { entityId email }
            }
          }`,
          { emails: [userInfo.user.email, userInfo.user2.email] },
        );
        const idByEmail = Object.fromEntries(
          adminUsers.items.map((user) => [user.email, user.entityId]),
        );
        projectAdminId = idByEmail[userInfo.user.email];
        memberIds = Object.values(idByEmail);
        await gqlAdmin(
          api,
          `mutation ($id: UUID!, $input: JoinProjectUsersInput!) {
            joinProjectUsers(id: $id, input: $input) { changedUserIds }
          }`,
          { id: projectId, input: { userIds: memberIds } },
        );

        // The project's own admin role, as 'Set Project Admin' grants it.
        const { adminRoles } = await gqlAdmin<{
          adminRoles: { items: Array<{ entityId: string }> };
        }>(
          api,
          `query ($filter: AdminRoleFilter) {
            adminRoles(filter: $filter, limit: 50) { items { entityId } }
          }`,
          {
            filter: {
              scopeType: { iEquals: 'project' },
              scopeId: { equals: projectId },
            },
          },
        );
        roleId = adminRoles.items[0].entityId;
        await gqlAdmin(
          api,
          `mutation ($input: RoleUserPairInput!) {
            linkRoleUser(input: $input) { roleId userId }
          }`,
          { input: { roleId, userId: projectAdminId } },
        );
      }

      test.afterAll(async () => {
        if (!api || !projectId) return;
        const steps: Array<[string, Record<string, unknown>]> = [
          [
            `mutation ($input: RoleUserPairInput!) { unlinkRoleUser(input: $input) { roleId } }`,
            { input: { userId: projectAdminId, roleId } },
          ],
          [
            `mutation ($id: UUID!, $input: LeaveProjectUsersInput!) {
              leaveProjectUsers(id: $id, input: $input) { changedUserIds }
            }`,
            { id: projectId, input: { userIds: memberIds } },
          ],
        ];
        for (const [query, variables] of steps) {
          await gqlAdmin(api, query, variables).catch((error) =>
            console.warn(`[user-select cleanup] ${String(error)}`),
          );
        }
        await purgeProjectViaApi(api, projectId);
        await api.dispose();
      });

      test('Project admin can pick only members of their project from the session owner filter', async ({
        page,
        request,
      }) => {
        const operations = recordUserSelectOperations(page);
        await loginAsUser(page, request, { fresh: true });
        // Seeded before a fresh login so the new project is in the user's
        // project list.
        await seedProject();
        await logout(page);
        await loginAsUser(page, request, { fresh: true });

        await navigateTo(page, `project/${projectName}/admin/session`);
        await page.getByRole('combobox', { name: 'Search filters' }).click();
        await page.getByRole('option', { name: 'Owner', exact: true }).click();

        // Exactly the project's two members, no one else in the domain.
        await searchAndPickUser(
          page,
          page.getByRole('combobox', { name: 'Owner', exact: true }),
          'Owner',
          userInfo.user2.email,
          [userInfo.user.email, userInfo.user2.email],
        );
        await expect(
          page.getByRole('combobox', { name: 'Owner', exact: true }),
        ).toHaveText(userInfo.user2.email);
        await page.getByRole('button', { name: 'Apply', exact: true }).click();
        await expect(
          page.getByRole('group', { name: 'Search filters' }),
        ).toContainText(userInfo.user2.email);

        const scoped = operations.filter(
          (op) => op.name === 'BAIScopedUserSelectPaginatedQuery',
        );
        expect(scoped.length).toBeGreaterThan(0);
        for (const op of scoped) {
          expect(op.variables.scope).toEqual({
            projectIds: [projectId],
          });
          expect(op.response?.errors).toBeUndefined();
        }
      });
    });
  },
);
