// Covers the filters on Admin Settings > Deployments > Deployments tab: the
// Owner (`createdUserId`) filter added in #9639 (FR-3914) and the Label key /
// Label value filters added in #10166, and the Serving / Paused / Terminated
// status tabs added in #10662.
import { createAdminApiContext } from '../../utils/admin-api';
import { createDeploymentShellViaApi } from '../../utils/api/admin-deployments';
import { listLabelableEntityTypesViaApi } from '../../utils/api/admin-users';
import { uniqueSuffix } from '../../utils/api/project-deployments';
import { escapeForRegExp } from '../../utils/deployment-fixtures';
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { createTestResources } from '../../utils/test-resources';
import { loginAsAdmin, userInfo, webuiEndpoint } from '../../utils/test-util';
import { test, expect, type Page, type Response } from '@playwright/test';

const ADMIN_DEPLOYMENTS_PATH = 'admin/deployments?tab=deployments';
// The filters and status tab live in the URL, so a plain reload keeps them.
const ADMIN_DEPLOYMENTS_URL = new URL(
  ADMIN_DEPLOYMENTS_PATH,
  webuiEndpoint,
).toString();

// `e2e-plan-` keeps them in the global teardown's sweep.
const TABS_DEPLOYMENT_PREFIX = 'e2e-plan-tabs';
const OWNER_DEPLOYMENT_PREFIX = 'e2e-plan-owner';
const LABEL_DEPLOYMENT_PREFIX = 'e2e-plan-label';

const resources = createTestResources();
// Workers start tests in the same millisecond, so a `Date.now()` name collides
// and one test's cleanup (delete by name) removes the other's deployment.
const uniqueDeploymentName = (prefix: string) =>
  resources.declare('deployment', `${prefix}-${uniqueSuffix()}`);

const isListQuery = (response: Response) =>
  (response.request().postData() ?? '').includes('AdminDeploymentQuery');

/** An admin-owned deployment with no revision; 0 replicas lists it as Paused, 1 as Serving. */
async function createDeployment(
  name: string,
  replicaCount: number,
): Promise<string> {
  const api = await createAdminApiContext();
  try {
    return await createDeploymentShellViaApi(api, {
      name,
      domainName: await getE2EDomainName(api),
      projectName: await getE2EProjectName(api),
      replicaCount,
    });
  } finally {
    await api.dispose();
  }
}

// The Owner filter value is a `BAIUserSelect` rendered inside the PowerSearch
// edit popover; it stages the picked user and the popover's Apply commits it.
async function applyOwnerFilter(page: Page, email: string): Promise<void> {
  const searchBar = page.getByRole('combobox', { name: 'Search filters' });
  const typeahead = page.getByRole('listbox', { name: 'Search results' });
  // Removing a chip leaves the typeahead open, where a click would toggle it
  // closed again, so only click when it is not already showing.
  await expect(async () => {
    if (!(await typeahead.isVisible())) await searchBar.click();
    await expect(typeahead).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15000 });
  await typeahead.getByRole('option', { name: 'Owner', exact: true }).click();
  await page.getByRole('combobox', { name: 'Owner', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Search options' })
    .fill(email.split('@')[0]);
  await page
    .getByRole('option', { name: new RegExp(`^${escapeForRegExp(email)}`) })
    .click();
  // Not the refetch of a chip removed just before, which has no owner.
  const refetch = page.waitForResponse(
    (response) =>
      isListQuery(response) &&
      (response.request().postData() ?? '').includes('createdUserId'),
    { timeout: 30000 },
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  const response = await refetch;
  const body = await response.json().catch(() => null);
  expect(
    response.ok() && !body?.errors,
    `owner-filtered list query: ${response.status()} ${JSON.stringify(body?.errors ?? body).slice(0, 300)}`,
  ).toBe(true);
  await expect(page).toHaveURL(/createdUserId/);
  // Committing hands focus back to the search bar, which reopens the field
  // typeahead over the table; close it so it does not cover the rows.
  await page.keyboard.press('Escape');
  await expect(typeahead).toBeHidden();
  await expect(
    page.locator('.uic-data-grid__body[aria-busy="true"]'),
  ).toHaveCount(0, { timeout: 30000 });
}

// Adds a free-text condition from the PowerSearch typeahead; its edit popover
// commits the typed value with Apply. Returns once the list query that Apply
// triggers has answered and the grid has left its busy state, since the list
// keeps showing the previous rows while the deferred refetch is in flight.
async function applyTextFilter(
  page: Page,
  field: string,
  value: string,
): Promise<void> {
  const searchBar = page.getByRole('combobox', { name: 'Search filters' });
  const typeahead = page.getByRole('listbox', { name: 'Search results' });
  // A committed chip can cover the search bar's input, so open the typeahead
  // from the keyboard instead of clicking it.
  await expect(async () => {
    if (!(await typeahead.isVisible())) {
      await searchBar.focus();
      await searchBar.press('ArrowDown');
    }
    await expect(typeahead).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15000 });
  await typeahead.getByRole('option', { name: field, exact: true }).click();
  await page.getByRole('textbox', { name: 'Value' }).fill(value);
  const refetch = page.waitForResponse(isListQuery, { timeout: 20000 });
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await refetch;
  await page.keyboard.press('Escape');
  await expect(typeahead).toBeHidden();
  await expect(
    page.locator('.uic-data-grid__body[aria-busy="true"]'),
  ).toHaveCount(0, { timeout: 20000 });
}

// Sets Desired Replicas 1 -> 0 from the detail page's Edit modal, which pauses the
// deployment. The page must be on its Basic Information tab.
async function pauseDeploymentFromDetailPage(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit Deployment' });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  const replicasInput = dialog.getByRole('spinbutton', {
    name: /Desired Replicas/,
  });
  await expect(replicasInput).toHaveValue('1');
  await replicasInput.fill('0');
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden({ timeout: 20000 });
  await expect(
    page
      .getByRole('term')
      .filter({ hasText: /^Desired Replicas$/ })
      .locator('xpath=following-sibling::dd[1]'),
  ).toHaveText('0', { timeout: 20000 });
}

test.describe(
  'Admin Deployments - Filters',
  {
    tag: ['@serving', '@admin', '@regression', '@requires-manager-v26.4'],
  },
  () => {
    test.afterEach(() => resources.cleanup());

    test(
      'Admin can switch the admin deployment list between Serving, Paused and Terminated tabs',
      { tag: ['@functional', '@requires-manager-v26.10'] },
      async ({ page, request }) => {
        // Arrange: a Serving deployment, paused from its detail page.
        const deploymentName = uniqueDeploymentName(TABS_DEPLOYMENT_PREFIX);
        const deploymentId = await createDeployment(deploymentName, 1);
        // Desired Replicas is read on the Basic Information tab.
        await loginAsAdmin(page, request, {
          path: `admin/deployments/${deploymentId}?tab=basic-info`,
        });
        await pauseDeploymentFromDetailPage(page);
        await page.goto(ADMIN_DEPLOYMENTS_URL);

        // A tab's accessible name carries its help tooltip after the label.
        const statusTab = (label: 'Serving' | 'Paused' | 'Terminated') =>
          page.getByRole('radio', { name: new RegExp(`^${label}\\b`) });
        const row = page.getByRole('row', {
          name: new RegExp(escapeForRegExp(deploymentName)),
        });
        const busyGrid = page.locator('.uic-data-grid__body[aria-busy="true"]');
        // The list keeps the previous tab's rows until the refetch answers, so
        // wait for the response the tab click triggers before asserting.
        const switchTab = async (
          label: 'Serving' | 'Paused' | 'Terminated',
        ) => {
          const refetch = page.waitForResponse(isListQuery, {
            timeout: 30000,
          });
          await statusTab(label).click();
          await refetch;
          await expect(statusTab(label)).toBeChecked();
          await expect(busyGrid).toHaveCount(0, { timeout: 30000 });
        };

        // The old Running / Terminated toggle is gone; Serving is the default.
        await expect(statusTab('Serving')).toBeChecked({ timeout: 30000 });
        await expect(statusTab('Paused')).not.toBeChecked();
        await expect(statusTab('Terminated')).not.toBeChecked();
        await expect(
          page.getByRole('radio', { name: 'Running', exact: true }),
        ).toHaveCount(0);

        // Act: the Paused tab lists the deployment. The list read can lag the
        // mutation, so reload until the row shows.
        await expect(async () => {
          await page.goto(ADMIN_DEPLOYMENTS_URL);
          await switchTab('Paused');
          await expect(row).toBeVisible({ timeout: 15000 });
        }).toPass({ timeout: 60_000 });

        // Neither the Terminated tab nor the Serving tab lists it.
        await switchTab('Terminated');
        await expect(row).toHaveCount(0);
        await switchTab('Paused');
        await expect(row).toBeVisible({ timeout: 30000 });
        await switchTab('Serving');
        await expect(row).toHaveCount(0);
      },
    );

    test('Admin can filter deployments by owner', async ({ page, request }) => {
      // Arrange: a Serving deployment owned by the admin account.
      const deploymentName = uniqueDeploymentName(OWNER_DEPLOYMENT_PREFIX);
      await createDeployment(deploymentName, 1);
      await loginAsAdmin(page, request, { path: ADMIN_DEPLOYMENTS_PATH });
      const createdRow = page.getByRole('row', {
        name: new RegExp(escapeForRegExp(deploymentName)),
      });
      await expect(createdRow).toBeVisible({ timeout: 30000 });

      // Act: filter by the admin as owner.
      await applyOwnerFilter(page, userInfo.admin.email);

      // The condition chip reads as the owner's email, not the user UUID.
      const filterGroup = page.getByRole('group', { name: 'Search filters' });
      await expect(
        filterGroup.getByRole('button', { name: /^Owner: equals / }),
      ).toBeVisible();
      await expect(filterGroup).toContainText(userInfo.admin.email);
      await expect(filterGroup).not.toContainText(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/,
      );

      // Only the admin's deployments remain, including the one just created.
      await expect(createdRow).toBeVisible({ timeout: 30000 });
      const ownerHeaderIndex = await page
        .getByRole('columnheader')
        .evaluateAll((headers) =>
          headers.findIndex((h) => h.textContent?.trim() === 'Owner'),
        );
      expect(ownerHeaderIndex).toBeGreaterThanOrEqual(0);
      const ownerCells = page
        .locator('tbody tr')
        .locator(`td:nth-child(${ownerHeaderIndex + 1})`);
      // The table keeps the previous rows on screen until the refetch lands.
      await expect(async () => {
        await expect(ownerCells.first()).toBeVisible();
        for (const owner of await ownerCells.allTextContents()) {
          expect(owner.trim()).toBe(userInfo.admin.email);
        }
      }).toPass({ timeout: 30000 });

      // Switching the owner to another user drops the admin's deployment.
      await filterGroup
        .getByRole('button', { name: 'Remove Owner: equals' })
        .click();
      await expect(page).not.toHaveURL(/createdUserId/);
      await applyOwnerFilter(page, userInfo.user.email);
      await expect(filterGroup).toContainText(userInfo.user.email);
      await expect(createdRow).toBeHidden({ timeout: 30000 });
      await expect(async () => {
        for (const owner of await ownerCells.allTextContents()) {
          expect(owner.trim()).not.toBe(userInfo.admin.email);
        }
      }).toPass({ timeout: 30000 });
    });

    test(
      'Admin can filter deployments by label',
      { tag: ['@functional', '@requires-manager-v26.9'] },
      async ({ page, request }) => {
        const api = await createAdminApiContext();
        const entityTypes = await listLabelableEntityTypesViaApi(api).finally(
          () => api.dispose(),
        );
        test.skip(
          !entityTypes.includes('deployment'),
          'Deployment labels require a manager that accepts deployment labels (#10166)',
        );
        // Arrange: a deployment with a label no other deployment carries.
        const labelDeploymentName = uniqueDeploymentName(
          LABEL_DEPLOYMENT_PREFIX,
        );
        const labelKey = `e2e-env-${labelDeploymentName.split('-').slice(-2).join('-')}`;
        const labelValue = 'prod';
        const labelText = `${labelKey}=${labelValue}`;
        const deploymentId = await createDeployment(labelDeploymentName, 1);
        await loginAsAdmin(page, request, { path: ADMIN_DEPLOYMENTS_PATH });
        const row = page.getByRole('row', {
          name: new RegExp(escapeForRegExp(labelDeploymentName)),
        });
        await expect(row).toBeVisible({ timeout: 30000 });

        // Act: edit the deployment's labels from the Labels column's hover
        // action.
        await row
          .getByRole('cell')
          .filter({ has: page.getByRole('button', { name: 'Edit labels' }) })
          .hover();
        await row.getByRole('button', { name: 'Edit labels' }).click();
        const modal = page.getByRole('dialog', { name: 'Edit labels' });
        await expect(modal).toBeVisible();
        await modal.getByRole('textbox', { name: 'Key' }).fill(labelKey);
        await modal.getByRole('textbox', { name: 'Value' }).fill(labelValue);
        await modal.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByText('Labels saved.').first()).toBeVisible();
        await expect(modal).toBeHidden({ timeout: 30000 });
        await expect(
          row.getByRole('button', { name: labelText, exact: true }),
        ).toBeVisible({ timeout: 30000 });

        // A Label value the deployment does not carry filters it out, so the
        // value condition is not ignored.
        await applyTextFilter(page, 'Label key', labelKey);
        await expect(row).toBeVisible({ timeout: 30000 });
        await applyTextFilter(page, 'Label value', 'e2e-no-match');
        await expect(row).toBeHidden({ timeout: 30000 });

        // Filtering by Label key and Label value leaves only that deployment.
        await page.goto(ADMIN_DEPLOYMENTS_URL);
        await expect(row).toBeVisible({ timeout: 30000 });
        await applyTextFilter(page, 'Label key', labelKey);
        await applyTextFilter(page, 'Label value', labelValue);
        const filterGroup = page.getByRole('group', { name: 'Search filters' });
        await expect(filterGroup).toContainText(labelKey);
        await expect(row).toBeVisible({ timeout: 30000 });
        await expect(page.locator('tbody tr')).toHaveCount(1, {
          timeout: 30000,
        });

        // The detail page's Basic Information tab shows the label too.
        await page.goto(
          new URL(
            `admin/deployments/${deploymentId}?tab=basic-info`,
            webuiEndpoint,
          ).toString(),
        );
        const labelsTerm = page
          .getByRole('term')
          .filter({ hasText: /^Labels$/ });
        await expect(labelsTerm).toBeVisible({ timeout: 30000 });
        await expect(
          labelsTerm.locator('xpath=following-sibling::dd[1]'),
        ).toContainText(labelText);
      },
    );
  },
);
