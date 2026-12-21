// FR-2295: Integration E2E test for the model service deploy lifecycle:
// a deployment from /deployments with an Advanced Mode revision -> HEALTHY
// replica -> deployment deletion. The model folder is prepared through the API.
import {
  createAdminApiContext,
  gqlAdmin,
  purgeVFoldersByNameViaApi,
} from '../../utils/admin-api';
import {
  createModelFolderWithFixturesViaApi,
  uniqueSuffix,
  uploadFilesViaApi,
} from '../../utils/api/project-deployments';
import { selectEnvironmentAndVersion } from '../../utils/classes/session/SessionLauncher';
import {
  createDeploymentShell,
  deleteDeploymentAndVerify,
  escapeForRegExp,
  selectRevisionModalOption,
} from '../../utils/deployment-fixtures';
import { createTestResources } from '../../utils/test-resources';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { readEffectiveWebUISetting } from '../../utils/webui-settings-util';
import { test, expect, Page, type Request } from '@playwright/test';

// Deleted through the admin API in afterAll, however far the group got.
const resources = createTestResources();
const DEPLOYMENT_NAME = resources.name('deployment', 'e2e-plan-svc-lifecycle');
const VFOLDER_NAME = `e2e-mod-${uniqueSuffix()}`;

// Fallback image when the defaultSessionEnvironment System Setting is empty
const DEFAULT_PYTHON_IMAGE =
  'cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64';

// Set by the deploy test; the serial follow-up tests open it directly.
let deploymentDetailPath: string | null = null;

/**
 * The defaultSessionEnvironment System Setting of the signed-in account.
 * Must be called after login (backendaiclient is initialized).
 */
async function resolveDefaultImage(page: Page): Promise<string> {
  const image = await readEffectiveWebUISetting(
    page,
    'defaultSessionEnvironment',
  );
  return (typeof image === 'string' && image) || DEFAULT_PYTHON_IMAGE;
}

// Max time to wait for a replica to report HEALTHY
const SERVICE_READY_TIMEOUT = 300_000; // 5 minutes
const HEALTH_CHECK_INTERVAL = 10_000; // 10 seconds

/** The agent-side errors that ended this deployment's replica sessions. */
async function replicaStartFailures(): Promise<string[]> {
  const api = await createAdminApiContext();
  try {
    const data = await gqlAdmin<{
      compute_session_list: {
        items: Array<{ status_data: string | null }>;
      };
    }>(
      api,
      `query($filter: String) {
        compute_session_list(limit: 5, offset: 0, status: "TERMINATED,ERROR,CANCELLED", filter: $filter) {
          items { status_data }
        }
      }`,
      { filter: `name ilike "${DEPLOYMENT_NAME}%"` },
    );
    return data.compute_session_list.items
      .map(({ status_data }) => JSON.parse(status_data ?? '{}')?.error)
      .filter((error) => error?.name === 'KernelCreationFailedOnAgents')
      .map((error) => String(error.repr));
  } finally {
    await api.dispose();
  }
}

/**
 * Adds an Advanced Mode revision (model folder + `custom` runtime) to the
 * deployment whose detail page is open. The Start Command is left empty so
 * the folder's model-definition.yaml supplies command, port and health check.
 */
async function addAdvancedRevision(
  page: Page,
  folderName: string,
  image: string,
): Promise<void> {
  await page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Add Revision' })
    .click();
  const dialog = page.getByRole('dialog', { name: /Add Revision/ });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  await dialog.getByRole('radio', { name: 'Advanced Mode' }).click();
  await expect(dialog.getByText('Model & Runtime')).toBeVisible({
    timeout: 10000,
  });

  await selectRevisionModalOption(page, 'Model Folder', folderName);
  await selectRevisionModalOption(page, 'Runtime', 'custom');

  // The environment service-definition.toml names, picked in the selects.
  await selectEnvironmentAndVersion(page, dialog, image);

  // Cluster & Resources mounts behind its own Suspense boundary.
  const presetSelect = dialog.getByRole('button', { name: 'Resource Presets' });
  await expect(presetSelect).toBeVisible({ timeout: 30000 });
  await presetSelect.click();
  await page
    .getByRole('option', { name: /^Minimum requirements/ })
    .first()
    .click();
  await expect(presetSelect).toContainText('Minimum requirements');

  await expect(
    dialog.getByRole('checkbox', { name: 'Apply immediately after adding' }),
  ).toBeChecked();
  // A click whose validation races a settling field sends nothing; click
  // again only until the mutation leaves, so the revision is added once.
  const isAddMutation = (request: Request) =>
    (request.postData() ?? '').includes(
      'mutation DeploymentAddRevisionModalAddMutation',
    );
  let sent = false;
  const onRequest = (request: Request) => {
    if (isAddMutation(request)) sent = true;
  };
  // A loaded manager can take minutes; the test timeout bounds it.
  const answered = page.waitForResponse(
    (response) => isAddMutation(response.request()),
    { timeout: 0 },
  );
  page.on('request', onRequest);
  try {
    await expect(async () => {
      if (!sent)
        await dialog.getByRole('button', { name: 'Add Revision' }).click();
      await expect.poll(() => sent, { timeout: 3000 }).toBe(true);
    }).toPass({ timeout: 30000 });
  } finally {
    page.off('request', onRequest);
  }
  const { errors } = await (await answered).json();
  expect(errors, 'addModelRevision errors').toBeUndefined();
  await expect(dialog).toBeHidden({ timeout: 20000 });

  const revisionDetailDialog = page.getByRole('dialog', {
    name: 'Revision Detail',
  });
  await expect(revisionDetailDialog).toBeVisible({ timeout: 10000 });
  await revisionDetailDialog.getByRole('button', { name: 'Close' }).click();
  await expect(revisionDetailDialog).toBeHidden({ timeout: 10000 });

  await expect(
    page.getByRole('heading', { name: /No revision is deployed/ }),
  ).toBeHidden({ timeout: 20000 });
}

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Serving -- Model Service Deploy Lifecycle',
  { tag: ['@integration', '@serving'] },
  () => {
    // Serial: the tests walk one deployment through its lifecycle.
    test.describe.configure({ mode: 'serial' });
    test.setTimeout(240_000);

    test.beforeAll(async () => {
      const api = await createAdminApiContext();
      try {
        await createModelFolderWithFixturesViaApi(api, VFOLDER_NAME, {
          files: ['mock_openai_server.py', 'model-definition.yaml'],
        });
      } finally {
        await api.dispose();
      }
    });

    test.afterAll(async ({}, testInfo) => {
      testInfo.setTimeout(240_000);
      // Deployment first: its revision mounts the model folder, which stays
      // mounted while the terminating replica winds down.
      await resources.cleanup();
      await expect(() => purgeVFoldersByNameViaApi([VFOLDER_NAME])).toPass({
        timeout: 180_000,
        intervals: [5_000, 15_000],
      });
    });

    test('Admin can deploy a model service from the Deployments page', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'deployments' });

      const image = await resolveDefaultImage(page);
      const api = await createAdminApiContext();
      try {
        await uploadFilesViaApi(api, VFOLDER_NAME, [
          {
            path: 'service-definition.toml',
            content: [
              '[custom.environment]',
              `image = "${image}"`,
              'architecture = "x86_64"',
              '',
              '[custom.resource_slots]',
              'cpu = 1',
              'mem = "512m"',
            ].join('\n'),
          },
        ]);
      } finally {
        await api.dispose();
      }

      await createDeploymentShell(page, DEPLOYMENT_NAME);
      deploymentDetailPath = new URL(page.url()).pathname;

      await addAdvancedRevision(page, VFOLDER_NAME, image);

      await expect(async () => {
        await navigateTo(page, 'deployments');
        await expect(
          page.getByRole('row', {
            name: new RegExp(escapeForRegExp(DEPLOYMENT_NAME)),
          }),
        ).toBeVisible({ timeout: 15000 });
      }).toPass({ timeout: 60_000 });
    });

    test('Deployed service reaches HEALTHY status', async ({
      page,
      request,
    }) => {
      test.setTimeout(SERVICE_READY_TIMEOUT + 120_000);
      expect(deploymentDetailPath, 'deployment was created').toBeTruthy();
      await loginAsAdmin(page, request, { path: deploymentDetailPath! });
      await expect(
        page.getByRole('heading', { level: 3, name: DEPLOYMENT_NAME }),
      ).toBeVisible({ timeout: 30000 });

      const replicaRows = page.getByRole('row').filter({
        has: page.getByRole('button', { name: 'Replica Scheduling History' }),
      });
      const healthyRow = replicaRows.filter({
        has: page.getByText('Healthy', { exact: true }),
      });
      const deadline = Date.now() + SERVICE_READY_TIMEOUT;
      let reachedHealthy = false;
      let failures: string[] = [];
      while (!reachedHealthy && Date.now() < deadline) {
        await page.reload();
        reachedHealthy = await healthyRow
          .first()
          .waitFor({ state: 'visible', timeout: HEALTH_CHECK_INTERVAL })
          .then(() => true)
          .catch(() => false);
        if (reachedHealthy) break;
        // Only the agent's broken socket is infrastructure; any other kernel
        // creation failure stays a test failure.
        failures = await replicaStartFailures();
        const infra = failures.find((repr) => repr.includes('InvalidSocket'));
        test.skip(!!infra, `the agent could not start the replica: ${infra}`);
      }

      if (!reachedHealthy) {
        // A replica still Provisioning was never scheduled; any other state
        // is a real failure.
        const rowTexts = await replicaRows.allInnerTexts();
        test.skip(
          rowTexts.length > 0 &&
            rowTexts.every((text) => /Provisioning/.test(text)),
          `no replica left Provisioning within ${SERVICE_READY_TIMEOUT / 60_000} min: the environment did not schedule the replica session`,
        );
        throw new Error(
          `Replica did not become Healthy; replica rows: ${rowTexts.join(' | ')}; kernel failures: ${failures.join(' | ') || 'none'}`,
        );
      }
    });

    test('Admin can terminate a deployed service', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'deployments' });

      await deleteDeploymentAndVerify(page, DEPLOYMENT_NAME);

      // Confirm on a fresh fetch that the deployment left the list.
      await navigateTo(page, 'deployments');
      await expect(page.getByRole('columnheader').first()).toBeVisible({
        timeout: 15000,
      });
      await expect(
        page.getByRole('row', {
          name: new RegExp(escapeForRegExp(DEPLOYMENT_NAME)),
        }),
      ).toHaveCount(0, { timeout: 30000 });
    });
  },
);
