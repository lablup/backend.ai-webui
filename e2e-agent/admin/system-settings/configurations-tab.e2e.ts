import { test } from "@e2e-dev/web";
import { expect } from "e2e";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";

// Read-only: the dialogs are opened and closed, nothing is saved.
test(
  "the superadmin opens Configurations from the System Settings page",
  { session: "admin", timeout: 240_000 },
  async ({ app, agent, screen, browser }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/admin/system-settings");
    const configurationsTab = screen.getByRole("button", "Configurations");
    await expect(configurationsTab).toBeVisible({ timeout: 60_000 });

    await agent.act('Open the "Configurations" tab');
    await expect(browser).toHaveURL(/tab=configurations/, { timeout: 15_000 });
    await expect(screen.getByTestId("settings-general")).toBeVisible({
      timeout: 30_000,
    });

    await agent.act(
      'Press "Config" on the "Scheduler" row and read the current scheduler type in the "Scheduler settings" dialog. Do not press "Save"',
    );
    const dialog = screen.getByRole("dialog", /^Scheduler settings/);
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("combobox", "Scheduler")).toBeVisible();
  },
);

test(
  "the old Configurations address lands on its tab in System Settings",
  { session: "admin", timeout: 240_000 },
  async ({ app, agent, screen, browser }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/settings");
    await expect(browser).toHaveURL(
      /\/admin\/system-settings\?.*tab=configurations/,
      {
        timeout: 60_000,
      },
    );

    await expect(screen.getByTestId("settings-general")).toBeVisible({
      timeout: 60_000,
    });

    await agent.act(
      'Look for the "Configurations" tab being selected on the System Settings page. Only read the page: do not press anything',
    );
    await expect(browser).toHaveURL(/tab=configurations/);
    await expect(screen.getByRole("button", "Configurations")).toBeVisible({
      timeout: 15_000,
    });
    await expect(screen.getByTestId("settings-general")).toBeVisible();
  },
);

test(
  "the superadmin opens the OpenID Connect settings",
  { session: "admin", timeout: 240_000 },
  async ({ app, agent, screen, browser }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/admin/system-settings");
    await expect(screen.getByRole("button", "Configurations")).toBeVisible({
      timeout: 60_000,
    });

    await agent.act('Open the "Configurations" tab');
    const sso = screen.getByTestId("settings-sso");
    await expect(sso).toBeVisible({ timeout: 30_000 });
    await expect(sso.getByText("OpenID Connect")).toBeVisible();

    await agent.act(
      'Press "Config" on the "OpenID Connect" row in "SSO Providers"',
    );
    const dialog = screen.getByRole("dialog", "OpenID Connect");
    await expect(dialog).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'Read which secrets are set, then close the "OpenID Connect" dialog with "Cancel" without saving',
    );
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    await expect(sso).toBeVisible();
  },
);
