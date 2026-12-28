// Scenario tests of the Scheduler feature (rules: e2e/README.md).
import {
  createDomain,
  createUser,
  removeProject,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { createResourceGroup } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const SCHEDULER = { type: 'route', description: '/admin/scheduler' };

type Cleanup = (remove: () => Promise<unknown>) => void;

/** A resource group and a domain of the test's own, linked to each other. */
async function createLinkedDomain(cleanup: Cleanup, label: string) {
  const domain = await createDomain(cleanup, label);
  const group = await createResourceGroup(cleanup, label);
  await apiGql(
    `mutation ($input: DomainResourceGroupPairInput!) {
       linkDomainResourceGroup(input: $input) { domainId }
     }`,
    {
      input: { domainId: domain.entityId, resourceGroupId: group.entityId },
    },
  );
  return { domain, group };
}

async function createProjectIn(
  cleanup: Cleanup,
  label: string,
  domainId: string,
) {
  const name = uniqueName(label);
  cleanup(() => removeProject(name));
  const { createProject } = await apiGql<{
    createProject: { entityId: string };
  }>(
    `mutation ($input: CreateProjectInput!) {
       createProject(input: $input) { entityId }
     }`,
    { input: { domainId, name } },
  );
  return { entityId: createProject.entityId, name };
}

/** `YYYY-MM-DD` of the local day `count` days before today. */
const daysAgo = (count: number) => {
  const day = new Date();
  day.setDate(day.getDate() - count);
  return day.toLocaleDateString('sv');
};

/** The `MM/DD` the chart writes for a `YYYY-MM-DD` day. */
const monthDay = (day: string) => day.slice(5).replace('-', '/');

const openFairShare = (page: Page, resourceGroupId: string) =>
  navigateTo(
    page,
    `admin/scheduler?tab=fair-share&resourceGroup=${resourceGroupId}`,
  );

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** Sets the weight in the settings dialog of the row and checks the row. */
async function setWeight(
  page: Page,
  rowName: string,
  level: string,
  weight: string,
) {
  await rowOf(page, rowName)
    .getByRole('button', { name: 'Settings', exact: true })
    .click();
  const modal = page
    .getByRole('dialog')
    .filter({ hasText: `Fair Share Config: ${level}` });
  await modal.getByRole('spinbutton', { name: 'Weight' }).fill(weight);
  await modal.getByRole('button', { name: 'OK', exact: true }).click();
  await expect(modal).toBeHidden();
  await expect(
    rowOf(page, rowName).getByRole('cell', { name: weight, exact: true }),
  ).toBeVisible();
}

async function weightsOf(resourceGroupId: string) {
  const data = await apiGql<
    Record<
      'domains' | 'projects' | 'users',
      { items: { weight: string | null }[] }
    >
  >(
    `query ($ids: [UUID!]!) {
       domains: scopedDomainFairShares(
         scope: { resourceGroupIds: $ids }, limit: 100
       ) { items { weight } }
       projects: scopedProjectFairShares(
         scope: { resourceGroupIds: $ids }, limit: 100
       ) { items { weight } }
       users: scopedUserFairShares(
         scope: { resourceGroupIds: $ids }, limit: 100
       ) { items { weight } }
     }`,
    { ids: [resourceGroupId] },
  );
  const set = (rows: { weight: string | null }[]) =>
    rows.filter((row) => row.weight !== null).map((row) => Number(row.weight));
  return {
    domains: set(data.domains.items),
    projects: set(data.projects.items),
    users: set(data.users.items),
  };
}

test.describe('Scheduler scenarios', { tag: ['@scheduler'] }, () => {
  test.beforeEach(async ({ page, request }) => {
    await suppressAdminViewSwitchTour(page);
    await loginAsAdmin(page, request);
  });

  test(
    'Admin can change the weight of a domain, project and user',
    {
      tag: ['@scenario', '@sc:scheduler.edit-weight'],
      annotation: [SCHEDULER],
    },
    async ({ page, cleanup }) => {
      const { domain, group } = await createLinkedDomain(cleanup, 'weight');
      const project = await createProjectIn(cleanup, 'weight', domain.entityId);
      const user = await createUser(cleanup, 'weight', {
        domainName: domain.name,
        projectIds: [project.entityId],
      });
      await openFairShare(page, group.entityId);

      await setWeight(page, domain.name, 'Domain', '3');
      await rowOf(page, domain.name)
        .getByText(domain.name, { exact: true })
        .click();
      await setWeight(page, project.name, 'Project', '4');
      await rowOf(page, project.name)
        .getByText(project.name, { exact: true })
        .click();
      await setWeight(page, user.email, 'User', '5');

      expect(await weightsOf(group.entityId)).toEqual({
        domains: [3],
        projects: [4],
        users: [5],
      });
    },
  );

  // Usage buckets come from a periodic job over finished kernels, so the
  // bucket read is answered by the test.
  test(
    'Admin can view the usage graph',
    {
      tag: ['@scenario', '@sc:scheduler.view-usage', '@mock'],
      annotation: [SCHEDULER],
    },
    async ({ page, cleanup }) => {
      const { domain, group } = await createLinkedDomain(cleanup, 'usage');
      // Three days of average daily CPU usage of the domain.
      const usage = [3, 7, 5];
      const days = usage.map((_, index) => daysAgo(usage.length - index));
      const requests: unknown[] = [];
      await page.route('**/admin/gql', async (route) => {
        const body = route.request().postDataJSON();
        if (
          !body?.query?.includes('UsageBucketChartContentDomainBucketsQuery')
        ) {
          return route.fallback();
        }
        requests.push(body.variables);
        const response = await route.fetch();
        const json = await response.json();
        json.data.domainBuckets = {
          totalCount: usage.length,
          items: usage.map((quantity, index) => ({
            id: `bucket-${index}`,
            domainId: domain.entityId,
            periodStart: days[index],
            averageDailyUsage: [{ slotName: 'cpu', quantity: `${quantity}` }],
            domain: { id: domain.entityId, name: domain.name },
          })),
        };
        await route.fulfill({ response, json });
      });
      await openFairShare(page, group.entityId);

      await rowOf(page, domain.name).getByRole('checkbox').click();
      // The button has a tooltip and no accessible name.
      await page
        .getByRole('button')
        .filter({ has: page.locator('.lucide-chart-no-axes-combined') })
        .click();

      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Usage History - Domain' });
      await expect(modal).toContainText(group.name);
      await expect(modal).toContainText(domain.name);
      await expect(
        modal.getByRole('button', { name: 'CPU', exact: true }),
      ).toBeVisible();
      await expect(modal.locator('.recharts-legend-wrapper')).toContainText(
        domain.name,
      );
      for (const day of days) {
        await expect(modal.locator('.recharts-xAxis')).toContainText(
          monthDay(day),
        );
      }
      // The pointer at the middle of the plot shows the second day.
      await modal.locator('.recharts-wrapper').hover();
      const tooltip = modal.locator('.recharts-tooltip-wrapper');
      await expect(tooltip).toContainText(
        `${monthDay(days[1])} - Average Daily Usage`,
      );
      await expect(tooltip).toContainText(`${domain.name} :${usage[1]}`);

      expect(requests[0]).toMatchObject({
        resourceGroupId: group.entityId,
        domainIds: [domain.entityId],
        periodStart: { after: daysAgo(7) },
        periodEnd: { before: daysAgo(0) },
      });
    },
  );
});
