// spec: Agent Summary page tests
// The admin Agents page tests are in e2e/admin/agent/.
import { getSortableColumnHeader, loginAsAdmin } from '../../utils/test-util';
import test, { expect } from '@playwright/test';

test.describe(
  'Agent Summary',
  { tag: ['@functional', '@agent-summary'] },
  () => {
    test('Admin can see the Agent Summary columns and switch between Connected and Terminated agents', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'agent-summary' });

      // `BAITabList` renders plain `<button>`s in `nav[aria-label="Tabs"]` and
      // marks the active one with `aria-current="true"` (no `role="tab"`).
      const agentSummaryTab = page
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'Agent Summary' });
      // A cold dev server can hold the page on "Loading components..." for a while.
      await expect(agentSummaryTab).toBeVisible({ timeout: 30_000 });
      await expect(agentSummaryTab).toHaveAttribute('aria-current', 'true');

      await expect(
        page.getByRole('columnheader', { name: 'ID' }),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Architecture' }),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Allocation' }),
      ).toBeVisible();
      // Sortable: the header's accessible name is its sort button's label.
      await expect(
        getSortableColumnHeader(page, 'Resource Group'),
      ).toBeVisible();
      await expect(
        page.getByRole('columnheader', { name: 'Schedulable' }),
      ).toBeVisible();

      const radioGroup = page.getByRole('radiogroup');
      await expect(radioGroup).toBeVisible();
      await expect(
        radioGroup.getByText('Connected', { exact: true }),
      ).toBeVisible();
      await expect(radioGroup.getByText('Terminated')).toBeVisible();

      await test.step('switch to Terminated and back to Connected', async () => {
        await radioGroup.getByText('Terminated').click();
        await expect(
          page.getByRole('columnheader', { name: 'ID' }),
        ).toBeVisible();
        await radioGroup.getByText('Connected', { exact: true }).click();
        await expect(
          page.getByRole('columnheader', { name: 'ID' }),
        ).toBeVisible();
      });
    });
  },
);
