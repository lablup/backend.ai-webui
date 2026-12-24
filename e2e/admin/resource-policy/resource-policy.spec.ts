// spec: Resource Policy page tests
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, type Locator, type Page } from '@playwright/test';

const TEST_RUN_ID = Date.now().toString(36);

// BAINameActionCell measures the name column and moves whatever does not fit
// into a "More actions" DropdownMenu, so the SAME action is a directly
// clickable icon button on one tab and an overflow menu item on another: the
// Keypair list declares three actions (Info / Edit / Delete) and overflows all
// of them, while the User and Project lists declare two and render them
// inline. Resolve both shapes instead of assuming one.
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

// Unique per run and per test, so no pre-clean is needed.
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
function policyTab(page: Page, tabName: 'Keypair' | 'User' | 'Project') {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: `${tabName} Resource Policy`, exact: true });
}

async function expectPolicyTabActive(
  page: Page,
  tabName: 'Keypair' | 'User' | 'Project',
) {
  const tab = policyTab(page, tabName);
  // `navigateTo` resolves on `load`, but the SPA still has to boot, read the
  // session and render the card — regularly longer than the 5 s expect
  // timeout. The sibling assertions get this for free from the click's
  // 30 s actionTimeout; this one has no click in front of it.
  await expect(tab).toBeVisible({ timeout: 30000 });
  await expect(tab).toHaveAttribute('aria-current', 'true');
}

async function selectPolicyTab(
  page: Page,
  tabName: 'Keypair' | 'User' | 'Project',
) {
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

// Each helper starts on the resource-policy page and ends on the policy's tab.
async function createKeypairPolicy(page: Page, name: string) {
  // Keypair is the default tab.
  // Exact: the "Created At" sort header also starts with "Create".
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const modal = page.getByRole('dialog', {
    name: 'Create Keypair Resource Policy',
  });
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal.getByRole('button', { name: 'Create' }).click();
  await expect(modal).toBeHidden({ timeout: 10000 });
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible({
    timeout: 10000,
  });
}

async function createUserPolicy(page: Page, name: string) {
  await selectPolicyTab(page, 'User');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const modal = page.getByRole('dialog', {
    name: 'Create User Resource Policy',
  });
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal
    .getByRole('spinbutton', { name: 'Max Session Count Per Model Session' })
    .fill('10');
  await modal
    .getByRole('spinbutton', { name: 'Max Customized Image Count' })
    .fill('3');
  await modal.getByRole('button', { name: 'Create' }).click();
  // User policy creation makes an API call that may take time.
  await expect(modal).toBeHidden({ timeout: 30000 });
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible({
    timeout: 10000,
  });
}

async function createProjectPolicy(page: Page, name: string) {
  await selectPolicyTab(page, 'Project');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal.getByRole('button', { name: 'Create' }).click();
  await expect(modal).toBeHidden({ timeout: 10000 });
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible({
    timeout: 10000,
  });
}

// Deletes a policy on the current tab through the typed-name confirm modal.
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
    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { path: 'resource-policy' });
    });

    test('Admin can list, create, edit and delete a Keypair policy', async ({
      page,
    }) => {
      const name = policyName('kp', 'crud');

      await test.step('Admin can see Keypair policy list with expected columns', async () => {
        // Keypair is the default tab.
        await expectPolicyTabActive(page, 'Keypair');
        await expectColumnHeader(page, 'Name');
        await expectColumnHeader(page, 'Concurrent Sessions');
        await expectColumnHeader(page, 'Cluster Size');
        await expect(defaultPolicyRow(page)).toBeVisible();
      });

      await test.step('Admin can create a Keypair policy', async () => {
        await createKeypairPolicy(page, name);
      });

      await test.step('Admin can edit a Keypair policy', async () => {
        // The Keypair list overflows every row action into "More actions".
        const policyRow = page.getByRole('row').filter({ hasText: name });
        await clickRowAction(page, policyRow, 'Edit');
        const modal = page.getByRole('dialog');
        await expect(modal).toBeVisible();
        await modal.getByRole('spinbutton', { name: 'Cluster Size' }).fill('2');
        await modal.getByRole('button', { name: 'Save' }).click();
        await expect(modal).toBeHidden({ timeout: 10000 });
        await expect(
          policyRow.getByRole('cell', { name: '2', exact: true }),
        ).toBeVisible({ timeout: 10000 });
      });

      await test.step('Admin can delete a Keypair policy', async () => {
        await deletePolicyAndVerify(page, name);
      });
    });

    test('Admin can list, create and delete a User policy', async ({
      page,
    }) => {
      const name = policyName('user', 'crud');

      await test.step('Admin can see User policy list', async () => {
        await selectPolicyTab(page, 'User');
        await expectColumnHeader(page, 'Name');
        await expectColumnHeader(page, 'Max Folder Count');
        await expect(defaultPolicyRow(page)).toBeVisible();
      });

      await test.step('Admin can create a User policy', async () => {
        await createUserPolicy(page, name);
      });

      await test.step('Admin can delete a User policy', async () => {
        await deletePolicyAndVerify(page, name);
      });
    });

    test('Admin can list, create and delete a Project policy', async ({
      page,
    }) => {
      const name = policyName('proj', 'crud');

      await test.step('Admin can see Project policy list', async () => {
        await selectPolicyTab(page, 'Project');
        await expectColumnHeader(page, 'Name');
        await expectColumnHeader(page, 'Max Folder Count');
        await expect(defaultPolicyRow(page)).toBeVisible();
      });

      await test.step('Admin can create a Project policy', async () => {
        await createProjectPolicy(page, name);
      });

      await test.step('Admin can delete a Project policy', async () => {
        await deletePolicyAndVerify(page, name);
      });
    });
  },
);
