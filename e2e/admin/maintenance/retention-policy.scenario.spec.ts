// Scenario tests of the Retention policy feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { adminPartOnly, toast } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const MAINTENANCE = { type: 'route', description: '/admin/maintenance' };
const LIST = 'admin/maintenance?tab=retention-policy';

// Every policy made here is disabled: the sweep never reads a disabled one, so
// no data is removed. A policy has no name, so an unusual number of days marks
// the ones made here. Each test has a category of its own.
const DAYS = 36497;
const EDITED_DAYS = DAYS + 1;

type Cleanup = (remove: () => Promise<unknown>) => void;

async function findPolicy(category: string) {
  const { adminRetentionPolicies } = await apiGql<{
    adminRetentionPolicies: {
      items: {
        entityId: string;
        retentionPeriodDays: number;
        enabled: boolean;
      }[];
    };
  }>(
    `query ($filter: AdminRetentionPolicyFilter) {
       adminRetentionPolicies(filter: $filter) {
         items { entityId retentionPeriodDays enabled }
       }
     }`,
    { filter: { category: { equals: category } } },
  );
  return adminRetentionPolicies.items[0];
}

const purge = (id: string) =>
  apiGql(
    `mutation ($id: UUID!) { purgeRetentionPolicy(id: $id) { entityId } }`,
    { id },
  );

/**
 * Removes the policy an earlier run left, fails on any other one the cluster
 * has, then registers the removal of the test's own.
 */
async function claim(cleanup: Cleanup, category: string) {
  const left = await findPolicy(category);
  if (
    left?.enabled === false &&
    [DAYS, EDITED_DAYS].includes(left.retentionPeriodDays)
  ) {
    await purge(left.entityId);
  }
  expect(await findPolicy(category)).toBeUndefined();
  cleanup(async () => {
    const policy = await findPolicy(category);
    if (policy) await purge(policy.entityId);
  });
}

async function createPolicy(cleanup: Cleanup, category: string) {
  await claim(cleanup, category);
  await apiGql(
    `mutation ($input: CreateRetentionPolicyInput!) {
       adminCreateRetentionPolicy(input: $input) { entityId }
     }`,
    { input: { category, retentionPeriodDays: DAYS, enabled: false } },
  );
}

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

test.describe(
  'Retention policy scenarios',
  { tag: ['@retention-policy'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      adminPartOnly();
      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
    });

    test(
      'Admin can create a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.create'],
        annotation: [MAINTENANCE],
      },
      async ({ page, cleanup }) => {
        await claim(cleanup, 'LOGS');
        await navigateTo(page, LIST);

        await page.getByRole('button', { name: 'Create Policy' }).click();
        const modal = page
          .getByRole('dialog')
          .filter({ hasText: 'Create Policy' });
        await modal
          .getByRole('combobox', { name: 'Policy Target' })
          .or(modal.getByRole('button', { name: /^Policy Target/ }))
          .click();
        await page.getByRole('option', { name: 'Logs', exact: true }).click();
        await modal
          .getByRole('spinbutton', { name: 'Retention Period (Days)' })
          .fill(String(DAYS));
        const enabled = modal.getByRole('switch', { name: 'Enabled' });
        await enabled.click();
        await expect(enabled).not.toBeChecked();
        await modal
          .getByRole('button', { name: 'Create', exact: true })
          .click();
        await expect(toast(page, 'Retention policy created.')).toBeVisible();

        await expect(rowOf(page, 'Logs')).toContainText(/36,?497/);
        expect(await findPolicy('LOGS')).toMatchObject({
          retentionPeriodDays: DAYS,
          enabled: false,
        });
      },
    );

    test(
      'Admin can edit a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.edit'],
        annotation: [MAINTENANCE],
      },
      async ({ page, cleanup }) => {
        await createPolicy(cleanup, 'LOGIN');
        await navigateTo(page, LIST);

        await rowOf(page, 'Login History')
          .getByRole('button', { name: 'Edit', exact: true })
          .click();
        const modal = page
          .getByRole('dialog')
          .filter({ hasText: 'Edit Policy' });
        await modal
          .getByRole('spinbutton', { name: 'Retention Period (Days)' })
          .fill(String(EDITED_DAYS));
        await modal.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(toast(page, 'Retention policy updated.')).toBeVisible();

        await expect(rowOf(page, 'Login History')).toContainText(/36,?498/);
        expect(await findPolicy('LOGIN')).toMatchObject({
          retentionPeriodDays: EDITED_DAYS,
          enabled: false,
        });
      },
    );

    test(
      'Admin can delete a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.delete'],
        annotation: [MAINTENANCE],
      },
      async ({ page, cleanup }) => {
        await createPolicy(cleanup, 'TRANSITION_HISTORY');
        await navigateTo(page, LIST);

        await rowOf(page, 'Transition History')
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        const modal = page
          .getByRole('dialog')
          .or(page.getByRole('alertdialog'))
          .filter({ hasText: 'Delete Retention Policy' });
        await modal.getByRole('textbox').fill('Transition History');
        await modal
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        await expect(toast(page, 'Retention policy deleted.')).toBeVisible();

        await expect(rowOf(page, 'Transition History')).toBeHidden();
        expect(await findPolicy('TRANSITION_HISTORY')).toBeUndefined();
      },
    );
  },
);
