// Scenario tests of the Project session feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import {
  type Cleanup,
  createProjectWithAdmin,
  createSession,
  createUser,
  joinProject,
  listUrl,
  NO_ROOM,
  sessionState,
  signIn,
  waitForSessionState,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

/** A project with an admin, and a running session of another member. */
const prepare = async (cleanup: Cleanup, label: string) => {
  const { admin, project } = await createProjectWithAdmin(cleanup, label);
  const member = await createUser(cleanup, `${label}-m`);
  await joinProject(project.entityId, [member.entityId]);
  const session = await createSession(cleanup, project.entityId, label, {
    userId: member.entityId,
  });
  await waitForSessionState(session.entityId, 'RUNNING');
  return { admin, project, member, session };
};

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const sessionList = (page: Page, project: string, name: string) =>
  navigateTo(
    page,
    listUrl(`project/${project}/admin/session`, {
      filter: { name: { equals: name } },
    }),
  );

test.describe(
  'Project session scenarios',
  { tag: ['@project-session'] },
  () => {
    test(
      "A project admin can find another member's session and view its detail",
      {
        tag: ['@scenario', '@sc:project-session.view-detail'],
        annotation: [
          { type: 'route', description: '/project/:projectName/admin/session' },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, member, session } = await prepare(
          cleanup,
          'psd',
        );
        // A second session of the project, which the filter must hide.
        const other = await createSession(cleanup, project.entityId, 'other', {
          userId: member.entityId,
          resources: NO_ROOM,
        });
        await signIn(page, request, admin);
        await navigateTo(page, `project/${project.name}/admin/session`);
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
        const row = rowOf(page, session.name);
        await expect(rowOf(page, other.name)).toHaveCount(0);
        await expect(row).toContainText(member.email);
        await row.getByText(member.email).click();

        const drawer = page.getByRole('dialog', { name: 'Session Info' });
        await expect(drawer).toContainText(session.name);
        await expect(drawer).toContainText(member.email);
        await expect(drawer).toContainText(
          'This session was created by another user.',
        );
      },
    );

    test(
      'A project admin can view the page of a project session',
      {
        tag: ['@scenario', '@sc:project-session.view-page'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/session/:sessionId',
          },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, member, session } = await prepare(
          cleanup,
          'psp',
        );
        await signIn(page, request, admin);
        await navigateTo(
          page,
          `project/${project.name}/admin/session/${session.entityId}`,
        );

        const main = page.getByRole('main');
        await expect(
          main.getByRole('heading', { name: session.name }),
        ).toBeVisible();
        await expect(main).toContainText(member.email);
        await expect(main).toContainText('RUNNING');
      },
    );

    test(
      "A project admin can terminate another member's session",
      {
        tag: ['@scenario', '@sc:project-session.terminate'],
        annotation: [
          { type: 'route', description: '/project/:projectName/admin/session' },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, session } = await prepare(cleanup, 'pst');
        await signIn(page, request, admin);
        await sessionList(page, project.name, session.name);

        const row = rowOf(page, session.name);
        await row.hover();
        await row
          .getByRole('button', { name: 'Terminate Session', exact: true })
          .click();
        await page
          .getByRole('dialog', { name: 'Terminate Session' })
          .getByRole('button', { name: 'Terminate', exact: true })
          .click();

        await expect
          .poll(() => sessionState(session.entityId), { timeout: 60_000 })
          .toBe('TERMINATED');
        await page
          .getByRole('button', { name: 'Refresh', exact: true })
          .click();
        await expect(row).toHaveCount(0);
        await page.getByRole('radio', { name: 'Finished' }).click();
        await expect(row).toContainText('TERMINATED');
      },
    );
  },
);
