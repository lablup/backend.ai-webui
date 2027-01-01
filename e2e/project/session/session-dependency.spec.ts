// spec: Session Dependency E2E Tests
// The launcher has no dependency input, so the sessions are made through the
// API and the tests check how the pages show the dependency.
import { createAccount, signIn } from '../../utils/scenario-account';
import { test } from '../../utils/scenario-api';
import {
  createProject,
  createSession,
  joinProject,
  NO_ROOM,
  sessionState,
  type Cleanup,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import {
  expect,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test';

/**
 * A new account in a project of its own, so its table settings and sessions are
 * touched by no other test. Removed with the project when the test ends.
 */
async function createOwner(cleanup: Cleanup) {
  const project = await createProject(cleanup, 'depend');
  const account = await createAccount(cleanup);
  await joinProject(project.entityId, [account.userId]);
  return { account, project };
}

/** A session and another that waits for it; with `NO_ROOM` both stay pending. */
async function createDependentPair(
  cleanup: Cleanup,
  { account, project }: Awaited<ReturnType<typeof createOwner>>,
  first: Record<string, unknown> = {},
  second: Record<string, unknown> = {},
) {
  const target = await createSession(cleanup, project.entityId, 'target', {
    userId: account.userId,
    ...first,
  });
  const dependent = await createSession(
    cleanup,
    project.entityId,
    'dependent',
    {
      userId: account.userId,
      dependencies: [target.entityId],
      ...second,
    },
  );
  return { target, dependent };
}

async function openSessions(
  page: Page,
  request: APIRequestContext,
  { account, project }: Awaited<ReturnType<typeof createOwner>>,
) {
  await signIn(page, request, account);
  await navigateTo(page, `project/${project.name}/session`);
}

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

/** Shows or hides the Dependencies column from the table settings. */
async function toggleDependencies(page: Page, shown: boolean) {
  await page.getByRole('button', { name: 'Table Settings' }).click();
  const modal = page.getByRole('dialog').filter({ hasText: 'Table Settings' });
  await modal.getByRole('checkbox', { name: /Dependencies/ }).setChecked(shown);
  await modal.getByRole('button', { name: 'Apply' }).click();
  await expect(modal).toBeHidden();
}

/** The link to `name` in the detail's "Depends on" field. */
const dependsOnLink = (detail: Locator, name: string) =>
  detail
    .getByRole('term')
    .filter({ hasText: /^Depends on$/ })
    .locator('xpath=following-sibling::dd[1]')
    .getByRole('link', { name, exact: true });

const detailOf = async (page: Page, name: string) => {
  await rowOf(page, name).press('Enter');
  const detail = page.getByRole('dialog', { name: /Session Info/ });
  await expect(detail).toContainText(name);
  return detail;
};

test.describe(
  'Session Dependency via API',
  { tag: ['@critical', '@session', '@functional', '@requires-session'] },
  () => {
    // The v2 server does not hold a dependent session back yet (BAI-3999);
    // remove fixme when that fix is merged. Needs an agent that runs sessions.
    test.fixme(
      'A dependent session starts after the session it depends on ends',
      {
        annotation: {
          type: 'fixme',
          description:
            'The v2 server does not wait for dependencies (BAI-3999).',
        },
      },
      async ({ page, request, cleanup }) => {
        test.setTimeout(600_000);
        const owner = await createOwner(cleanup);
        const { target, dependent } = await createDependentPair(
          cleanup,
          owner,
          {
            sessionType: 'BATCH',
            batch: { startupCommand: 'sleep 10' },
          },
        );
        const waitFor = (id: string, state: string, timeout: number) =>
          expect.poll(() => sessionState(id), { timeout }).toBe(state);

        await waitFor(target.entityId, 'RUNNING', 180_000);
        expect(await sessionState(dependent.entityId)).toBe('PENDING');
        await waitFor(target.entityId, 'TERMINATED', 120_000);
        await waitFor(dependent.entityId, 'RUNNING', 180_000);

        await openSessions(page, request, owner);
        const detail = await detailOf(page, dependent.name);
        await expect(dependsOnLink(detail, target.name)).toBeVisible();
      },
    );
  },
);

test.describe(
  'Session Detail - Dependency Display',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    test('Session detail drawer renders correctly and can show dependency info', async ({
      page,
      request,
      cleanup,
    }) => {
      const owner = await createOwner(cleanup);
      const { target, dependent } = await createDependentPair(
        cleanup,
        owner,
        { resources: NO_ROOM },
        { resources: NO_ROOM },
      );
      await openSessions(page, request, owner);

      const detail = await detailOf(page, dependent.name);
      await expect(detail.getByText('Cluster Mode')).toBeVisible();

      await expect(dependsOnLink(detail, target.name)).toHaveAttribute(
        'href',
        new RegExp(`sessionDetail=${target.entityId}`),
      );
    });

    // Screen defect: opened from the list within 60s of the session's creation,
    // the drawer keeps showing it after the URL moves to another session.
    test.fixme(
      'The Depends on link opens that session in the drawer',
      {
        annotation: {
          type: 'fixme',
          description:
            'The drawer reuses the list row data, so it does not change session.',
        },
      },
      async ({ page, request, cleanup }) => {
        const owner = await createOwner(cleanup);
        const { target, dependent } = await createDependentPair(
          cleanup,
          owner,
          { resources: NO_ROOM },
          { resources: NO_ROOM },
        );
        await openSessions(page, request, owner);

        const detail = await detailOf(page, dependent.name);
        await dependsOnLink(detail, target.name).click();
        await expect(
          page.getByRole('dialog', { name: /Session Info/ }),
        ).toContainText(target.entityId);
      },
    );
  },
);

test.describe(
  'Session List - Dependencies Column',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    test('Dependencies column can be enabled via table settings', async ({
      page,
      request,
      cleanup,
    }) => {
      const owner = await createOwner(cleanup);
      const { target, dependent } = await createDependentPair(
        cleanup,
        owner,
        { resources: NO_ROOM },
        { resources: NO_ROOM },
      );
      await openSessions(page, request, owner);
      await expect(rowOf(page, dependent.name)).toBeVisible();

      // Hidden by default.
      const header = page.getByRole('columnheader', { name: 'Dependencies' });
      await expect(header).toHaveCount(0);

      await toggleDependencies(page, true);
      await expect(header).toBeVisible();
      await expect(rowOf(page, dependent.name)).toContainText(
        `→ ${target.name}`,
      );

      await toggleDependencies(page, false);
      await expect(header).toHaveCount(0);
    });
  },
);
