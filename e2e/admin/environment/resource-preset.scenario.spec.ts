// Scenario tests of the Resource preset feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { sizeInput } from '../../utils/scenario-environment';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Locator, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/environment' };

async function findPreset(name: string) {
  const { adminResourcePresets } = await apiGql<{
    adminResourcePresets: {
      items: {
        entityId: string;
        sharedMemory: string | number | null;
        resourceGroupId: string | null;
        resourceSlots: { slotName: string; quantity: string }[];
      }[];
    };
  }>(
    `query ($name: String!) {
       adminResourcePresets(filter: { name: { equals: $name } }) {
         items {
           entityId sharedMemory resourceGroupId
           resourceSlots { slotName quantity }
         }
       }
     }`,
    { name },
  );
  return adminResourcePresets.items.at(0);
}

const removePreset = async (name: string) => {
  const preset = await findPreset(name);
  if (preset) {
    await apiGql(
      `mutation ($id: UUID!) { purgeResourcePreset(id: $id) { entityId } }`,
      { id: preset.entityId },
    );
  }
};

/** The quantity of every slot of the preset, as a number. */
const slotsOf = async (name: string) =>
  Object.fromEntries(
    (await findPreset(name))?.resourceSlots.map((slot) => [
      slot.slotName,
      Number(slot.quantity),
    ]) ?? [],
  );

/** The cell of a preset row that lists its CPU and memory. */
const resourcesOf = (row: Locator) =>
  row.getByRole('cell').filter({ hasText: 'Core' });

/** The list narrowed to one preset by the URL the filter writes. */
const openPreset = (page: Page, name: string) =>
  navigateTo(
    page,
    `admin/environment?${new URLSearchParams({
      tab: 'preset',
      filter: JSON.stringify({ name: { contains: name } }),
    })}`,
  );

test.describe(
  'Resource preset scenarios',
  { tag: ['@resource-preset'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'changes server-global settings; runs only with E2E_PART=admin',
    );

    test(
      'Admin can create a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.create'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('preset');
        cleanup(() => removePreset(name));
        await openPreset(page, name);

        await page.getByRole('button', { name: 'Create Preset' }).click();
        const modal = page.getByRole('dialog', {
          name: 'Create Resource Preset',
        });
        await modal.getByRole('textbox', { name: 'Preset Name' }).fill(name);
        await modal.getByRole('spinbutton', { name: 'CPU' }).fill('3');
        await sizeInput(modal, 'Memory').fill('2');
        await sizeInput(modal, 'Shared Memory').fill('1');
        await modal.getByRole('button', { name: 'Create' }).click();
        await expect(modal).toBeHidden();

        const row = page.getByRole('row').filter({ hasText: name });
        const resources = resourcesOf(row);
        await expect(resources.getByText('3', { exact: true })).toBeVisible();
        await expect(resources).toContainText('2GiB');
        await expect(row).toContainText('1GiB');
        expect(await slotsOf(name)).toMatchObject({
          cpu: 3,
          mem: 2 * 1024 ** 3,
        });
        expect(Number((await findPreset(name))?.sharedMemory)).toBe(1024 ** 3);
      },
    );

    test(
      'Admin can edit a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.edit'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('preset');
        // Sizes no unit holds in a short number: the edit must keep them.
        const memory = 1_234_567_890;
        const sharedMemory = 67_108_865;
        cleanup(() => removePreset(name));
        await apiGql(
          `mutation ($input: AdminCreateResourcePresetInput!) {
             adminCreateResourcePreset(input: $input) { entityId }
           }`,
          {
            input: {
              name,
              sharedMemory,
              resourceSlots: [
                { slotName: 'cpu', quantity: '1' },
                { slotName: 'mem', quantity: String(memory) },
              ],
            },
          },
        );
        await openPreset(page, name);

        const row = page.getByRole('row').filter({ hasText: name });
        await row.getByRole('button', { name: 'Edit' }).click();
        const modal = page.getByRole('dialog', {
          name: 'Edit Resource Preset',
        });
        await modal.getByRole('spinbutton', { name: 'CPU' }).fill('2');
        await modal.getByRole('button', { name: 'Save' }).click();
        await expect(modal).toBeHidden();

        await expect(
          page
            .getByRole('status')
            .filter({ hasText: 'Resource preset updated' }),
        ).toBeVisible();
        await expect(
          resourcesOf(row).getByText('2', { exact: true }),
        ).toBeVisible();
        expect(await slotsOf(name)).toMatchObject({ cpu: 2, mem: memory });
        expect(Number((await findPreset(name))?.sharedMemory)).toBe(
          sharedMemory,
        );
      },
    );

    test(
      'Admin can delete a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.delete'],
        annotation: ROUTE,
      },
      async ({ page, request, cleanup }) => {
        await loginAsAdmin(page, request);
        const name = uniqueName('preset');
        cleanup(() => removePreset(name));
        await apiGql(
          `mutation ($input: AdminCreateResourcePresetInput!) {
             adminCreateResourcePreset(input: $input) { entityId }
           }`,
          {
            input: {
              name,
              resourceSlots: [
                { slotName: 'cpu', quantity: '1' },
                { slotName: 'mem', quantity: '1073741824' },
              ],
            },
          },
        );
        await openPreset(page, name);

        const row = page.getByRole('row').filter({ hasText: name });
        await row.getByRole('button', { name: 'Delete' }).click();
        const modal = page.getByRole('dialog');
        const confirm = modal.getByRole('button', { name: 'Delete' });
        await expect(confirm).toBeDisabled();
        await modal.getByRole('textbox').fill(name);
        await confirm.click();

        await expect(row).toHaveCount(0);
        expect(await findPreset(name)).toBeUndefined();
      },
    );
  },
);
