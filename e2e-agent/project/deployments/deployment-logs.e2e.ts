import { test } from "@e2e-dev/web";

test(
  "the user reads the logs of every replica of a deployment",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/deployments?tab=general");
    await agent.act(
      "Open a deployment from the list, with or without a running replica",
    );
    await agent.act('Press "View logs"');
    await agent.act("Read the log lines of all replicas");
    await agent.act('Choose one replica in place of "All replicas"');
  },
);
