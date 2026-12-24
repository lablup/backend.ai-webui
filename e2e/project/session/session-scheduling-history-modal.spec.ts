// E2E spec: Session Scheduling History Modal
import { scopedAuditLogMockResponse } from '../../mocks/session/audit-log-mock';
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import { schedulingHistoryMockResponse } from '../../mocks/session/scheduling-history-mock';
import {
  sessionDetailLegacyMockResponse,
  sessionDetailMockResponse,
} from '../../mocks/session/session-detail-mock';
import { sessionListMockResponse } from '../../mocks/session/session-list-mock';
import { skipUnlessWebUIVersion } from '../../utils/feature-gate-util';
import { loginAsAdmin } from '../../utils/test-util';
import { test, expect, type Locator, type Page } from '@playwright/test';

/** Opens the Session Detail drawer of the mocked session. */
async function openSessionDetailDrawer(page: Page) {
  const sessionNameButton = page.getByRole('button', {
    name: 'mock-session-for-scheduling-history',
    exact: true,
  });
  await expect(sessionNameButton).toBeVisible({ timeout: 20000 });
  await sessionNameButton.click();
  const drawer = page.getByRole('dialog', { name: 'Session Info' });
  await expect(drawer).toBeVisible({ timeout: 10000 });
  return drawer;
}

function getPropertyFilterCombobox(modal: Locator) {
  return modal.getByRole('combobox', { name: 'Search filters' });
}

/** Picks a field in the PowerSearch typeahead, opening its value editor. */
async function selectFilterProperty(
  page: Page,
  modal: Locator,
  propertyName: string,
) {
  await getPropertyFilterCombobox(modal).click();
  const option = page.getByRole('option', { name: propertyName, exact: true });
  await expect(option).toBeVisible();
  await option.click();
}

/** Strict-selection fields may commit on pick, so Apply is clicked only if shown. */
async function applyFilterValue(page: Page) {
  const applyButton = page.getByRole('button', { name: 'Apply', exact: true });
  if (await applyButton.isVisible({ timeout: 1000 }).catch(() => false)) {
    await applyButton.click();
  }
  await expect(applyButton).toBeHidden();
}

/** Token labels follow "<Field>: <operator> <value>". */
function getFilterTokenRemoveButton(modal: Locator, propertyName: string) {
  return modal.getByRole('button', {
    name: new RegExp(`^Remove ${propertyName}: `),
  });
}

/** Opens the Session Scheduling History modal from the drawer's history button. */
async function openSchedulingHistoryModal(page: Page) {
  const drawer = page.getByRole('dialog', { name: 'Session Info' });
  const historyButton = drawer.getByRole('button', {
    name: 'Session Scheduling History',
    exact: true,
  });
  await expect(historyButton).toBeVisible({ timeout: 5000 });
  await historyButton.click();
  const modal = page.getByRole('dialog', {
    name: 'Session Scheduling History',
  });
  await expect(modal).toBeVisible({ timeout: 10000 });
  return modal;
}

async function applyFirstSelectableDate(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open calendar' }).click();
  const calendar = page.getByRole('dialog', { name: 'Choose date' });
  await expect(calendar).toBeVisible();
  await calendar
    .getByRole('gridcell')
    .getByRole('button', { disabled: false })
    .first()
    .click();
  await applyFilterValue(page);
}

test.describe(
  'Session Scheduling History Modal - Admin Scheduling History Access',
  { tag: ['@session', '@functional', '@regression'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await setupGraphQLMocks(page, {
        ComputeSessionListPageQuery: () => sessionListMockResponse(),
        SessionDetailContentLegacyQuery: (vars) =>
          sessionDetailLegacyMockResponse(vars),
        SessionDetailContentQuery: (vars) => sessionDetailMockResponse(vars),
        SessionSchedulingHistoryModalQuery: () =>
          schedulingHistoryMockResponse(),
      });
      await loginAsAdmin(page, request, { path: 'session' });
    });

    test('Admin can open the scheduling history from the status badge and read, expand, refresh and close it', async ({
      page,
    }) => {
      const drawer = await openSessionDetailDrawer(page);

      await test.step('the history button sits next to the status badge', async () => {
        const statusTerm = drawer
          .getByRole('term')
          .filter({ hasText: /^Status$/ });
        await expect(statusTerm).toBeVisible();
        await expect(
          statusTerm
            .locator('xpath=following-sibling::dd[1]')
            .getByRole('button', {
              name: 'Session Scheduling History',
              exact: true,
            }),
        ).toBeVisible();
      });

      const modal = await openSchedulingHistoryModal(page);

      await test.step('title, filter, refresh and column headers', async () => {
        await expect(
          modal.getByText('Session Scheduling History'),
        ).toBeVisible();
        await expect(getPropertyFilterCombobox(modal)).toBeVisible();
        await expect(
          modal.getByRole('button', { name: 'Refresh', exact: true }),
        ).toBeVisible();
        // The grouped "Status Transition" header became flat From/To columns.
        for (const name of [
          'Phase',
          'Result',
          'Attempts',
          'Updated At',
          'Created At',
          'From Status',
          'To Status',
        ]) {
          await expect(modal.getByRole('columnheader', { name })).toBeVisible();
        }
      });

      const enqueueRow = modal.getByRole('row').filter({ hasText: 'enqueue' });
      await test.step('the enqueue row shows phase, result, status and attempts', async () => {
        await expect(enqueueRow).toBeVisible();
        await expect(
          enqueueRow.getByRole('cell', { name: 'enqueue' }),
        ).toBeVisible();
        await expect(
          enqueueRow.getByRole('cell').filter({ hasText: 'SUCCESS' }),
        ).toBeVisible();
        await expect(
          enqueueRow.getByRole('cell', { name: 'PENDING' }),
        ).toBeVisible();
        await expect(
          enqueueRow.getByRole('cell', { name: '1', exact: true }),
        ).toBeVisible();
      });

      await test.step('rows are ordered by Created At ascending by default', async () => {
        // No interactive sorter: check the first (earliest) and last rows.
        const dataRows = modal.getByRole('row').filter({ hasText: /SUCCESS/ });
        await expect(dataRows.first()).toContainText('enqueue');
        await expect(dataRows.last()).toContainText('start');
      });

      await test.step('a row without sub-steps has no expand control', async () => {
        await expect(enqueueRow.getByLabel('Expand row')).not.toBeVisible();
      });

      await test.step('expanding schedule-sessions shows its sub-steps, and collapsing hides them', async () => {
        const expandableRow = modal
          .getByRole('row')
          .filter({ hasText: 'schedule-sessions' })
          .first();
        await expect(expandableRow).toBeVisible();
        await expandableRow.getByLabel('Expand row').click();
        // One Time column (the step's start) plus a Duration.
        await expect(
          modal.getByRole('columnheader', { name: 'Step' }),
        ).toBeVisible();
        await expect(
          modal.getByRole('columnheader', { name: 'Result' }).nth(1),
        ).toBeVisible();
        await expect(
          modal.getByRole('columnheader', { name: 'Message' }).first(),
        ).toBeVisible();
        for (const name of ['Error Code', 'Duration', 'Time']) {
          await expect(modal.getByRole('columnheader', { name })).toBeVisible();
        }
        // The expanded row container and the data row both match.
        const firstSubStep = modal
          .getByRole('row', { name: /FIFOSequencer SUCCESS/ })
          .first();
        await expect(firstSubStep).toBeVisible();
        // The toggle keeps its "Expand row" label and only swaps its icon.
        await expandableRow.getByLabel('Expand row').click();
        await expect(firstSubStep).not.toBeVisible();
      });

      await test.step('refresh keeps the table', async () => {
        const refreshButton = modal.getByRole('button', {
          name: 'Refresh',
          exact: true,
        });
        await refreshButton.click();
        await expect(refreshButton).toBeVisible();
        await expect(
          modal.getByRole('columnheader', { name: 'Phase' }),
        ).toBeVisible();
      });

      await test.step('the header X closes the modal and leaves the drawer open', async () => {
        // The modal is footerless, so the header X is its first "Close" button.
        await modal.getByRole('button', { name: 'Close' }).first().click();
        await expect(modal).not.toBeVisible();
        await expect(drawer).toBeVisible();
      });

      await test.step('Escape closes the modal and leaves the drawer open', async () => {
        await openSchedulingHistoryModal(page);
        await page.keyboard.press('Escape');
        await expect(modal).not.toBeVisible();
        await expect(drawer).toBeVisible();
      });
    });

    test('Admin can list the filter properties and apply and remove Phase and Result filters', async ({
      page,
    }) => {
      await openSessionDetailDrawer(page);
      const modal = await openSchedulingHistoryModal(page);

      await test.step('the property selector lists every filter property', async () => {
        await getPropertyFilterCombobox(modal).click();
        for (const name of [
          'ID',
          'Phase',
          'Result',
          'From Status',
          'To Status',
          'Error Code',
          'Message',
        ]) {
          await expect(page.getByRole('option', { name })).toBeVisible();
        }
        // Created At / Updated At (FR-2302) are checked in the datetime group.
        await page.keyboard.press('Escape');
      });

      await test.step('a Phase filter shows its token and keeps rows', async () => {
        await selectFilterProperty(page, modal, 'Phase');
        await page.getByRole('textbox', { name: 'Value' }).fill('schedule');
        await applyFilterValue(page);
        await expect(getFilterTokenRemoveButton(modal, 'Phase')).toBeVisible();
        await expect(
          modal
            .getByRole('row')
            .filter({ has: page.getByRole('cell') })
            .first(),
        ).toBeVisible();
      });

      await test.step('removing the Phase token clears it', async () => {
        const removeButton = getFilterTokenRemoveButton(modal, 'Phase');
        await removeButton.click();
        await expect(removeButton).not.toBeVisible();
      });

      await test.step('a Result filter on SUCCESS shows its token', async () => {
        await selectFilterProperty(page, modal, 'Result');
        await page.getByRole('combobox', { name: 'Value' }).click();
        await page
          .getByRole('option', { name: 'SUCCESS', exact: true })
          .click();
        await applyFilterValue(page);
        await expect(getFilterTokenRemoveButton(modal, 'Result')).toBeVisible();
      });
    });

    // Datetime filter properties (FR-2302) first shipped in WebUI v26.4.
    test.describe(
      'Datetime Filter (Created At / Updated At)',
      { tag: ['@requires-webui-v26.4'] },
      () => {
        test.beforeEach(async ({ page }) => {
          await skipUnlessWebUIVersion(
            page,
            '26.4',
            'Datetime filter properties require FR-2302',
          );
        });

        test('Admin can filter by Created At and Updated At with a date picker and its after/before operators', async ({
          page,
        }) => {
          await openSessionDetailDrawer(page);
          const modal = await openSchedulingHistoryModal(page);

          for (const propertyName of ['Created At', 'Updated At'] as const) {
            await test.step(`${propertyName}: a date picker replaces the text input, and a picked date becomes a removable token`, async () => {
              await selectFilterProperty(page, modal, propertyName);
              await expect(
                page.getByRole('combobox', { name: 'Date' }),
              ).toBeVisible();
              await expect(
                page.getByRole('textbox', { name: 'Value' }),
              ).not.toBeVisible();
              await applyFirstSelectableDate(page);
              const removeButton = getFilterTokenRemoveButton(
                modal,
                propertyName,
              );
              await expect(removeButton).toBeVisible();
              await removeButton.click();
              await expect(removeButton).not.toBeVisible();
            });
          }

          await test.step('Created At offers the after and before operators', async () => {
            await selectFilterProperty(page, modal, 'Created At');
            await page.getByRole('combobox', { name: 'Operator' }).click();
            await expect(
              page.getByRole('option', { name: 'after' }),
            ).toBeVisible();
            await expect(
              page.getByRole('option', { name: 'before' }),
            ).toBeVisible();
            await page.keyboard.press('Escape');
          });
        });
      },
    );
  },
);

test.describe(
  'Session Detail Audit Log - Action column and filter',
  { tag: ['@session', '@functional', '@regression'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await setupGraphQLMocks(page, {
        ComputeSessionListPageQuery: () => sessionListMockResponse(),
        SessionDetailContentLegacyQuery: (vars) =>
          sessionDetailLegacyMockResponse(vars),
        SessionDetailContentQuery: (vars) => sessionDetailMockResponse(vars),
        ScopedAuditLogQuery: (vars) => scopedAuditLogMockResponse(vars),
      });
      await loginAsAdmin(page, request, { path: 'session' });
    });

    test('Admin can filter a session audit log by action name', async ({
      page,
    }) => {
      // 1. Open the Session Detail drawer of the mocked session
      const drawer = await openSessionDetailDrawer(page);

      // 2. Open the Audit Log tab
      // The tab list renders its tabs as buttons inside navigation "Tabs".
      await drawer
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Audit Log', exact: true })
        .click();
      const dataRows = drawer
        .getByRole('row')
        .filter({ has: page.getByRole('cell') });
      await expect(dataRows).toHaveCount(3, { timeout: 10000 });

      // 3. The translated Action column follows Time, and Result is shown
      const headers = (
        await drawer.getByRole('columnheader').allInnerTexts()
      ).map((text) => text.split('\n')[0].trim());
      const timeIndex = headers.indexOf('Time');
      expect(timeIndex).toBeGreaterThanOrEqual(0);
      expect(headers[timeIndex + 1]).toBe('Action');
      expect(headers).toContain('Result');
      await expect(
        dataRows.filter({ hasText: 'Create session' }),
      ).toBeVisible();
      await expect(
        dataRows.filter({ hasText: 'Commit session' }),
      ).toBeVisible();
      await expect(
        dataRows.filter({ hasText: 'Terminate session' }),
      ).toBeVisible();

      // 4. Filter by Action
      await drawer.getByRole('combobox', { name: 'Search filters' }).click();
      await page.getByRole('option', { name: 'Action', exact: true }).click();
      await page.getByRole('textbox', { name: 'Value' }).fill('commit');
      const applyButton = page.getByRole('button', {
        name: 'Apply',
        exact: true,
      });
      await applyButton.click();
      await expect(applyButton).toBeHidden();

      // 5. Only the row whose action name contains the value remains
      await expect(
        drawer.getByRole('button', { name: /^Remove Action: / }),
      ).toBeVisible();
      await expect(dataRows).toHaveCount(1);
      await expect(dataRows.first()).toContainText('Commit session');
      await expect(dataRows.first()).toContainText('Failed');
    });
  },
);
