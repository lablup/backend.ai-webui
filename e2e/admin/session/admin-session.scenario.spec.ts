// Scenario tests of the Admin session feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  type Cleanup,
  createProject,
  createSession,
  createUser,
  joinProject,
  listUrl,
  NO_ROOM,
  resourceGroupId,
  sessionState,
  uniqueName,
  waitForSessionState,
} from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/session' };

/** A running session of another user, in a project of its own. */
const prepare = async (cleanup: Cleanup, label: string) => {
  const user = await createUser(cleanup, `${label}-u`);
  const project = await createProject(cleanup, label);
  await joinProject(project.entityId, [user.entityId]);
  const session = await createSession(cleanup, project.entityId, label, {
    userId: user.entityId,
  });
  await waitForSessionState(session.entityId, 'RUNNING');
  return { user, project, session };
};

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** Two sessions waiting for more CPU than the stack has. */
const pendingSessions = async (cleanup: Cleanup, label: string) => {
  const project = await createProject(cleanup, label);
  const user = await createUser(cleanup, `${label}-u`);
  await joinProject(project.entityId, [user.entityId]);
  const sessions = [];
  for (const _ of [1, 2]) {
    const session = await createSession(cleanup, project.entityId, label, {
      userId: user.entityId,
      resources: NO_ROOM,
    });
    await waitForSessionState(session.entityId, 'PENDING');
    sessions.push(session);
  }
  return sessions;
};

const openPending = async (page: Page) =>
  navigateTo(
    page,
    listUrl('admin/session', {
      tab: 'pending-sessions',
      resourceGroup: await resourceGroupId(),
      pageSize: 100,
    }),
  );

const tierOf = async (id: string) => {
  const { adminSessions } = await apiGql<{
    adminSessions: { items: { tier: number }[] };
  }>(
    `query ($filter: AdminSessionFilter) {
       adminSessions(filter: $filter, limit: 1) { items { tier } }
     }`,
    { filter: { entityId: { equals: id } } },
  );
  return adminSessions.items[0]?.tier;
};

test.describe('Admin session scenarios', { tag: ['@admin-session'] }, () => {
  test(
    'Admin can find any session and view its detail',
    {
      tag: ['@scenario', '@sc:admin-session.view-detail'],
      annotation: [ROUTE],
    },
    async ({ page, request, cleanup }) => {
      const { user, project, session } = await prepare(
        cleanup,
        uniqueName('avd'),
      );
      // A second session, which the filter must hide.
      const other = await createSession(cleanup, project.entityId, 'other', {
        userId: user.entityId,
        resources: NO_ROOM,
      });
      await loginAsAdmin(page, request);
      // Sessions of other tests share the list: hold both of these on a page.
      await navigateTo(page, 'admin/session?pageSize=100');
      await expect(rowOf(page, session.name)).toBeVisible();
      await expect(rowOf(page, other.name)).toBeVisible();

      await page.getByRole('combobox', { name: 'Search filters' }).click();
      await page
        .getByRole('option', { name: 'Session Name', exact: true })
        .click();
      await page
        .getByRole('textbox', { name: 'Value', exact: true })
        .fill(session.name);
      await page.getByRole('button', { name: 'Apply', exact: true }).click();
      await page.keyboard.press('Escape');
      await expect(rowOf(page, other.name)).toHaveCount(0);
      await rowOf(page, session.name).getByText(user.email).click();

      const drawer = page.getByRole('dialog', { name: 'Session Info' });
      await expect(drawer).toContainText(session.name);
      await expect(drawer).toContainText(user.email);
    },
  );

  test(
    'Admin can view the session page of the admin console',
    {
      tag: ['@scenario', '@sc:admin-session.view-page'],
      annotation: [{ type: 'route', description: '/admin/session/:sessionId' }],
    },
    async ({ page, request, cleanup }) => {
      const { user, session } = await prepare(cleanup, 'avp');
      await loginAsAdmin(page, request);
      await navigateTo(page, `admin/session/${session.entityId}`);

      const main = page.getByRole('main');
      await expect(
        main.getByRole('heading', { name: session.name }),
      ).toBeVisible();
      await expect(main).toContainText(user.email);
      await expect(main).toContainText('RUNNING');
    },
  );

  test(
    'Admin can view the pending sessions of a resource group',
    {
      tag: ['@scenario', '@sc:admin-session.list-pending'],
      annotation: [ROUTE],
    },
    async ({ page, request, cleanup }) => {
      const sessions = await pendingSessions(cleanup, 'alp');
      await loginAsAdmin(page, request);
      await openPending(page);

      await expect(
        page.getByText(
          'Showing pending sessions for the selected resource group only.',
        ),
      ).toBeVisible();
      for (const session of sessions) {
        await expect(rowOf(page, session.name)).toContainText('PENDING');
      }
    },
  );

  test(
    'Admin can change the priority of several pending sessions at once',
    {
      tag: ['@scenario', '@sc:admin-session.change-priority'],
      annotation: [ROUTE],
    },
    async ({ page, request, cleanup }) => {
      const sessions = await pendingSessions(cleanup, 'acp');
      await loginAsAdmin(page, request);
      await openPending(page);

      for (const session of sessions) {
        await rowOf(page, session.name).getByRole('checkbox').click();
      }
      await expect(page.getByText('2 selected')).toBeVisible();
      await page.locator('button:has(svg.lucide-settings)').first().click();
      const dialog = page.getByRole('dialog', { name: 'Session Settings' });
      await dialog.getByRole('textbox', { name: 'Keep as is' }).click();
      await dialog.getByRole('spinbutton', { name: 'Tier' }).fill('7');
      await dialog.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(dialog).toBeHidden();

      for (const session of sessions) {
        await expect.poll(() => tierOf(session.entityId)).toBe(7);
        await expect(
          rowOf(page, session.name).getByRole('cell', {
            name: '7',
            exact: true,
          }),
        ).toBeVisible();
      }
    },
  );

  test(
    "Admin can terminate another user's session",
    {
      tag: ['@scenario', '@sc:admin-session.terminate'],
      annotation: [ROUTE],
    },
    async ({ page, request, cleanup }) => {
      const { session } = await prepare(cleanup, 'atm');
      await loginAsAdmin(page, request);
      await navigateTo(
        page,
        listUrl('admin/session', {
          filter: { name: { equals: session.name } },
        }),
      );

      const row = rowOf(page, session.name);
      await row.getByRole('checkbox').click();
      await page
        .getByRole('button', { name: 'Terminate Session', exact: true })
        .last()
        .click();
      await page
        .getByRole('dialog', { name: 'Terminate Session' })
        .getByRole('button', { name: 'Terminate', exact: true })
        .click();

      await expect
        .poll(() => sessionState(session.entityId), { timeout: 60_000 })
        .toBe('TERMINATED');
      await page.getByRole('button', { name: 'Refresh', exact: true }).click();
      await expect(row).toHaveCount(0);
      await page.getByRole('radio', { name: 'Finished' }).click();
      await expect(row).toContainText('TERMINATED');
    },
  );
});
