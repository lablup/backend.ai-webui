import { test } from "@e2e-dev/web";

test(
  "the user creates a token on the address page of a shared app",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/");
    await agent.act('Open "App addresses" from the side menu');
    await agent.act('Open the "Shared with you" tab');
    await agent.act('Press "Details" on an address of a shared app');
    await agent.act('Open the "Access tokens" tab');
    await agent.act('Press "Create access token" and create the token');
  },
);
