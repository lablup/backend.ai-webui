// spec: FR-3474 — Admin Deployment Preset creation wizard's Service
// Configuration / Health Check / Pre-Start Actions section.
//
// PR #8333 (FR-3344) explicitly flagged this as uncovered: its specs drive
// the Add-Revision modal, not the preset form, and "it needs its own spec".
// This is that spec.
//
// Hybrid mock spec, same convention as add-revision-command-shell.spec.ts:
// a real login + real navigation to the wizard's create page render the
// actual form, while the page-internal GraphQL operations (runtime variant
// list + selected-variant point lookup, resource slot types, image select,
// create mutation) are stubbed by operation name so the wizard's
// `readsVfolderConfigFiles` branching and the outgoing mutation payload are
// both under deterministic test control.
//
// Service Configuration/Health Check/Pre-Start Actions render independently
// in Basic Info without Model Definition ever needing to be enabled
// (nullable model definition, BA-7210; every supported manager has it).
//
// Behaviors asserted:
//   1. Service Configuration is shown for the (mocked) `custom` variant, with
//      Start Command / Port both optional (BA-6613) — matching the
//      Add-Revision modal exactly. Execution and Shell are always visible
//      (no Basic/Advanced toggle — removed per devops sync feedback,
//      2026-08-07: hiding the always-shell-wrapped default mode behind an
//      "Advanced" switch made it look like it didn't run through a shell at
//      all). Shell is the only required field, and starts pre-filled with
//      the backend default (`/bin/bash`).
//   2. Switching Execution to Exec hides the Shell field and relabels
//      Command to "Command (argv)", mirroring the Add-Revision modal.
//   3. A full Create submission carries the Service Configuration / Health
//      Check / Pre-Start Actions data in the expected nested
//      `modelDefinition.models[0].service` shape.
//   4. Leaving Start Command and Port blank still submits successfully —
//      `command` is omitted and `port` is sent as `null` (BA-7210: the
//      server inherits the runtime variant baseline's port at revision
//      resolution), rather than being blocked by form validation.
import {
  adminPresetCreateMutationMock,
  adminPresetImageSelectMocks,
  adminPresetResourceSlotTypesMock,
  adminPresetRuntimeVariantsMock,
  adminPresetSelectedRuntimeVariantMock,
  MOCK_IMAGE_OPTION_LABEL,
  MOCK_IMAGE_OPTION_ROW_NAME,
} from '../../mocks/serving/admin-preset-mock';
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

type Capture = { input: any };

/**
 * Select an option in a `BAIComplexSelect`-backed field (here: the Image
 * select, `BAIScopedImageSelect`). The Astryx ComplexSelector's field
 * trigger is a `role="combobox"` named by the field label
 * (`aria-haspopup="dialog"`); its popup is a `role="dialog"`
 * (aria-labelled with the same field label) hosting a search `TextInput` with
 * `role="combobox"` named "Search options" (ui-common `uic.PagedSelector.searchOptions`,
 * FR-3603 / #8914) and a `role="listbox"` of plain, clickable `role="option"`
 * rows — so the option is clicked directly.
 *
 * `optionLabel` is the string label: it is what the search box filters on
 * and what the closed trigger shows. `optionRowName` is the popup row's
 * accessible name, which differs since #9606 draws each row with
 * `BAIImageNodeSimpleTagV2` (`labelContent`) instead of the string label.
 */
async function selectComplexSelectOption(
  page: Page,
  fieldLabel: string,
  optionLabel: string,
  optionRowName: string,
): Promise<void> {
  await page.getByRole('combobox', { name: fieldLabel, exact: true }).click();
  const popup = page.getByRole('dialog', { name: fieldLabel, exact: true });
  await expect(popup).toBeVisible({ timeout: 10000 });
  // Narrow the (server-side) search to the wanted option, then click it.
  await popup
    .getByRole('combobox', { name: 'Search options', exact: true })
    .fill(optionLabel);
  const option = popup.getByRole('option', {
    name: optionRowName,
    exact: true,
  });
  await expect(option).toBeVisible({ timeout: 15000 });
  await option.click();
  await expect(popup).toBeHidden({ timeout: 5000 });
  // The trigger renders the selected label once the selection committed.
  await expect(
    page.getByRole('combobox', { name: fieldLabel, exact: true }),
  ).toContainText(optionLabel, { timeout: 10000 });
}

/**
 * Stubs the wizard-internal ops (a single `custom` runtime variant, resource
 * slot types, image select, create mutation). Everything is mocked, so no
 * backend state is touched and no teardown is needed.
 */
async function mockPresetCreateOps(page: Page): Promise<Capture> {
  const capture: Capture = { input: null };
  await setupGraphQLMocks(page, {
    AdminDeploymentPresetSettingPageRuntimeVariantsQuery:
      adminPresetRuntimeVariantsMock(),
    AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery:
      adminPresetSelectedRuntimeVariantMock(),
    AdminDeploymentPresetSettingPageResourceSlotTypesQuery:
      adminPresetResourceSlotTypesMock(),
    ...adminPresetImageSelectMocks(),
    AdminDeploymentPresetSettingPageCreateMutation:
      adminPresetCreateMutationMock(capture),
  });
  return capture;
}

/**
 * Opens the create page (signing in on the first call) and fills the fields
 * every scenario needs: Name, Runtime Variant, CPU/Mem and Image.
 */
async function openPresetCreatePage(page: Page): Promise<void> {
  await navigateTo(page, 'admin/deployments/deployment-presets/new');
  const nameInput = page.getByRole('textbox', { name: 'Name', exact: true });
  await expect(nameInput).toBeVisible({ timeout: 15000 });
  await nameInput.fill(`e2e-fr3474-preset-${Date.now()}`);

  // The Runtime trigger is named "Runtime info Runtime" (label, help glyph,
  // label), so match the label as a substring.
  await page.getByRole('button', { name: 'Runtime' }).click();
  const customOption = page.getByRole('option', {
    name: 'custom',
    exact: true,
  });
  await expect(customOption).toBeVisible({ timeout: 10000 });
  await customOption.click();

  // Service Configuration renders once the variant resolves as config-reading;
  // wait for it so the fields below do not race that re-render.
  await expect(
    page.getByText('Service Configuration', { exact: true }),
  ).toBeVisible({ timeout: 10000 });

  const resourcesCard = page.locator('#preset-form-card-resources');
  await resourcesCard
    .getByRole('spinbutton', { name: 'CPU', exact: true })
    .fill('4');
  // The mem input has no label of its own; BUI's fallback name is "Select Select".
  await resourcesCard
    .getByRole('spinbutton', { name: 'Select Select', exact: true })
    .fill('16');
  await selectComplexSelectOption(
    page,
    'Image',
    MOCK_IMAGE_OPTION_LABEL,
    MOCK_IMAGE_OPTION_ROW_NAME,
  );
}

async function fillHealthCheck(page: Page): Promise<void> {
  await page
    .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
    .check();
  await page
    .getByRole('textbox', { name: 'Path', exact: true })
    .fill('/health');
  const fields: Array<[string, string]> = [
    ['Interval', '10'],
    ['Max Retries', '5'],
    ['Max Wait Time', '15'],
    ['Status Code', '200'],
    ['Startup Grace Period', '3'],
  ];
  for (const [name, value] of fields) {
    await page.getByRole('spinbutton', { name, exact: true }).fill(value);
  }
}

const EXPECTED_HEALTH_CHECK = {
  path: '/health',
  interval: 10,
  maxRetries: 5,
  maxWaitTime: 15,
  expectedStatusCode: 200,
  initialDelay: 3,
};

/** Fills the required Replica Count, skips to Review, creates, and returns the service input. */
async function submitPreset(page: Page, capture: Capture): Promise<any> {
  capture.input = null;
  await page
    .getByRole('spinbutton', { name: 'Replica Count', exact: true })
    .fill('1');
  await page.getByRole('button', { name: 'Skip to Review' }).click();
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect.poll(() => capture.input, { timeout: 15000 }).not.toBeNull();
  return capture.input?.modelDefinition?.models?.[0]?.service;
}

test.describe(
  'Admin Deployment Preset — Service Configuration (FR-3474)',
  { tag: ['@serving', '@deploy', '@functional', '@regression'] },
  () => {
    test.describe.configure({ retries: 1 });

    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { defer: true });
    });

    test('Admin sees Service Configuration optional with Shell pre-filled, Exec hiding Shell, and creates a preset carrying Service Configuration, Health Check, and a Pre-Start Action', async ({
      page,
    }) => {
      const capture = await mockPresetCreateOps(page);
      await openPresetCreatePage(page);

      await test.step('Command and Port are optional, Shell is pre-filled', async () => {
        await expect(
          page.getByRole('textbox', { name: 'Command', exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('spinbutton', { name: 'Port', exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('radio', { name: 'Shell', exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('radio', { name: 'Exec', exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('textbox', { name: 'Shell', exact: true }),
        ).toHaveValue('/bin/bash');
      });

      await test.step('Exec hides Shell and relabels Command', async () => {
        // A text match on "Command (argv)" hits both the form label and the
        // control's own label, so match the control by role.
        await page.getByRole('radio', { name: 'Exec', exact: true }).click();
        await expect(
          page.getByRole('textbox', { name: 'Shell', exact: true }),
        ).toHaveCount(0);
        await expect(
          page.getByRole('textbox', { name: 'Command (argv)', exact: true }),
        ).toBeVisible();
        await page.getByRole('radio', { name: 'Shell', exact: true }).click();
      });

      await test.step('the create payload carries every service field', async () => {
        const shellInput = page.getByRole('textbox', {
          name: 'Shell',
          exact: true,
        });
        await expect(shellInput).toBeVisible();
        await shellInput.fill('/bin/zsh');
        await shellInput.blur();
        const rawCommand = 'python -m server --arg "a b" && echo done';
        await page
          .getByRole('textbox', { name: 'Command', exact: true })
          .fill(rawCommand);
        await page
          .getByRole('spinbutton', { name: 'Port', exact: true })
          .fill('8000');
        await fillHealthCheck(page);
        await page
          .getByRole('button', { name: 'Add Pre-Start Action' })
          .click();
        await page
          .getByRole('textbox', { name: 'Action 1', exact: true })
          .fill('warm_cache');
        await page
          .getByRole('textbox', { name: 'Args (JSON) 1', exact: true })
          .fill('{"size": 128}');

        const service = await submitPreset(page, capture);
        expect(service).toBeTruthy();
        expect(service.command).toBe(rawCommand);
        expect(service.shell).toBe('/bin/zsh');
        expect(service.port).toBe(8000);
        expect(service.healthCheck).toMatchObject(EXPECTED_HEALTH_CHECK);
        expect(service.preStartActions).toEqual([
          { action: 'warm_cache', args: { size: 128 } },
        ]);
      });
    });

    // Former "Start Command and Port left blank" and the #10223 "health check
    // enabled and blank detail fields" tests: two submissions, one sign-in.
    test('Admin creates a preset with Start Command and Port left blank, and one with health check enabled and blank detail fields', async ({
      page,
    }) => {
      const capture = await mockPresetCreateOps(page);

      await test.step('Start Command and Port left blank', async () => {
        await openPresetCreatePage(page);
        // Health Check alone must carry the model (all-blank submits
        // `modelDefinition: null`, a different case).
        await fillHealthCheck(page);
        const service = await submitPreset(page, capture);
        expect(service).toBeTruthy();
        // hasCommandData is false, so the command/shell branch is omitted.
        expect(service.command).toBeUndefined();
        expect(service.startCommand).toBeUndefined();
        // BA-7210: the server inherits the runtime variant baseline's port.
        expect(service.port).toBeNull();
        expect(service.healthCheck).toMatchObject(EXPECTED_HEALTH_CHECK);
      });

      await test.step('health check enabled with blank detail fields (#10223)', async () => {
        await openPresetCreatePage(page);
        await page
          .getByRole('checkbox', { name: 'Enable Health Check', exact: true })
          .check();
        // Blank fields show the preset input's server defaults.
        const pathInput = page.getByRole('textbox', {
          name: 'Path',
          exact: true,
        });
        await expect(pathInput).toHaveAttribute('placeholder', '/health');
        await expect(pathInput).toHaveValue('');
        const expectedNumberPlaceholders: Array<[string, string]> = [
          ['Interval', '10'],
          ['Max Retries', '10'],
          ['Max Wait Time', '15'],
          ['Status Code', '200'],
          ['Startup Grace Period', '1800'],
        ];
        for (const [label, placeholder] of expectedNumberPlaceholders) {
          const input = page.getByRole('spinbutton', {
            name: label,
            exact: true,
          });
          await expect(input).toHaveAttribute('placeholder', placeholder);
          await expect(input).toHaveValue('');
        }
        // Blank fields are omitted, never sent as null.
        const service = await submitPreset(page, capture);
        expect(service?.healthCheck).toEqual({ enable: true });
      });
    });
  },
);
