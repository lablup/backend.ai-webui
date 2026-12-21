// spec: FR-3205 — custom deployment Start Command redesign (shell/exec modes).
//
// Hybrid mock spec: a real no-revision deployment shell is created on the live
// backend so the real `/deployments/:id` page + Add-Revision modal render, and
// only the modal-internal runtime-variant / manual-image / add-mutation GraphQL
// ops are stubbed by operation name. The Runtime select is pinned to a single
// mocked `custom` variant (readsVfolderConfigFiles=true) so the Service
// Configuration section — which hosts the Start Command controls — is shown.
//
// Behaviors asserted (FR-3205):
//   1. Custom-mode Start Command is present and OPTIONAL (empty submit allowed).
//   2. Execution (Shell vs Exec) + Shell are always visible (no Basic/Advanced
//      toggle — removed per devops sync feedback, 2026-08-07: hiding the
//      always-shell-wrapped default mode behind an "Advanced" switch made it
//      look like it didn't run through a shell at all); Shell starts
//      pre-filled with the backend default (/bin/bash). Exec hides the Shell
//      input and relabels the command to "Command (argv)".
//   3. Shell mode submits ModelServiceConfigInput.shell = the selected shell
//      (defaulting to /bin/bash when left unchanged); Exec mode submits
//      shell = null. When neither Start Command nor Port is set, the whole
//      service config is omitted from the mutation (the `shell` key is
//      absent, independent of Execution/Shell mode).
//   4. command is sent as the RAW string (no client tokenization).
//   5. "Model Definition File Path" is restored, lives UNDER Advanced Settings,
//      and is optional.
import {
  addRevisionMutationMock,
  manualImageResolveMock,
  MOCK_MANUAL_IMAGE_REFERENCE,
  MOCK_RESOLVED_IMAGE_UUID,
  runtimeVariantSelectMocks,
  variantDefaultModelDefinitionMock,
} from '../../mocks/serving/add-revision-mock';
import {
  RESOURCE_SLOTS_DETAILS_PATH,
  disableAutoApply,
  fillManualImageName,
  openAddRevisionAdvanced,
  selectRuntimeVariant,
  selectAvailableResourcePreset,
  selectResourcePresetOnce,
  submitAddRevision,
} from '../../mocks/serving/add-revision-support';
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import { createAdminApiContext } from '../../utils/admin-api';
import {
  createDeploymentShellViaApi,
  createVFolderViaApi,
  deleteDeploymentsAndPurgeFolders,
  uniqueSuffix,
} from '../../utils/api/project-deployments';
import { selectRevisionModalOption } from '../../utils/deployment-fixtures';
import { loginAsAdmin, modifyConfigToml } from '../../utils/test-util';
import { getFormItemControlByLabel } from '../../utils/test-util-antd';
import {
  test,
  expect,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test';

// Records the outgoing addModelRevision `input` for payload assertions.
type Capture = { input: any };

// The add mutation is mocked, so every test of a worker reuses one
// no-revision deployment and one model folder.
let deploymentId: string | undefined;
let folderName: string | undefined;

test.beforeAll(async () => {
  const api = await createAdminApiContext();
  try {
    const suffix = uniqueSuffix();
    folderName = `e2e-dfx-fld-${suffix}`;
    // The submit is mocked, so the folder only has to be selectable.
    [, deploymentId] = await Promise.all([
      createVFolderViaApi(api, folderName, 'model'),
      createDeploymentShellViaApi(api, `e2e-fr3205-cmd-${suffix}`),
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
      folderName ? [folderName] : [],
    );
  } finally {
    await api.dispose();
  }
});

/**
 * Stubs the modal-internal ops (Runtime select pinned to `custom` reads=true,
 * manual-image resolver, add mutation), boots on the deployment, and opens the
 * modal in Advanced mode with the `custom` variant selected.
 */
async function setupCommandScenario(
  page: Page,
  request: APIRequestContext,
): Promise<{ modal: Locator; capture: Capture }> {
  const capture: Capture = { input: null };
  // The "Image Name (Manual)" field only renders when this client flag is on.
  await modifyConfigToml(page, request, {
    general: { allowManualImageNameForSession: true },
  });
  await setupGraphQLMocks(page, {
    ...runtimeVariantSelectMocks('custom', true),
    DeploymentAddRevisionModalVariantDefaultQuery:
      variantDefaultModelDefinitionMock(),
    DeploymentAddRevisionModalManualImageQuery: manualImageResolveMock(),
    DeploymentAddRevisionModalAddMutation: addRevisionMutationMock(capture),
  });
  await loginAsAdmin(page, request, { path: `deployments/${deploymentId}` });
  const modal = await openAddRevisionAdvanced(page);
  await selectRuntimeVariant(page, modal, 'custom');
  return { modal, capture };
}

/** Fills the remaining required fields and submits without auto-apply. */
async function fillRequiredAndSubmit(page: Page, modal: Locator) {
  await selectRevisionModalOption(page, 'Model Folder', folderName!);
  await fillManualImageName(modal, MOCK_MANUAL_IMAGE_REFERENCE);
  await selectAvailableResourcePreset(page, modal);
  await disableAutoApply(modal);
  await submitAddRevision(modal);
}

test.describe(
  'Model Serving — Add Revision Start Command (FR-3205)',
  { tag: ['@serving', '@deploy', '@functional', '@regression'] },
  () => {
    test('Admin sees Execution and Shell controls immediately, Exec hides Shell, and Model Definition File Path sits under Advanced Settings', async ({
      page,
      request,
    }) => {
      const { modal } = await setupCommandScenario(page, request);

      await test.step('Shell mode shows the command, Execution and Shell controls', async () => {
        // Assert on the labeled command control rather than the Form.Item
        // label text, whose <label> also wraps a tooltip icon.
        await expect(
          modal.getByText('Service Configuration', { exact: true }),
        ).toBeVisible();
        await expect(
          modal.getByRole('textbox', { name: 'Command', exact: true }),
        ).toBeVisible();
        await expect(
          modal.getByRole('radio', { name: 'Shell', exact: true }),
        ).toBeVisible();
        await expect(
          modal.getByRole('radio', { name: 'Exec', exact: true }),
        ).toBeVisible();
        const shellInput = modal.getByRole('textbox', {
          name: 'Shell',
          exact: true,
        });
        await expect(shellInput).toBeVisible();
        await expect(shellInput).toHaveValue('/bin/bash');
        // Shell scripts span lines, so the command is a TextArea.
        await expect(
          modal.getByRole('textbox', { name: 'Command', exact: true }),
        ).toHaveJSProperty('tagName', 'TEXTAREA');
        await expect(
          modal.getByText(
            'Runs through the shell (e.g. bash -c "..."), so shell operators (; && | $VAR, redirection, etc.) work.',
            { exact: true },
          ),
        ).toBeVisible();
      });

      await test.step('Model Definition File Path is hidden until Advanced Settings opens', async () => {
        // Astryx Collapsible keeps collapsed content mounted (display:none).
        const modelDefPath = modal.getByRole('textbox', {
          name: 'Model Definition File Path',
          exact: true,
        });
        await expect(modelDefPath).not.toBeVisible();
        await modal.getByRole('button', { name: 'Advanced Settings' }).click();
        await expect(modelDefPath).toBeVisible({ timeout: 30000 });
        await modelDefPath.fill('custom-def.yaml');
        await expect(modelDefPath).toHaveValue('custom-def.yaml');
      });

      await test.step('Exec hides Shell and relabels the command as a single-line argv input', async () => {
        await modal.getByRole('radio', { name: 'Exec', exact: true }).click();
        await expect(
          modal.getByRole('textbox', { name: 'Shell', exact: true }),
        ).toHaveCount(0);
        // A text match on "Command (argv)" would hit both the form label and
        // the control's own field label, so match the control by role.
        const execCommand = modal.getByRole('textbox', {
          name: 'Command (argv)',
          exact: true,
        });
        await expect(execCommand).toBeVisible();
        await expect(execCommand).toHaveJSProperty('tagName', 'INPUT');
        await expect(
          modal.getByRole('textbox', { name: 'Command', exact: true }),
        ).toHaveCount(0);
        await expect(
          modal.getByText(
            'Runs directly as arguments, without a shell - operators (; && | $VAR, redirection, etc.) are treated as literal text. Separate arguments with spaces; quote ones containing spaces (e.g. --name "my model").',
            { exact: true },
          ),
        ).toBeVisible();
      });
    });

    test('Admin can add a revision with an empty Start Command (the command is optional)', async ({
      page,
      request,
    }) => {
      const { modal, capture } = await setupCommandScenario(page, request);
      await fillRequiredAndSubmit(page, modal);

      await expect.poll(() => capture.input, { timeout: 30000 }).not.toBeNull();
      expect(capture.input?.image?.id).toBe(MOCK_RESOLVED_IMAGE_UUID);
      // No Start Command and no Port → no service config, so `shell` is
      // omitted whatever the Execution/Shell mode.
      const service = capture.input?.modelDefinition?.models?.[0]?.service;
      if (service) {
        expect(service.command ?? '').toBe('');
        expect('shell' in service).toBe(false);
      }
    });

    test('Admin submits the raw command verbatim, with shell = /bin/bash (the default) when left unchanged', async ({
      page,
      request,
    }) => {
      const { modal, capture } = await setupCommandScenario(page, request);
      // Quoted argument + shell operator: sent verbatim, never re-tokenized.
      const rawCommand = 'python -m server --arg "a b" && echo done';
      await modal
        .getByRole('textbox', { name: 'Command', exact: true })
        .fill(rawCommand);
      await expect(
        modal.getByRole('textbox', { name: 'Shell', exact: true }),
      ).toHaveValue('/bin/bash');
      await fillRequiredAndSubmit(page, modal);

      await expect.poll(() => capture.input, { timeout: 30000 }).not.toBeNull();
      const service = capture.input?.modelDefinition?.models?.[0]?.service;
      expect(service).toBeTruthy();
      expect(service.command).toBe(rawCommand);
      expect(service.shell).toBe('/bin/bash');
    });

    test('Admin submits shell = the chosen shell binary when Shell mode overrides the default', async ({
      page,
      request,
    }) => {
      const { modal, capture } = await setupCommandScenario(page, request);
      await modal
        .getByRole('textbox', { name: 'Command', exact: true })
        .fill('run-server');
      const shellInput = modal.getByRole('textbox', {
        name: 'Shell',
        exact: true,
      });
      await shellInput.fill('/bin/zsh');
      await expect(shellInput).toHaveValue('/bin/zsh');
      await shellInput.blur();
      await fillRequiredAndSubmit(page, modal);

      await expect.poll(() => capture.input, { timeout: 30000 }).not.toBeNull();
      const service = capture.input?.modelDefinition?.models?.[0]?.service;
      expect(service).toBeTruthy();
      expect(service.command).toBe('run-server');
      expect(service.shell).toBe('/bin/zsh');
    });

    test('Admin can add a revision after typing CPU and memory without choosing a preset', async ({
      page,
      request,
    }) => {
      // App bug: an empty "Resource Presets" never becomes Custom allocation on
      // a value edit (deriveAllocationPreset keeps the empty label), so submit fails.
      test.fail();
      const { modal, capture } = await setupCommandScenario(page, request);
      await selectRevisionModalOption(page, 'Model Folder', folderName!);
      await fillManualImageName(modal, MOCK_MANUAL_IMAGE_REFERENCE);
      await expect(
        modal.getByRole('button', { name: 'Resource Presets' }),
      ).toBeVisible({ timeout: 30000 });
      const cpuInput = getFormItemControlByLabel(page, 'CPU')
        .getByRole('spinbutton')
        .first();
      await cpuInput.fill('1');
      await cpuInput.blur();
      const memInput = getFormItemControlByLabel(page, 'Memory')
        .getByRole('spinbutton')
        .first();
      await memInput.fill('1');
      await memInput.blur();
      await disableAutoApply(modal);
      await modal
        .getByRole('button', { name: 'Add Revision', exact: true })
        .click();
      await expect.poll(() => capture.input, { timeout: 10000 }).not.toBeNull();
    });

    test('Admin keeps a resource preset picked while the resource slots refetch', async ({
      page,
      request,
    }) => {
      // App bug: a pick made before the slot refetch that opening the select
      // starts has answered is relabelled "Custom allocation" with 0 CPU / 0 memory.
      test.fail();
      const { modal, capture } = await setupCommandScenario(page, request);
      await selectRevisionModalOption(page, 'Model Folder', folderName!);
      await fillManualImageName(modal, MOCK_MANUAL_IMAGE_REFERENCE);
      await page.route(`**${RESOURCE_SLOTS_DETAILS_PATH}*`, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 4000));
        await route.fallback();
      });
      const slotsAnswered = page.waitForResponse((response) =>
        response.url().includes(RESOURCE_SLOTS_DETAILS_PATH),
      );
      const name = await selectResourcePresetOnce(page, modal, {
        waitForSlots: false,
      });
      await slotsAnswered;
      const trigger = modal.getByRole('button', { name: 'Resource Presets' });
      await expect(trigger).toContainText(name, { timeout: 3000 });
      await disableAutoApply(modal);
      await modal
        .getByRole('button', { name: 'Add Revision', exact: true })
        .click();
      await expect.poll(() => capture.input, { timeout: 10000 }).not.toBeNull();
    });

    test('Admin submits shell = null in Exec mode', async ({
      page,
      request,
    }) => {
      const { modal, capture } = await setupCommandScenario(page, request);
      await modal
        .getByRole('textbox', { name: 'Command', exact: true })
        .fill('run-server');
      await modal.getByRole('radio', { name: 'Exec', exact: true }).click();
      await fillRequiredAndSubmit(page, modal);

      await expect.poll(() => capture.input, { timeout: 30000 }).not.toBeNull();
      const service = capture.input?.modelDefinition?.models?.[0]?.service;
      expect(service).toBeTruthy();
      expect(service.command).toBe('run-server');
      // The key is present with a null value.
      expect('shell' in service).toBe(true);
      expect(service.shell).toBeNull();
    });
  },
);
