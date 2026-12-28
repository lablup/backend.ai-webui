// Scenario tests of the Runtime parameter feature (rules: e2e/README.md). The
// parameter and the runtime variant it belongs to are made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import { uniqueName } from '../../utils/scenario-admin';
import { test } from '../../utils/scenario-api';
import {
  createParameter,
  createRuntimeVariant,
  findParameter,
  removeParameter,
} from '../../utils/scenario-runtime';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/deployments' };

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, name: string) => {
  await navigateTo(
    page,
    `admin/deployments?${new URLSearchParams({
      tab: 'runtime-variant-presets',
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

// A mutation on a loaded server answers later than `expect` waits.
const toast = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text).first();

test.describe(
  'Runtime parameter scenarios',
  { tag: ['@runtime-parameter'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'makes runtime variants and parameters; runs only with E2E_PART=admin',
    );

    test(
      'Admin can create a runtime parameter',
      {
        tag: ['@scenario', '@sc:runtime-parameter.create'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        const variant = await createRuntimeVariant(cleanup);
        const name = uniqueName('param');
        const key = name.replaceAll('-', '_').toUpperCase();
        cleanup(() => removeParameter(name));

        await loginAsAdmin(page, request);
        await openList(page, name);
        await page.getByRole('button', { name: 'Create Parameter' }).click();
        const modal = page.getByRole('dialog', { name: 'Create Parameter' });
        await modal
          .getByRole('combobox', { name: 'Runtime Variant', exact: true })
          .click();
        const picker = page.getByRole('dialog', {
          name: 'Runtime Variant',
          exact: true,
        });
        await picker
          .getByRole('combobox', { name: 'Search options' })
          .fill(variant.name);
        // Picked before the server search answers, an option moves under the pointer.
        await expect(picker.getByRole('option')).toHaveCount(1, {
          timeout: 20_000,
        });
        await picker.getByRole('option', { name: variant.name }).click();
        await modal.getByLabel('Name', { exact: true }).fill(name);
        await modal.getByLabel('Key', { exact: true }).fill(key);
        await modal.getByLabel('Default Value', { exact: true }).fill('42');
        await modal.getByRole('button', { name: 'Create' }).click();

        await expect(
          toast(page, 'Runtime parameter has been created.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toContainText(key);
        expect(await findParameter(name)).toMatchObject({
          runtimeVariantId: variant.entityId,
          key,
          presetTarget: 'ENV',
          valueType: 'STR',
          defaultValue: '42',
        });
      },
    );

    test(
      'Admin can edit a runtime parameter',
      { tag: ['@scenario', '@sc:runtime-parameter.edit'], annotation: ROUTE },
      async ({ page, request, cleanup }) => {
        const variant = await createRuntimeVariant(cleanup);
        const { name, key } = await createParameter(cleanup, variant.entityId);

        await loginAsAdmin(page, request);
        await openList(page, name);
        await clickRowAction(page, rowOf(page, name), 'Edit');
        const modal = page.getByRole('dialog', { name: 'Edit Parameter' });
        await expect(modal.getByLabel('Key', { exact: true })).toHaveValue(key);
        await modal.getByLabel('Key', { exact: true }).fill(`${key}_EDITED`);
        await modal.getByLabel('Default Value', { exact: true }).fill('after');
        await modal.getByRole('button', { name: 'Save' }).click();

        await expect(
          toast(page, 'Runtime parameter has been updated.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toContainText(`${key}_EDITED`);
        expect(await findParameter(name)).toMatchObject({
          key: `${key}_EDITED`,
          defaultValue: 'after',
        });
      },
    );

    test(
      'Admin can delete a runtime parameter',
      {
        tag: ['@scenario', '@sc:runtime-parameter.delete'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        const variant = await createRuntimeVariant(cleanup);
        const { name } = await createParameter(cleanup, variant.entityId);

        await loginAsAdmin(page, request);
        await openList(page, name);
        await clickRowAction(page, rowOf(page, name), 'Delete');
        const modal = page
          .getByRole('dialog')
          .or(page.getByRole('alertdialog'))
          .filter({ hasText: name });
        const remove = modal.getByRole('button', {
          name: 'Delete',
          exact: true,
        });
        await expect(remove).toBeDisabled();
        await modal.getByRole('textbox').fill(name);
        await remove.click();

        await expect(
          toast(page, 'Runtime parameter has been deleted.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toHaveCount(0);
        expect(await findParameter(name)).toBeUndefined();
      },
    );
  },
);
