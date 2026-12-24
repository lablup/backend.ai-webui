// spec: e2e/.agent-output/test-plan-start-dashboard.md
// scenarios: 10 (Agent Stats Widget), 11 (Recently Created Sessions Widget), and the
// admin dashboard entry. Split from e2e/project/dashboard/dashboard.spec.ts.
// The admin dashboard boots slowly, so one test walks every card it can share.
import { WIDGET_TIMEOUT, waitForGraphQL } from '../../utils/dashboard-util';
import { loginAsAdmin, webServerEndpoint } from '../../utils/test-util';
import { test, expect, request, type Page } from '@playwright/test';

type Card = { title: string; key: string };
const SESSION_LAUNCHES: Card = {
  title: 'Session Launches',
  key: 'sessionLaunches',
};
const RECENT_SESSIONS: Card = {
  title: 'Recently Created Sessions',
  key: 'recentlyCreatedSession',
};
const TOP_FAILURE_CAUSES: Card = {
  title: 'Audit Log: Top Failure Causes',
  key: 'topFailureCauses',
};
const PROJECT_ALLOCATIONS: Card = {
  title: 'Resource Allocation by Project',
  key: 'projectAllocations',
};

// Whether a board write puts the card `key` on the admin page's active board.
function writeShowsCard(value: unknown, key: string): boolean | undefined {
  if (typeof value === 'string') {
    try {
      return writeShowsCard(JSON.parse(value), key);
    } catch {
      return undefined;
    }
  }
  if (!value || typeof value !== 'object') return undefined;
  const page = (value as any).dashboard?.admin;
  if (page && Array.isArray(page.boards)) {
    const board =
      page.boards.find((b: any) => b.id === page.active) ?? page.boards[0];
    return (board?.panels ?? []).some((p: any) => p.key === key);
  }
  for (const child of Object.values(value)) {
    const shows = writeShowsCard(child, key);
    if (shows !== undefined) return shows;
  }
  return undefined;
}

/**
 * Shows or hides `cards` from the edit sider (personal userConfig) in one
 * board write, and returns the cards it toggled so a test can undo them.
 */
async function setCardsShown(
  page: Page,
  cards: Array<Card>,
  shown: boolean,
): Promise<Array<Card>> {
  const dashboardBar = page.getByTestId('dashboard-filter-bar');
  await dashboardBar.getByRole('button', { name: 'Edit' }).click();
  const checkboxOf = (card: Card) =>
    page.getByRole('checkbox', { name: card.title, exact: true });
  const toggled: Array<Card> = [];
  for (const card of cards) {
    await expect(checkboxOf(card)).toBeVisible({ timeout: WIDGET_TIMEOUT });
    if ((await checkboxOf(card).isChecked()) !== shown) toggled.push(card);
  }
  // The board write is debounced; wait for it so a restore is not lost.
  const saved =
    toggled.length > 0
      ? waitForGraphQL(
          page,
          'useAppConfigMyUpsertMutation',
          (variables) =>
            toggled.every(
              (card) => writeShowsCard(variables, card.key) === shown,
            ),
          10_000,
        ).catch((error: Error) => {
          if (error.name !== 'TimeoutError') throw error;
        })
      : undefined;
  try {
    for (const card of toggled) await checkboxOf(card).click();
    await dashboardBar.getByRole('button', { name: 'Close' }).click();
  } finally {
    await saved;
  }
  return toggled;
}

const boardItem = (page: Page, title: string) =>
  page.locator('.uic-board-item').filter({
    has: page.getByRole('heading', { name: title, exact: true }),
  });

// A login with an unknown account is recorded as a failed `authorize`
// ("Log in") entry, so the failure-causes card always has a cause to show.
const FAILED_LOGIN_REASON =
  'Credential/signature mismatch. (User credential mismatch.)';
async function recordFailedLogin() {
  const api = await request.newContext({ baseURL: webServerEndpoint });
  try {
    const res = await api.post('/server/login', {
      data: {
        username: `e2e-no-such-user-${Date.now()}@lablup.com`,
        password: 'e2e-wrong-password',
      },
    });
    expect(res.status()).toBe(401);
  } finally {
    await api.dispose();
  }
}

test.describe(
  'Dashboard Page',
  { tag: ['@regression', '@dashboard', '@functional'] },
  () => {
    // Cards this test showed, hidden again afterwards; Session Launches is a
    // superadmin default and stays shown, since hiding it races other runs.
    let addedCards: Array<Card> = [];
    test.afterEach(async ({ page }) => {
      const cards = addedCards.splice(0);
      if (cards.length > 0) await setCardsShown(page, cards, false);
    });

    test(
      'Admin can reach the admin dashboard and use its Agent Stats, Session Launches, Recently Created Sessions and Audit Log cards',
      { tag: ['@requires-manager-v26.3'] },
      async ({ page, request }) => {
        test.setTimeout(240_000);
        // The superadmin intro tour (AdminViewSwitchTour) otherwise covers the page.
        await page.addInitScript(() => {
          for (const tour of ['back_to_user_view', 'back_to_admin_settings']) {
            localStorage.setItem(
              `backendaiwebui.settings.user.has_opened_tour_${tour}`,
              'true',
            );
          }
        });
        await recordFailedLogin();
        const widget = page
          .locator('.uic-board-item')
          .filter({ hasText: 'Agent Statistics' });
        const sideNav = page.getByRole('navigation', {
          name: 'Side navigation',
        });

        await test.step('the legacy admin dashboard URL redirects to the admin dashboard', async () => {
          await loginAsAdmin(page, request, { path: 'admin-dashboard' });
          await expect(page).toHaveURL(/\/admin\/dashboard\/?$/, {
            timeout: WIDGET_TIMEOUT,
          });
          await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });
        });

        await test.step('the admin sidebar Dashboard entry opens the admin dashboard', async () => {
          await sideNav
            .getByRole('link', { name: 'Users', exact: true })
            .click();
          await expect(page).toHaveURL(/\/admin\/users/);
          await sideNav
            .getByRole('link', { name: 'Dashboard', exact: true })
            .click();
          await expect(page).toHaveURL(/\/admin\/dashboard\/?$/);
          await expect(page.getByTestId('dashboard-filter-bar')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
          await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });
        });

        await test.step('the Used/Free toggle switches the Agent Stats view', async () => {
          // `AgentStats.tsx` renders Astryx `SegmentedControl` (`role="radiogroup"`).
          const segmentedControl = widget.getByRole('radiogroup', {
            name: 'Used/Free',
          });
          await expect(segmentedControl).toBeVisible();
          await segmentedControl.getByRole('radio', { name: 'Free' }).click();
          await expect(
            segmentedControl.getByRole('radio', { name: 'Free' }),
          ).toBeChecked();
          await segmentedControl.getByRole('radio', { name: 'Used' }).click();
          await expect(
            segmentedControl.getByRole('radio', { name: 'Used' }),
          ).toBeChecked();
        });

        await test.step('the Agent Stats widget keeps rendering after the dashboard Refresh', async () => {
          // Cards have no refresh of their own.
          await page
            .getByTestId('dashboard-filter-bar')
            .getByRole('button', { name: 'Refresh', exact: true })
            .click();
          await expect(widget).toBeVisible();
        });

        const toggled = await setCardsShown(
          page,
          [SESSION_LAUNCHES, RECENT_SESSIONS, TOP_FAILURE_CAUSES],
          true,
        );
        addedCards = toggled.filter((card) => card !== SESSION_LAUNCHES);

        await test.step('Session Launches shows the launch outcomes and queue waits', async () => {
          // Scroll: a saved board puts the card last.
          const launches = page.locator('.uic-board-item').filter({
            has: page.getByText(SESSION_LAUNCHES.title, { exact: true }),
          });
          await launches.scrollIntoViewIfNeeded({ timeout: WIDGET_TIMEOUT });
          await expect(launches).toBeVisible({ timeout: WIDGET_TIMEOUT });
          for (const label of [
            'Started',
            'Cancelled',
            'Error',
            'Pending',
            'Mean queue wait (scheduled)',
            'Median queue wait (scheduled)',
          ]) {
            await expect(
              launches.getByText(label, { exact: true }),
            ).toBeVisible({ timeout: WIDGET_TIMEOUT });
          }
        });

        const recentWidget = page
          .locator('.uic-board-item')
          .filter({ hasText: RECENT_SESSIONS.title });
        await test.step('Recently Created Sessions lists sessions', async () => {
          await expect(recentWidget).toBeVisible({ timeout: WIDGET_TIMEOUT });
          // A card shown from the sider fetches its sessions only then.
          await expect(recentWidget.getByRole('table')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
        });

        await test.step('Recently Created Sessions keeps rendering after the dashboard Refresh', async () => {
          await page
            .getByTestId('dashboard-filter-bar')
            .getByRole('button', { name: 'Refresh', exact: true })
            .click();
          await expect(recentWidget.getByRole('table')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
        });

        const failureCauses = boardItem(page, TOP_FAILURE_CAUSES.title);
        const failedLoginRow = failureCauses
          .getByRole('row')
          .filter({ has: page.getByRole('button', { name: 'Log in' }) })
          .filter({ hasText: FAILED_LOGIN_REASON });
        await test.step('the Audit Log Top Failure Causes card lists the recorded failed login', async () => {
          await failureCauses.scrollIntoViewIfNeeded({
            timeout: WIDGET_TIMEOUT,
          });
          await expect(failureCauses).toBeVisible({ timeout: WIDGET_TIMEOUT });
          const table = failureCauses.getByRole('table');
          await expect(table).toBeVisible({ timeout: WIDGET_TIMEOUT });
          for (const column of ['Action', 'Reason', 'Count', 'Share']) {
            await expect(
              table.getByRole('columnheader', { name: column, exact: true }),
            ).toBeVisible();
          }
          await expect(failedLoginRow).toBeVisible({ timeout: WIDGET_TIMEOUT });
        });

        await test.step('the failure cause opens and closes its failed entries', async () => {
          await failedLoginRow.getByRole('button', { name: 'Log in' }).click();
          const modal = page.getByRole('dialog', {
            name: 'Failed entries: Log in',
          });
          await expect(modal).toBeVisible();
          await expect(
            modal
              .getByRole('row')
              .filter({ hasText: FAILED_LOGIN_REASON })
              .first(),
          ).toBeVisible({ timeout: WIDGET_TIMEOUT });
          await modal.getByRole('button', { name: 'Close' }).click();
          await expect(modal).toBeHidden();
        });
      },
    );

    // -----------------------------------------------------------------------
    // Resource Allocation by Project Widget (superadmin only)
    // -----------------------------------------------------------------------
    test(
      'Admin can add the Resource Allocation by Project card and see each project used against its limit',
      { tag: ['@requires-manager-v26.9'] },
      async ({ page, request }) => {
        await loginAsAdmin(page, request, { path: 'admin/dashboard' });
        // 1. Add the card from the edit sider
        addedCards = await setCardsShown(page, [PROJECT_ALLOCATIONS], true);

        // 2. Locate the card (scroll: a saved board may put it last)
        const widget = boardItem(page, PROJECT_ALLOCATIONS.title);
        await widget.scrollIntoViewIfNeeded({ timeout: WIDGET_TIMEOUT });
        await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });

        // 3. Verify the Project / CPU / RAM columns
        const table = widget.getByRole('table');
        await expect(table).toBeVisible({ timeout: WIDGET_TIMEOUT });
        for (const column of ['Project', 'CPU', 'RAM']) {
          await expect(
            table.getByRole('columnheader', { name: column, exact: true }),
          ).toBeVisible();
        }

        // 4. Verify a project row shows "used / limit" (or "used / Unlimited")
        // in both its CPU and memory cells
        const usedOverLimit = /\S+ \/ (Unlimited|\S+)/;
        const firstRow = table
          .getByRole('row')
          .filter({ has: page.getByRole('cell') })
          .first();
        await expect(firstRow).toBeVisible({ timeout: WIDGET_TIMEOUT });
        await expect(firstRow.getByRole('cell').first()).not.toBeEmpty();
        await expect(firstRow.getByRole('cell').nth(1)).toContainText(
          usedOverLimit,
          { timeout: WIDGET_TIMEOUT },
        );
        await expect(firstRow.getByRole('cell').nth(2)).toContainText(
          usedOverLimit,
          { timeout: WIDGET_TIMEOUT },
        );
      },
    );
  },
);
