// spec: e2e/.agent-output/test-plan-project.md
import { getE2EDomainName } from '../../utils/e2e-scope';
import { createTestResources } from '../../utils/test-resources';
import { loginAsAdmin } from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import test, { expect, Page } from '@playwright/test';

const TEST_RUN_ID = Date.now().toString(36);
const PROJECT_DESCRIPTION = 'Test project for E2E';
const UPDATED_DESCRIPTION = 'Updated E2E description';

// Registered so afterEach purges it through the API however far the test got.
const resources = createTestResources();
function projectName(label: string) {
  return resources.declare(
    'project',
    `e2e-test-project-${TEST_RUN_ID}-${label}`,
  );
}

// `BAICard`'s `tabList` renders a `nav[aria-label="Tabs"]` of plain
// `<button>`s (BAITabList / Astryx `TabList`), never ARIA `tab` elements —
// the same contract rbac-role-list.spec.ts and registry.spec.ts already use.
// The active one carries `aria-current="true"` in place of `aria-selected`.
function projectsTab(page: Page) {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Projects' });
}

// A BAITable column header's accessible NAME is built from its sort and
// resize controls ("Sort by name Resize column name"), so it no longer equals
// the visible label; match the header's TEXT instead.
function projectColumnHeader(page: Page, label: string) {
  return page.getByRole('columnheader').filter({ hasText: label });
}

async function createProject(page: Page, name: string, description: string) {
  // Click the Create Project button
  await page.getByRole('button', { name: 'Create Project' }).click();

  // Verify Create Project dialog appears
  const modal = page.getByRole('dialog', { name: 'Create Project' });
  await expect(modal).toBeVisible();

  // Fill in the project name and description
  await modal.getByRole('textbox', { name: 'Name' }).fill(name);
  await modal.getByRole('textbox', { name: 'Description' }).fill(description);

  // #10081 (FR-4141) removed the Domain picker: `BAIProjectSettingModal` now
  // creates the project in the signed-in domain itself.
  await expect(modal.getByText('Domain', { exact: true })).toHaveCount(0);

  // Click OK to create and verify the modal closes
  await modal.getByRole('button', { name: 'OK' }).click();
  await expect(modal).toBeHidden({ timeout: 10000 });

  // Verify the new project appears in the table. The name column renders via
  // BAINameActionCell so the cell's accessible name also includes hover-only
  // action labels; match by filter({ hasText }) instead of exact name.
  const projectRow = page.getByRole('row').filter({ hasText: name });
  await expect(projectRow).toBeVisible({ timeout: 10000 });

  // The project lands in the admin's own domain. Read the Domain cell by its
  // column index: other cells (e.g. the resource policy) can also hold the
  // same text.
  const headers = await page.getByRole('columnheader').allInnerTexts();
  const domainColumn = headers.findIndex((text) => text.trim() === 'Domain');
  expect(domainColumn).toBeGreaterThanOrEqual(0);
  await expect(projectRow.getByRole('cell').nth(domainColumn)).toHaveText(
    await getE2EDomainName(),
  );
}

test.describe(
  'Project List',
  { tag: ['@critical', '@project', '@functional'] },
  () => {
    test('Admin can see the project list, whose default filter hides personal projects until removed', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'project' });

      await test.step('Admin can see project list with expected columns', async () => {
        await expect(projectsTab(page)).toBeVisible({ timeout: 30000 });
        await expect(projectsTab(page)).toHaveAttribute('aria-current', 'true');
        await expect(projectColumnHeader(page, 'Name')).toBeVisible();
        await expect(projectColumnHeader(page, 'Domain')).toBeVisible();
        await expect(projectColumnHeader(page, 'Description')).toBeVisible();
        await expect(projectColumnHeader(page, 'Type')).toBeVisible();

        // Exact cell matches: the domain name also appears in project names
        // and resource policies, and the list is paginated.
        const domainName = await getE2EDomainName();
        const domainRow = page
          .getByRole('row')
          .filter({
            has: page.getByRole('cell', { name: domainName, exact: true }),
          })
          .filter({
            has: page.getByRole('cell', { name: 'GENERAL', exact: true }),
          })
          .first();
        await expect(domainRow).toBeVisible();
        // `exact`: "Active" is a substring of "Inactive".
        await expect(
          page.getByRole('radio', { name: 'Active', exact: true }),
        ).toBeChecked();
      });

      await test.step('Personal projects are hidden by a default type filter the admin can remove', async () => {
        // `DEFAULT_PROJECT_FILTER` (`type != "PERSONAL"`); `!=` reads "is not".
        const typeChip = page.getByRole('button', {
          name: 'Remove Type: is not',
        });
        await expect(typeChip).toBeVisible({ timeout: 30000 });
        await expect(
          page.getByRole('cell', { name: 'PERSONAL', exact: true }),
        ).toHaveCount(0);

        // Removing the chip is remembered as `?filter=`, so a reload keeps it off.
        await typeChip.click();
        await expect(typeChip).toBeHidden();
        await expect(page).toHaveURL(/[?&]filter=(&|$)/);
        await page.reload();
        await expect(projectsTab(page)).toBeVisible({ timeout: 30000 });
        await expect(typeChip).toBeHidden();
      });
    });
  },
);

test.describe(
  'Project CRUD',
  { tag: ['@critical', '@project', '@functional'] },
  () => {
    test.afterEach(() => resources.cleanup());

    test('Admin can create, edit, filter and delete a project', async ({
      page,
      request,
    }) => {
      const name = projectName('crud');
      const projectRow = page.getByRole('row').filter({ hasText: name });
      await loginAsAdmin(page, request, { path: 'project' });

      await test.step('Admin can create a new project', async () => {
        await createProject(page, name, PROJECT_DESCRIPTION);
      });

      await test.step('Admin can edit a project', async () => {
        // BAINameActionCell exposes each action title as the button's aria-label.
        await projectRow.hover();
        await projectRow
          .getByRole('button', { name: 'Edit', exact: true })
          .click();
        const modal = page.getByRole('dialog', { name: 'Update Project' });
        await expect(modal).toBeVisible();
        await expect(modal.getByRole('textbox', { name: 'Name' })).toHaveValue(
          name,
        );
        await modal.getByRole('textbox', { name: 'Description' }).clear();
        await modal
          .getByRole('textbox', { name: 'Description' })
          .fill(UPDATED_DESCRIPTION);
        await modal.getByRole('button', { name: 'OK' }).click();
        await expect(modal).toBeHidden({ timeout: 10000 });
        await expect(
          projectRow.getByRole('cell', { name: UPDATED_DESCRIPTION }),
        ).toBeVisible({ timeout: 10000 });
      });

      await test.step('Admin can filter projects by name', async () => {
        // Name is PowerSearch's default content-search field, so the typed
        // `"<query>"` suggestion commits on click. The pre-applied Type chip
        // leaves the unfocused input 0px wide; it takes its width on focus.
        const searchBar = page.getByRole('combobox', {
          name: 'Search filters',
        });
        await searchBar.focus();
        await searchBar.fill(name);
        await page
          .getByRole('option', { name: `"${name}"`, exact: true })
          .click();
        await expect(projectRow).toBeVisible({ timeout: 10000 });
        await expect(page.locator('tbody tr')).toHaveCount(1);
      });

      // Still filtered: on the full, ~2500px-wide paginated list the row's
      // hover-only actions depend on where it sits.
      await test.step('Admin can delete a project', async () => {
        await projectRow.hover();
        await projectRow
          .getByRole('button', { name: 'Deactivate', exact: true })
          .click();
        // An anchored popover (role="dialog") named after the action title.
        const deactivatePopconfirm = page.getByRole('dialog', {
          name: 'Deactivate',
        });
        await expect(deactivatePopconfirm).toBeVisible({ timeout: 5000 });
        await deactivatePopconfirm
          .getByRole('button', { name: 'Deactivate' })
          .click();
        await expect(projectRow).toBeHidden({ timeout: 10000 });

        await page
          .getByRole('radio', { name: 'Inactive', exact: true })
          .click();
        await expect(projectRow).toBeVisible({ timeout: 10000 });
        // Edit, Activate and Purge overflow Purge into "More actions".
        await clickRowAction(page, projectRow, 'Purge');
        const purgeDialog = page.getByRole('dialog', { name: 'Purge Project' });
        await expect(purgeDialog).toBeVisible({ timeout: 5000 });
        // `BAIDeleteConfirmModal`'s confirm input is the dialog's only textbox.
        await purgeDialog.getByRole('textbox').fill(name);
        await purgeDialog.getByRole('button', { name: 'Purge' }).click();
        await expect(projectRow).toBeHidden({ timeout: 10000 });
      });

      await test.step('Admin can clear the name filter', async () => {
        await page.getByRole('radio', { name: 'Active', exact: true }).click();
        // Token labels are "<Field>: <operator>"; name uses `ilike` = "contains".
        await page
          .getByRole('button', { name: 'Remove Name: contains' })
          .click();
        await expect(
          page
            .getByRole('cell', { name: await getE2EDomainName(), exact: true })
            .first(),
        ).toBeVisible({ timeout: 10000 });
      });
    });
  },
);
