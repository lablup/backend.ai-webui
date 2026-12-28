// Scenario tests of the Prometheus preset feature (rules: e2e/README.md).
// Every preset is made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import { uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/deployments' };

type Cleanup = (remove: () => Promise<unknown>) => void;

type ServerPreset = {
  entityId: string;
  name: string;
  description: string | null;
  metricName: string;
  queryTemplate: string;
  timeWindow: string | null;
};

async function findPreset(name: string): Promise<ServerPreset | undefined> {
  const { adminMetricPresets } = await apiGql<{
    adminMetricPresets: { items: ServerPreset[] };
  }>(
    `query ($filter: AdminMetricPresetFilter) {
       adminMetricPresets(filter: $filter, limit: 1) {
         items {
           entityId name description metricName queryTemplate timeWindow
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminMetricPresets.items[0];
}

async function removePreset(name: string) {
  const preset = await findPreset(name);
  if (!preset) return;
  await apiGql(
    `mutation ($id: UUID!) { purgeMetricPreset(id: $id) { entityId } }`,
    { id: preset.entityId },
  );
}

async function createPreset(cleanup: Cleanup) {
  const name = uniqueName('metric');
  cleanup(() => removePreset(name));
  await apiGql(
    `mutation ($input: CreateMetricPresetInput!) {
       adminCreateMetricPreset(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        description: 'Before',
        metricName: 'e2e_metric',
        queryTemplate: 'sum(e2e_metric)',
        filterLabels: [],
        groupLabels: [],
      },
    },
  );
  return name;
}

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, name: string) => {
  await navigateTo(
    page,
    `admin/deployments?${new URLSearchParams({
      tab: 'prometheus-preset',
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

// A mutation on a loaded server answers later than `expect` waits.
const toast = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text).first();

test.describe(
  'Prometheus preset scenarios',
  { tag: ['@prometheus-preset'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'makes Prometheus presets; runs only with E2E_PART=admin',
    );

    test(
      'Admin can create a Prometheus preset',
      {
        tag: ['@scenario', '@sc:prometheus-preset.create'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        const name = uniqueName('metric');
        cleanup(() => removePreset(name));

        await loginAsAdmin(page, request);
        await openList(page, name);
        await page.getByRole('button', { name: 'Create Preset' }).click();
        const modal = page.getByRole('dialog', { name: 'Create Preset' });
        const field = (label: string) =>
          modal.getByRole('textbox', { name: label, exact: true });
        await field('Name').fill(name);
        await field('Description').fill('Created by a scenario');
        await field('Metric Name').fill('e2e_metric');
        await field('Query Template').fill('sum(e2e_metric)');
        await field('Time Window').fill('10m');
        await modal.getByRole('button', { name: 'Create' }).click();

        await expect(
          toast(page, 'Prometheus query preset has been successfully created.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(modal).toBeHidden();
        await expect(rowOf(page, name)).toContainText('e2e_metric');
        expect(await findPreset(name)).toMatchObject({
          description: 'Created by a scenario',
          metricName: 'e2e_metric',
          queryTemplate: 'sum(e2e_metric)',
          timeWindow: '10m',
        });
      },
    );

    test(
      'Admin can edit a Prometheus preset',
      { tag: ['@scenario', '@sc:prometheus-preset.edit'], annotation: ROUTE },
      async ({ page, request, cleanup }) => {
        const name = await createPreset(cleanup);

        await loginAsAdmin(page, request);
        await openList(page, name);
        await clickRowAction(page, rowOf(page, name), 'Edit');
        const modal = page.getByRole('dialog', { name: 'Edit Preset' });
        const field = (label: string) =>
          modal.getByRole('textbox', { name: label, exact: true });
        await expect(field('Metric Name')).toHaveValue('e2e_metric');
        await field('Metric Name').fill('e2e_metric_total');
        await field('Query Template').fill('sum(e2e_metric_total)');
        await modal.getByRole('button', { name: 'Save' }).click();

        await expect(
          toast(page, 'Prometheus query preset has been successfully updated.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toContainText('e2e_metric_total');
        expect(await findPreset(name)).toMatchObject({
          description: 'Before',
          metricName: 'e2e_metric_total',
          queryTemplate: 'sum(e2e_metric_total)',
        });
      },
    );

    test(
      'Admin can delete a Prometheus preset',
      { tag: ['@scenario', '@sc:prometheus-preset.delete'], annotation: ROUTE },
      async ({ page, request, cleanup }) => {
        const name = await createPreset(cleanup);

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
          toast(page, 'Prometheus query preset has been successfully deleted.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toHaveCount(0);
        expect(await findPreset(name)).toBeUndefined();
      },
    );
  },
);
