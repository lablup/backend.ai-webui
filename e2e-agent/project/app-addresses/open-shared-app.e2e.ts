import { test } from "@e2e-dev/web";

test(
  "the user opens an app shared with them",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/");
    await agent.act('Open "App addresses" from the side menu');
    await agent.act('Open the "Shared with you" tab');
    await agent.act("Open the address of a shared app");
  },
);
