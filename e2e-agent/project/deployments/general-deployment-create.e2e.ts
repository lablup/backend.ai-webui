import { test } from "@e2e-dev/web";

test(
  "the user creates a general deployment from an image and adds a revision to it",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Open the "General Deployments" tab');
    await agent.act('Press "Create General Deployment"');
    await agent.act('Fill in a deployment name in the "Deployment Name" field');
    await agent.act('Choose an image in "Environments / Version"');
    await agent.act('Fill in a command in "Start command"');
    await agent.act('Fill in a port number in "Port 1"');
    await agent.act('Press "Create"');
    await agent.act('Press "Add Revision" on the deployment page');
    await agent.act('Change the "Start command" field');
    await agent.act('Press "Add Revision" at the bottom of the window');
  },
);
