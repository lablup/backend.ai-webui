// Covers the filters on Admin Settings > Deployments > Deployments tab: the
// Owner (`creatorId`) filter added in #9639 (FR-3914) and the Label key /
// Label value filters added in #10166, and the Serving / Paused / Terminated
// status tabs added in #10662.
import { escapeForRegExp } from '../../utils/deployment-fixtures';
import { apiGql, test } from '../../utils/scenario-api';
import { imageId } from '../../utils/scenario-project';
import {
  loginAsAdmin,
  navigateTo,
  userInfo,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ADMIN_DEPLOYMENTS_URL = `${webuiEndpoint}/admin/deployments?tab=deployments&kind=general`;

const DEPLOYMENT_PREFIX = 'e2e-plan-owner-';
const LABEL_DEPLOYMENT_PREFIX = 'e2e-plan-label-';

type Cleanup = (remove: () => Promise<unknown>) => void;

const deploymentState = async (id: string) =>
  (
    await apiGql<{
      adminDeployments: {
        items: { state: string; desiredState: string | null }[];
      };
    }>(
      `query ($id: UUID!) {
         adminDeployments(filter: { entityId: { equals: $id } }, limit: 1) {
           items { state desiredState }
         }
       }`,
      { id },
    )
  ).adminDeployments.items[0];

/**
 * A deployment of the admin in the `default` project with one desired replica,
 * terminated when the test ends.
 */
async function createDeployment(
  cleanup: Cleanup,
  name: string,
): Promise<string> {
  const { myProjects } = await apiGql<{
    myProjects: { items: { entityId: string; name: string }[] };
  }>(`{ myProjects { items { entityId name } } }`);
  const projectId = myProjects.items.find(
    (project) => project.name === 'default',
  )!.entityId;
  const { scopedResourceGroups } = await apiGql<{
    scopedResourceGroups: { items: { entityId: string; name: string }[] };
  }>(
    `query ($projectIds: [UUID!]) {
       scopedResourceGroups(scope: { projectIds: $projectIds }, limit: 100) {
         items { entityId name }
       }
     }`,
    { projectIds: [projectId] },
  );
  const { createDeployment: created } = await apiGql<{
    createDeployment: { entityId: string };
  }>(
    `mutation ($input: CreateDeploymentInput!) {
       createDeployment(input: $input) { entityId }
     }`,
    {
      input: {
        projectId,
        resourceGroupId: scopedResourceGroups.items.find(
          (group) => group.name === 'default',
        )!.entityId,
        name,
        replicaCount: 1,
        initialRevision: {
          imageId: await imageId(),
          clusterMode: 'SINGLE_NODE',
          clusterSize: 1,
          resourceSlots: [
            { slotName: 'cpu', quantity: '1' },
            { slotName: 'mem', quantity: '268435456' },
          ],
        },
      },
    },
  );
  const id = created.entityId;
  cleanup(async () => {
    if ((await deploymentState(id))?.desiredState !== 'TERMINATED') {
      await apiGql(
        `mutation ($id: UUID!) { terminateDeployment(id: $id) { entityId } }`,
        { id },
      );
    }
    await expect
      .poll(async () => (await deploymentState(id))?.state ?? 'TERMINATED', {
        timeout: 60_000,
      })
      .toBe('TERMINATED');
  });
  return id;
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
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page).toHaveURL(/creatorId/);
  // Committing hands focus back to the search bar, which reopens the field
  // typeahead over the table; close it so it does not cover the rows.
  await page.keyboard.press('Escape');
  await expect(typeahead).toBeHidden();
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
  const refetch = page.waitForResponse(
    (response) =>
      (response.request().postData() ?? '').includes('AdminDeploymentQuery'),
    { timeout: 20000 },
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await refetch;
  await page.keyboard.press('Escape');
  await expect(typeahead).toBeHidden();
  await expect(
    page.locator('.uic-data-grid__body[aria-busy="true"]'),
  ).toHaveCount(0, { timeout: 20000 });
}

// Sets Desired Replicas to 0 from the deployment detail page's Edit modal,
// which pauses the deployment. The caller must be on that detail page.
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
    let deploymentName: string;

    test.beforeEach(async ({ page, request }) => {
      deploymentName = `${DEPLOYMENT_PREFIX}${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      await loginAsAdmin(page, request);
    });

    test(
      'Admin can switch the admin deployment list between Serving, Paused and Terminated tabs',
      { tag: ['@functional', '@requires-manager-v26.10'] },
      async ({ page, cleanup }) => {
        // The superadmin intro tour (AdminViewSwitchTour) otherwise covers
        // the list.
        await page.addInitScript(() => {
          localStorage.setItem(
            'backendaiwebui.settings.user.has_opened_tour_back_to_user_view',
            'true',
          );
          localStorage.setItem(
            'backendaiwebui.settings.user.has_opened_tour_back_to_admin_settings',
            'true',
          );
        });
        // Arrange: a deployment whose Desired Replicas is set to 0.
        const id = await createDeployment(cleanup, deploymentName);
        await navigateTo(page, `admin/deployments/${id}`);
        await pauseDeploymentFromDetailPage(page);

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
          const refetch = page.waitForResponse(
            (response) =>
              (response.request().postData() ?? '').includes(
                'AdminDeploymentQuery',
              ),
            { timeout: 30000 },
          );
          await statusTab(label).click();
          await refetch;
          await expect(statusTab(label)).toBeChecked();
          await expect(busyGrid).toHaveCount(0, { timeout: 30000 });
        };

        // The old Running / Terminated toggle is gone; Serving is the default.
        await page.goto(ADMIN_DEPLOYMENTS_URL);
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

    test('Admin can filter deployments by owner', async ({ page, cleanup }) => {
      // Arrange: a deployment owned by the admin account.
      await createDeployment(cleanup, deploymentName);

      await page.goto(ADMIN_DEPLOYMENTS_URL);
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
      // Visible text only: each cell also holds a "Created by" tooltip.
      const ownerCells = page
        .locator('tbody tr')
        .locator(`td:nth-child(${ownerHeaderIndex + 1})`);
      // The table keeps the previous rows on screen until the refetch lands.
      await expect(async () => {
        await expect(ownerCells.first()).toBeVisible();
        for (const owner of await ownerCells.allInnerTexts()) {
          expect(owner.trim()).toBe(userInfo.admin.email);
        }
      }).toPass({ timeout: 30000 });

      // Switching the owner to another user drops the admin's deployment.
      await filterGroup
        .getByRole('button', { name: 'Remove Owner: equals' })
        .click();
      await expect(page).not.toHaveURL(/creatorId/);
      await applyOwnerFilter(page, userInfo.user.email);
      await expect(filterGroup).toContainText(userInfo.user.email);
      await expect(createdRow).toBeHidden({ timeout: 30000 });
      for (const owner of await ownerCells.allInnerTexts()) {
        expect(owner.trim()).not.toBe(userInfo.admin.email);
      }
    });

    test(
      'Admin can filter deployments by label',
      { tag: ['@functional', '@requires-manager-v26.9'] },
      async ({ page, cleanup }) => {
        // Arrange: a deployment with a label no other deployment carries.
        const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const labelDeploymentName = `${LABEL_DEPLOYMENT_PREFIX}${suffix}`;
        const labelKey = `e2e-env-${suffix}`;
        const labelValue = 'prod';
        const labelText = `${labelKey}=${labelValue}`;
        const id = await createDeployment(cleanup, labelDeploymentName);
        const detailUrl = `${webuiEndpoint}/admin/deployments/${id}`;

        await page.goto(ADMIN_DEPLOYMENTS_URL);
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

        // The detail page's Basic Information card shows the label too.
        await page.goto(detailUrl);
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
