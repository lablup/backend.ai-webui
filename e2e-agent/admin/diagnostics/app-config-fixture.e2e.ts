import { test } from "@e2e-dev/web";
import { expect } from "e2e";
import { skipAdminViewSwitchTours } from "../../utils/admin-view-tours";

// Any one of the section's verdicts: the server decides which applies.
const appConfigVerdict =
  /App Config Fixture Registered|App Config Fixture Incomplete|Unexpected App Config Entries|App Config Rank Mismatch/;

test(
  "the superadmin checks the app config registration on Diagnostics",
  { session: "admin", timeout: 240_000 },
  async ({ app, agent, screen, browser }) => {
    await skipAdminViewSwitchTours(browser);
    await app.open("/admin/diagnostics");
    const section = screen.getByRole("button", "App Config");
    await expect(section).toBeVisible({ timeout: 60_000 });
    const verdict = screen.getByText(appConfigVerdict).first();
    await expect(verdict).toBeVisible({ timeout: 60_000 });

    // Read-only: registering writes server-global app config (.claude/rules/e2e-admin-prep-via-api.md rule 5).
    await agent.act(
      'Find the "App Config" section at the bottom of the Diagnostics page and read the result line under it. Only read it: do not press "Repair App Config" or any other button',
    );
    await expect(section).toBeVisible();
    await expect(verdict).toBeVisible({ timeout: 30_000 });
    await expect(browser).toHaveURL(/\/admin\/diagnostics/);
  },
);
