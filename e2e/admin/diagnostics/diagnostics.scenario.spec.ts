// Scenario tests of the Diagnostics feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { apiGql, purgeUser, test } from '../../utils/scenario-api';
import { getDomainId, uniqueName } from '../../utils/scenario-environment';
import {
  loginAsAdmin,
  loginAsCreatedAccount,
  navigateTo,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';
import { randomUUID } from 'crypto';

const ROUTE = { type: 'route', description: '/admin/diagnostics' };

type Cleanup = (remove: () => Promise<unknown>) => void;

async function findDefinition(name: string) {
  const { adminAppConfigDefinitions } = await apiGql<{
    adminAppConfigDefinitions: { items: { entityId: string }[] };
  }>(
    `query ($name: String!) {
       adminAppConfigDefinitions(filter: { name: { equals: $name } }) {
         items { entityId }
       }
     }`,
    { name },
  );
  return adminAppConfigDefinitions.items.at(0);
}

/**
 * An app config definition outside the fixture: the problem the diagnostics
 * finds. No screen reads it, and the cleanup purges it unless a repair did.
 */
async function createStrayDefinition(cleanup: Cleanup) {
  const name = uniqueName('app-config');
  cleanup(async () => {
    const definition = await findDefinition(name);
    if (definition) {
      await apiGql(
        `mutation ($id: UUID!) {
           purgeAppConfigDefinition(id: $id) { entityId }
         }`,
        { id: definition.entityId },
      );
    }
  });
  await apiGql(
    `mutation ($input: CreateAppConfigDefinitionInput!) {
       adminCreateAppConfigDefinition(input: $input) { entityId }
     }`,
    { input: { name } },
  );
  return name;
}

const banner = (page: Page, id: string) =>
  page.getByTestId(`diagnostic-app-config-fixture-${id}`);

test.describe('Diagnostics scenarios', { tag: ['@diagnostics'] }, () => {
  // Both add an app config definition, and a repair purges every stray one.
  test.describe.configure({ mode: 'default' });
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );

  test(
    'Admin can run diagnostics again and view only the failed items',
    { tag: ['@scenario', '@sc:diagnostics.run'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/diagnostics');
      const passed = page.getByText(/App Config Fixture Registered - All/);
      await expect(passed).toBeVisible();

      const name = await createStrayDefinition(cleanup);
      await page.getByRole('button', { name: 'Re-run Diagnostics' }).click();

      await expect(banner(page, 'unexpected')).toContainText(name);
      await expect(passed).toHaveCount(0);
      // A check that passed, in another section.
      const csp = page.getByRole('button', {
        name: 'Content Security Policy',
      });
      await expect(csp).toBeVisible();

      await page
        .getByRole('switch', { name: 'Show only failed items' })
        .click();

      await expect(banner(page, 'unexpected')).toContainText(name);
      await expect(csp).toHaveCount(0);
    },
  );

  test(
    'Admin can fix a problem found by the app setting diagnostics',
    { tag: ['@scenario', '@sc:diagnostics.repair'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      // A superadmin of the test's own, so no shared account's settings move.
      const email = `${uniqueName('admin')}@example.com`;
      const password = `E2e-${randomUUID()}`;
      const { createUser } = await apiGql<{
        createUser: { entityId: string };
      }>(
        `mutation ($input: CreateUserInput!) {
           createUser(input: $input) { entityId }
         }`,
        {
          input: {
            domainId: await getDomainId(),
            email,
            username: email,
            password,
            role: 'SUPERADMIN',
          },
        },
      );
      cleanup(() => purgeUser(createUser.entityId));
      const name = await createStrayDefinition(cleanup);
      await loginAsCreatedAccount(page, request, email, password);
      await navigateTo(page, 'admin/diagnostics');

      // The repair purges whatever is listed, so only the test's own may be.
      await expect(banner(page, 'unexpected')).toContainText(`: ${name}.`);
      await expect(banner(page, 'missing')).toHaveCount(0);
      await expect(banner(page, 'wrong-rank')).toHaveCount(0);
      const repair = page.getByRole('button', { name: 'Repair App Config' });
      await repair.click();
      const modal = page.getByRole('dialog', { name: 'Repair App Config' });
      await modal.getByRole('textbox').fill('purge');
      await modal.getByRole('button', { name: 'Repair App Config' }).click();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'The app config fixture is repaired.' }),
      ).toBeVisible();
      await expect(banner(page, 'unexpected')).toHaveCount(0);
      await expect(
        page.getByText(/App Config Fixture Registered - All/),
      ).toBeVisible();
      expect(await findDefinition(name)).toBeUndefined();
    },
  );
});
