// Scenario tests of the Deployment preset feature (rules: e2e/README.md). Every
// preset is made for one test.
import { resolveE2EParts } from '../../e2e-parts';
import { uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { runnableImage } from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const LIST = { type: 'route', description: '/admin/deployments' };

type Cleanup = (remove: () => Promise<unknown>) => void;

type ServerPreset = {
  entityId: string;
  name: string;
  description: string | null;
  runtimeVariantId: string;
  imageId: string;
  resourceSlots: { slotName: string; quantity: string }[];
  deploymentDefaults: { replicaCount: number };
};

async function findPreset(name: string): Promise<ServerPreset | undefined> {
  const { adminDeploymentRevisionPresets } = await apiGql<{
    adminDeploymentRevisionPresets: { items: ServerPreset[] };
  }>(
    `query ($filter: AdminDeploymentRevisionPresetFilter) {
       adminDeploymentRevisionPresets(filter: $filter, limit: 1) {
         items {
           entityId name description runtimeVariantId imageId
           resourceSlots { slotName quantity }
           deploymentDefaults { replicaCount }
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminDeploymentRevisionPresets.items[0];
}

async function removePreset(name: string) {
  const preset = await findPreset(name);
  if (!preset) return;
  await apiGql(
    `mutation ($id: UUID!) {
       purgeDeploymentRevisionPreset(id: $id) { entityId }
     }`,
    { id: preset.entityId },
  );
}

/** The `nim` runtime and a ready image no other test registered. */
async function presetParts() {
  const { adminRuntimeVariants } = await apiGql<{
    adminRuntimeVariants: { items: { entityId: string }[] };
  }>(`{ adminRuntimeVariants(filter: { name: { equals: "nim" } }) {
          items { entityId }
        } }`);
  const image = await runnableImage();
  return {
    runtimeVariantId: adminRuntimeVariants.items[0].entityId,
    imageId: image.entityId,
    imageName: image.image,
    architecture: image.architecture,
  };
}

async function createPreset(cleanup: Cleanup) {
  const name = uniqueName('preset');
  cleanup(() => removePreset(name));
  const { runtimeVariantId, imageId } = await presetParts();
  await apiGql(
    `mutation ($input: CreateDeploymentRevisionPresetInput!) {
       adminCreateDeploymentRevisionPreset(input: $input) { entityId }
     }`,
    {
      input: {
        runtimeVariantId,
        imageId,
        name,
        description: 'Before',
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceSlots: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '268435456' },
        ],
        deploymentDefaults: { replicaCount: 1 },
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
      tab: 'deployment-presets',
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

// A mutation on a loaded server answers later than `expect` waits.
const toast = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text).first();

test.describe(
  'Deployment preset scenarios',
  { tag: ['@deployment-preset'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'makes deployment presets; runs only with E2E_PART=admin',
    );

    test(
      'Admin can create a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.create'],
        annotation: [
          {
            type: 'route',
            description: '/admin/deployments/deployment-presets/new',
          },
          LIST,
        ],
      },
      async ({ page, request, cleanup }) => {
        const { imageName, architecture, ...parts } = await presetParts();
        const name = uniqueName('preset');
        cleanup(() => removePreset(name));

        await loginAsAdmin(page, request);
        await openList(page, name);
        await page.getByRole('button', { name: 'Create Preset' }).click();
        await expect(page).toHaveURL(/deployment-presets\/new/);
        await page
          .getByRole('textbox', { name: 'Name', exact: true })
          .fill(name);
        await page
          .getByRole('textbox', { name: 'Description', exact: true })
          .fill('Created by a scenario');
        await page.getByRole('button', { name: 'Runtime' }).click();
        await page.getByRole('option', { name: 'nim', exact: true }).click();
        await page
          .getByRole('combobox', { name: 'Image', exact: true })
          .click();
        const picker = page.getByRole('dialog', { name: 'Image', exact: true });
        // The list shows `lablup/my-kernel:tag` as "My Kernel".
        const shownName = new RegExp(
          imageName.split(':')[0].split('/').pop()!.replace(/[-_]/g, '.'),
          'i',
        );
        await picker
          .getByRole('combobox', { name: 'Search options' })
          .fill(imageName.split(':')[0]);
        // Named, so the unfiltered list shown before the search answers is not
        // picked; its tag and architecture, so another test's image is not.
        await picker
          .getByRole('option', { name: shownName })
          .filter({
            has: page.getByText(imageName.split(':').pop()!, { exact: true }),
          })
          .filter({ has: page.getByText(architecture, { exact: true }) })
          .click();
        await expect(picker).toBeHidden();
        await page
          .getByRole('spinbutton', { name: 'CPU', exact: true })
          .fill('1');
        // The memory input has no name of its own.
        await page
          .getByRole('spinbutton', { name: 'Select Select', exact: true })
          .fill('1');
        await page
          .getByRole('spinbutton', { name: 'Replica Count', exact: true })
          .fill('2');
        await page.getByRole('button', { name: 'Skip to Review' }).click();
        await expect(page.getByText(name, { exact: true })).toBeVisible();
        await page.getByRole('button', { name: 'Create', exact: true }).click();

        await expect(
          toast(page, 'Deployment preset has been created.'),
        ).toBeVisible({ timeout: 20_000 });
        await openList(page, name);
        await expect(rowOf(page, name)).toBeVisible();
        const preset = await findPreset(name);
        expect(preset).toMatchObject({
          ...parts,
          description: 'Created by a scenario',
          deploymentDefaults: { replicaCount: 2 },
        });
        expect(
          Object.fromEntries(
            preset!.resourceSlots.map((s) => [s.slotName, Number(s.quantity)]),
          ),
        ).toEqual({ cpu: 1, mem: 1024 ** 3 });
      },
    );

    test(
      'Admin can edit a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.edit'],
        annotation: [
          {
            type: 'route',
            description: '/admin/deployments/deployment-presets/:presetId/edit',
          },
          LIST,
        ],
      },
      async ({ page, request, cleanup }) => {
        const name = await createPreset(cleanup);
        const before = await findPreset(name);

        await loginAsAdmin(page, request);
        await openList(page, name);
        await clickRowAction(page, rowOf(page, name), 'Edit');
        await expect(page).toHaveURL(
          new RegExp(`deployment-presets/${before!.entityId}/edit`),
        );
        const description = page.getByRole('textbox', {
          name: 'Description',
          exact: true,
        });
        await expect(description).toHaveValue('Before');
        await description.fill('After');
        await page
          .getByRole('spinbutton', { name: 'Replica Count', exact: true })
          .fill('3');
        await page.getByRole('button', { name: 'Skip to Review' }).click();
        await page.getByRole('button', { name: 'Save', exact: true }).click();

        await expect(
          toast(page, 'Deployment preset has been updated.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect
          .poll(() => findPreset(name))
          .toMatchObject({
            description: 'After',
            deploymentDefaults: { replicaCount: 3 },
            // The values the edit did not touch stay.
            imageId: before!.imageId,
            resourceSlots: before!.resourceSlots,
          });
        await openList(page, name);
        // The description column is hidden; the row shows the new replica count.
        await expect(
          rowOf(page, name).getByRole('cell', { name: '3', exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Admin can delete a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.delete'],
        annotation: LIST,
      },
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
          toast(page, 'Deployment preset has been deleted.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, name)).toHaveCount(0);
        expect(await findPreset(name)).toBeUndefined();
      },
    );
  },
);
