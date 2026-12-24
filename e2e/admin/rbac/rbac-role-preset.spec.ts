// Covers the RBAC page's Presets tab and the system-role "View Presets" link
// added in #9924 (FR-4065). Read-only: no preset or role is created or edited.
import {
  isLabelFilter,
  mockEntityLabelOnFirstRow,
  waitForGraphQLVariables,
} from '../../utils/entity-label-mock';
import { skipUnlessLabelableEntityType } from '../../utils/feature-gate-util';
import { loginAsAdmin } from '../../utils/test-util';
import test, {
  expect,
  Locator,
  Page,
  type APIRequestContext,
} from '@playwright/test';

// The role table (900+ roles in the shared nightly env) can take a while to
// render on a busy shared backend.
const SLOW_PAGE_TIMEOUT = 30000;

// `BAICard`'s `tabList` renders plain `<button>`s inside `nav "Tabs"`; the
// active one carries `aria-current="true"`.
function rbacPageTab(page: Page, name: 'Roles' | 'Presets') {
  return page
    .getByRole('main')
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name, exact: true });
}

function dataRows(page: Page, scope: Locator | Page = page) {
  return scope
    .getByRole('row')
    .filter({ hasNot: page.getByRole('columnheader') });
}

function columnHeader(page: Page, label: string) {
  return page.getByRole('columnheader').filter({ hasText: label });
}

function statusFilterOption(page: Page, label: 'Active' | 'Deleted') {
  return page.getByRole('radiogroup').getByText(label, { exact: true });
}

// BAIPropertyFilter (Astryx PowerSearch): free-text fields commit on "Apply";
// strict-selection enum fields auto-commit when an option is picked. After a
// commit the typeahead stays expanded, so open it only when it is closed.
async function openFilterField(page: Page, fieldLabel: string) {
  const field = page.getByRole('option', { name: fieldLabel, exact: true });
  if (!(await field.isVisible().catch(() => false))) {
    await page.getByRole('combobox', { name: 'Search filters' }).click();
  }
  await field.click();
}

// The list query each tab refetches on a filter/sort change.
type TableQuery = 'RolePresetListTabQuery' | 'RBACManagementPageQuery';

// Runs `action` and waits for the refetch it triggers. While the new
// variables are in flight `BAITable` keeps the previous rows on screen and
// ui-common `DataGrid` marks its rows wrapper `aria-busy`; that flag only
// rises some 200 ms after the click, so it is checked after the response,
// which is armed before the action.
async function settleTableAfter(
  page: Page,
  query: TableQuery,
  action: () => Promise<void>,
) {
  const refetch = page.waitForResponse(
    (response) => (response.request().postData() ?? '').includes(query),
    { timeout: 20000 },
  );
  await action();
  await refetch;
  await expect(
    page.locator('.uic-data-grid__body[aria-busy="true"]'),
  ).toHaveCount(0, { timeout: 20000 });
}

async function applyTextFilter(
  page: Page,
  query: TableQuery,
  fieldLabel: string,
  value: string,
) {
  await openFilterField(page, fieldLabel);
  await page.getByRole('textbox', { name: 'Value' }).fill(value);
  await settleTableAfter(page, query, () =>
    page.getByRole('button', { name: 'Apply', exact: true }).click(),
  );
}

async function applyEnumFilter(
  page: Page,
  query: TableQuery,
  fieldLabel: string,
  value: string,
) {
  await openFilterField(page, fieldLabel);
  await page.getByRole('combobox', { name: 'Value' }).click();
  await settleTableAfter(page, query, () =>
    page.getByRole('option', { name: value, exact: true }).click(),
  );
}

async function expectEveryRowCell(
  page: Page,
  columnIndex: number,
  predicate: (text: string) => boolean,
) {
  await expect(async () => {
    const rows = await dataRows(page).all();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const text = (
        await row.getByRole('cell').nth(columnIndex).innerText()
      ).trim();
      expect(predicate(text), `unexpected cell "${text}"`).toBe(true);
    }
  }).toPass({ timeout: 20000 });
}

// RolePresetNodes column order: Preset Name, Scope Type, Permissions, ...
const PRESET_NAME_COLUMN = 0;
const PRESET_SCOPE_TYPE_COLUMN = 1;

// Boots on the Roles tab and switches to Presets, as a user does.
async function openPresetsTab(page: Page, request: APIRequestContext) {
  await loginAsAdmin(page, request, { path: 'admin/rbac' });
  await expect(rbacPageTab(page, 'Presets')).toBeVisible({
    timeout: SLOW_PAGE_TIMEOUT,
  });
  await rbacPageTab(page, 'Presets').click();
  await expect(rbacPageTab(page, 'Presets')).toHaveAttribute(
    'aria-current',
    'true',
  );
  await expect(columnHeader(page, 'Preset Name')).toBeVisible();
  await expect(dataRows(page).first()).toBeVisible({ timeout: 10000 });
}

test.describe(
  'RBAC Role Presets Tab',
  { tag: ['@rbac', '@regression', '@functional', '@requires-manager-v26.9'] },
  () => {
    // Read-only checks on one loaded Presets tab.
    test('Superadmin can view, switch status and filter the role preset list in the Presets tab', async ({
      page,
      request,
    }) => {
      await openPresetsTab(page, request);

      await test.step('see the role preset list', async () => {
        await expect(page).toHaveURL(/[?&]tab=presets/);
        for (const label of [
          'Preset Name',
          'Scope Type',
          'Permissions',
          'Auto Assign',
          'Created At',
          'Updated At',
        ]) {
          await expect(columnHeader(page, label)).toBeVisible();
        }
        // The Roles tab's own controls do not leak into the Presets tab.
        await expect(
          page.getByRole('button', { name: 'Create Role' }),
        ).toBeHidden();
      });

      await test.step('switch between Active and Deleted presets', async () => {
        const radios = page.getByRole('radiogroup');
        await expect(
          radios.getByRole('radio', { name: 'Active' }),
        ).toBeChecked();
        await statusFilterOption(page, 'Deleted').click();
        await expect(
          radios.getByRole('radio', { name: 'Deleted' }),
        ).toBeChecked();
        await expect(page).toHaveURL(/[?&]status=DELETED/);
        // A server may have no soft-deleted preset; the table must still render.
        await expect(page.getByRole('table')).toBeVisible({ timeout: 10000 });

        await statusFilterOption(page, 'Active').click();
        await expect(
          radios.getByRole('radio', { name: 'Active' }),
        ).toBeChecked();
        await expect(dataRows(page).first()).toBeVisible({ timeout: 10000 });
      });

      await test.step('filter by preset name', async () => {
        const presetName = (
          await dataRows(page)
            .first()
            .getByRole('cell')
            .nth(PRESET_NAME_COLUMN)
            .innerText()
        ).trim();
        await applyTextFilter(
          page,
          'RolePresetListTabQuery',
          'Preset Name',
          presetName,
        );
        await expectEveryRowCell(page, PRESET_NAME_COLUMN, (name) =>
          name.includes(presetName),
        );
        const filterChip = page.getByRole('button', {
          name: /^Remove Preset Name: contains /,
        });
        await settleTableAfter(page, 'RolePresetListTabQuery', () =>
          filterChip.click(),
        );
        await expect(filterChip).toBeHidden({ timeout: 5000 });
        await expect(dataRows(page).first()).toBeVisible({ timeout: 10000 });
      });

      await test.step('filter by scope type', async () => {
        await applyEnumFilter(
          page,
          'RolePresetListTabQuery',
          'Scope Type',
          'Project',
        );
        const chip = page.getByRole('button', {
          name: 'Remove Scope Type: equals Project',
          exact: true,
        });
        await expect(chip).toBeVisible();
        await expectEveryRowCell(
          page,
          PRESET_SCOPE_TYPE_COLUMN,
          (scopeType) => scopeType === 'Project',
        );

        await settleTableAfter(page, 'RolePresetListTabQuery', () =>
          page.getByRole('button', { name: 'Clear all', exact: true }).click(),
        );
        await expect(chip).toBeHidden();
        // Unfiltered, the list holds presets of more than one scope type (the
        // manager seeds global/domain/project/user presets).
        await expect
          .poll(async () => {
            const scopeTypes = await dataRows(page).evaluateAll(
              (rows, column) =>
                rows.map(
                  (row) =>
                    row.querySelectorAll('td')[column]?.textContent?.trim() ??
                    '',
                ),
              PRESET_SCOPE_TYPE_COLUMN,
            );
            return new Set(scopeTypes).size;
          })
          .toBeGreaterThan(1);
      });
    });

    // #10691: no shared preset carries a label and labelling one would change
    // RBAC state, so the first row's label cell and the label-filtered list
    // answer are mocked; the test checks what the click sends and shows.
    test(
      'Superadmin can filter role presets by clicking a label token',
      {
        tag: ['@requires-manager-v26.10'],
      },
      async ({ page, request }) => {
        const label = {
          key: 'e2e-mock-label',
          value: Date.now().toString(36),
        };
        const mock = await mockEntityLabelOnFirstRow(page, {
          listQuery: 'RolePresetListTabQuery',
          connectionField: 'adminRolePresets',
          label,
        });
        await loginAsAdmin(page, request, { path: 'admin/rbac?tab=presets' });
        await skipUnlessLabelableEntityType(
          page,
          'role_preset',
          'Role preset labels require a manager that accepts them (#10691)',
        );
        const labelToken = page.getByRole('button', {
          name: `${label.key}=${label.value}`,
          exact: true,
        });
        await expect(labelToken).toBeVisible({ timeout: SLOW_PAGE_TIMEOUT });
        await expect(dataRows(page).nth(1)).toBeVisible();

        const labelRequest = waitForGraphQLVariables(
          page,
          'RolePresetListTabQuery',
          (variables) => isLabelFilter(variables.filter, label),
        );
        await labelToken.click();
        const variables = await labelRequest;
        expect(variables.offset).toBe(0);
        expect(variables.filter.deleted).toBe(false);

        const filterGroup = page
          .getByRole('group', { name: 'Search filters' })
          .first();
        await expect(
          filterGroup.getByRole('button', { name: /^Label key/ }),
        ).toBeVisible();
        await expect(
          filterGroup.getByRole('button', { name: /^Label value/ }),
        ).toBeVisible();
        await expect(dataRows(page)).toHaveCount(1, { timeout: 20000 });
        await expect(
          dataRows(page).first().getByRole('cell').nth(PRESET_NAME_COLUMN),
        ).toHaveText(mock.targetName() ?? '');
        await expect(labelToken).toBeVisible();
      },
    );
  },
);

// `RoleDetailDrawerV2` renders as an Astryx `Dialog` named "RBAC Role Info".
function roleDrawer(page: Page) {
  return page.getByRole('dialog', { name: 'RBAC Role Info' });
}

// Relay global ids are base64 `Type:uuid`; filters and URLs carry the uuid.
function toLocalId(globalId: string) {
  return Buffer.from(globalId, 'base64').toString('utf8').split(':')[1];
}

test.describe(
  'RBAC System Role Permissions',
  { tag: ['@rbac', '@regression', '@functional', '@requires-manager-v26.9'] },
  () => {
    test('Superadmin can see read-only grants and a View Presets link to exactly its preset on a system role', async ({
      page,
      request,
    }) => {
      // The role list query carries each role's `rolePresetId` (a raw uuid;
      // #10322 dropped `rolePreset { id }`), the identity the link lands on.
      const rolePresetIdByRoleName = new Map<string, string>();
      page.on('response', async (response) => {
        if (!response.request().postData()?.includes('RBACManagementPageQuery'))
          return;
        const body = await response.json().catch(() => null);
        for (const edge of body?.data?.adminRoles?.edges ?? []) {
          if (edge?.node?.name && edge.node.rolePresetId) {
            rolePresetIdByRoleName.set(edge.node.name, edge.node.rolePresetId);
          }
        }
      });
      await loginAsAdmin(page, request, { path: 'admin/rbac' });
      await expect(rbacPageTab(page, 'Roles')).toBeVisible({
        timeout: SLOW_PAGE_TIMEOUT,
      });

      // The oldest project-scoped system role: sorting by Created At keeps the
      // seed roles on top while parallel tests churn newer ones.
      await applyEnumFilter(
        page,
        'RBACManagementPageQuery',
        'Source',
        'System',
      );
      // The role list's Scope Type value is a custom select (a `Scope Type`
      // button), which commits only on Apply — unlike `applyEnumFilter`.
      await openFilterField(page, 'Scope Type');
      await page.getByRole('button', { name: /^Scope Type\b/ }).click();
      await page.getByRole('option', { name: 'Project', exact: true }).click();
      await settleTableAfter(page, 'RBACManagementPageQuery', () =>
        page.getByRole('button', { name: 'Apply', exact: true }).click(),
      );
      const createdAtHeader = columnHeader(page, 'Created At');
      await settleTableAfter(page, 'RBACManagementPageQuery', () =>
        createdAtHeader.getByRole('button').click(),
      );
      await expect(createdAtHeader).toHaveAttribute('aria-sort', 'ascending', {
        timeout: 10000,
      });

      const roleRow = dataRows(page).first();
      await expect(roleRow).toBeVisible({ timeout: 10000 });
      const roleName = (
        await roleRow
          .getByRole('cell')
          .first()
          .getByRole('button')
          .first()
          .innerText()
      ).trim();
      await expect
        .poll(() => rolePresetIdByRoleName.get(roleName), {
          message: `role list response names the preset of ${roleName}`,
        })
        .toBeTruthy();
      const expectedPresetId = rolePresetIdByRoleName.get(roleName)!;
      await roleRow
        .getByRole('button', { name: roleName, exact: true })
        .click();

      const drawer = roleDrawer(page);
      await expect(drawer).toBeVisible({ timeout: 10000 });
      await expect(drawer.getByText(roleName, { exact: true })).toBeVisible();
      // `RoleDetailDrawer` renders Edit Role only for CUSTOM roles.
      await expect(
        drawer.getByRole('button', { name: 'Edit Role' }),
      ).toBeHidden();
      await expect(
        drawer
          .getByRole('navigation', { name: 'Tabs' })
          .getByRole('button', { name: 'Permissions' }),
      ).toHaveAttribute('aria-current', 'true');

      const readOnlyAlert = drawer.getByRole('alert').filter({
        hasText:
          "Roles automatically created from a preset inherit that preset's permissions.",
      });
      await expect(readOnlyAlert).toBeVisible({ timeout: 10000 });

      // Grants render as tokens, never as editable checkboxes.
      await expect(dataRows(page, drawer).first()).toBeVisible({
        timeout: 10000,
      });
      await expect(
        drawer.getByRole('cell', { name: 'Read', exact: true }).first(),
      ).toBeVisible();
      await expect(drawer.getByRole('checkbox')).toHaveCount(0);

      const presetListResponse = page.waitForResponse(
        (response) =>
          !!response.request().postData()?.includes('RolePresetListTabQuery') &&
          !!response.request().postData()?.includes(expectedPresetId),
        { timeout: 20000 },
      );
      // The link is the banner's action, outside its role="alert" title and description.
      await drawer
        .locator('.astryx-banner')
        .filter({
          hasText:
            "Roles automatically created from a preset inherit that preset's permissions.",
        })
        .getByRole('link', { name: 'View Presets' })
        .click();

      await expect(drawer).toBeHidden({ timeout: 10000 });
      await expect(page).toHaveURL(/[?&]tab=presets(&|$)/);
      await expect(rbacPageTab(page, 'Presets')).toHaveAttribute(
        'aria-current',
        'true',
      );
      expect(
        JSON.parse(new URL(page.url()).searchParams.get('filter') ?? '{}'),
      ).toEqual({ id: { equals: expectedPresetId } });
      // The id condition shows as a removable chip in the Presets filter.
      const searchFilters = page.getByRole('group', { name: 'Search filters' });
      await expect(
        searchFilters.getByRole('button', { name: /^ID: equals / }),
      ).toBeVisible({ timeout: 10000 });
      await expect(
        searchFilters.getByRole('button', { name: /^Remove ID: equals / }),
      ).toBeVisible();

      // Exactly one preset is listed, and it is the role's own preset.
      const presetEdges =
        (await (await presetListResponse).json())?.data?.adminRolePresets
          ?.edges ?? [];
      expect(
        presetEdges.map((edge: { node: { id: string } }) =>
          toLocalId(edge.node.id),
        ),
      ).toEqual([expectedPresetId]);
      await expect(dataRows(page)).toHaveCount(1, {
        timeout: SLOW_PAGE_TIMEOUT,
      });
      await expectEveryRowCell(
        page,
        PRESET_SCOPE_TYPE_COLUMN,
        (scopeType) => scopeType === 'Project',
      );
    });
  },
);
