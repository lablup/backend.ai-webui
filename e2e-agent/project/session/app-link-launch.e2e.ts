import { test } from "@e2e-dev/web";

test(
  "User can open an app directly from a launcher link",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/applauncher?app=jupyter");
    await agent.act("Wait until the app launch completes");
    await agent.act("Switch to the new tab the app opened in");
  },
);
