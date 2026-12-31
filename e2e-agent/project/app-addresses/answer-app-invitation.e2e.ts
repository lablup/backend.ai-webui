import { test } from "@e2e-dev/web";

test(
  "the user accepts an app shared with them",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/");
    await agent.act('Open "App addresses" from the side menu');
    await agent.act(
      'Press "View invitations" in the notice of pending app invitations',
    );
    await agent.act('Press "Accept" on the invited app');
  },
);
