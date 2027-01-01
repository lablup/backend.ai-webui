import { test } from "@e2e-dev/web";

const options = {
  session: "user",
  tags: ["draft"],
  skip: "draft: act-only flow from #11969, awaiting completion by automation",
};

// ported from: e2e/project/session/app-launcher-launch.spec.ts › User can launch Console (Terminal/ttyd) app in new browser tab
test(
  "User can launch Console (Terminal/ttyd) app in new browser tab",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "Execute Terminal App"');
    await agent.act("Switch to the new tab the terminal opened in");
  },
);

// ported from: e2e/project/session/app-launcher-launch.spec.ts › User can launch Jupyter Notebook app in new browser tab
test(
  "User can launch Jupyter Notebook app in new browser tab",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
    await agent.act('Choose "Jupyter Notebook"');
    await agent.act("Switch to the new tab the app opened in");
  },
);

// ported from: e2e/project/session/app-launcher-launch.spec.ts › User can launch JupyterLab app in new browser tab
test(
  "User can launch JupyterLab app in new browser tab",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
    await agent.act('Choose "JupyterLab"');
    await agent.act("Switch to the new tab the app opened in");
  },
);

// ported from: e2e/project/session/app-launcher-launch.spec.ts › User can launch Visual Studio Code app in new browser tab
test(
  "User can launch Visual Studio Code app in new browser tab",
  options,
  async ({ app, agent }) => {
    await app.open("/session");
    await agent.act("Open a running interactive session from the list");
    await agent.act('Press "See App Dialog"');
    await agent.act('Choose "Visual Studio Code"');
    await agent.act("Switch to the new tab the app opened in");
  },
);
