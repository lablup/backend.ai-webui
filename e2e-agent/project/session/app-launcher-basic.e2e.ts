import { test } from "@e2e-dev/web";

const options = {
  session: "user",
  tags: ["draft"],
  skip: "draft: act-only flow from #11969, awaiting completion by automation",
};

// ported from: e2e/project/session/app-launcher-basic.spec.ts › User can open app launcher modal from session action buttons
test(
  "User can open app launcher modal from session action buttons",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
  },
);

// ported from: e2e/project/session/app-launcher-basic.spec.ts › User sees apps grouped by category in launcher modal
test(
  "User sees apps grouped by category in launcher modal",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
    await agent.act("Look through the apps of the session");
  },
);

// ported from: e2e/project/session/app-launcher-basic.spec.ts › User sees correct app icons and titles for each application
test(
  "User sees correct app icons and titles for each application",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
    await agent.act("Look at the name and icon of each app");
  },
);

// ported from: e2e/project/session/app-launcher-basic.spec.ts › User can close app launcher modal
test("User can close app launcher modal", options, async ({ app, agent }) => {
  await app.open("/session");
  await agent.act("Open a running interactive session from the list");
  await agent.act('Press "See App Dialog"');
  await agent.act('Close the "App" dialog');
});
