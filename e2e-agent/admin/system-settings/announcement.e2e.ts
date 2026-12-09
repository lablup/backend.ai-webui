import { expect, unique } from "e2e";
import { E2E_ANNOUNCEMENT_PREFIX, test } from "../../utils/admin-cleanup";
import { adminOnly } from "../../utils/admin-part";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";
import { ensureClient } from "../../utils/cleanup";
import { readSavedAnnouncement } from "../../utils/system-settings";

// The announcement is one per domain, in `domainConfig.settings.announcement`:
// each test captures that document first and the fixture puts it back.
const options = { session: "admin", timeout: 300_000, ...adminOnly() } as const;

// ported from: e2e/maintenance/maintenance.spec.ts › Admin can publish a system announcement with a title
test(
  "Admin can publish a system announcement with a title",
  options,
  async ({ app, agent, screen, browser, domainConfigSnapshot }) => {
    const title = `${E2E_ANNOUNCEMENT_PREFIX}${Date.now()}`;
    const body = `Body of ${title}`;
    const params = { title: unique(title), body: unique(body) };
    const modal = screen
      .getByRole("dialog")
      .filter({ hasText: "Edit Announcement" });
    const banner = screen.getByRole("status").filter({ hasText: title });

    await skipAdminViewSwitchTours(browser);
    await app.open("/start");
    await ensureClient(app, browser);
    await domainConfigSnapshot.capture();
    await app.open("/start");
    const userMenu = screen.getByTestId("user-dropdown-button");
    await expect(userMenu).toBeVisible({ timeout: 30_000 });

    await agent.act("Open the user menu in the header");
    const switchToAdmin = screen.getByRole(
      "menuitem",
      "Switch to Admin Console",
    );
    await expect(switchToAdmin).toBeVisible({ timeout: 15_000 });

    await agent.act('Choose "Switch to Admin Console"');
    await expect(browser).toHaveURL(/\/admin\//, { timeout: 30_000 });

    await agent.act('Open "System Settings" from the side menu');
    await expect(browser).toHaveURL(/\/admin\/system-settings/, {
      timeout: 30_000,
    });
    const editButton = screen
      .getByTestId("system-announcement")
      .getByRole("button", "Edit Announcement");
    await expect(editButton).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Press "Edit Announcement" in the "System announcement" row',
    );
    await expect(modal).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'Leave the title empty and press "Publish". It is expected to be refused with an error under the title; that is not a failure',
    );
    await expect(modal.getByText("Please enter Title")).toBeVisible({
      timeout: 15_000,
    });
    await expect(modal).toBeVisible();

    await agent.act('Enter a title: type {title} into the "Title" field', {
      params,
    });
    await expect(modal.getByLabel("Title")).toHaveValue(title);

    await agent.act(
      'Enter a body: click into the message editor under "Message" and type {body}',
      { params },
    );
    await expect(modal).toContainText(body, { timeout: 15_000 });

    await agent.act(
      'Press "Publish" once. The result is checked afterwards: do not wait for it',
    );
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await expect
      .poll(() => readSavedAnnouncement(browser), { timeout: 15_000 })
      .toMatchObject({ enabled: true, title, body });
    await expect(banner).toBeVisible({ timeout: 15_000 });
    await expect(banner).not.toContainText(body);

    await agent.act('Press "See Details" on the announcement banner');
    await expect(banner).toContainText(body, { timeout: 15_000 });
  },
);

// ported from: e2e/maintenance/maintenance.spec.ts › Admin can save an announcement as a draft without showing the banner
test(
  "Admin can save an announcement as a draft without showing the banner",
  options,
  async ({ app, agent, screen, browser, domainConfigSnapshot }) => {
    const title = `${E2E_ANNOUNCEMENT_PREFIX}${Date.now()}`;
    const body = `Draft body of ${title}`;
    const params = { title: unique(title), body: unique(body) };
    const modal = screen
      .getByRole("dialog")
      .filter({ hasText: "Edit Announcement" });
    const banner = screen.getByRole("status").filter({ hasText: title });

    await skipAdminViewSwitchTours(browser);
    await app.open("/start");
    await ensureClient(app, browser);
    await domainConfigSnapshot.capture();
    await app.open("/start");
    const userMenu = screen.getByTestId("user-dropdown-button");
    await expect(userMenu).toBeVisible({ timeout: 30_000 });

    await agent.act("Open the user menu in the header");
    const switchToAdmin = screen.getByRole(
      "menuitem",
      "Switch to Admin Console",
    );
    await expect(switchToAdmin).toBeVisible({ timeout: 15_000 });

    await agent.act('Choose "Switch to Admin Console"');
    await expect(browser).toHaveURL(/\/admin\//, { timeout: 30_000 });

    await agent.act('Open "System Settings" from the side menu');
    await expect(browser).toHaveURL(/\/admin\/system-settings/, {
      timeout: 30_000,
    });
    const editButton = screen
      .getByTestId("system-announcement")
      .getByRole("button", "Edit Announcement");
    await expect(editButton).toBeVisible({ timeout: 30_000 });

    await agent.act(
      'Press "Edit Announcement" in the "System announcement" row',
    );
    await expect(modal).toBeVisible({ timeout: 15_000 });

    await agent.act('Enter a title: type {title} into the "Title" field', {
      params,
    });
    await expect(modal.getByLabel("Title")).toHaveValue(title);

    await agent.act(
      'Enter a body: click into the message editor under "Message" and type {body}',
      { params },
    );
    await expect(modal).toContainText(body, { timeout: 15_000 });

    await agent.act(
      'Press "Save as Draft" (beside "Publish") once. The result is checked afterwards: do not wait for it',
    );
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await expect
      .poll(() => readSavedAnnouncement(browser), { timeout: 15_000 })
      .toMatchObject({ enabled: false, title, body });
    await expect(banner).toHaveCount(0);

    await agent.act('Press "Edit Announcement" again and then "Cancel"');
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await expect(banner).toHaveCount(0);
    await expect
      .poll(() => readSavedAnnouncement(browser), { timeout: 15_000 })
      .toMatchObject({ enabled: false, title });
  },
);
