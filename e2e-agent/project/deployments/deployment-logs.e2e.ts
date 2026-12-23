import { test } from "@e2e-dev/web";

test(
  "the user reads the log of a running replica of a general deployment",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/deployments?tab=general");
    await agent.act("Open a running deployment from the list");
    await agent.act('Press "View logs"');
  },
);
