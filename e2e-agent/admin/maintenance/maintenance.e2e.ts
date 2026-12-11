import { type Browser, test } from "@e2e-dev/web";
import { type Agent, type App, type Screen, expect } from "e2e";
import { adminOnly } from "../../utils/admin-part";
import { markAdminViewSwitchToursSeen } from "../../utils/admin-view-tours";

type Ctx = { app: App; agent: Agent; screen: Screen; browser: Browser };

async function openMaintenance({ app, agent, screen, browser }: Ctx) {
  await markAdminViewSwitchToursSeen(app, browser);
  await app.open("/start");
  await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
    timeout: 30_000,
  });

  await agent.act("Open the user menu in the header");
  await expect(
    screen.getByRole("menuitem", "Switch to Admin Console"),
  ).toBeVisible({ timeout: 15_000 });

  await agent.act('Choose "Switch to Admin Console"');
  await expect(browser).toHaveURL(/\/admin\//, { timeout: 30_000 });
  await expect(
    screen
      .getByRole("navigation", "Side navigation")
      .getByRole("link", "Maintenance"),
  ).toBeVisible({ timeout: 15_000 });

  await agent.act('Open "Maintenance" from the side menu');
  await expect(browser).toHaveURL(/\/admin\/maintenance/, { timeout: 30_000 });
  await expect(screen.getByRole("button", "Recalculate Usage")).toBeVisible({
    timeout: 30_000,
  });
}

// ported from: e2e/maintenance/maintenance.spec.ts › click the Recalculate Usage button
// Recalculating usage re-derives the occupied-slot counters from the
// database; it is idempotent, so it runs for real on the admin server.
test(
  "click the Recalculate Usage button",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser }) => {
    await openMaintenance({ app, agent, screen, browser });

    await agent.act('Press "Recalculate Usage"');
    await expect(
      screen.getByText("Recalculation finished").first(),
    ).toBeVisible({ timeout: 60_000 });
    await expect(screen.getByRole("button", "Recalculate Usage")).toBeEnabled({
      timeout: 15_000,
    });
  },
);

const MOCK_TASK_ID = "e2e-agent-mock-rescan-task";
const ROUTE_PROBE = "e2e-agent-route-probe";

// ported from: e2e/maintenance/maintenance.spec.ts › click the Rescan Images button
// A real rescan of every registry is server-global and slow, so the page's
// `rescan_images` mutation and its background task are answered here; the
// test checks what the page does with them, not the manager's rescan.
test(
  "click the Rescan Images button",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    let rescanRequests = 0;
    let taskStreams = 0;
    await browser.route(/\/admin\/gql(\?|$)/, async (route) => {
      const body = route.request.postData ?? "";
      if (body.includes(ROUTE_PROBE)) {
        return route.fulfill({ json: { data: { __typename: ROUTE_PROBE } } });
      }
      if (body.includes("rescan_images")) {
        rescanRequests += 1;
        return route.fulfill({
          json: {
            data: {
              rescan_images: { ok: true, msg: "", task_id: MOCK_TASK_ID },
            },
          },
        });
      }
      return route.fallback();
    });
    await browser.route(
      new RegExp(`/events/background-task\\?task_id=${MOCK_TASK_ID}`),
      async (route) => {
        taskStreams += 1;
        return route.fulfill({
          status: 200,
          contentType: "text/event-stream",
          body: `event: bgtask_done\ndata: ${JSON.stringify({
            task_id: MOCK_TASK_ID,
            message: "",
          })}\n\n`,
        });
      },
    );

    await openMaintenance({ app, agent, screen, browser });
    // Proves the GraphQL route answers before the button can reach the manager.
    const probe = await browser.evaluate(
      (marker: string) =>
        (globalThis as any).backendaiclient.query(
          `query { __typename } # ${marker}`,
          {},
        ),
      ROUTE_PROBE,
    );
    expect(probe).toMatchObject({ __typename: ROUTE_PROBE });

    await agent.act('Press "Rescan Images"');
    await expect.poll(() => rescanRequests, { timeout: 15_000 }).toBe(1);
    await expect(
      screen.getByText("Rescanning image finished.").first(),
    ).toBeVisible({ timeout: 30_000 });
    expect(taskStreams).toBeGreaterThan(0);
    await expect(screen.getByRole("button", "Rescan Images")).toBeEnabled({
      timeout: 15_000,
    });
  },
);
