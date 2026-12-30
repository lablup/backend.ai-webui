// spec: FR-3342 — runtime-variant defaults drive the deployment add-revision
// model-definition placeholders + section branching (runtime-variant fields
// mocked for deterministic control).
//
// Hybrid mock spec: a real no-revision deployment shell is created on the live
// backend so the real page + Add-Revision modal render, and the Runtime select
// (BAIRuntimeVariantSelect*Query), the variant's DB defaultModelDefinition
// (DeploymentAddRevisionModalVariantDefaultQuery), and the add mutation are
// stubbed by operation name so `readsVfolderConfigFiles` + `defaultModelDefinition`
// are under test control.
//
// Behaviors asserted (FR-3342):
//   1. Variant with readsVfolderConfigFiles=true ('custom') → Service
//      Configuration section shows; runtime-parameter presets are hidden.
//   2. Variant with readsVfolderConfigFiles=false ('vllm') → runtime-parameter
//      presets show, the custom service config is hidden, and the
//      "default command applied" warning note appears.
//   3. The variant's defaultModelDefinition.models[0].service.{command,port,
//      healthCheck} populates the command / port / health-check PLACEHOLDERS
//      (display-only), not the values.
//   4. Typing into the Advanced "Model Definition File Path" does NOT change the
//      placeholders of the fields above it.
//   4.5. A partial model-definition.yaml (only `start_command` defined)
//      overrides just that placeholder; port/health-check fall back to the
//      DB baseline field-by-field, proving the merge is per-field and not
//      all-or-nothing.
import {
  addRevisionMutationMock,
  manualImageResolveMock,
  MOCK_DB_DEFAULT_COMMAND,
  MOCK_DB_DEFAULT_HEALTH_PATH,
  MOCK_DB_DEFAULT_INITIAL_DELAY,
  MOCK_DB_DEFAULT_MAX_RETRIES,
  MOCK_DB_DEFAULT_PORT,
  MOCK_MANUAL_IMAGE_REFERENCE,
  MOCK_VFOLDER_COMMAND,
  MOCK_VFOLDER_MAX_RETRIES,
  MOCK_VFOLDER_PORT,
  runtimeVariantSelectMocks,
  variantDefaultModelDefinitionMock,
} from '../../mocks/serving/add-revision-mock';
import {
  disableAutoApply,
  fillManualImageName,
  openAddRevisionAdvanced,
  selectRuntimeVariant,
  selectAvailableResourcePreset,
  submitAddRevision,
} from '../../mocks/serving/add-revision-support';
import {
  setupGraphQLMocks,
  type GraphQLMockMap,
} from '../../mocks/session/graphql-interceptor';
import { createAdminApiContext } from '../../utils/admin-api';
import {
  createDeploymentShellViaApi,
  createModelFolderWithFixturesViaApi,
  deleteDeploymentsAndPurgeFolders,
  uniqueSuffix,
} from '../../utils/api/project-deployments';
import { selectRevisionModalOption } from '../../utils/deployment-fixtures';
import { loginAsAdmin, modifyConfigToml } from '../../utils/test-util';
import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

// Defines only `start_command`, so port and health check fall back to the DB.
const PARTIAL_MODEL_DEFINITION = `models:
  - name: "mock-openai"
    model_path: "/models"
    service:
      start_command:
        - python3
        - /models/mock_openai_server.py
`;

// Nothing here changes a deployment or a folder (the add mutation is mocked),
// so each worker shares one no-revision deployment and two model folders.
let deploymentId: string | undefined;
let fullFolderName: string | undefined;
let partialFolderName: string | undefined;

test.beforeAll(async () => {
  const api = await createAdminApiContext();
  try {
    const suffix = uniqueSuffix();
    fullFolderName = `e2e-dfx-fld-${suffix}-full`;
    partialFolderName = `e2e-dfx-fld-${suffix}-partial`;
    // Only the model definition is read: the placeholders come from it.
    const files = ['model-definition.yaml'];
    [, , deploymentId] = await Promise.all([
      createModelFolderWithFixturesViaApi(api, fullFolderName, { files }),
      createModelFolderWithFixturesViaApi(api, partialFolderName, {
        files,
        yamlContent: PARTIAL_MODEL_DEFINITION,
      }),
      createDeploymentShellViaApi(api, `e2e-fr3342-defaults-${suffix}`),
    ]);
  } finally {
    await api.dispose();
  }
});

test.afterAll(async () => {
  const api = await createAdminApiContext();
  try {
    await deleteDeploymentsAndPurgeFolders(
      api,
      deploymentId ? [deploymentId] : [],
      [fullFolderName, partialFolderName].filter((n): n is string => !!n),
    );
  } finally {
    await api.dispose();
  }
});

const customVariantMocks = (): GraphQLMockMap => ({
  ...runtimeVariantSelectMocks('custom', true),
  DeploymentAddRevisionModalVariantDefaultQuery:
    variantDefaultModelDefinitionMock(),
});

/** Boots on the shared deployment and opens Advanced mode with `variant`. */
async function openModalWithVariant(
  page: Page,
  request: APIRequestContext,
  variant: 'custom' | 'vllm',
  mocks: GraphQLMockMap,
) {
  await setupGraphQLMocks(page, mocks);
  await loginAsAdmin(page, request, {
    path: `deployments/${deploymentId}?tab=revision`,
  });
  const modal = await openAddRevisionAdvanced(page);
  await selectRuntimeVariant(page, modal, variant);
  return modal;
}

test.describe(
  'Model Serving — Add Revision runtime-variant defaults (FR-3342)',
  { tag: ['@serving', '@deploy', '@functional', '@regression'] },
  () => {
    test('Admin sees the Service Configuration section for a config-reading variant (custom), with the variant defaultModelDefinition as placeholders that the Model Definition File Path leaves unchanged', async ({
      page,
      request,
    }) => {
      const modal = await openModalWithVariant(
        page,
        request,
        'custom',
        customVariantMocks(),
      );
      const startCommand = modal.getByRole('textbox', {
        name: 'Command',
        exact: true,
      });

      await test.step('reads=true shows Service Configuration, not runtime parameters', async () => {
        await expect(
          modal.getByText('Service Configuration', { exact: true }),
        ).toBeVisible();
        await expect(startCommand).toBeVisible();
        await expect(
          modal.getByText('Runtime Parameters', { exact: true }),
        ).toHaveCount(0);
        await expect(
          modal.getByText(
            'The default start command for the selected inference runtime will be applied automatically.',
          ),
        ).toHaveCount(0);
      });

      await test.step('the DB defaultModelDefinition fills the placeholders, not the values', async () => {
        await expect(startCommand).toHaveAttribute(
          'placeholder',
          MOCK_DB_DEFAULT_COMMAND,
          { timeout: 10000 },
        );
        await expect(startCommand).toHaveValue('');
        await expect(
          modal.getByRole('spinbutton', { name: 'Port', exact: true }),
        ).toHaveAttribute('placeholder', String(MOCK_DB_DEFAULT_PORT));
      });

      await test.step('typing a Model Definition File Path keeps the command placeholder', async () => {
        await modal.getByRole('button', { name: 'Advanced Settings' }).click();
        const modelDefPath = modal.getByRole('textbox', {
          name: 'Model Definition File Path',
          exact: true,
        });
        await expect(modelDefPath).toBeVisible({ timeout: 30000 });
        await modelDefPath.fill('some-other-definition.yaml');
        await expect(startCommand).toHaveAttribute(
          'placeholder',
          MOCK_DB_DEFAULT_COMMAND,
        );
      });

      await test.step('the Max Retries placeholder is the DB default once Health Check is on', async () => {
        await modal
          .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
          .check();
        await expect(
          modal.getByRole('spinbutton', { name: 'Max Retries', exact: true }),
        ).toHaveAttribute('placeholder', String(MOCK_DB_DEFAULT_MAX_RETRIES), {
          timeout: 10000,
        });
      });
    });

    test('Admin sees runtime-parameter presets and the default-command note for a non-config-reading variant (vllm)', async ({
      page,
      request,
    }) => {
      const modal = await openModalWithVariant(
        page,
        request,
        'vllm',
        runtimeVariantSelectMocks('vllm', false),
      );

      await expect(
        modal.getByText('Service Configuration', { exact: true }),
      ).toHaveCount(0);
      // The title may carry a trailing "(Optional)" depending on the manager.
      await expect(modal.getByText(/Runtime Parameters/).first()).toBeVisible({
        timeout: 10000,
      });
      await expect(
        modal.locator('.uic-form-item__explain-warning').filter({
          hasText:
            'The default start command for the selected inference runtime will be applied automatically.',
        }),
      ).toBeVisible({ timeout: 10000 });
      // The path points at the file only config-reading variants read, so it
      // is not rendered at all here, collapsed or not.
      await expect(modal.getByLabel('Model Definition File Path')).toHaveCount(
        0,
      );
    });

    test('Admin sees a selected model folder’s model-definition.yaml override the DB-default command / port / health-check placeholders', async ({
      page,
      request,
    }) => {
      // Precedence: DB defaultModelDefinition (low) < the folder's yaml (high).
      const modal = await openModalWithVariant(
        page,
        request,
        'custom',
        customVariantMocks(),
      );
      await selectRevisionModalOption(page, 'Model Folder', fullFolderName!);

      // Guard: the override below would pass vacuously on equal values.
      expect(MOCK_VFOLDER_COMMAND).not.toBe(MOCK_DB_DEFAULT_COMMAND);
      expect(MOCK_VFOLDER_PORT).not.toBe(MOCK_DB_DEFAULT_PORT);
      expect(MOCK_VFOLDER_MAX_RETRIES).not.toBe(MOCK_DB_DEFAULT_MAX_RETRIES);

      const startCommand = modal.getByRole('textbox', {
        name: 'Command',
        exact: true,
      });
      await expect(startCommand).toHaveAttribute(
        'placeholder',
        MOCK_VFOLDER_COMMAND,
        { timeout: 15000 },
      );
      await expect(startCommand).toHaveValue('');
      await expect(
        modal.getByRole('spinbutton', { name: 'Port', exact: true }),
      ).toHaveAttribute('placeholder', String(MOCK_VFOLDER_PORT), {
        timeout: 10000,
      });
      await modal
        .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
        .check();
      await expect(
        modal.getByRole('spinbutton', { name: 'Max Retries', exact: true }),
      ).toHaveAttribute('placeholder', String(MOCK_VFOLDER_MAX_RETRIES), {
        timeout: 10000,
      });
    });

    test('Admin sees a partial model-definition.yaml override only the fields it defines, falling back to the DB baseline for the rest', async ({
      page,
      request,
    }) => {
      const modal = await openModalWithVariant(
        page,
        request,
        'custom',
        customVariantMocks(),
      );
      await selectRevisionModalOption(page, 'Model Folder', partialFolderName!);

      expect(MOCK_VFOLDER_COMMAND).not.toBe(MOCK_DB_DEFAULT_COMMAND);
      expect(MOCK_VFOLDER_PORT).not.toBe(MOCK_DB_DEFAULT_PORT);
      expect(MOCK_VFOLDER_MAX_RETRIES).not.toBe(MOCK_DB_DEFAULT_MAX_RETRIES);

      await expect(
        modal.getByRole('textbox', { name: 'Command', exact: true }),
      ).toHaveAttribute('placeholder', MOCK_VFOLDER_COMMAND, {
        timeout: 15000,
      });
      // The yaml omits port and health_check: both stay at the DB baseline.
      await expect(
        modal.getByRole('spinbutton', { name: 'Port', exact: true }),
      ).toHaveAttribute('placeholder', String(MOCK_DB_DEFAULT_PORT), {
        timeout: 10000,
      });
      await modal
        .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
        .check();
      await expect(
        modal.getByRole('spinbutton', { name: 'Max Retries', exact: true }),
      ).toHaveAttribute('placeholder', String(MOCK_DB_DEFAULT_MAX_RETRIES), {
        timeout: 10000,
      });
    });
  },
);

test.describe(
  'Model Serving — Add Revision with optional health-check fields (#10223)',
  { tag: ['@serving', '@deploy', '@functional', '@regression'] },
  () => {
    test('Admin can add a revision with health check enabled and detail fields left blank', async ({
      page,
      request,
    }) => {
      const capture: { input: any } = { input: null };
      await modifyConfigToml(page, request, {
        general: { allowManualImageNameForSession: true },
      });
      const modal = await openModalWithVariant(page, request, 'custom', {
        ...customVariantMocks(),
        DeploymentAddRevisionModalManualImageQuery: manualImageResolveMock(),
        DeploymentAddRevisionModalAddMutation: addRevisionMutationMock(capture),
      });
      // No health_check block in the folder, so the DB definition supplies
      // the definition-backed placeholders.
      await selectRevisionModalOption(page, 'Model Folder', partialFolderName!);
      await fillManualImageName(modal, MOCK_MANUAL_IMAGE_REFERENCE);
      await disableAutoApply(modal);

      await modal
        .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
        .check();

      // Only Path / Max Retries / Startup Grace Period come from the model
      // definition; the rest show the manager defaults.
      const pathInput = modal.getByRole('textbox', {
        name: 'Path',
        exact: true,
      });
      await expect(pathInput).toHaveAttribute(
        'placeholder',
        MOCK_DB_DEFAULT_HEALTH_PATH,
        { timeout: 10000 },
      );
      await expect(pathInput).toHaveValue('');
      const expectedNumberPlaceholders: Array<[string, string]> = [
        ['Interval', '10'],
        ['Max Retries', String(MOCK_DB_DEFAULT_MAX_RETRIES)],
        ['Max Wait Time', '15'],
        ['Status Code', '200'],
        ['Startup Grace Period', String(MOCK_DB_DEFAULT_INITIAL_DELAY)],
      ];
      for (const [label, placeholder] of expectedNumberPlaceholders) {
        const input = modal.getByRole('spinbutton', {
          name: label,
          exact: true,
        });
        await expect(input).toHaveAttribute('placeholder', placeholder);
        await expect(input).toHaveValue('');
      }

      await selectAvailableResourcePreset(page, modal);
      await submitAddRevision(modal);

      await expect.poll(() => capture.input, { timeout: 30000 }).not.toBeNull();
      // Blank fields are omitted so the manager fills in its defaults.
      const service = capture.input?.modelDefinition?.models?.[0]?.service;
      expect(service?.healthCheck).toEqual({ enable: true });
    });
  },
);
