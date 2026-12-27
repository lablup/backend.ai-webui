// Scenario tests of the Statistics page (rules: e2e/README.md).
import {
  loginAsAdmin,
  navigateTo,
  webServerEndpoint,
} from '../../utils/test-util';
import { expect, type Page, test } from '@playwright/test';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/statistics',
};

/**
 * The v2 GraphQL API, asked from the page: the session cookie is `Secure`, so
 * `page.request` does not send it to a plain HTTP server.
 */
async function gql<T>(
  page: Page,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const body = await page.evaluate(
    async ([url, payload]) => {
      const response = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      return response.json();
    },
    [
      `${webServerEndpoint}/api/admin/gql`,
      JSON.stringify({ query, variables }),
    ] as const,
  );
  expect(body.errors ?? body.error_code).toBeUndefined();
  return body.data as T;
}

/** The next answer to the query with this operation name. */
const answerOf = (page: Page, operation: string) =>
  page.waitForResponse((response) =>
    Boolean(response.request().postData()?.includes(`query ${operation}(`)),
  );

test.describe('Statistics scenarios', { tag: ['@statistics'] }, () => {
  test(
    'Admin can view the resource allocation history',
    {
      tag: ['@scenario', '@sc:statistics.view-allocation'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);

      // A session created today, so that the history has something to show.
      const { myProjects, adminImages } = await gql<{
        myProjects: { items: { entityId: string; name: string }[] };
        adminImages: { items: { entityId: string; name: string }[] };
      }>(
        page,
        `{ myProjects { items { entityId name } }
           adminImages(limit: 100) { items { entityId name } } }`,
      );
      const project = myProjects.items.find((p) => p.name === 'default');
      const image = adminImages.items[0];
      const { createSession } = await gql<{
        createSession: { entityId: string };
      }>(
        page,
        `mutation ($input: CreateSessionInput!) {
           createSession(input: $input) { entityId }
         }`,
        {
          input: {
            projectId: project?.entityId,
            imageId: image?.entityId,
            name: `e2e-scenario-statistics-${Date.now()}`,
            sessionType: 'INTERACTIVE',
            resources: [
              { slotName: 'cpu', quantity: '1' },
              { slotName: 'mem', quantity: '268435456' },
            ],
          },
        },
      );

      try {
        const sessionsAnswer = answerOf(
          page,
          'AllocationHistoryStatisticsSessionsQuery',
        );
        const usageAnswer = answerOf(page, 'AllocationHistoryStatisticsQuery');
        await navigateTo(page, 'project/default/statistics');

        const today = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          timeZone: 'UTC',
        });
        const createdToday: number = (await (await sessionsAnswer).json()).data
          .c6.totalCount;
        expect(createdToday).toBeGreaterThan(0);

        const charts = page.locator('.allocation-history-graph-card');
        const sessionsChart = charts.nth(0);
        const todaysBar = sessionsChart
          .locator('.recharts-bar-rectangle')
          .last();
        await todaysBar.hover();
        const tooltip = sessionsChart.locator('.recharts-tooltip-wrapper');
        await expect(tooltip).toContainText(today);
        await expect(
          tooltip.getByText(String(createdToday), { exact: true }),
        ).toBeVisible();

        // CPU of the same day: the average of the day's usage buckets.
        const buckets: {
          periodStart: string;
          averageDailyUsage: { slotName: string; quantity: string }[];
        }[] = (await (await usageAnswer).json()).data.scopedUserUsageBuckets
          .items;
        const day = new Date().toISOString().slice(0, 10);
        const cpu = buckets
          .filter((bucket) => bucket.periodStart.startsWith(day))
          .flatMap((bucket) => bucket.averageDailyUsage)
          .filter((slot) => slot.slotName === 'cpu')
          .reduce((sum, slot) => sum + Number(slot.quantity) / 86400, 0);
        const cpuChart = charts.nth(1);
        await cpuChart.scrollIntoViewIfNeeded();
        const bar = await todaysBar.boundingBox();
        const plot = await cpuChart.boundingBox();
        await page.mouse.move(
          bar!.x + bar!.width / 2,
          plot!.y + plot!.height / 2,
        );
        const cpuTooltip = cpuChart.locator('.recharts-tooltip-wrapper');
        await expect(cpuTooltip).toContainText(today);
        // Written as the chart writes it: two decimals, `<0.01` below that.
        const average =
          cpu > 0 && cpu < 0.01 ? '<0.01' : String(Math.round(cpu * 100) / 100);
        await expect(
          cpuTooltip.getByText(average, { exact: true }),
        ).toBeVisible();
      } finally {
        await gql(
          page,
          `mutation ($id: UUID!) {
             terminateSession(id: $id, force: true) { entityId }
           }`,
          { id: createSession.entityId },
        );
      }
    },
  );

  test(
    'Admin can view the session history of the chosen period',
    {
      tag: ['@scenario', '@sc:statistics.view-sessions', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      const { myUser } = await gql<{ myUser: { entityId: string } }>(
        page,
        `{ myUser { entityId } }`,
      );

      // The local stack has no metric store, so only the metric answer is
      // mocked: a flat CPU utilization over whatever period is asked.
      const asked: {
        scope: { userId: string };
        input: { timeRange: { start: string; end: string; step: string } };
      }[] = [];
      await page.route('**/api/admin/gql', async (route) => {
        const body = route.request().postDataJSON();
        if (!body?.query?.includes('query SessionMetricGraphQuery('))
          return route.continue();
        asked.push(body.variables);
        const { start, end } = body.variables.input.timeRange;
        const values = [];
        for (let t = Date.parse(start); t < Date.parse(end); t += 3_600_000)
          values.push({ timestamp: t / 1000, value: '250' });
        await route.fulfill({
          json: {
            data: {
              scopedSessionMetric: {
                result: [
                  {
                    metric: [
                      { key: 'container_metric_name', value: 'cpu_util' },
                    ],
                    values,
                  },
                ],
              },
            },
          },
        });
      });

      await navigateTo(page, 'project/default/statistics');
      await page
        .getByRole('navigation', { name: 'Tabs' })
        .getByRole('button', { name: 'User Session History' })
        .click();

      await page.getByRole('button', { name: /^Period:/ }).click();
      await page.getByRole('button', { name: 'Last 7 Days' }).click();

      // The graphs ask for my sessions over the chosen eight calendar days.
      const from = new Date();
      from.setDate(from.getDate() - 7);
      from.setHours(0, 0, 0, 0);
      const to = new Date();
      to.setHours(23, 59, 59, 0);
      await expect
        .poll(() => asked.at(-1)?.input.timeRange)
        .toEqual({
          start: from.toISOString(),
          end: to.toISOString(),
          step: '1h',
        });
      expect(asked.at(-1)?.scope.userId).toBe(myUser.entityId);

      // And show what came back: 250 is drawn as 25%, other metrics have none.
      const cpuCard = page.locator('[data-board-item-id="cpu_util"]');
      await cpuCard.locator('.session-metric-graph-recharts').hover();
      await expect(cpuCard.locator('.recharts-tooltip-wrapper')).toContainText(
        '25%',
      );
      await expect(page.locator('[data-board-item-id="mem"]')).toContainText(
        'No data',
      );
    },
  );
});
