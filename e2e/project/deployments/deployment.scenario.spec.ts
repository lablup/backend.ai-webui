// Scenario tests of the Deployment feature (rules: e2e/README.md).
// The superadmin makes deployments: the everyday user of the stack cannot.
import { resolveE2EParts } from '../../e2e-parts';
import { apiGql, test } from '../../utils/scenario-api';
import {
  addRevision,
  createDeployment,
  createModelFolder,
  createRevisionPreset,
  currentModelFolderId,
  detailPath,
  findDeployment,
  pickOption,
  removeDeployment,
  uniqueName,
} from '../../utils/scenario-deployment';
import {
  loginAsAdmin,
  navigateTo,
  selectPropertyFilter,
} from '../../utils/test-util';
import { expect, type Locator, type Page } from '@playwright/test';

const LIST_ROUTE = {
  type: 'route',
  description: '/project/:projectName/deployments',
};
const DETAIL_ROUTE = {
  type: 'route',
  description: '/project/:projectName/deployments/:deploymentId',
};

const ADDRESS_PENDING = { type: 'fixme', description: 'Not written yet.' };

// A page's first load can take longer than an assertion waits.
const PAGE_LOAD = { timeout: 30_000 };
// A replica takes a while to start.
const REPLICA_START = { timeout: 90_000 };

// A deployment preset is a public object, so it is made only on the dedicated
// admin server (rule 5 of e2e-admin-prep-via-api). The page sends the preset's
// ID to the server, so a mocked preset cannot stand in for a real one.
const skipUnlessAdminPart = () =>
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'Makes a public deployment preset: runs only with E2E_PART=admin,project (or admin,user / admin,all).',
  );

const card = (page: Page, title: string) =>
  page
    .locator('.bai-card')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last();

const rowOf = (scope: Page | Locator, text: string | RegExp) =>
  scope.getByRole('row').filter({ hasText: text });

const openTab = (
  page: Page,
  name: 'Overview' | 'Revision' | 'Replicas' | 'Auto-scaling',
) => page.getByRole('button', { name, exact: true }).click(PAGE_LOAD);

/** Fills what Advanced Mode asks of a model revision. */
async function fillAdvancedRevision(
  page: Page,
  dialog: Locator,
  folderName: string,
) {
  await dialog.getByRole('radio', { name: 'Advanced Mode' }).click();
  await pickOption(page, 'Model Folder', folderName);
  await pickOption(page, 'Runtime', 'nim');
  const preset = dialog.getByRole('button', { name: 'Resource Presets' });
  await preset.click(PAGE_LOAD);
  await page
    .getByRole('option', { name: /^Minimum requirements/ })
    .first()
    .click();
  await expect(preset).toContainText('Minimum requirements');
}

async function openDetail(
  page: Page,
  deployment: { id: string; name: string },
) {
  await navigateTo(page, detailPath(deployment.id));
  await expect(
    page.getByRole('heading', { name: deployment.name, exact: true }),
  ).toBeVisible(PAGE_LOAD);
}

async function expectReady(page: Page, name: string) {
  await expect(page.getByText('Deployment is ready')).toBeVisible(
    REPLICA_START,
  );
  const deployment = await findDeployment(name);
  expect(deployment?.state).toBe('READY');
  expect(deployment?.replicas.items.map((replica) => replica.state)).toContain(
    'RUNNING',
  );
}

/** Creates an auto scaling rule through the API on the preset of this name. */
async function createRule(deploymentId: string, presetName: string) {
  const presetId = await metricPresetId(presetName);
  await apiGql(
    `mutation ($id: UUID!, $input: CreateDeploymentAutoScalingRuleInput!) {
       createDeploymentAutoScalingRule(deploymentId: $id, input: $input) { id }
     }`,
    {
      id: deploymentId,
      input: {
        metricPresetId: presetId,
        maxThreshold: '80',
        stepSize: 1,
        cooldownSeconds: 300,
        maxReplicas: 2,
      },
    },
  );
  return presetId;
}

const METRIC_PRESET = 'vLLM Queued Requests (avg)';

async function metricPresetId(name: string) {
  const { publicMetricPresets } = await apiGql<{
    publicMetricPresets: { items: { entityId: string; name: string }[] };
  }>(`{ publicMetricPresets(limit: 100) { items { entityId name } } }`);
  return publicMetricPresets.items.find((preset) => preset.name === name)!
    .entityId;
}

const rulesOf = async (name: string) =>
  (await findDeployment(name))?.autoScalingRules.items;

test.describe('Deployment scenarios', { tag: ['@deployment'] }, () => {
  test(
    'A user can create a deployment from a model folder that becomes ready',
    {
      tag: ['@scenario', '@sc:deployment.create'],
      annotation: [LIST_ROUTE, DETAIL_ROUTE],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const name = uniqueName('dep');
      cleanup(() => removeDeployment(name));

      await navigateTo(page, 'project/default/deployments');
      await page
        .getByRole('button', { name: 'Create Deployment', exact: true })
        .click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', { name: /Create Deployment/ });
      await dialog
        .getByRole('textbox', { name: 'Deployment Name' })
        .fill(name, PAGE_LOAD);
      await pickOption(page, 'Resource Group', 'default');
      await fillAdvancedRevision(page, dialog, folder.name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();

      await expect(page).toHaveURL(/\/deployments\/[0-9a-f-]{36}/, PAGE_LOAD);
      await expect(
        page.getByRole('heading', { name, exact: true }),
      ).toBeVisible(PAGE_LOAD);
      await expectReady(page, name);
      const created = await findDeployment(name);
      expect(await currentModelFolderId(created!.entityId)).toBe(folder.id);
    },
  );

  test(
    'A user can start a deployment from a data folder',
    {
      tag: ['@scenario', '@sc:deployment.create-from-folder'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        DETAIL_ROUTE,
      ],
    },
    async ({ page, request, cleanup }) => {
      skipUnlessAdminPart();
      await loginAsAdmin(page, request);
      const preset = await createRevisionPreset(cleanup);
      const folder = await createModelFolder(cleanup);
      // The window names the deployment after the folder.
      cleanup(() => removeDeployment(folder.name));

      await navigateTo(page, 'project/default/data');
      await selectPropertyFilter(page, 'Name', folder.name);
      await rowOf(page, folder.name)
        .getByTestId('bai-name-action-start-service')
        .click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', {
        name: 'Create New Deployment with Preset',
      });
      await expect(
        dialog.getByRole('textbox', { name: 'Deployment Name' }),
      ).toHaveValue(folder.name, PAGE_LOAD);
      await pickOption(page, 'Runtime', 'nim');
      await pickOption(page, 'Preset', preset.name);
      await pickOption(page, 'Resource Group', 'default');
      await dialog.getByRole('button', { name: 'Deploy', exact: true }).click();

      await expect(page).toHaveURL(/\/deployments\/[0-9a-f-]{36}/, PAGE_LOAD);
      await expect(
        page.getByRole('heading', { name: folder.name, exact: true }),
      ).toBeVisible(PAGE_LOAD);
      await expectReady(page, folder.name);
      const created = await findDeployment(folder.name);
      expect(await currentModelFolderId(created!.entityId)).toBe(folder.id);
    },
  );

  test(
    'A user can create a general deployment from an image',
    {
      tag: ['@scenario', '@sc:deployment.create-general'],
      annotation: [LIST_ROUTE, DETAIL_ROUTE],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('general');
      cleanup(() => removeDeployment(name));

      await navigateTo(page, 'project/default/deployments');
      await page
        .getByRole('button', { name: 'General Deployments', exact: true })
        .click(PAGE_LOAD);
      await page
        .getByRole('button', { name: 'Create General Deployment' })
        .click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', {
        name: /Create General Deployment/,
      });
      await dialog
        .getByRole('textbox', { name: 'Deployment Name' })
        .fill(name, PAGE_LOAD);
      await pickOption(page, 'Resource Group', 'default');
      await dialog
        .getByRole('spinbutton', { name: 'Port 1' })
        .fill('8000', PAGE_LOAD);
      const preset = dialog.getByRole('button', { name: 'Resource Presets' });
      await preset.click(PAGE_LOAD);
      await page
        .getByRole('option', { name: /^Minimum requirements/ })
        .first()
        .click();
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();

      await expect(page).toHaveURL(/\/deployments\/[0-9a-f-]{36}/, PAGE_LOAD);
      await expect(
        page.getByRole('heading', { name, exact: true }),
      ).toBeVisible(PAGE_LOAD);
      await expect(card(page, 'Connection')).toContainText('8000 HTTP');
      await expectReady(page, name);
      const created = await findDeployment(name);
      expect(created?.managedBy).toBeNull();
      // The form picks the image; the page shows the one the server stored.
      await expect(card(page, 'Execution')).toContainText(
        created!.currentRevision!.image!.architecture,
      );
    },
  );

  test(
    'A user can view the status, replicas and audit log of a deployment',
    {
      tag: ['@scenario', '@sc:deployment.view-detail'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
        replicas: 1,
      });
      await expect
        .poll(
          async () => (await findDeployment(deployment.name))?.state,
          REPLICA_START,
        )
        .toBe('READY');
      const server = await findDeployment(deployment.name);
      const replica = server!.replicas.items.find(
        (item) => item.state === 'RUNNING',
      )!;

      await openDetail(page, deployment);
      await expect(page.getByText('Deployment is ready')).toBeVisible(
        PAGE_LOAD,
      );
      await expect(card(page, 'Basic Information')).toContainText(
        deployment.id,
      );
      await openTab(page, 'Replicas');
      await expect(
        rowOf(card(page, 'Replicas'), replica.fieldId),
      ).toContainText('Running', PAGE_LOAD);

      await openTab(page, 'Revision');
      await page
        .getByRole('button', { name: 'Audit Log', exact: true })
        .click();
      const auditLog = page.getByRole('table').filter({
        has: page.getByRole('columnheader', { name: 'Triggered By' }),
      });
      await expect(rowOf(auditLog, 'Create model deployment')).toBeVisible(
        PAGE_LOAD,
      );
    },
  );

  test.fixme(
    'A user can view the log of a replica',
    {
      tag: ['@scenario', '@sc:deployment.view-logs'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description: 'Cannot run: v2 returns an empty log body.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can add a revision from a preset',
    {
      tag: ['@scenario', '@sc:deployment.add-revision-preset'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      skipUnlessAdminPart();
      await loginAsAdmin(page, request);
      const preset = await createRevisionPreset(cleanup);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });

      await openDetail(page, deployment);
      await page.getByRole('button', { name: 'Add Revision' }).first().click();
      const dialog = page.getByRole('dialog', { name: /Add Revision/ });
      await dialog.getByRole('radio', { name: 'Preset Mode' }).click(PAGE_LOAD);
      // The folder and the runtime start from the current revision.
      await expect(
        dialog.getByRole('combobox', { name: 'Model Folder' }),
      ).toContainText(folder.name, PAGE_LOAD);
      await expect(
        dialog.getByRole('combobox', { name: 'Runtime' }),
      ).toContainText('nim', PAGE_LOAD);
      await pickOption(page, 'Preset', preset.name);
      await dialog.getByRole('button', { name: 'Add Revision' }).click();
      await expect(dialog).toBeHidden(PAGE_LOAD);

      await expect
        .poll(
          async () =>
            (await findDeployment(deployment.name))?.currentRevision
              ?.revisionNumber,
          REPLICA_START,
        )
        .toBe(2);
      const current = (await findDeployment(deployment.name))!.currentRevision!;
      expect(current.resourceSlots).toContainEqual(
        expect.objectContaining({ slotName: 'mem' }),
      );
      const memory = current.resourceSlots!.find((s) => s.slotName === 'mem')!;
      expect(Number(memory.quantity)).toBe(preset.memoryBytes);
      await openDetail(page, deployment);
      await openTab(page, 'Revision');
      await expect(rowOf(page, '#2')).toContainText('Current', PAGE_LOAD);
    },
  );

  test(
    'A user can add a revision by entering it',
    {
      tag: ['@scenario', '@sc:deployment.add-revision-custom'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });

      await openDetail(page, deployment);
      await page.getByRole('button', { name: 'Add Revision' }).first().click();
      const dialog = page.getByRole('dialog', { name: /Add Revision/ });
      await fillAdvancedRevision(page, dialog, folder.name);
      await dialog
        .getByRole('button', { name: 'Add environment variables' })
        .click();
      await dialog
        .getByRole('combobox', { name: 'Variable' })
        .fill('E2E_ENTRY');
      await dialog.getByRole('textbox', { name: 'Value' }).fill('typed');
      await dialog.getByRole('button', { name: 'Add Revision' }).click();
      await expect(dialog).toBeHidden(PAGE_LOAD);

      await expect
        .poll(
          async () =>
            (await findDeployment(deployment.name))?.currentRevision
              ?.revisionNumber,
          REPLICA_START,
        )
        .toBe(2);
      const current = (await findDeployment(deployment.name))!.currentRevision!;
      // The server adds the model's own variables.
      expect(current.environ).toMatchObject({ E2E_ENTRY: 'typed' });
      await openDetail(page, deployment);
      await openTab(page, 'Revision');
      await expect(rowOf(page, '#2')).toContainText('Current', PAGE_LOAD);
    },
  );

  test(
    'A user can compare two revisions',
    {
      tag: ['@scenario', '@sc:deployment.compare-revisions'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
        environ: { E2E_STAGE: 'first-value' },
      });
      await addRevision(deployment, folder.id, { E2E_STAGE: 'second-value' });

      await openDetail(page, deployment);
      await openTab(page, 'Revision');
      await rowOf(page, '#1').getByRole('checkbox').check(PAGE_LOAD);
      await rowOf(page, '#2').getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Compare', exact: true }).click();

      const drawer = page.getByRole('dialog', { name: 'Compare Revisions' });
      await drawer
        .getByRole('switch', { name: 'Show values' })
        .click(PAGE_LOAD);
      await expect(rowOf(drawer, 'E2E_STAGE')).toContainText(
        'second-value',
        PAGE_LOAD,
      );
      await expect(rowOf(drawer, 'E2E_STAGE')).toContainText('first-value');
    },
  );

  test(
    'A user can apply an earlier revision again',
    {
      tag: ['@scenario', '@sc:deployment.rollback'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
        environ: { E2E_STAGE: 'first-value' },
      });
      await addRevision(deployment, folder.id, { E2E_STAGE: 'second-value' });

      await openDetail(page, deployment);
      await openTab(page, 'Revision');
      await rowOf(page, '#1')
        .getByRole('button', { name: 'Apply', exact: true })
        .click(PAGE_LOAD);
      await page
        .getByRole('dialog', { name: 'Apply', exact: true })
        .getByRole('button', { name: 'Apply', exact: true })
        .click();

      await expect
        .poll(
          async () =>
            (await findDeployment(deployment.name))?.currentRevision
              ?.revisionNumber,
          REPLICA_START,
        )
        .toBe(1);
      await openDetail(page, deployment);
      await openTab(page, 'Revision');
      await expect(rowOf(page, '#1')).toContainText('Current', PAGE_LOAD);
      await expect(rowOf(page, '#2')).not.toContainText('Current');
    },
  );

  test(
    'A user can change the number of replicas',
    {
      tag: ['@scenario', '@sc:deployment.scale'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
        replicas: 1,
      });

      await openDetail(page, deployment);
      await card(page, 'Basic Information')
        .getByRole('button', { name: 'Edit', exact: true })
        .click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', { name: 'Edit Deployment' });
      await dialog
        .getByRole('spinbutton', { name: 'Desired Replicas' })
        .fill('2');
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden(PAGE_LOAD);

      await expect
        .poll(
          async () =>
            (await findDeployment(deployment.name))?.replicas.items.filter(
              (replica) => replica.state === 'RUNNING',
            ).length,
          REPLICA_START,
        )
        .toBe(2);
      const server = (await findDeployment(deployment.name))!;
      expect(server.replicaCount).toBe(2);
      await openDetail(page, deployment);
      await openTab(page, 'Replicas');
      for (const replica of server.replicas.items) {
        await expect(
          rowOf(card(page, 'Replicas'), replica.fieldId),
        ).toBeVisible(PAGE_LOAD);
      }
    },
  );

  test(
    'A user can add an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.create-scaling-rule'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });

      await openDetail(page, deployment);
      await openTab(page, 'Auto-scaling');
      await page.getByRole('button', { name: 'Add Rules' }).click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', {
        name: 'Add Auto Scaling Rule',
      });
      await dialog
        .getByRole('button', { name: /^Metric Preset/ })
        .click(PAGE_LOAD);
      await page
        .getByRole('option', { name: METRIC_PRESET, exact: true })
        .click();
      await dialog
        .getByRole('spinbutton', { name: 'Max Threshold' })
        .fill('80');
      await dialog.getByRole('spinbutton', { name: 'Max Replicas' }).fill('2');
      await dialog.getByRole('button', { name: 'OK' }).click();
      await expect(dialog).toBeHidden(PAGE_LOAD);

      await expect(
        rowOf(card(page, 'Auto-scaling'), METRIC_PRESET),
      ).toContainText('80', PAGE_LOAD);
      expect(await rulesOf(deployment.name)).toEqual([
        expect.objectContaining({
          metricPresetId: await metricPresetId(METRIC_PRESET),
          maxThreshold: expect.stringMatching(/^80(\.0+)?$/),
          minThreshold: null,
          stepSize: 1,
          maxReplicas: 2,
        }),
      ]);
    },
  );

  test(
    'A user can edit an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.edit-scaling-rule'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });
      await createRule(deployment.id, METRIC_PRESET);

      await openDetail(page, deployment);
      await openTab(page, 'Auto-scaling');
      const row = rowOf(card(page, 'Auto-scaling'), METRIC_PRESET);
      await row.getByRole('button', { name: 'Edit' }).click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', {
        name: 'Edit Auto Scaling Rule',
      });
      const threshold = dialog.getByRole('spinbutton', {
        name: 'Max Threshold',
      });
      await expect(threshold).toHaveValue('80', PAGE_LOAD);
      await threshold.fill('95');
      await dialog.getByRole('spinbutton', { name: 'Step Size' }).fill('2');
      await dialog.getByRole('button', { name: 'OK' }).click();
      await expect(dialog).toBeHidden(PAGE_LOAD);

      await expect(row).toContainText('95', PAGE_LOAD);
      expect(await rulesOf(deployment.name)).toEqual([
        expect.objectContaining({
          maxThreshold: expect.stringMatching(/^95(\.0+)?$/),
          stepSize: 2,
        }),
      ]);
    },
  );

  test(
    'A user can delete an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.delete-scaling-rule'],
      annotation: DETAIL_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });
      await createRule(deployment.id, METRIC_PRESET);

      await openDetail(page, deployment);
      await openTab(page, 'Auto-scaling');
      const row = rowOf(card(page, 'Auto-scaling'), METRIC_PRESET);
      await row.getByRole('button', { name: 'Delete' }).click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', {
        name: 'Delete Auto Scaling Rule',
      });
      await dialog.getByRole('button', { name: 'Delete', exact: true }).click();

      await expect(row).toHaveCount(0, PAGE_LOAD);
      await expect.poll(() => rulesOf(deployment.name)).toEqual([]);
    },
  );

  test.fixme(
    'A user can issue an access token',
    {
      tag: ['@scenario', '@sc:deployment.create-access-token'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack creates no deployment address.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an access token',
    {
      tag: ['@scenario', '@sc:deployment.delete-access-token'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack creates no deployment address.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can delete a deployment and find it in the terminated tab',
    {
      tag: ['@scenario', '@sc:deployment.delete'],
      annotation: LIST_ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
      });
      const filter = encodeURIComponent(
        JSON.stringify({ name: { iContains: deployment.name } }),
      );

      await navigateTo(page, `project/default/deployments?filter=${filter}`);
      // A deployment with no replicas is listed as paused.
      await page.getByRole('radio', { name: 'Paused' }).click(PAGE_LOAD);
      const row = rowOf(page, deployment.name);
      await row
        .getByRole('button', { name: 'Delete Deployment' })
        .click(PAGE_LOAD);
      const dialog = page.getByRole('dialog', { name: 'Delete Deployment' });
      await dialog.getByRole('textbox').fill(deployment.name);
      await dialog.getByRole('button', { name: 'Delete', exact: true }).click();

      await expect(row).toHaveCount(0, PAGE_LOAD);
      await page.getByRole('radio', { name: 'Terminated' }).click();
      await expect(row).toBeVisible(PAGE_LOAD);
      await expect
        .poll(
          async () => (await findDeployment(deployment.name))?.state,
          REPLICA_START,
        )
        .toBe('TERMINATED');
    },
  );

  test.fixme(
    'A user can view the addresses of a deployment',
    {
      tag: ['@scenario', '@sc:deployment.view-addresses'],
      annotation: [DETAIL_ROUTE, ADDRESS_PENDING],
    },
    async () => {},
  );

  test.fixme(
    'A user can add an address to a deployment',
    {
      tag: ['@scenario', '@sc:deployment.add-address'],
      annotation: [DETAIL_ROUTE, ADDRESS_PENDING],
    },
    async () => {},
  );
});
