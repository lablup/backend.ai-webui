import { test } from "@e2e-dev/web";
import { credentials } from "e2e";
import { sweepAdminLeftovers } from "./utils/admin-cleanup";
import { signIn } from "./utils/login";

const apiEndpoint =
  process.env.E2E_WEBSERVER_ENDPOINT ?? "http://127.0.0.1:8090";

test.setup(
  "sign in as admin",
  { sessions: ["admin"] },
  async ({ app, screen, session, browser }) => {
    await signIn(app, screen, credentials.user("admin"), apiEndpoint);
    // Admin part only (no-op otherwise): put back what a killed run left.
    await sweepAdminLeftovers(app, browser);
    await session.save("admin");
  },
);

test.setup(
  "sign in as user",
  { sessions: ["user"] },
  async ({ app, screen, session }) => {
    await signIn(app, screen, credentials.user("user"), apiEndpoint);
    await session.save("user");
  },
);
