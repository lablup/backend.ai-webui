// spec: e2e/.agent-output/test-plan-project.md
import {
  createProject,
  removeProject,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const PROJECT_DESCRIPTION = 'Test project for E2E';
const UPDATED_DESCRIPTION = 'Updated E2E description';

/** The signed-in admin's domain, where the page creates projects. */
const adminDomainName = async () =>
  (
    await apiGql<{ myUser: { domain: { name: string } } }>(
      `{ myUser { domain { name } } }`,
    )
  ).myUser.domain.name;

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

// Independent of the CRUD tests: only reads the default project list, so a
// CRUD failure must not skip it (extracted from the serial block in FR-3113).
test.describe(
  'Project List',
  { tag: ['@critical', '@project', '@functional'] },
  () => {
    test('Admin can see project list with expected columns', async ({
      page,
      request,
    }) => {
      // 1. Login as admin and navigate to project page
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project');

      // 2. Verify the Projects tab is selected (BAICard tabList label renamed
      // "Project" -> "Projects", see webui.menu.Projects in ProjectPage.tsx)
      await expect(projectsTab(page)).toBeVisible({ timeout: 30000 });
      await expect(projectsTab(page)).toHaveAttribute('aria-current', 'true');

      // 3. Verify table columns are visible
      await expect(projectColumnHeader(page, 'Name')).toBeVisible();
      await expect(projectColumnHeader(page, 'Domain')).toBeVisible();
      await expect(projectColumnHeader(page, 'Description')).toBeVisible();
      await expect(projectColumnHeader(page, 'Type')).toBeVisible();

      // 4. Verify a GENERAL project row of the admin's own domain (not
      // `default` on every cluster). Match the Domain and Type cells exactly:
      // a substring match on the domain name also hits project names and the
      // resource policy, and the list is paginated, so no single project is
      // guaranteed to be on the first page.
      const domainName = await adminDomainName();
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

      // 5. Verify the Active radio button is selected and that row has Type = GENERAL
      // (Active is a filter tab, not a table column; the project is active).
      // `ProjectPage.tsx`'s status toggle is `BAISegmentedControl`.
      // `exact` matters: a substring match on "Active" also hits "Inactive".
      await expect(
        page.getByRole('radio', { name: 'Active', exact: true }),
      ).toBeChecked();
      await expect(
        domainRow.getByRole('cell', { name: 'GENERAL' }),
      ).toBeVisible();
    });

    test('Personal projects are hidden until the admin filters by type', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project');

      // Without a `type` condition no PERSONAL row is listed.
      const personalCells = page.getByRole('cell', {
        name: 'PERSONAL',
        exact: true,
      });
      await expect(
        page.getByRole('cell', { name: 'GENERAL', exact: true }).first(),
      ).toBeVisible({ timeout: 30000 });
      await expect(personalCells).toHaveCount(0);

      // A Type condition replaces the default.
      const searchBar = page.getByRole('combobox', { name: 'Search filters' });
      await searchBar.click();
      await page.getByRole('option', { name: 'Type', exact: true }).click();
      await page.getByRole('combobox', { name: 'Value', exact: true }).click();
      // Picking the value applies the condition.
      await page.getByRole('option', { name: 'PERSONAL', exact: true }).click();
      await page.keyboard.press('Escape');
      await expect(personalCells.first()).toBeVisible({ timeout: 30000 });
      await expect(
        page.getByRole('cell', { name: 'GENERAL', exact: true }),
      ).toHaveCount(0);

      // The condition is in the address, so a reload keeps it.
      await expect(page).toHaveURL(/[?&]filter=/);
      await page.reload();
      await expect(personalCells.first()).toBeVisible({ timeout: 30000 });

      // Removing it brings the default back.
      await page.getByRole('button', { name: 'Remove Type: equals' }).click();
      await expect(personalCells).toHaveCount(0);
      await expect(
        page.getByRole('cell', { name: 'GENERAL', exact: true }).first(),
      ).toBeVisible({ timeout: 30000 });
    });
  },
);

// Each test makes its own uniquely-named project, removed through the API
// when the test ends.
test.describe(
  'Project CRUD',
  { tag: ['@critical', '@project', '@functional'] },
  () => {
    test('Admin can create a new project', async ({
      page,
      request,
      cleanup,
    }) => {
      const name = uniqueName('project-crud');
      cleanup(() => removeProject(name));
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project');

      await page.getByRole('button', { name: 'Create Project' }).click();
      const modal = page.getByRole('dialog', { name: 'Create Project' });
      await expect(modal).toBeVisible();
      await modal.getByRole('textbox', { name: 'Name' }).fill(name);
      await modal
        .getByRole('textbox', { name: 'Description' })
        .fill(PROJECT_DESCRIPTION);

      // The Domain picker starts on the signed-in domain.
      const domainName = await adminDomainName();
      await expect(
        modal.getByRole('button', { name: `Domain ${domainName}` }),
      ).toBeVisible();

      await modal.getByRole('button', { name: 'OK' }).click();
      await expect(modal).toBeHidden({ timeout: 10000 });

      // The name column renders via BAINameActionCell so the cell's accessible
      // name also includes hover-only action labels; match by hasText.
      const projectRow = page.getByRole('row').filter({ hasText: name });
      await expect(projectRow).toBeVisible({ timeout: 10000 });

      // The project lands in the admin's own domain. Read the Domain cell by
      // its column index: other cells (e.g. the resource policy) can also hold
      // the same text.
      const headers = await page.getByRole('columnheader').allInnerTexts();
      const domainColumn = headers.findIndex(
        (text) => text.trim() === 'Domain',
      );
      expect(domainColumn).toBeGreaterThanOrEqual(0);
      await expect(projectRow.getByRole('cell').nth(domainColumn)).toHaveText(
        domainName,
      );
    });

    test('Admin can edit a project', async ({ page, request, cleanup }) => {
      const { name } = await createProject(cleanup, 'project-crud');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project');

      // Find the test project row, hover to reveal BAINameActionCell action
      // buttons, then click the edit button. The row edit action is a lucide
      // `SquarePenIcon` (FR-3331) whose action title ("Edit") is exposed as
      // the button's `aria-label` by BAINameActionCell, so it can be
      // targeted by its accessible name regardless of action ordering.
      const projectRow = page.getByRole('row').filter({ hasText: name });
      await expect(projectRow).toBeVisible();
      await projectRow.hover();
      await projectRow
        .getByRole('button', { name: 'Edit', exact: true })
        .click();

      // Verify Update Project dialog appears
      const modal = page.getByRole('dialog', { name: 'Update Project' });
      await expect(modal).toBeVisible();

      // Verify the name field contains the test project name
      await expect(modal.getByRole('textbox', { name: 'Name' })).toHaveValue(
        name,
      );

      // Update the description
      await modal.getByRole('textbox', { name: 'Description' }).clear();
      await modal
        .getByRole('textbox', { name: 'Description' })
        .fill(UPDATED_DESCRIPTION);

      // Click OK to save and verify modal closes
      await modal.getByRole('button', { name: 'OK' }).click();
      await expect(modal).toBeHidden({ timeout: 10000 });

      // Verify updated description is visible in the project row
      await expect(
        projectRow.getByRole('cell', { name: UPDATED_DESCRIPTION }),
      ).toBeVisible({ timeout: 10000 });
    });

    test('Admin can filter projects by name', async ({
      page,
      request,
      cleanup,
    }) => {
      const { name } = await createProject(cleanup, 'project-crud');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'project');

      // to-astryx ticket 28 rebuilt BAIPropertyFilter on Astryx `PowerSearch`
      // (packages/backend.ai-ui/src/components/BAIPropertyFilter.tsx). "Name"
      // is unset for `contentSearchFieldKey` but is the first free-text,
      // non-strict-selection property in `ProjectPage.tsx`'s
      // `filterProperties`, so it is PowerSearch's own default content-search
      // field (`defaultContentSearchFieldKey`, `BAIPropertyFilter.tsx`):
      // typed text matches a `"<query>"` content-search suggestion whose
      // value is already filled in, committing immediately on click — no
      // separate field pick + edit-popover + Apply step
      // (`usePowerSearchSource.ts`'s content-search branch).
      // The pre-applied Type chip leaves the unfocused input 0px wide, which
      // Playwright cannot click; it takes its width on focus.
      const searchBar = page.getByRole('combobox', { name: 'Search filters' });
      await searchBar.focus();
      await searchBar.fill(name);
      await page
        .getByRole('option', { name: `"${name}"`, exact: true })
        .click();

      // Verify table shows only the matching project. The Name cell renders
      // BAINameActionCell, so its accessible name also includes hover-only
      // action labels; match the row by hasText instead.
      await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible(
        { timeout: 10000 },
      );

      // Verify only one data row is visible (excluding header rows). There is
      // no measure row in the Astryx table, so plain `tbody tr` is sufficient.
      const dataRows = page.locator('tbody tr');
      await expect(dataRows).toHaveCount(1);

      // Clear the filter by clicking its token's remove button. Token labels
      // follow `"<Field>: <operator>"` (`PowerSearch.tsx` `tokenizerValue` ->
      // `displayLabel`) -- the value itself is not part of the accessible
      // name; "name" has no `defaultOperator` override, so it uses the BUI
      // default `ilike` = "contains".
      await page.getByRole('button', { name: 'Remove Name: contains' }).click();

      // The domain's other projects are listed again.
      await expect.poll(() => dataRows.count()).toBeGreaterThan(1);
    });
  },
);
