import { type Browser, test as webTest } from "@e2e-dev/web";
import { type Agent, type App, type Screen, expect, unique } from "e2e";
import { readImage, test } from "../../utils/admin-cleanup";
import { firstListedImage, servicePorts } from "../../utils/admin-environment";
import { adminOnly } from "../../utils/admin-part";
import { markAdminViewSwitchToursSeen } from "../../utils/admin-view-tours";

// Read-only and mocked tests run anywhere; a test that writes an image runs
// only on the admin server (`adminOnly`), on the first row of the list, whose
// resource limits and labels `imageSnapshots` restores.

type Ctx = { app: App; agent: Agent; screen: Screen; browser: Browser };

const imageTable = (screen: Screen) => screen.getByRole("table");
// Row 0 is the header row.
const imageRows = (screen: Screen) => imageTable(screen).getByRole("row");
const filterBar = (screen: Screen) =>
  screen.getByRole("group", "Search filters");
// The remove button's name ends with the filter value.
const filterToken = (screen: Screen, label: string) =>
  screen.getByRole("button", new RegExp(`^Remove ${label} `));
const clearAll = (screen: Screen) =>
  filterBar(screen).getByRole("button", "Clear all");
const noData = (screen: Screen) =>
  imageTable(screen).getByRole("heading", "No data to display");

async function openEnvironments({ app, agent, screen, browser }: Ctx) {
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
      .getByRole("link", "Environments"),
  ).toBeVisible({ timeout: 15_000 });

  await agent.act('Open "Environments" from the side menu');
  await expect(browser).toHaveURL(/\/admin\/environment/, { timeout: 30_000 });
  await expect(screen.getByRole("combobox", "Search filters")).toBeVisible({
    timeout: 60_000,
  });
  await expect(imageRows(screen).nth(1)).toBeVisible({ timeout: 60_000 });
}

/** Pins the first row of the default list and checks the page shows it there. */
async function pinFirstImage(screen: Screen, browser: Browser) {
  const image = await firstListedImage(browser);
  // The Full image path column reads `<canonical>@<architecture>`.
  await expect(imageRows(screen).nth(1)).toContainText(
    `${image.canonical}@${image.architecture}`,
    { timeout: 30_000 },
  );
  return image;
}

// ported from: e2e/environment/environment.spec.ts › Rendering Image List
// Installing an image cannot be undone from the WebUI, so this only checks
// that the list renders and offers the install action.
test(
  "Rendering Image List",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act(
      'Look at the image list and the "Install Image" button above it, without selecting or installing anything',
    );
    await pinFirstImage(screen, browser);
    await expect(screen.getByRole("button", "Install Image")).toBeVisible();
    await expect(imageRows(screen).nth(2)).toBeVisible();
  },
);

// ported from: e2e/environment/environment.spec.ts › user can modify image resource limit
test(
  "user can modify image resource limit",
  { session: "admin", timeout: 400_000, ...adminOnly() },
  async ({ app, agent, screen, browser, imageSnapshots }) => {
    await openEnvironments({ app, agent, screen, browser });
    const image = await pinFirstImage(screen, browser);
    const before = await imageSnapshots.capture(image.imageId);
    const cpuMin = () =>
      readImage(browser, image.imageId).then(
        (state) => state?.resourceLimits.find((l) => l.key === "cpu")?.min,
      );
    const cpu = before.resourceLimits.find((l) => l.key === "cpu");
    const original = cpu?.min;
    expect(original).toMatch(/^\d+$/);
    // Stay inside the slot's bounds: the dialog keeps and sends its max.
    const max = Number(cpu?.max) || Infinity;
    const changed = String(
      Number(original) + 1 <= max ? Number(original) + 1 : Number(original) - 1,
    );
    expect(Number(changed)).toBeGreaterThanOrEqual(1);
    const dialog = screen.getByRole(
      "dialog",
      "Edit Minimum Image Resource Limit",
    );

    await agent.act(
      'Press "Edit Minimum Image Resource Limit" on the first image row',
    );
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("spinbutton", "CPU")).toHaveValue(
      original as string,
    );

    const cpuField = dialog.getByRole("spinbutton", "CPU");
    // The agent cannot observe the dialog closing after "Save" (blocked on
    // the admin server), so the save is a plain click after it edits.
    await agent.act('Change the CPU value to {cpu}. Do not press "Save"', {
      params: { cpu: changed },
    });
    await expect(cpuField).toHaveValue(changed);
    await dialog.getByRole("button", "Save").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect.poll(cpuMin, { timeout: 15_000 }).toBe(changed);

    await agent.act(
      'Open the same dialog again on the first image row and restore the CPU value to {cpu}. Do not press "Save"',
      { params: { cpu: original as string } },
    );
    await expect(cpuField).toHaveValue(original as string, {
      timeout: 15_000,
    });
    await dialog.getByRole("button", "Save").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect.poll(cpuMin, { timeout: 15_000 }).toBe(original);
  },
);

// ported from: e2e/environment/environment.spec.ts › user can manage apps
test(
  "user can manage apps",
  { session: "admin", timeout: 400_000, ...adminOnly() },
  async ({ app, agent, screen, browser, imageSnapshots }) => {
    await openEnvironments({ app, agent, screen, browser });
    const image = await pinFirstImage(screen, browser);
    await imageSnapshots.capture(image.imageId);
    const original = await servicePorts(browser, image.imageId);
    // ManageAppsModal writes the apps into an existing service-ports label only.
    expect(original).toBeTruthy();
    const added = {
      app: `e2e-agent-app-${Date.now() % 100000}`,
      protocol: "tcp",
      port: "18765",
    };
    const dialog = screen.getByRole("dialog", "Manage Apps");

    await agent.act('Press "Manage Apps" on the first image row');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("button", "Add app")).toBeVisible();

    await agent.act(
      'Press "Add app" and fill in the new row: App Name {app}, Protocol {protocol} and Port {port}',
      { params: { ...added, app: unique(added.app) } },
    );
    // The dialog writes each entry back as `app:protocol:port`.
    const entries = (label: string | null) =>
      (label ?? "")
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean);
    // The dialog shows one row per raw comma-separated item.
    const appCount = (original as string).split(",").length;
    await expect(
      dialog.getByRole("textbox", `App Name ${appCount + 1}`),
    ).toHaveValue(added.app);

    // The agent cannot observe the dialog closing after "OK" (blocked on the
    // admin server), and the app no longer shows a reinstallation notice.
    await dialog.getByRole("button", "OK").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(async () => entries(await servicePorts(browser, image.imageId)), {
        timeout: 15_000,
      })
      .toEqual([
        ...entries(original),
        `${added.app}:${added.protocol}:${added.port}`,
      ]);

    await agent.act('Open "Manage Apps" again on the first image row');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(
      dialog.getByRole("textbox", `App Name ${appCount + 1}`),
    ).toHaveValue(added.app, { timeout: 15_000 });

    await agent.act(
      'Press the delete button on the {app} row. Do not press "OK"',
      { params: { app: unique(added.app) } },
    );
    await expect(
      dialog.getByRole("textbox", `App Name ${appCount + 1}`),
    ).toHaveCount(0);
    await dialog.getByRole("button", "OK").click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
    await expect
      .poll(async () => entries(await servicePorts(browser, image.imageId)), {
        timeout: 15_000,
      })
      .toEqual(entries(original));
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can see the BAIPropertyFilter on the Images tab
test(
  "Admin can see the BAIPropertyFilter on the Images tab",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act("Look at the filter bar above the image list");
    await expect(screen.getByRole("combobox", "Search filters")).toBeVisible();
    await expect(filterBar(screen)).toBeVisible();
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can filter images by name using a text value
test(
  "Admin can filter images by name using a text value",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act(
      'Filter the images by "Name" with the text value {value} and apply it',
      { params: { value: "python" } },
    );
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText("python")).toBeVisible();
    await expect(
      imageRows(screen).filter({ hasText: "python" }).first(),
    ).toBeVisible({ timeout: 30_000 });
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can filter images by architecture using strict selection
test(
  "Admin can filter images by architecture using strict selection",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act(
      'Filter the images by "Architecture", choosing the listed value {value}',
      { params: { value: "x86_64" } },
    );
    await expect(filterToken(screen, "Architecture: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText("x86_64")).toBeVisible();
    await expect(imageRows(screen).nth(1)).toContainText("x86_64", {
      timeout: 30_000,
    });
    await expect(imageRows(screen).filter({ hasText: "aarch64" })).toHaveCount(
      0,
      { timeout: 15_000 },
    );
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can filter images by status using strict selection
test(
  "Admin can filter images by status using strict selection",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act(
      'Filter the images by "Image Status", choosing the listed value {value}',
      { params: { value: "ALIVE" } },
    );
    await expect(filterToken(screen, "Image Status: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText("ALIVE")).toBeVisible();
    await expect(imageRows(screen).nth(1)).toBeVisible({ timeout: 30_000 });
    await expect(noData(screen)).toHaveCount(0);
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can filter images by type using strict selection
test(
  "Admin can filter images by type using strict selection",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act(
      'Filter the images by "Type", choosing the listed value {value}',
      { params: { value: "COMPUTE" } },
    );
    await expect(filterToken(screen, "Type: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText("COMPUTE")).toBeVisible();
    await expect(imageRows(screen).nth(1)).toBeVisible({ timeout: 30_000 });
    await expect(noData(screen)).toHaveCount(0);
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can filter images by registry using a text value
test(
  "Admin can filter images by registry using a text value",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });
    const { canonical } = await firstListedImage(browser);
    const registry = canonical.split("/")[0];
    const value = registry.slice(0, 2);

    await agent.act(
      'Filter the images by "Registry" with the text value {value} and apply it',
      { params: { value } },
    );
    await expect(filterToken(screen, "Registry: contains")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText(value)).toBeVisible();
    await expect(
      imageRows(screen).filter({ hasText: registry }).first(),
    ).toBeVisible({ timeout: 30_000 });
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can apply multiple filters simultaneously and see the clear-all button
test(
  "Admin can apply multiple filters simultaneously and see the clear-all button",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act('Apply a "Name" filter with the text {name}', {
      params: { name: "python" },
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });

    await agent.act(
      'Keep the "Name" filter and also apply an "Architecture" filter with the listed value {arch}',
      { params: { arch: "x86_64" } },
    );
    await expect(filterToken(screen, "Architecture: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible();
    await expect(filterBar(screen).getByText("python")).toBeVisible();
    await expect(filterBar(screen).getByText("x86_64")).toBeVisible();
    await expect(clearAll(screen)).toBeVisible();
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can clear a single filter token by clicking its remove button
test(
  "Admin can clear a single filter token by clicking its remove button",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act('Apply a "Name" filter with the text {name}', {
      params: { name: "python" },
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });

    await agent.act(
      'Keep the "Name" filter and also apply an "Architecture" filter with the listed value {arch}',
      { params: { arch: "x86_64" } },
    );
    await expect(filterToken(screen, "Architecture: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible();

    await agent.act(
      'Remove the "Architecture" filter token with its remove button, keeping the "Name" filter',
    );
    await expect(filterToken(screen, "Architecture: is")).toBeHidden({
      timeout: 15_000,
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible();
    await expect(clearAll(screen)).toBeVisible();
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin can clear all filters at once using the clear-all button
test(
  "Admin can clear all filters at once using the clear-all button",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });

    await agent.act('Apply a "Name" filter with the text {name}', {
      params: { name: "python" },
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });

    await agent.act(
      'Keep the "Name" filter and also apply an "Architecture" filter with the listed value {arch}',
      { params: { arch: "x86_64" } },
    );
    await expect(filterToken(screen, "Architecture: is")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible();

    await agent.act('Clear all filters with the "Clear all" button');
    await expect(filterToken(screen, "Name: contains")).toBeHidden({
      timeout: 15_000,
    });
    await expect(filterToken(screen, "Architecture: is")).toBeHidden();
    await expect(clearAll(screen)).toBeHidden();
    await expect(imageRows(screen).nth(1)).toBeVisible({ timeout: 30_000 });
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin sees pagination reset to page 1 when a filter is applied on page 2
test(
  "Admin sees pagination reset to page 1 when a filter is applied on page 2",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });
    const pagination = screen.getByRole("navigation", "Pagination");
    await expect(pagination.getByRole("button", "Go to page 2")).toBeVisible({
      timeout: 15_000,
    });

    await agent.act("Go to page 2 of the image list");
    await expect(
      pagination.getByRole("button", "Go to page 2"),
    ).toHaveAttribute("aria-current", "page", { timeout: 15_000 });

    await agent.act('Apply a "Name" filter with the text {value}', {
      params: { value: "python" },
    });
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      pagination.getByRole("button", "Go to page 1"),
    ).toHaveAttribute("aria-current", "page", { timeout: 15_000 });
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin cannot select an architecture value that is not a registered option
test(
  "Admin cannot select an architecture value that is not a registered option",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });
    // The Value editor is a closed list: there is no field to type a value
    // into, and a keystroke picks a listed option instead.
    await agent.act(
      'Start an "Architecture" filter and open its Value list to look for a way to enter a value that is not listed. Do not choose or type anything',
    );
    await expect(screen.getByRole("option", "x86_64")).toBeVisible({
      timeout: 15_000,
    });
    await expect(screen.getByRole("option", "aarch64")).toBeVisible();
    await expect(screen.getByRole("listbox").getByRole("option")).toHaveCount(
      2,
    );
    await expect(screen.getByRole("combobox", "Value")).toBeVisible();
    await expect(screen.getByRole("textbox", "Value")).toHaveCount(0);
    await expect(filterToken(screen, "Architecture: is")).toHaveCount(0);
  },
);

// ported from: e2e/environment/environment.spec.ts › Admin sees empty state when filtering by a non-existent image name
test(
  "Admin sees empty state when filtering by a non-existent image name",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await openEnvironments({ app, agent, screen, browser });
    const value = "zzz-nonexistent-image-000";

    await agent.act(
      'Filter the images by "Name" with the text {value}, which no image has, and apply it',
      { params: { value } },
    );
    await expect(filterToken(screen, "Name: contains")).toBeVisible({
      timeout: 15_000,
    });
    await expect(filterBar(screen).getByText(value)).toBeVisible();
    await expect(noData(screen)).toBeVisible({ timeout: 30_000 });
  },
);

// ported from: e2e/environment/environment.spec.ts › Superadmin can import an image from a canonical reference
webTest(
  "Superadmin can import an image from a canonical reference",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: importing registers an image (server-global) from a registry the admin server must have registered and reachable; the imported row has no e2e- name, so the admin-part sweep cannot find a leftover. Needs an e2e-owned registry with a pullable image, and a journaled purge, before it can run",
  },
  async ({ app, agent }) => {
    await app.open("/start");
    await agent.act("Open the user menu in the header");
    await agent.act('Choose "Switch to Admin Console"');
    await agent.act('Open "Environments" from the side menu');
    await agent.act('Open the "Import Image" dialog');
    await agent.act(
      "Enter a canonical image reference from a registered registry and choose its architecture",
    );
    await agent.act('Press "Import Image"');
  },
);

// ported from: e2e/environment/environment.spec.ts › Superadmin cannot import invalid lines or images from an unregistered registry
test(
  "Superadmin cannot import invalid lines or images from an unregistered registry",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    const invalidLine =
      "docker pull nvcr.io/nvidia/cuda:12.6.3-base-ubuntu24.04";
    const unregisteredHost = "e2e-unregistered.example.com";
    const unregisteredLine = `${unregisteredHost}/stable/python:3.9`;
    const dialog = screen.getByRole("dialog", "Import Image from Registry");
    await openEnvironments({ app, agent, screen, browser });
    // Nothing may be scanned; a scan that slipped through is refused here.
    let scanRequests = 0;
    await browser.route(/\/admin\/gql(\?|$)/, async (route) => {
      if ((route.request.postData ?? "").includes("adminScanImage")) {
        scanRequests += 1;
        return route.fulfill({
          status: 200,
          json: { errors: [{ message: "e2e: scan refused" }] },
        });
      }
      return route.fallback();
    });

    await agent.act('Open the "Import Image" dialog');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("textbox", "Image references")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      'Enter an invalid line and an image from an unregistered registry into "Image references", one per line: first {invalid}, then {unregistered}',
      { params: { invalid: invalidLine, unregistered: unregisteredLine } },
    );
    const lines = dialog.getByRole("listitem");
    await expect(lines).toHaveCount(2, { timeout: 15_000 });
    await expect(lines.filter({ hasText: invalidLine })).toContainText(
      "This is not a valid image reference.",
    );
    await expect(lines.filter({ hasText: unregisteredLine })).toContainText(
      `The registry ${unregisteredHost} is not registered yet.`,
    );
    await expect(
      lines
        .filter({ hasText: unregisteredLine })
        .getByRole("button", "Add Registry"),
    ).toBeVisible();
    await expect(
      dialog.getByText("2 line(s) cannot be imported. Fix or remove them."),
    ).toBeVisible();

    await agent.act('Press "Cancel"');
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    expect(scanRequests).toBe(0);
  },
);

// ported from: e2e/environment/environment.spec.ts › Superadmin can rescan a single ALIVE image from the Images list
test(
  "Superadmin can rescan a single ALIVE image from the Images list",
  { session: "admin", timeout: 400_000, ...adminOnly() },
  async ({ app, agent, screen, browser, imageSnapshots }) => {
    // The success toast closes within seconds; the page's own scan responses are read instead.
    await browser.addInitScript(() => {
      const w = window as any;
      const realFetch = w.fetch.bind(w);
      w.__e2eScans = [];
      w.fetch = async (input: any, init?: any) => {
        const response = await realFetch(input, init);
        const body = typeof init?.body === "string" ? init.body : "";
        if (body.includes("adminScanImage")) {
          const json = await response
            .clone()
            .json()
            .catch(() => null);
          const input = JSON.parse(body)?.variables?.input ?? {};
          w.__e2eScans.push({
            canonical: input.canonical ?? null,
            architecture: input.architecture ?? null,
            ok: Boolean(json?.data?.adminScanImage?.item),
          });
        }
        return response;
      };
    });
    await openEnvironments({ app, agent, screen, browser });
    const image = await pinFirstImage(screen, browser);
    // A rescan rereads the image's labels and limits from its registry.
    await imageSnapshots.capture(image.imageId);
    const row = imageRows(screen).nth(1);
    await expect(row.getByRole("button", "Rescan")).toBeVisible();

    await agent.act('Press "Rescan" on the first image row, an ALIVE image');
    // Only the pinned image was snapshotted, so every scan must be of it.
    const scanned = {
      canonical: image.canonical,
      architecture: image.architecture,
      ok: true,
    };
    await expect
      .poll(() => browser.evaluate(() => (window as any).__e2eScans.length), {
        timeout: 90_000,
      })
      .toBeGreaterThan(0);
    const scans = await browser.evaluate(() => (window as any).__e2eScans);
    for (const scan of scans) expect(scan).toEqual(scanned);
    await expect
      .poll(() => readImage(browser, image.imageId), { timeout: 15_000 })
      .not.toBeNull();
  },
);

// ported from: e2e/environment/environment.spec.ts › Superadmin cannot see the Rescan button on a non-ALIVE image row
// The server keeps no DELETED image and deleting one cannot be undone, so the
// page's list response marks its first row DELETED.
test(
  "Superadmin cannot see the Rescan button on a non-ALIVE image row",
  { session: "admin", timeout: 300_000 },
  async ({ app, agent, screen, browser }) => {
    await browser.addInitScript(() => {
      const w = window as any;
      const realFetch = w.fetch.bind(w);
      w.__e2eImageListMocked = 0;
      w.fetch = async (input: any, init?: any) => {
        const response = await realFetch(input, init);
        const body = typeof init?.body === "string" ? init.body : "";
        if (!body.includes("ImageListQuery")) return response;
        const json = await response.clone().json();
        const node = json?.data?.image_nodes?.edges?.[0]?.node;
        if (!node) return response;
        node.status = "DELETED";
        w.__e2eImageListMocked += 1;
        return new Response(JSON.stringify(json), {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      };
    });
    await openEnvironments({ app, agent, screen, browser });
    await expect
      .poll(() => browser.evaluate(() => (window as any).__e2eImageListMocked))
      .toBeGreaterThan(0);

    await agent.act(
      "Look at the row actions of the deleted image, the first image row",
    );
    const deletedRow = imageRows(screen).nth(1);
    await expect(deletedRow.getByRole("button", "Manage Apps")).toBeVisible();
    await expect(deletedRow.getByRole("button", "Rescan")).toHaveCount(0);
    await expect(
      imageRows(screen).nth(2).getByRole("button", "Rescan"),
    ).toBeVisible();
  },
);
