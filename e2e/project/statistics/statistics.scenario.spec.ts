// Scenario tests of the Statistics page (rules: e2e/README.md).
import { apiGql, gql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/statistics',
};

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
    async ({ page, request, cleanup }) => {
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
      const { createSession } = await apiGql<{
        createSession: { entityId: string };
      }>(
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
      cleanup(() =>
        apiGql(
          `mutation ($id: UUID!) {
             terminateSession(id: $id, force: true) { entityId }
           }`,
          { id: createSession.entityId },
        ),
      );

      const sessionsAnswer = answerOf(
        page,
        'AllocationHistoryStatisticsSessionsQuery',
      );
      const usageAnswer = answerOf(page, 'AllocationHistoryStatisticsQuery');
      await navigateTo(page, 'project/default/statistics');

      // The day as the chart labels it.
      const label = (day: Date) =>
        day.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          timeZone: 'UTC',
        });
      const createdToday: number = (await (await sessionsAnswer).json()).data.c6
        .totalCount;
      expect(createdToday).toBeGreaterThan(0);

      // A graph card by its title; the outer card holds the title too.
      const graph = (title: string) =>
        page
          .locator('.bai-card')
          .filter({
            has: page.getByRole('heading', { name: title, exact: true }),
          })
          .last();
      const sessionsChart = graph('Sessions');
      await sessionsChart.locator('.recharts-bar-rectangle').last().hover();
      const tooltip = sessionsChart.locator('.recharts-tooltip-wrapper');
      await expect(tooltip).toContainText(label(new Date()));
      await expect(
        tooltip.getByText(String(createdToday), { exact: true }),
      ).toBeVisible();

      // CPU of the last day with usage: the average of the day's buckets. The
      // server fills them in later, so a new server has none to compare with.
      const buckets: {
        periodStart: string;
        averageDailyUsage: { slotName: string; quantity: string }[];
      }[] = (await (await usageAnswer).json()).data.scopedUserUsageBuckets
        .items;
      const firstDay = new Date(Date.now() - 6 * 86_400_000)
        .toISOString()
        .slice(0, 10);
      const cpuByDay = new Map<string, number>();
      for (const bucket of buckets) {
        const day = bucket.periodStart.slice(0, 10);
        if (day < firstDay) continue;
        for (const slot of bucket.averageDailyUsage) {
          if (slot.slotName !== 'cpu') continue;
          const cpu = Number(slot.quantity) / 86400;
          cpuByDay.set(day, (cpuByDay.get(day) ?? 0) + cpu);
        }
      }
      const used = [...cpuByDay].filter(([, cpu]) => cpu > 0).at(-1);
      if (!used) {
        test.info().annotations.push({
          type: 'note',
          description:
            'No CPU usage bucket in the week: the CPU is not checked',
        });
        return;
      }
      const [day, cpu] = used;
      const cpuChart = graph('CPU');
      await cpuChart.scrollIntoViewIfNeeded();
      const tick = await cpuChart.getByText(label(new Date(day))).boundingBox();
      const plot = await cpuChart
        .locator('.recharts-cartesian-grid')
        .boundingBox();
      await page.mouse.move(
        tick!.x + tick!.width / 2,
        plot!.y + plot!.height / 2,
      );
      const cpuTooltip = cpuChart.locator('.recharts-tooltip-wrapper');
      await expect(cpuTooltip).toContainText(label(new Date(day)));
      // Written as the chart writes it: two decimals, `<0.01` below that.
      const average =
        cpu < 0.01 ? '<0.01' : String(Math.round(cpu * 100) / 100);
      await expect(
        cpuTooltip.getByText(average, { exact: true }),
      ).toBeVisible();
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
