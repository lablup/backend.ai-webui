// spec: Resource Policy page tests
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import test, { expect, type Locator, type Page } from '@playwright/test';

const TEST_RUN_ID = Date.now().toString(36);

// BAINameActionCell measures the name column and moves whatever does not fit
// into a "More actions" DropdownMenu, so the SAME action can be a directly
// clickable icon button or an overflow menu item. Resolve both shapes instead
// of assuming one.
async function clickRowAction(
  page: Page,
  row: Locator,
  action: 'Edit' | 'Delete',
) {
  const iconButton = row.getByRole('button', { name: action, exact: true });
  const isInline = await iconButton
    .isVisible({ timeout: 2000 })
    .catch(() => false);
  if (isInline) {
    await iconButton.click();
    return;
  }
  await row.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('menuitem', { name: action, exact: true }).click();
}

async function cleanupPolicy(page: Page, policyName: string) {
  const row = page.getByRole('row').filter({ hasText: policyName });
  const isVisible = await row.isVisible({ timeout: 2000 }).catch(() => false);
  if (isVisible) {
    await clickRowAction(page, row, 'Delete');
    // BAIDeleteConfirmModal with requireConfirmInput: type the policy name to
    // enable Delete. The input carries `name="confirmText"` (not `id`), so
    // scope to the dialog's single textbox instead of an `#confirmText` id.
    const confirmInput = page.getByRole('dialog').getByRole('textbox');
    await expect(confirmInput).toBeVisible();
    await confirmInput.fill(policyName);
    // Scope to the confirm dialog: FR-3331 exposes each row's delete action
    // title as aria-label="Delete" (BAINameActionCell), so a page-wide
    // name:'Delete' now also matches every table row's delete button. The
    // modal's Delete button is the intended target.
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete', exact: true })
      .click();
    await expect(row).toBeHidden({ timeout: 10000 });
  }
}

// Each CRUD test provisions its own uniquely-named policy so that edit and
// delete no longer depend on a create test having run first. TEST_RUN_ID keeps
// names unique across runs; the per-test label keeps them unique within a run.
function policyName(kind: string, label: string) {
  return `e2e-${kind}-policy-${TEST_RUN_ID}-${label}`;
}

// The page's tab strip is `BAICard`'s `tabList`, which renders through
// `BAITabList` -> Astryx `TabList`. Left without an explicit `role="tablist"`
// (ResourcePolicyPage does not set one), `TabList` speaks the NAVIGATION
// pattern: a `<nav aria-label="Tabs">` whose tabs are plain `<button>`s and
// whose active tab is marked `aria-current="true"` — there is no `role="tab"`
// and no `aria-selected`. See `Tab.tsx`'s `isTabRole` branch in
// `@astryxdesign/core`.
function policyTab(page: Page, tabName: 'Resource' | 'Storage') {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: `${tabName} Policy`, exact: true });
}

async function expectPolicyTabActive(
  page: Page,
  tabName: 'Resource' | 'Storage',
) {
  const tab = policyTab(page, tabName);
  // `navigateTo` resolves on `load`, but the SPA still has to boot, read the
  // session and render the card — regularly longer than the 5 s expect
  // timeout. The sibling assertions get this for free from the click's
  // 30 s actionTimeout; this one has no click in front of it.
  await expect(tab).toBeVisible({ timeout: 30000 });
  await expect(tab).toHaveAttribute('aria-current', 'true');
}

async function selectPolicyTab(page: Page, tabName: 'Resource' | 'Storage') {
  await policyTab(page, tabName).click();
  await expectPolicyTabActive(page, tabName);
}

// A BAITable column header, matched on its visible label. `getByRole(
// 'columnheader', { name })` does NOT work for sortable columns: the header's
// content is a sort button whose `aria-label` ("Sort by max_vfolder_count")
// overrides the label text in the accessible-name computation, so the
// user-visible label never appears in the header's accessible name.
async function expectColumnHeader(page: Page, label: string) {
  await expect(
    page.getByRole('columnheader').filter({ hasText: label }),
  ).toBeVisible();
}

// The default policy row, located without `.ant-*` classes (antd is gone).
// A plain `getByRole('row').filter({ hasText: 'default' })` also matches the
// HEADER row, whose accessible name contains the `default_for_unspecified`
// column's "Sort by default_for_unspecified" button label. Anchoring the row's
// accessible name at "default " excludes it: the header row's name starts with
// "Sort by name".
function defaultPolicyRow(page: Page) {
  return page.getByRole('row', { name: /^default\s/ });
}

// Creation helpers — extracted so each test can provision its own resource.
// Each assumes the caller is already on the resource-policy page; the helper
// selects the right tab, clears any leftover policy of the same name (retry
// safety), creates the policy and verifies it appears.
async function createResourcePolicy(page: Page, name: string) {
  // Resource is the default tab.
  await cleanupPolicy(page, name);
  // Exact: the "Created At" sort header also starts with "Create".
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const modal = page.getByRole('dialog', {
    name: 'Create Resource Policy',
  });
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal.getByRole('button', { name: 'Create' }).click();
  await expect(modal).toBeHidden({ timeout: 10000 });
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible({
    timeout: 10000,
  });
}

async function createStoragePolicy(page: Page, name: string) {
  await selectPolicyTab(page, 'Storage');
  await cleanupPolicy(page, name);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const modal = page.getByRole('dialog', {
    name: 'Create Storage Policy',
  });
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal.getByRole('button', { name: 'Create' }).click();
  await expect(modal).toBeHidden({ timeout: 30000 });
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible({
    timeout: 10000,
  });
}

// Deletes a policy on the current tab by hovering its row and confirming the
// typed-name delete modal. Used by the delete tests (where deletion is the
// asserted behavior) — create/edit tests reuse cleanupPolicy for teardown.
async function deletePolicyAndVerify(page: Page, name: string) {
  const policyRow = page.getByRole('row').filter({ hasText: name });
  await expect(policyRow).toBeVisible();
  await clickRowAction(page, policyRow, 'Delete');

  // BAIDeleteConfirmModal with requireConfirmInput: type the policy name to
  // enable Delete. The input carries `name="confirmText"`, not an `id`.
  const confirmInput = page.getByRole('dialog').getByRole('textbox');
  await expect(confirmInput).toBeVisible();
  await confirmInput.fill(name);

  // Scope to the confirm dialog: FR-3331 exposes each row's delete action
  // title as aria-label="Delete" (BAINameActionCell), so a page-wide
  // name:'Delete' now also matches every table row's delete button. The
  // modal's Delete button is the intended target.
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Delete', exact: true })
    .click();

  await expect(page.getByRole('row').filter({ hasText: name })).toBeHidden({
    timeout: 10000,
  });
}

test.describe(
  'Resource Policy',
  { tag: ['@critical', '@resource-policy', '@functional'] },
  () => {
    // Not serial: each CRUD test provisions its own uniquely-named policy and
    // cleans up after itself, so the tests are order-independent and a failure
    // in one does not cascade-skip the others (FR-3116). `mode: 'default'` only
    // removes serial's cascade-skip — it does not by itself pin execution to a
    // single worker: under the project's `fullyParallel: true` these tests can
    // run concurrently locally and run sequentially on CI (`workers: 1`). The
    // independence above makes both execution orders safe.
    test.describe.configure({ mode: 'default' });

    // Independent of the CRUD tests: only reads the default policy list, so a
    // CRUD failure must not skip it (extracted from the serial block in FR-3113).
    test('Admin can see Resource policy list with expected columns', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      // Verify the Resource tab is selected by default
      await expectPolicyTabActive(page, 'Resource');

      // Verify table columns. A sortable BAITable header's accessible NAME is
      // the sort button's aria-label, which replaces the visible label in the
      // name computation, so match the header's TEXT.
      await expectColumnHeader(page, 'Name');
      await expectColumnHeader(page, 'Concurrent Sessions');
      await expectColumnHeader(page, 'Cluster Size');

      // Verify default policy row exists
      await expect(defaultPolicyRow(page)).toBeVisible();
    });

    test('Admin can create a Resource policy', async ({ page, request }) => {
      const name = policyName('res', 'create');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      await createResourcePolicy(page, name);

      // Self-cleanup so the created policy does not leak to later runs.
      await cleanupPolicy(page, name);
    });

    test('Admin can edit a Resource policy', async ({ page, request }) => {
      const name = policyName('res', 'edit');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      // Provision this test's own policy so it doesn't depend on the create test.
      await createResourcePolicy(page, name);

      const policyRow = page.getByRole('row').filter({ hasText: name });
      await expect(policyRow).toBeVisible();
      await clickRowAction(page, policyRow, 'Edit');

      const modal = page.getByRole('dialog');
      await expect(modal).toBeVisible();

      // Forbid sudo: the new value shows in the Allow Sudo column.
      await modal.getByRole('combobox', { name: 'Allow Sudo' }).click();
      await page.getByRole('option', { name: 'Deny', exact: true }).click();

      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toBeHidden({ timeout: 10000 });

      const updatedRow = page.getByRole('row').filter({ hasText: name });
      await expect(
        updatedRow.getByRole('cell', { name: 'false', exact: true }),
      ).toBeVisible({ timeout: 10000 });

      // Self-cleanup.
      await cleanupPolicy(page, name);
    });

    test('Admin can delete a Resource policy', async ({ page, request }) => {
      const name = policyName('res', 'delete');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      // Provision this test's own policy, then delete it (the asserted behavior).
      await createResourcePolicy(page, name);
      await deletePolicyAndVerify(page, name);
    });

    // Independent of the CRUD tests: only reads the default policy list.
    test('Admin can see Storage policy list', async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      await selectPolicyTab(page, 'Storage');

      await expectColumnHeader(page, 'Name');
      await expectColumnHeader(page, 'Max Folder Count');

      // Verify default policy row exists
      await expect(defaultPolicyRow(page)).toBeVisible();
    });

    test('Admin can create a Storage policy', async ({ page, request }) => {
      const name = policyName('storage', 'create');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      await createStoragePolicy(page, name);

      // Self-cleanup (createStoragePolicy left us on the Storage tab).
      await cleanupPolicy(page, name);
    });

    test('Admin can delete a Storage policy', async ({ page, request }) => {
      const name = policyName('storage', 'delete');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'resource-policy');

      // createStoragePolicy leaves us on the Storage tab where the policy lives.
      await createStoragePolicy(page, name);
      await deletePolicyAndVerify(page, name);
    });
  },
);
