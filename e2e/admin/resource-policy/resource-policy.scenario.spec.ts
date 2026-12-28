// Scenario tests of the Resource policy feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { apiGql, test } from '../../utils/scenario-api';
import { uniqueName } from '../../utils/scenario-environment';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/resource-policy' };

async function findPolicy(name: string) {
  const { adminResourcePolicies } = await apiGql<{
    adminResourcePolicies: {
      items: {
        entityId: string;
        maxConcurrentSessions: number | null;
        maxContainersPerSession: number | null;
      }[];
    };
  }>(
    `query ($name: String!) {
       adminResourcePolicies(filter: { name: { equals: $name } }) {
         items { entityId maxConcurrentSessions maxContainersPerSession }
       }
     }`,
    { name },
  );
  return adminResourcePolicies.items.at(0);
}

const removePolicy = async (name: string) => {
  const policy = await findPolicy(name);
  if (policy) {
    await apiGql(
      `mutation ($id: UUID!) { purgeResourcePolicy(id: $id) { entityId } }`,
      { id: policy.entityId },
    );
  }
};

const createPolicy = (name: string) =>
  apiGql(
    `mutation ($input: CreateResourcePolicyInput!) {
       adminCreateResourcePolicy(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        totalResourceSlots: [],
        maxConcurrentSessions: 3,
        maxContainersPerSession: 1,
      },
    },
  );

/** The list narrowed to one policy by the URL the filter writes. */
const openPolicy = (page: Page, name: string) =>
  navigateTo(
    page,
    `admin/resource-policy?${new URLSearchParams({
      filter: JSON.stringify({ name: { contains: name } }),
    })}`,
  );

test.describe(
  'Resource policy scenarios',
  { tag: ['@resource-policy'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'changes server-global settings; runs only with E2E_PART=admin',
    );

    test(
      'Admin can create a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.create'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('policy');
        cleanup(() => removePolicy(name));
        await openPolicy(page, name);

        await page.getByRole('button', { name: 'Create', exact: true }).click();
        const modal = page.getByRole('dialog', {
          name: 'Create Resource Policy',
        });
        await modal.getByRole('textbox', { name: 'Name' }).fill(name);
        await modal.getByRole('button', { name: 'Create' }).click();
        await expect(modal).toBeHidden();

        await expect(
          page.getByRole('row').filter({ hasText: name }),
        ).toBeVisible();
        // A limit left alone is unlimited.
        expect(await findPolicy(name)).toMatchObject({
          maxConcurrentSessions: null,
        });
      },
    );

    test(
      'Admin can edit a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.edit'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('policy');
        cleanup(() => removePolicy(name));
        await createPolicy(name);
        await openPolicy(page, name);

        const row = page.getByRole('row').filter({ hasText: name });
        await row.getByRole('button', { name: 'Edit' }).click();
        const modal = page.getByRole('dialog', {
          name: 'Edit Resource Policy',
        });
        await modal
          .getByRole('spinbutton', { name: 'Concurrent Sessions' })
          .fill('7');
        await modal.getByRole('button', { name: 'Save' }).click();
        await expect(modal).toBeHidden();

        await expect(
          row.getByRole('cell', { name: '7', exact: true }),
        ).toBeVisible();
        expect(await findPolicy(name)).toMatchObject({
          maxConcurrentSessions: 7,
          maxContainersPerSession: 1,
        });
      },
    );

    test(
      'Admin can delete a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.delete'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('policy');
        cleanup(() => removePolicy(name));
        await createPolicy(name);
        await openPolicy(page, name);

        const row = page.getByRole('row').filter({ hasText: name });
        await row.getByRole('button', { name: 'Delete' }).click();
        const modal = page.getByRole('dialog');
        const confirm = modal.getByRole('button', { name: 'Delete' });
        await expect(confirm).toBeDisabled();
        await modal.getByRole('textbox').fill(name);
        await confirm.click();

        await expect(row).toHaveCount(0);
        expect(await findPolicy(name)).toBeUndefined();
      },
    );
  },
);
