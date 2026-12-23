// spec: e2e/.agent-output/test-plan-start-dashboard.md
// scenarios: 6 (Widget Rendering), 7 (Session Count Widget), 8 (My Resources Widget),
//            9 (My Activity Widget, replaces My Resources in Resource Group),
//            9b (Card Header Time Range, #10915),
//            12 (Board Layout), plus the custom panel add flow.
// The member dashboard reads only the viewer's own data (#10584). The superadmin
// dashboard is in e2e/admin/dashboard/, the project admin one in e2e/project-admin/dashboard/.
import { WIDGET_TIMEOUT, setFailuresOnly } from '../../utils/dashboard-util';
import { loginAsAdmin, loginAsUser } from '../../utils/test-util';
import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * Serves `userConfig` with `edit` applied, so a test sees a board or a session
 * history without writing the shared account's config on the server. Install
 * it before the login, which boots the app.
 */
async function mockUserConfig(
  page: Page,
  edit: (config: Record<string, unknown>) => Record<string, unknown>,
) {
  await page.route('**/admin/gql', async (route) => {
    const request = route.request();
    let body: { query?: string } = {};
    try {
      body = JSON.parse(request.postData() ?? '{}');
    } catch {
      // not a GraphQL JSON body
    }
    // `userConfig` comes only from the sign-in query, sent on every app boot.
    const isUserConfigQuery =
      request.method() === 'POST' &&
      /query\s+loginSessionAuthMyUserQuery\b/.test(body.query ?? '');
    if (!isUserConfigQuery) {
      await route.fallback();
      return;
    }
    const response = await route.fetch();
    const json = await response.json();
    const configs: Array<{ configName: string; config: any }> =
      json?.data?.myAppConfigs ?? [];
    const current = configs.find((c) => c.configName === 'userConfig');
    const next = {
      configName: 'userConfig',
      config: edit(current?.config ?? {}),
    };
    json.data = {
      ...json.data,
      myAppConfigs: current
        ? configs.map((c) => (c === current ? { ...c, ...next } : c))
        : [...configs, next],
    };
    await route.fulfill({ response, json });
  });
}

/**
 * Answers the `userConfig` writes in the browser, so a board edit never
 * overwrites the shared account's whole document while other specs write it.
 */
async function mockUserConfigWrites(page: Page) {
  await page.route('**/admin/gql', async (route) => {
    const body = route.request().postData() ?? '';
    if (!body.includes('mutation useAppConfigMyUpsertMutation')) {
      await route.fallback();
      return;
    }
    const { variables } = JSON.parse(body);
    await route.fulfill({
      json: {
        data: {
          myAtomicBulkUpsertAppConfigFragments: {
            items: variables.input.items.map(
              (item: { configName: string; config: unknown }) => ({
                id: `e2e-mocked-${item.configName}`,
                ...item,
              }),
            ),
          },
        },
      },
    });
  });
}

async function deletePanel(page: Page, panelTitle: string) {
  await page
    .getByText(panelTitle, { exact: true })
    // The board item renders the title first; the sider row comes last.
    .last()
    .locator('xpath=ancestor::*[.//button[@aria-label="Delete"]][1]')
    .getByRole('button', { name: 'Delete' })
    .click();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(
    page.locator('.uic-board-item').filter({ hasText: panelTitle }),
  ).toHaveCount(0);
}

// The session list modal renders its table once its own query answers.
const sessionListAnswered = (page: Page) =>
  page.waitForResponse(
    (response) =>
      (response.request().postData() ?? '').includes(
        'query resourceRegistrySessionQuery(',
      ) && response.ok(),
    { timeout: 0 },
  );

const boardItem = (page: Page, text: string) =>
  page.locator('.uic-board-item').filter({ hasText: text }).first();

const refreshDashboard = (page: Page) =>
  page
    .getByTestId('dashboard-filter-bar')
    .getByRole('button', { name: 'Refresh', exact: true })
    .click();

const openEditSider = (page: Page) =>
  page
    .getByTestId('dashboard-filter-bar')
    .getByRole('button', { name: 'Edit' })
    .click();

async function openAddPanelModal(page: Page) {
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const modal = page.getByRole('dialog').filter({ hasText: 'Add panel' });
  await expect(modal).toBeVisible();
  return modal;
}

// The Selector of the `resourceType` field (`DashboardPanelModal.tsx`).
async function pickDataSource(page: Page, modal: Locator, source: string) {
  await modal.getByRole('combobox', { name: 'Data source' }).click();
  await page.getByRole('option', { name: source, exact: true }).click();
  await expect(modal.getByRole('combobox', { name: 'Data source' })).toHaveText(
    source,
  );
}

test.describe(
  'Dashboard Page',
  { tag: ['@regression', '@dashboard', '@functional'] },
  () => {
    test.describe('Widget Rendering', () => {
      test(
        'Admin can see all expected dashboard widgets',
        { tag: ['@smoke', '@smoke-admin'] },
        async ({ page, request }) => {
          await loginAsAdmin(page, request, { path: 'dashboard' });

          await expect(boardItem(page, 'My Sessions')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
          await expect(boardItem(page, 'My Total Resource Usage')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
          await expect(boardItem(page, 'My Recent Sessions')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
        },
      );

      test('Regular user sees "My Sessions" instead of "Active Sessions" and no admin-only widgets', async ({
        page,
        request,
      }) => {
        await loginAsUser(page, request, { path: 'dashboard' });

        await expect(boardItem(page, 'My Sessions')).toBeVisible({
          timeout: WIDGET_TIMEOUT,
        });
        // hasText would also match the empty text "No active sessions"; match the card title.
        await expect(
          page
            .locator('.uic-board-item')
            .getByRole('heading', { name: 'Active Sessions', exact: true }),
        ).toHaveCount(0);
        await expect(boardItem(page, 'My Total Resource Usage')).toBeVisible({
          timeout: WIDGET_TIMEOUT,
        });
        await expect(boardItem(page, 'Agent Statistics')).not.toBeVisible();
        await expect(boardItem(page, 'My Recent Sessions')).toBeVisible({
          timeout: WIDGET_TIMEOUT,
        });
      });
    });

    test.describe('Default Board', () => {
      test('User can see the default board and start a session from its Recent History card', async ({
        page,
        request,
      }) => {
        const historyName = `e2e-dashboard-history-${Date.now().toString(36)}`;
        const formValues = {
          sessionType: 'interactive',
          sessionName: historyName,
        };
        // No saved board, so the default cards show; one recent session.
        await mockUserConfig(page, ({ dashboard: _dashboard, ...rest }) => ({
          ...rest,
          recentSessionHistory: [
            {
              id: `${historyName}-id`,
              name: historyName,
              params: new URLSearchParams({
                formValues: JSON.stringify(formValues),
              }).toString(),
              createdAt: new Date().toISOString(),
            },
          ],
          pinnedSessionHistory: [],
        }));
        await loginAsUser(page, request, { path: 'dashboard' });

        await test.step('the default board seeds the Sessions Created chart', async () => {
          await expect(boardItem(page, 'Sessions Created')).toBeVisible({
            timeout: WIDGET_TIMEOUT,
          });
        });

        const card = boardItem(page, 'Start Session from Recent History');
        await expect(card).toBeVisible({ timeout: WIDGET_TIMEOUT });
        await card.getByRole('button', { name: 'View History' }).click();
        const modal = page.getByRole('dialog', { name: 'Recent History' });
        await expect(modal).toBeVisible();

        // Picking the entry closes the modal and opens the launcher's review step.
        await modal
          .getByRole('row')
          .filter({ hasText: historyName })
          .getByText(historyName)
          .click();
        await expect(modal).toBeHidden();
        await expect(page).toHaveURL(/\/session\/start\?/);
        // The launcher's review step waits on its queries like an app boot.
        await expect(
          page.getByRole('button', { name: /Confirm and Launch/i }),
        ).toBeVisible({ timeout: 60_000 });

        // The launcher carries the session's settings under a fresh name.
        const launched = JSON.parse(
          new URL(page.url()).searchParams.get('formValues') ?? '{}',
        );
        expect(new URL(page.url()).searchParams.get('step')).toBe('4');
        expect(launched.sessionType).toBe('interactive');
        expect(launched.sessionName).toMatch(
          new RegExp(`^${historyName}-\\w{4}$`),
        );
      });
    });

    test.describe('My Sessions and My Resources Widgets', () => {
      test('Admin can read and refresh the My Sessions and My Resources widgets and open their session lists', async ({
        page,
        request,
      }) => {
        // The legend renders only once the card's own count query answers.
        const countsAnswered = page.waitForResponse(
          (response) =>
            (response.request().postData() ?? '').includes(
              'query SessionStatusPanelMineQuery(',
            ) && response.ok(),
          // Bounded by the test: it starts before the app boot.
          { timeout: 0 },
        );
        await loginAsAdmin(page, request, { path: 'dashboard' });

        const sessions = page.locator('.uic-board-item').filter({
          has: page.getByRole('heading', { name: 'My Sessions', exact: true }),
        });
        const resources = boardItem(page, 'My Total Resource Usage');
        await expect(sessions).toBeVisible({ timeout: WIDGET_TIMEOUT });
        await countsAnswered;

        await test.step('the donut legend lists the four session types', async () => {
          // A type with sessions is also named in the chart's data table.
          for (const type of ['Interactive', 'Batch', 'Inference']) {
            await expect(sessions.getByText(type).first()).toBeVisible();
          }
          // The SYSTEM session type is labelled "Upload".
          await expect(
            sessions.getByText('Upload', { exact: true }).first(),
          ).toBeVisible();
        });

        await test.step('My Resources shows CPU and Memory', async () => {
          await expect(resources).toBeVisible({ timeout: WIDGET_TIMEOUT });
          await expect(resources.getByText(/CPU/i).first()).toBeVisible();
          await expect(
            resources.getByText(/Memory|RAM/i).first(),
          ).toBeVisible();
        });

        await test.step('both widgets keep rendering after a dashboard refresh', async () => {
          // Cards have no refresh of their own.
          await refreshDashboard(page);
          await expect(sessions.getByText('Interactive')).toBeVisible();
          await expect(sessions.getByText('Batch')).toBeVisible();
          await expect(resources.getByText(/CPU/i).first()).toBeVisible();
        });

        await test.step('the Running count opens own sessions by status', async () => {
          const listAnswered = sessionListAnswered(page);
          await sessions.getByRole('button', { name: /^Running/ }).click();
          const statusModal = page.getByRole('dialog', {
            name: 'Status: Running',
          });
          await expect(statusModal).toBeVisible();
          await listAnswered;
          await expect(statusModal.getByRole('table')).toBeVisible();
          await statusModal.getByRole('button', { name: 'Close' }).click();
          await expect(statusModal).toBeHidden();
        });

        await test.step('the Interactive legend row opens own sessions by type', async () => {
          const listAnswered = sessionListAnswered(page);
          await sessions.getByRole('button', { name: /^Interactive/ }).click();
          const typeModal = page.getByRole('dialog', {
            name: 'Active by type: Interactive',
          });
          await expect(typeModal).toBeVisible();
          await listAnswered;
          await expect(typeModal.getByRole('table')).toBeVisible();
          await typeModal.getByRole('button', { name: 'Close' }).click();
          await expect(typeModal).toBeHidden();
        });
      });
    });

    test.describe('My Activity Widget', () => {
      const myActivityWidget = (page: Page) => boardItem(page, 'My Activity');
      // The switch is saved on the shared admin account's board.
      const failuresOnlySwitch = (page: Page) =>
        myActivityWidget(page).getByRole('switch', {
          name: 'Show failures only',
        });
      const timeRangeButton = (page: Page) =>
        myActivityWidget(page)
          .getByTestId('panel-header-settings')
          .getByRole('button', { name: /^Time range/ })
          .first();
      const resetRangeButton = (page: Page) =>
        myActivityWidget(page).getByRole('button', {
          name: /^Back to the saved setting/,
        });
      const rangePicker = (page: Page) =>
        page.getByRole('dialog', { name: 'Choose date and time range' });
      const dayButton = (page: Page, label: string) =>
        rangePicker(page).getByRole('button', { name: label, exact: true });

      test.afterEach(async ({ page }) => {
        // A header pick is temporary; the failures-only switch is saved.
        const reset = resetRangeButton(page);
        if (await reset.isVisible().catch(() => false)) await reset.click();
        const toggle = failuresOnlySwitch(page);
        if (await toggle.isVisible().catch(() => false)) {
          await setFailuresOnly(page, toggle, false);
        }
      });

      test('Admin can toggle "Show failures only" and pick preset and custom periods on the My Activity widget', async ({
        page,
        request,
      }) => {
        await loginAsAdmin(page, request, { path: 'dashboard' });
        const widget = myActivityWidget(page);
        await expect(widget).toBeVisible({ timeout: WIDGET_TIMEOUT });

        await test.step('toggle "Show failures only" on and off', async () => {
          const failuresOnly = failuresOnlySwitch(page);
          await setFailuresOnly(page, failuresOnly, false);
          await expect(failuresOnly).not.toBeChecked();
          await setFailuresOnly(page, failuresOnly, true);
          await expect(failuresOnly).toBeChecked();
          await setFailuresOnly(page, failuresOnly, false);
          await expect(failuresOnly).not.toBeChecked();
        });

        await test.step('pick a preset period in the card header', async () => {
          await timeRangeButton(page).click();
          await expect(rangePicker(page)).toBeVisible();
          // A preset commits at once.
          await rangePicker(page)
            .getByRole('group', { name: 'Preset ranges' })
            .getByRole('button', { name: 'Last 7 days', exact: true })
            .click();
          await expect(rangePicker(page)).toBeHidden();
          await expect(
            widget.getByRole('button', { name: 'Time range: Last 7 days' }),
          ).toBeVisible();
          // No override shows when the saved setting is the same preset.
          if (await resetRangeButton(page).isVisible()) {
            await resetRangeButton(page).click();
            await expect(resetRangeButton(page)).toBeHidden();
          }
        });

        await test.step('pick a custom period; more than 7 days is disabled', async () => {
          // Day labels in the browser's own calendar, as the control renders them.
          const days = await page.evaluate(() => {
            const label = (offset: number) => {
              const d = new Date();
              d.setHours(12, 0, 0, 0);
              d.setDate(d.getDate() - offset);
              const pad = (n: number) => String(n).padStart(2, '0');
              return {
                label: d.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }),
                iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
              };
            };
            return { start: label(9), end: label(4), tooFar: label(1) };
          });

          await timeRangeButton(page).click();
          await expect(rangePicker(page)).toBeVisible();
          await dayButton(page, days.start.label).click();
          await rangePicker(page)
            .getByRole('group', { name: 'Start time' })
            .getByRole('listbox', { name: 'Hour' })
            .getByRole('option', { name: '09', exact: true })
            .click();
          await rangePicker(page)
            .getByRole('button', { name: 'OK', exact: true })
            .click();
          await expect(
            rangePicker(page).getByRole('group', { name: 'End time' }),
          ).toBeVisible();

          await expect(dayButton(page, days.tooFar.label)).toBeDisabled();

          await dayButton(page, days.end.label).click();
          await rangePicker(page)
            .getByRole('button', { name: 'OK', exact: true })
            .click();
          await expect(rangePicker(page)).toBeHidden();

          const header = widget.getByTestId('panel-header-settings');
          await expect(
            header.getByRole('button', {
              name: `Time range, Start date: ${days.start.iso} 09:00`,
            }),
          ).toBeVisible();
          await expect(
            header.getByRole('button', {
              name: new RegExp(
                `^Time range, End date: ${days.end.iso} \\d{2}:\\d{2}$`,
              ),
            }),
          ).toBeVisible();
        });
      });
    });

    test.describe('Board Layout', () => {
      test.beforeEach(async ({ page, request }) => {
        await mockUserConfigWrites(page);
        await loginAsAdmin(page, request, { path: 'dashboard' });
        await expect(
          page.getByRole('heading', { name: 'My Sessions' }),
        ).toBeVisible({ timeout: WIDGET_TIMEOUT });
      });

      test('Admin can rearrange the board and add a custom table panel from the edit sider', async ({
        page,
      }) => {
        await test.step('panels are always draggable and resizable', async () => {
          const boardItems = page.locator('.uic-board-item');
          await expect(boardItems.first()).toBeVisible();
          expect(await boardItems.count()).toBeGreaterThanOrEqual(3);
          await expect(
            page.locator('.uic-board-item__drag-handle').first(),
          ).toBeVisible();
          await expect(
            page.locator('.uic-board-item__resize-handle').first(),
          ).toBeVisible();
        });

        // The edit toggle opens the sider; it does not gate dragging.
        await openEditSider(page);
        await expect(
          page.getByRole('button', { name: 'Add', exact: true }),
        ).toBeVisible();

        await test.step('add a Sessions table panel', async () => {
          const modal = await openAddPanelModal(page);
          // Project-scoped, available to every role.
          await pickDataSource(page, modal, 'Sessions');
          const panelTitle = `e2e-panel-${Date.now()}`;
          await modal
            .getByRole('textbox', { name: 'Title', exact: true })
            .fill(panelTitle);
          // The OK button is labelled "Add" in create mode.
          await modal.getByRole('button', { name: 'Add', exact: true }).click();
          await expect(modal).toBeHidden();
          await expect(
            page.locator('.uic-board-item').filter({ hasText: panelTitle }),
          ).toBeVisible({ timeout: WIDGET_TIMEOUT });
          await deletePanel(page, panelTitle);
        });

        await test.step('closing the edit sider hides it', async () => {
          await page
            .getByTestId('dashboard-filter-bar')
            .getByRole('button', { name: 'Close' })
            .click();
          await expect(
            page.getByRole('button', { name: 'Add', exact: true }),
          ).not.toBeVisible();
        });
      });

      test('Admin can choose Audit Log conditions and add an Audit Log table panel from the edit sider', async ({
        page,
      }) => {
        await openEditSider(page);

        await test.step('Entity type and Result are list conditions; Action and Operation are text', async () => {
          const modal = await openAddPanelModal(page);
          await pickDataSource(page, modal, 'Audit Log');

          await modal.getByRole('combobox', { name: 'Search filters' }).click();
          for (const property of [
            'Entity type',
            'Result',
            'Action',
            'Operation',
          ]) {
            await expect(
              page.getByRole('option', { name: property, exact: true }),
            ).toBeVisible();
          }

          await page
            .getByRole('option', { name: 'Entity type', exact: true })
            .click();
          const field = modal.getByRole('combobox', { name: 'Field' });
          await expect(field).toHaveText('Entity type');
          await expect(
            modal.getByRole('combobox', { name: 'Value' }),
          ).toBeVisible();
          await expect(
            modal.getByRole('textbox', { name: 'Value' }),
          ).toHaveCount(0);

          await field.click();
          await page
            .getByRole('option', { name: 'Result', exact: true })
            .click();
          await expect(field).toHaveText('Result');
          await modal.getByRole('combobox', { name: 'Value' }).click();
          await expect(
            page.getByRole('option', { name: 'Success', exact: true }),
          ).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(modal).toBeVisible();

          for (const property of ['Action', 'Operation']) {
            await field.click();
            await page
              .getByRole('option', { name: property, exact: true })
              .click();
            await expect(field).toHaveText(property);
            await expect(
              modal.getByRole('textbox', { name: 'Value' }),
            ).toBeVisible();
          }

          // Cancel closes the modal without adding a panel.
          await modal.getByRole('button', { name: 'Cancel' }).last().click();
          await expect(modal).toBeHidden();
        });

        await test.step('add an Audit Log panel with Time, Action and Result columns', async () => {
          const modal = await openAddPanelModal(page);
          await pickDataSource(page, modal, 'Audit Log');
          const panelTitle = `e2e-audit-panel-${Date.now()}`;
          await modal
            .getByRole('textbox', { name: 'Title', exact: true })
            .fill(panelTitle);
          await modal.getByRole('button', { name: 'Add', exact: true }).click();
          await expect(modal).toBeHidden();

          const panel = page
            .locator('.uic-board-item')
            .filter({ hasText: panelTitle });
          await expect(panel).toBeVisible({ timeout: WIDGET_TIMEOUT });
          for (const column of ['Time', 'Action', 'Result']) {
            await expect(
              panel.getByRole('columnheader', { name: column, exact: true }),
            ).toBeVisible({ timeout: WIDGET_TIMEOUT });
          }
          await deletePanel(page, panelTitle);
        });
      });
    });
  },
);
