// spec: e2e/.agent-output/test-plan-start-dashboard.md
// scenarios: 10 (Agent Stats Widget), 11 (Recently Created Sessions Widget), and the
// admin dashboard entry. Split from e2e/project/dashboard/dashboard.spec.ts.
import { WIDGET_TIMEOUT, waitForGraphQL } from '../../utils/dashboard-util';
import { loginAsAdmin, webServerEndpoint } from '../../utils/test-util';
import { test, expect, request, type Page } from '@playwright/test';

test.describe(
  'Dashboard Page',
  { tag: ['@regression', '@dashboard', '@functional'] },
  () => {
    // -----------------------------------------------------------------------
    // Admin dashboard entry (legacy URL, sidebar) and the Agent Stats widget
    // -----------------------------------------------------------------------
    test.describe(
      'Admin Dashboard Entry and Agent Stats Widget',
      { tag: ['@requires-manager-v25.15'] },
      () => {
        test('Admin can reach the admin dashboard and use the Agent Stats widget', async ({
          page,
          request,
        }) => {
          // The superadmin intro tour (AdminViewSwitchTour) otherwise covers the page.
          await page.addInitScript(() => {
            for (const tour of [
              'back_to_user_view',
              'back_to_admin_settings',
            ]) {
              localStorage.setItem(
                `backendaiwebui.settings.user.has_opened_tour_${tour}`,
                'true',
              );
            }
          });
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
        });
      },
    );

    // -----------------------------------------------------------------------
    // Session Launches and Recently Created Sessions widgets (superadmin)
    // -----------------------------------------------------------------------
    test.describe('Session Launches and Recently Created Sessions Widgets', () => {
      // A superadmin board shows Session Launches by default, so it is shown if
      // hidden and left shown: hiding it again would race a concurrent run.
      const showSessionLaunches = async (page: Page) => {
        const dashboardBar = page.getByTestId('dashboard-filter-bar');
        await dashboardBar.getByRole('button', { name: 'Edit' }).click();
        const checkbox = page.getByRole('checkbox', {
          name: 'Session Launches',
          exact: true,
        });
        await expect(checkbox).toBeVisible({ timeout: WIDGET_TIMEOUT });
        if (!(await checkbox.isChecked())) {
          // The board write is debounced; wait for the one that adds the card.
          const saved = waitForGraphQL(
            page,
            'useAppConfigMyUpsertMutation',
            (variables) =>
              /\\?"key\\?":\\?"sessionLaunches\\?"/.test(
                JSON.stringify(variables),
              ),
            10_000,
          );
          try {
            await checkbox.click();
            await dashboardBar.getByRole('button', { name: 'Close' }).click();
          } catch (error) {
            await saved.catch(() => {});
            throw error;
          }
          await saved;
        } else {
          await dashboardBar.getByRole('button', { name: 'Close' }).click();
        }
      };
      // Recently Created Sessions is hidden on a new superadmin board, so it is
      // shown for the test and hidden again when it was not there before.
      let addedRecentSessions = false;
      const setRecentSessionsShown = async (page: Page, shown: boolean) => {
        const dashboardBar = page.getByTestId('dashboard-filter-bar');
        await dashboardBar.getByRole('button', { name: 'Edit' }).click();
        const checkbox = page.getByRole('checkbox', {
          name: 'Recently Created Sessions',
          exact: true,
        });
        await expect(checkbox).toBeVisible({ timeout: WIDGET_TIMEOUT });
        const wasShown = await checkbox.isChecked();
        if (wasShown !== shown) await checkbox.click();
        await dashboardBar.getByRole('button', { name: 'Close' }).click();
        return wasShown;
      };

      test.afterEach(async ({ page }) => {
        if (addedRecentSessions) await setRecentSessionsShown(page, false);
        addedRecentSessions = false;
      });

      test('Admin can view the Session Launches and Recently Created Sessions cards on the superadmin dashboard', async ({
        page,
        request,
      }) => {
        await loginAsAdmin(page, request, { path: 'admin/dashboard' });

        await test.step('Session Launches shows the launch outcomes and queue waits', async () => {
          await showSessionLaunches(page);
          // Scroll: a saved board puts the card last.
          const widget = page.locator('.uic-board-item').filter({
            has: page.getByText('Session Launches', { exact: true }),
          });
          await widget.scrollIntoViewIfNeeded({ timeout: WIDGET_TIMEOUT });
          await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });
          for (const label of [
            'Started',
            'Cancelled',
            'Error',
            'Pending',
            'Mean queue wait (scheduled)',
            'Median queue wait (scheduled)',
          ]) {
            await expect(widget.getByText(label, { exact: true })).toBeVisible({
              timeout: WIDGET_TIMEOUT,
            });
          }
        });

        const recentWidget = page
          .locator('.uic-board-item')
          .filter({ hasText: 'Recently Created Sessions' });
        await test.step('Recently Created Sessions lists sessions', async () => {
          addedRecentSessions = !(await setRecentSessionsShown(page, true));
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
      });
    });

    // -----------------------------------------------------------------------
    // Resource Allocation by Project Widget (superadmin only)
    // -----------------------------------------------------------------------
    test.describe(
      'Resource Allocation by Project Widget',
      { tag: ['@requires-manager-v26.9'] },
      () => {
        const CARD_TITLE = 'Resource Allocation by Project';
        const CARD_KEY = 'projectAllocations';
        // Whether a board write puts the card on the admin page's active board.
        const writeShowsCard = (value: unknown): boolean | undefined => {
          if (typeof value === 'string') {
            try {
              return writeShowsCard(JSON.parse(value));
            } catch {
              return undefined;
            }
          }
          if (!value || typeof value !== 'object') return undefined;
          const page = (value as any).dashboard?.admin;
          if (page && Array.isArray(page.boards)) {
            const board =
              page.boards.find((b: any) => b.id === page.active) ??
              page.boards[0];
            return (board?.panels ?? []).some((p: any) => p.key === CARD_KEY);
          }
          for (const child of Object.values(value)) {
            const shows = writeShowsCard(child);
            if (shows !== undefined) return shows;
          }
          return undefined;
        };
        // The card is hidden on a new superadmin board, so the test adds it from
        // the edit sider (personal userConfig) and hides it again afterwards.
        let addedCard = false;
        const setCardShown = async (page: Page, shown: boolean) => {
          const dashboardBar = page.getByTestId('dashboard-filter-bar');
          await dashboardBar.getByRole('button', { name: 'Edit' }).click();
          const checkbox = page.getByRole('checkbox', {
            name: CARD_TITLE,
            exact: true,
          });
          await expect(checkbox).toBeVisible({ timeout: WIDGET_TIMEOUT });
          const wasShown = await checkbox.isChecked();
          // Wait for the board write so the afterEach restore is not lost.
          const saved =
            wasShown !== shown
              ? waitForGraphQL(
                  page,
                  'useAppConfigMyUpsertMutation',
                  (variables) => writeShowsCard(variables) === shown,
                  10_000,
                ).catch((error: Error) => {
                  if (error.name !== 'TimeoutError') throw error;
                })
              : undefined;
          try {
            if (wasShown !== shown) await checkbox.click();
            await dashboardBar.getByRole('button', { name: 'Close' }).click();
          } finally {
            await saved;
          }
          return wasShown;
        };

        test.beforeEach(async ({ page, request }) => {
          await loginAsAdmin(page, request, { path: 'admin/dashboard' });
        });

        test.afterEach(async ({ page }) => {
          if (addedCard) await setCardShown(page, false);
          addedCard = false;
        });

        test('Admin can add the Resource Allocation by Project card and see each project used against its limit', async ({
          page,
        }) => {
          // 1. Add the card from the edit sider
          addedCard = !(await setCardShown(page, true));

          // 2. Locate the card (scroll: a saved board may put it last)
          const widget = page.locator('.uic-board-item').filter({
            has: page.getByRole('heading', { name: CARD_TITLE, exact: true }),
          });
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
        });
      },
    );

    // -----------------------------------------------------------------------
    // Audit Log: Top Failure Causes Widget
    // -----------------------------------------------------------------------
    // The card reads adminAuditLogsV2 (manager 26.3.0).
    test.describe(
      'Audit Log Top Failure Causes Widget',
      { tag: ['@requires-manager-v26.3'] },
      () => {
        const CARD_TITLE = 'Audit Log: Top Failure Causes';
        const CARD_KEY = 'topFailureCauses';
        // Whether a board write puts the card on the admin page's active board.
        const writeShowsCard = (value: unknown): boolean | undefined => {
          if (typeof value === 'string') {
            try {
              return writeShowsCard(JSON.parse(value));
            } catch {
              return undefined;
            }
          }
          if (!value || typeof value !== 'object') return undefined;
          const page = (value as any).dashboard?.admin;
          if (page && Array.isArray(page.boards)) {
            const board =
              page.boards.find((b: any) => b.id === page.active) ??
              page.boards[0];
            return (board?.panels ?? []).some((p: any) => p.key === CARD_KEY);
          }
          for (const child of Object.values(value)) {
            const shows = writeShowsCard(child);
            if (shows !== undefined) return shows;
          }
          return undefined;
        };
        // A stored board may hide the card, so each test shows it from the
        // edit sider (personal userConfig) and hides it again afterwards.
        let addedCard = false;
        const setCardShown = async (page: Page, shown: boolean) => {
          const dashboardBar = page.getByTestId('dashboard-filter-bar');
          await dashboardBar.getByRole('button', { name: 'Edit' }).click();
          const checkbox = page.getByRole('checkbox', {
            name: CARD_TITLE,
            exact: true,
          });
          await expect(checkbox).toBeVisible({ timeout: WIDGET_TIMEOUT });
          const wasShown = await checkbox.isChecked();
          // Wait for the board write so the afterEach restore is not lost.
          const saved =
            wasShown !== shown
              ? waitForGraphQL(
                  page,
                  'useAppConfigMyUpsertMutation',
                  (variables) => writeShowsCard(variables) === shown,
                  10_000,
                ).catch((error: Error) => {
                  if (error.name !== 'TimeoutError') throw error;
                })
              : undefined;
          try {
            if (wasShown !== shown) await checkbox.click();
            await dashboardBar.getByRole('button', { name: 'Close' }).click();
          } finally {
            await saved;
          }
          return wasShown;
        };
        const failureCausesWidget = (page: Page) =>
          page.locator('.uic-board-item').filter({
            has: page.getByRole('heading', { name: CARD_TITLE, exact: true }),
          });
        // A login with an unknown account is recorded as a failed `authorize`
        // ("Log in") entry, so the card always has a cause to show.
        const FAILED_LOGIN_REASON =
          'Credential/signature mismatch. (User credential mismatch.)';
        const recordFailedLogin = async () => {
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
        };
        const failedLoginRow = (page: Page) =>
          failureCausesWidget(page)
            .getByRole('row')
            .filter({ has: page.getByRole('button', { name: 'Log in' }) })
            .filter({ hasText: FAILED_LOGIN_REASON });

        test.beforeEach(async ({ page, request }) => {
          await recordFailedLogin();
          await loginAsAdmin(page, request, { path: 'admin/dashboard' });
          addedCard = !(await setCardShown(page, true));
        });

        test.afterEach(async ({ page }) => {
          if (addedCard) await setCardShown(page, false);
        });

        test('Admin can see the Audit Log Top Failure Causes card and open the failed entries of an action', async ({
          page,
        }) => {
          const widget = failureCausesWidget(page);
          const row = failedLoginRow(page);
          await test.step('the card lists the recorded failed login', async () => {
            await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });
            const table = widget.getByRole('table');
            await expect(table).toBeVisible({ timeout: WIDGET_TIMEOUT });
            for (const column of ['Action', 'Reason', 'Count', 'Share']) {
              await expect(
                table.getByRole('columnheader', { name: column, exact: true }),
              ).toBeVisible();
            }
            await expect(row).toBeVisible({ timeout: WIDGET_TIMEOUT });
          });

          await test.step('the failure cause opens and closes its failed entries', async () => {
            await row.getByRole('button', { name: 'Log in' }).click();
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
        });
      },
    );
  },
);
