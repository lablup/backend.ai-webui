// Scenario tests of the IP masking feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { adminPartOnly, toast } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const MAINTENANCE = { type: 'route', description: '/admin/maintenance' };
const LIST = 'admin/maintenance?tab=client-ip-masking';

// A policy has no name, so the values mark the ones made here: `TRUNCATE` that
// keeps the whole IPv4 address and drops the last bit or two of an IPv6 one,
// which no operator would choose. Each test has a target of its own.
const OWN = { mode: 'TRUNCATE', ipv4Prefix: 32, ipv6Prefix: 127 };
const EDITED_IPV6_PREFIX = 126;

type Cleanup = (remove: () => Promise<unknown>) => void;

async function findPolicy(targetType: string) {
  const { adminClientIpMaskingPolicies } = await apiGql<{
    adminClientIpMaskingPolicies: {
      items: {
        entityId: string;
        mode: string;
        ipv4Prefix: number | null;
        ipv6Prefix: number | null;
      }[];
    };
  }>(
    `query ($filter: AdminClientIPMaskingPolicyFilter) {
       adminClientIpMaskingPolicies(filter: $filter) {
         items { entityId mode ipv4Prefix ipv6Prefix }
       }
     }`,
    { filter: { targetType: { equals: targetType } } },
  );
  return adminClientIpMaskingPolicies.items[0];
}

const purge = (id: string) =>
  apiGql(
    `mutation ($id: UUID!) {
       purgeClientIpMaskingPolicy(id: $id) { entityId }
     }`,
    { id },
  );

/**
 * Removes the policy an earlier run left, fails on any other one the cluster
 * has, then registers the removal of the test's own.
 */
async function claim(cleanup: Cleanup, targetType: string) {
  const left = await findPolicy(targetType);
  if (
    left?.mode === OWN.mode &&
    left.ipv4Prefix === OWN.ipv4Prefix &&
    [OWN.ipv6Prefix, EDITED_IPV6_PREFIX].includes(left.ipv6Prefix ?? 0)
  ) {
    await purge(left.entityId);
  }
  expect(await findPolicy(targetType)).toBeUndefined();
  cleanup(async () => {
    const policy = await findPolicy(targetType);
    if (policy) await purge(policy.entityId);
  });
}

async function createPolicy(cleanup: Cleanup, targetType: string) {
  await claim(cleanup, targetType);
  await apiGql(
    `mutation ($input: CreateClientIPMaskingPolicyInput!) {
       adminCreateClientIpMaskingPolicy(input: $input) { entityId }
     }`,
    { input: { targetType, ...OWN } },
  );
}

const rowOf = (page: Page, target: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByText(target, { exact: true }) });

async function pickOption(page: Page, label: string, option: string) {
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('combobox', { name: label })
    .or(dialog.getByRole('button', { name: new RegExp(`^${label}`) }))
    .click();
  await page.getByRole('option', { name: option }).click();
}

test.describe('IP masking scenarios', { tag: ['@ip-masking'] }, () => {
  test.beforeEach(async ({ page, request }) => {
    adminPartOnly();
    await suppressAdminViewSwitchTour(page);
    await loginAsAdmin(page, request);
  });

  test(
    'Admin can create a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.create'],
      annotation: [MAINTENANCE],
    },
    async ({ page, cleanup }) => {
      await claim(cleanup, 'LOGIN_HISTORY');
      await navigateTo(page, LIST);

      await page.getByRole('button', { name: 'Create Policy' }).click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Create Policy' });
      await pickOption(page, 'Policy Target', 'Login History');
      await pickOption(page, 'Masking Mode', 'Truncate');
      await modal
        .getByRole('spinbutton', { name: 'IPv4 Prefix Length' })
        .fill(String(OWN.ipv4Prefix));
      await modal
        .getByRole('spinbutton', { name: 'IPv6 Prefix Length' })
        .fill(String(OWN.ipv6Prefix));
      await modal.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(
        toast(page, 'Client IP masking policy saved.'),
      ).toBeVisible();

      await expect(rowOf(page, 'Login History')).toContainText('Truncate');
      await expect(rowOf(page, 'Login History')).toContainText(
        String(OWN.ipv6Prefix),
      );
      expect(await findPolicy('LOGIN_HISTORY')).toMatchObject(OWN);
    },
  );

  test(
    'Admin can edit a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.edit'],
      annotation: [MAINTENANCE],
    },
    async ({ page, cleanup }) => {
      await createPolicy(cleanup, 'AUDIT_LOGS');
      await navigateTo(page, LIST);

      await rowOf(page, 'Audit Logs')
        .getByRole('button', { name: 'Edit', exact: true })
        .click();
      const modal = page.getByRole('dialog').filter({ hasText: 'Edit Policy' });
      await modal
        .getByRole('spinbutton', { name: 'IPv6 Prefix Length' })
        .fill(String(EDITED_IPV6_PREFIX));
      await modal.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(
        toast(page, 'Client IP masking policy saved.'),
      ).toBeVisible();

      await expect(rowOf(page, 'Audit Logs')).toContainText(
        String(EDITED_IPV6_PREFIX),
      );
      expect(await findPolicy('AUDIT_LOGS')).toMatchObject({
        ...OWN,
        ipv6Prefix: EDITED_IPV6_PREFIX,
      });
    },
  );

  test(
    'Admin can delete a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.delete'],
      annotation: [MAINTENANCE],
    },
    async ({ page, cleanup }) => {
      await createPolicy(cleanup, 'DEFAULT');
      await navigateTo(page, LIST);

      await rowOf(page, 'Default')
        .getByRole('button', { name: 'Delete', exact: true })
        .click();
      const modal = page
        .getByRole('dialog')
        .or(page.getByRole('alertdialog'))
        .filter({ hasText: 'Delete this masking policy?' });
      await modal.getByRole('textbox').fill('Default');
      await modal.getByRole('button', { name: 'Delete', exact: true }).click();
      await expect(
        toast(page, 'Client IP masking policy deleted.'),
      ).toBeVisible();

      await expect(rowOf(page, 'Default')).toBeHidden();
      expect(await findPolicy('DEFAULT')).toBeUndefined();
    },
  );
});
