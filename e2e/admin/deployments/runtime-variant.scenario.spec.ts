// Scenario tests of the Runtime variant feature (rules: e2e/README.md). The
// variant and its parameter are made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import { test } from '../../utils/scenario-api';
import {
  createParameter,
  createRuntimeVariant,
} from '../../utils/scenario-runtime';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, name: string) => {
  await navigateTo(
    page,
    `admin/deployments?${new URLSearchParams({
      tab: 'runtime-variants',
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

test.describe(
  'Runtime variant scenarios',
  { tag: ['@runtime-variant'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'makes runtime variants and parameters; runs only with E2E_PART=admin',
    );

    test(
      'Admin can view the runtime variant list',
      {
        tag: ['@scenario', '@sc:runtime-variant.list'],
        annotation: { type: 'route', description: '/admin/deployments' },
      },
      async ({ page, request, cleanup }) => {
        const variant = await createRuntimeVariant(cleanup);
        await createParameter(cleanup, variant.entityId);

        await loginAsAdmin(page, request);
        await openList(page, variant.name);

        const row = page.getByRole('row').filter({ hasText: variant.name });
        await expect(
          row.getByRole('link', { name: variant.name, exact: true }),
          // The first load of the app and the list.
        ).toBeVisible({ timeout: 20_000 });
        await expect(
          row.getByRole('cell', { name: 'Made by a scenario' }),
        ).toBeVisible();
        // One runtime parameter and no deployment preset.
        await expect(
          row.getByRole('cell', { name: '1', exact: true }),
        ).toBeVisible();
        await expect(
          row.getByRole('cell', { name: '0', exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Admin can view a runtime variant detail',
      {
        tag: ['@scenario', '@sc:runtime-variant.view-detail'],
        annotation: {
          type: 'route',
          description: '/admin/deployments/runtime-variants/:runtimeVariantId',
        },
      },
      async ({ page, request, cleanup }) => {
        const variant = await createRuntimeVariant(cleanup);
        const parameter = await createParameter(cleanup, variant.entityId);

        await loginAsAdmin(page, request);
        await openList(page, variant.name);
        await page
          .getByRole('link', { name: variant.name, exact: true })
          .click();

        await expect(page).toHaveURL(
          new RegExp(`runtime-variants/${variant.entityId}`),
        );
        await expect(
          page.getByRole('heading', { name: variant.name }),
        ).toBeVisible();
        await expect(page.getByText('Execution Definition')).toBeVisible();
        const row = page.getByRole('row').filter({ hasText: parameter.key });
        await expect(
          row.getByRole('cell', { name: parameter.name, exact: true }),
        ).toBeVisible();
        await expect(
          row.getByRole('cell', { name: 'before', exact: true }),
        ).toBeVisible();
      },
    );
  },
);
