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
  await expect(screen.getByRole("button", "Rescan Images")).toBeVisible({
    timeout: 30_000,
  });
}

const NAMESPACE_COUNT = 3;
const SCAN_TYPENAME = "ContainerRegistryNamespaceScan";

type GqlBody = { query?: string; variables?: Record<string, any> };

/**
 * Answers the three operations of the Rescan Images flow: the namespace list,
 * one scan request per namespace and the scan states. A scan whose id is in
 * `failingScanIds` ends FAILED; the others end SUCCEEDED.
 */
async function mockRescan(browser: Browser, failingScanIds: Array<string>) {
  const counts = { namespaces: 0, scans: 0, states: 0 };
  await browser.route(/\/admin\/gql(\?|$)/, async (route) => {
    const raw = route.request.postData ?? "";
    let body: GqlBody = {};
    try {
      body = JSON.parse(raw);
    } catch {
      return route.fallback();
    }
    const query = body.query ?? "";
    if (query.includes("MaintenanceSettingListNamespacesQuery")) {
      counts.namespaces += 1;
      return route.fulfill({
        json: {
          data: {
            adminContainerRegistryNamespaces: {
              totalCount: NAMESPACE_COUNT,
              items: Array.from({ length: NAMESPACE_COUNT }, (_, index) => ({
                id: `e2e-namespace-${index}`,
                entityId: `00000000-0000-7000-8000-00000000000${index}`,
              })),
            },
          },
        },
      });
    }
    if (query.includes("MaintenanceSettingListScanNamespaceMutation")) {
      const index = Number(String(body.variables?.id).slice(-1));
      counts.scans += 1;
      return route.fulfill({
        json: {
          data: {
            scanContainerRegistryNamespace: {
              __typename: SCAN_TYPENAME,
              id: `e2e-scan-${index}`,
              fieldId: `e2e-scan-field-${index}`,
              state: "PENDING",
              scannedCount: 0,
              failedCount: 0,
            },
          },
        },
      });
    }
    if (query.includes("MaintenanceSettingListScanStatesQuery")) {
      counts.states += 1;
      const ids: Array<string> = body.variables?.ids ?? [];
      return route.fulfill({
        json: {
          data: {
            nodes: ids.map((id) => ({
              __typename: SCAN_TYPENAME,
              id,
              state: failingScanIds.includes(id) ? "FAILED" : "SUCCEEDED",
              scannedCount: 1,
              failedCount: failingScanIds.includes(id) ? 1 : 0,
            })),
          },
        },
      });
    }
    return route.fallback();
  });
  return counts;
}

test(
  "open the Maintenance page",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser }) => {
    await openMaintenance({ app, agent, screen, browser });
    await expect(screen.getByRole("button", "Rescan Images")).toBeEnabled({
      timeout: 15_000,
    });
  },
);

test(
  "click the Rescan Images button",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser }) => {
    const counts = await mockRescan(browser, []);
    await openMaintenance({ app, agent, screen, browser });

    await agent.act('Press "Rescan Images"');
    await expect(
      screen.getByText("Rescanning image finished.").first(),
    ).toBeVisible({ timeout: 30_000 });
    expect(counts.namespaces).toBeGreaterThan(0);
    expect(counts.scans).toBe(NAMESPACE_COUNT);
    expect(counts.states).toBeGreaterThan(0);
    await expect(screen.getByRole("button", "Rescan Images")).toBeEnabled({
      timeout: 15_000,
    });
  },
);

test(
  "Rescan Images reports the namespaces that failed",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser }) => {
    await mockRescan(browser, ["e2e-scan-1"]);
    await openMaintenance({ app, agent, screen, browser });

    await agent.act('Press "Rescan Images"');
    await expect(
      screen
        .getByText(
          `Rescanning finished. 1 of ${NAMESPACE_COUNT} namespaces failed.`,
        )
        .first(),
    ).toBeVisible({ timeout: 30_000 });
  },
);

test(
  "open the retention policy and client IP masking tabs",
  { session: "admin", timeout: 300_000, ...adminOnly() },
  async ({ app, agent, screen, browser }) => {
    await openMaintenance({ app, agent, screen, browser });

    await agent.act('Open the "Data Retention Policy" tab');
    await expect(browser).toHaveURL(/tab=retention-policy/, {
      timeout: 30_000,
    });
    await expect(screen.getByRole("button", "Create Policy")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act('Open the "Client IP Masking" tab');
    await expect(browser).toHaveURL(/tab=client-ip-masking/, {
      timeout: 30_000,
    });
  },
);
