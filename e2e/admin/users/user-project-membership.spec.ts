// Regression for FR-4060: the Edit User Detail modal sends `groupIds` as the
// full membership list, so it must load every project the user belongs to.
// Before the fix it read only the connection's default page of 10, and saving
// any other field silently dropped the rest.
import {
  createAdminApiContext,
  createProjectViaApi,
  createUserWithProjectsViaApi,
  gqlAdmin,
  purgeProjectViaApi,
  purgeUserViaApi,
} from '../../utils/admin-api';
import { getE2EDomainName } from '../../utils/e2e-scope';
import { loginAsAdmin } from '../../utils/test-util';
import { navigateToUsersPage } from '../../utils/user-profile-util';
import { test, expect, type APIRequestContext, Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';

const EXTRA_PROJECT_COUNT = 11;

async function listUserProjectIds(
  api: APIRequestContext,
  email: string,
): Promise<string[]> {
  const data = await gqlAdmin<{
    adminUsers: {
      items: Array<{ projects: { items: Array<{ entityId: string }> } }>;
    };
  }>(
    api,
    `query($email: String!) {
      adminUsers(filter: { email: { equals: $email } }, limit: 1) {
        items { projects(limit: 1000) { items { entityId } } }
      }
    }`,
    { email },
  );
  return (data.adminUsers.items[0]?.projects.items ?? [])
    .map((p) => p.entityId)
    .sort();
}

async function openEditUserModal(page: Page, email: string) {
  const userRow = page.getByRole('row').filter({ hasText: email });
  await expect(userRow).toBeVisible({ timeout: 20000 });
  await userRow.hover();
  await userRow.getByRole('button', { name: 'Edit', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit User Detail' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/**
 * The Projects multi-select summarises its value as "a, b, c, +N"; returns the
 * number of selected projects it represents.
 */
function countSummarisedProjects(summary: string): number {
  const parts = summary.split(',').map((part) => part.trim());
  const overflow = /^\+(\d+)$/.exec(parts[parts.length - 1] ?? '');
  return overflow
    ? parts.length - 1 + Number(overflow[1])
    : parts.filter(Boolean).length;
}

test.describe(
  'User Credentials - Project Membership',
  { tag: ['@regression', '@user', '@functional'] },
  () => {
    let api: APIRequestContext | null = null;
    let email: string;
    const projectIds: string[] = [];

    test.beforeEach(async () => {
      const runId = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
      email = `e2e-many-proj-${runId}@lablup.com`;
      api = await createAdminApiContext();
      const adminApi = api;
      // The admin's Users page lists only its own domain's users.
      const domainName = await getE2EDomainName(adminApi);
      for (let i = 0; i < EXTRA_PROJECT_COUNT; i++) {
        projectIds.push(
          await createProjectViaApi(
            adminApi,
            `e2e-mp-${runId}-${String(i).padStart(2, '0')}`,
            { domainName },
          ),
        );
      }
      await createUserWithProjectsViaApi(adminApi, {
        email,
        password: `e2e-${randomBytes(12).toString('hex')}@Pw`,
        domainName,
        username: `e2e-many-proj-${runId}`,
        projectIds,
      });
    });

    test.afterEach(async () => {
      if (!api) return;
      const adminApi = api;
      api = null;
      await purgeUserViaApi(adminApi, email).catch((error) =>
        console.warn(`could not purge ${email}:`, error),
      );
      for (const gid of projectIds.splice(0)) {
        await purgeProjectViaApi(adminApi, gid);
      }
      await adminApi.dispose();
    });

    test('Admin can save a user in more than 10 projects without losing memberships', async ({
      page,
      request,
    }) => {
      const adminApi = api;
      if (!adminApi) throw new Error('admin API context was not created');
      const membershipBefore = await listUserProjectIds(adminApi, email);
      expect(membershipBefore).toEqual(expect.arrayContaining(projectIds));
      expect(membershipBefore.length).toBeGreaterThan(10);

      await loginAsAdmin(page, request);
      await navigateToUsersPage(page);

      // Change an unrelated field only and save.
      let dialog = await openEditUserModal(page, email);
      const projectSelect = dialog.getByRole('button', { name: /^Projects/ });
      await expect
        .poll(async () =>
          countSummarisedProjects((await projectSelect.textContent()) ?? ''),
        )
        .toBe(membershipBefore.length);
      await dialog.getByLabel('Full Name').fill('E2E Many Projects');
      await dialog.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(dialog).toBeHidden({ timeout: 10000 });

      // The manager still has every membership.
      await expect
        .poll(() => listUserProjectIds(adminApi, email))
        .toEqual(membershipBefore);

      // Reopening the modal shows the same full project list.
      await page.reload();
      await navigateToUsersPage(page);
      dialog = await openEditUserModal(page, email);
      await expect(dialog.getByLabel('Full Name')).toHaveValue(
        'E2E Many Projects',
      );
      await expect
        .poll(async () =>
          countSummarisedProjects(
            (await dialog
              .getByRole('button', { name: /^Projects/ })
              .textContent()) ?? '',
          ),
        )
        .toBe(membershipBefore.length);
    });
  },
);
