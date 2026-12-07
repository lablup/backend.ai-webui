import { expect } from "e2e";
import {
  TOUR_SETTINGS,
  markAdminViewSwitchToursSeen,
  readTourFlags,
  setAdminViewSwitchTours,
} from "../../utils/admin-view-tours";
import { test } from "../../utils/cleanup";

// The agent model is slow on these pages; a step gets 5 minutes, not the default 3.
const slowModel = { timeout: 300_000 };

const adminUrl = /\/admin\//;
const userViewUrl = /^(?!.*\/admin(\/|$|\?))/;

test(
  "the superadmin lands on the admin settings and follows the first-use tour back to the user view",
  { session: "admin", timeout: 1_800_000 },
  async ({ app, agent, browser, screen }) => {
    const intro = screen.getByRole("dialog", "The superadmin view has changed");
    // A tour step is a labelled section (ui-common TourStep), not a dialog.
    const userViewTour = screen.getByRole(
      "region",
      "Switching to the user view",
    );
    const adminSettingsTour = screen.getByRole(
      "region",
      "Returning to the admin settings",
    );
    const switchToUser = screen.getByRole("menuitem", "Switch to User Console");

    // Reads only: a poll must not navigate away from the tour flow.
    const storedFlag = (name: string) =>
      readTourFlags(browser)
        .then((flags) => flags[name])
        .catch(() => null);

    // The tours show once per account, so start from an account that has seen neither.
    await setAdminViewSwitchTours(
      app,
      browser,
      Object.fromEntries(TOUR_SETTINGS.map((name) => [name, null])),
    );
    try {
      await app.open("/");
      await expect(browser).toHaveURL(adminUrl, { timeout: 30_000 });
      await expect(intro).toBeVisible({ timeout: 30_000 });

      await agent.act(
        'Read the "The superadmin view has changed" dialog and press "Next"',
        slowModel,
      );
      await expect(intro).toBeHidden({ timeout: 15_000 });
      await expect(userViewTour).toBeVisible({ timeout: 15_000 });

      await agent.act(
        'Read the "Switching to the user view" tour and press "Done"',
        slowModel,
      );
      await expect(userViewTour).toBeHidden({ timeout: 15_000 });
      await expect
        .poll(() => storedFlag(TOUR_SETTINGS[0]), { timeout: 15_000 })
        .toBe(true);

      await agent.act("Open the user menu in the header", slowModel);
      await expect(switchToUser).toBeVisible({ timeout: 15_000 });

      await agent.act('Choose "Switch to User Console"', slowModel);
      await expect(browser).toHaveURL(userViewUrl, { timeout: 15_000 });
      await expect(adminSettingsTour).toBeVisible({ timeout: 15_000 });

      await agent.act(
        'Read the "Returning to the admin settings" tour and press "Done"',
        slowModel,
      );
      await expect(adminSettingsTour).toBeHidden({ timeout: 15_000 });
      await expect
        .poll(() => storedFlag(TOUR_SETTINGS[1]), { timeout: 15_000 })
        .toBe(true);
    } finally {
      // Leave both tours seen, as walking them does, so they cover no other spec.
      await markAdminViewSwitchToursSeen(app, browser);
    }
  },
);

test(
  "the superadmin opens the admin settings from the header user menu",
  { session: "admin", timeout: 1_800_000 },
  async ({ app, agent, browser, screen }) => {
    const switchToAdmin = screen.getByRole(
      "menuitem",
      "Switch to Admin Console",
    );

    await markAdminViewSwitchToursSeen(app, browser);
    await app.open("/start");
    await expect(browser).toHaveURL(/\/project\/[^/]+\/dashboard/, {
      timeout: 30_000,
    });
    await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act("Open the user menu in the header", slowModel);
    await expect(switchToAdmin).toBeVisible({ timeout: 15_000 });

    await agent.act('Choose "Switch to Admin Console"', slowModel);
    await expect(browser).toHaveURL(adminUrl, { timeout: 15_000 });
    await expect(switchToAdmin).toBeHidden({ timeout: 15_000 });
    await expect(screen.getByRole("link", "Projects")).toBeVisible({
      timeout: 15_000,
    });
  },
);

test(
  "the superadmin returns to the user view from the header user menu",
  { session: "admin", timeout: 1_800_000 },
  async ({ app, agent, browser, screen }) => {
    const switchToAdmin = screen.getByRole(
      "menuitem",
      "Switch to Admin Console",
    );
    const switchToUser = screen.getByRole("menuitem", "Switch to User Console");

    await markAdminViewSwitchToursSeen(app, browser);
    await app.open("/start");
    await expect(browser).toHaveURL(/\/project\/[^/]+\/dashboard/, {
      timeout: 30_000,
    });
    await expect(screen.getByTestId("user-dropdown-button")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act("Open the user menu in the header", slowModel);
    await expect(switchToAdmin).toBeVisible({ timeout: 15_000 });

    await agent.act('Choose "Switch to Admin Console"', slowModel);
    await expect(browser).toHaveURL(adminUrl, { timeout: 15_000 });
    await expect(switchToAdmin).toBeHidden({ timeout: 15_000 });

    await agent.act("Open the user menu in the header", slowModel);
    await expect(switchToUser).toBeVisible({ timeout: 15_000 });

    await agent.act('Choose "Switch to User Console"', slowModel);
    await expect(browser).toHaveURL(/\/project\/[^/]+\/dashboard/, {
      timeout: 15_000,
    });
    await expect(switchToUser).toBeHidden({ timeout: 15_000 });
    await expect(screen.getByTestId("page-dashboard")).toBeVisible({
      timeout: 15_000,
    });
  },
);
