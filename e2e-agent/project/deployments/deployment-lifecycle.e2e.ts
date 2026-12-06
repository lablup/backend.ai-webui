import { test } from "@e2e-dev/web";

// The skip stays a `skip: "draft: ..."` line: the draft runner deletes those lines.
const adminDraft = {
  session: "admin",
  tags: ["draft"],
  skip: "draft: act-only flow from #11499, awaiting completion by automation",
};

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the deployments list with expected columns and controls
test(
  "Admin can view the deployments list with expected columns and controls",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Look at the "Serving", "Paused" and "Terminated" tabs');
    await agent.act('Look at the "Refresh" and "Create Deployment" buttons');
    await agent.act("Look at the table columns");
    await agent.act('Hover the help icon on the "Serving" tab');
    await agent.act('Hover the help icon on the "Paused" tab');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can create a new deployment and permanently delete it
test(
  "Admin can create a new deployment and permanently delete it",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act("Find the new deployment in the list");
    await agent.act('Press its "delete" icon');
    await agent.act(
      'Type the deployment name in the "Delete Deployment" dialog',
    );
    await agent.act('Press "Delete"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can see why a paused deployment is paused
test(
  "Admin can see why a paused deployment is paused",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Edit" in "Basic Information"');
    await agent.act('Set "Desired Replicas" so the deployment is paused');
    await agent.act('Press "Save"');
    await agent.act('Open "Deployments"');
    await agent.act('Choose the "Paused" tab');
    await agent.act("Look at why the new deployment is paused");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can find a deployment with zero Desired Replicas under the Paused tab
test(
  "Admin can find a deployment with zero Desired Replicas under the Paused tab",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Edit" in "Basic Information"');
    await agent.act('Set "Desired Replicas" so the deployment is paused');
    await agent.act('Press "Save"');
    await agent.act('Open "Deployments"');
    await agent.act('Choose the "Paused" tab');
    await agent.act("Reload the page");
    await agent.act('Choose the "Serving" tab');
    await agent.act('Choose the "Paused" tab');
    await agent.act(
      'Press the new deployment\'s "delete" icon on the "Paused" tab',
    );
    await agent.act(
      'Type the deployment name in the "Delete Deployment" dialog',
    );
    await agent.act('Press "Delete"');
  },
);

test(
  "Admin adds the first revision from the prompt shown after creating a deployment",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Add Revision"',
    );
    await agent.act('In "Add Revision", choose a "Preset"');
    await agent.act('Choose a "Model Folder"');
    await agent.act('Press "Add Revision"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Basic Information and empty-state sections of a newly created deployment
test(
  "Admin can view the Basic Information and empty-state sections of a newly created deployment",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Look at the "No revision is deployed" banner');
    await agent.act(
      'Look at the "Basic Information" card and the revision tabs',
    );
    await agent.act(
      'Look at the "Replicas", "Auto-scaling" and "Access Tokens" sections',
    );
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view Preset Mode fields in the Add Revision modal
test(
  "Admin can view Preset Mode fields in the Add Revision modal",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act('Look at the "Preset Mode" fields');
    await agent.act('Press "Cancel"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view Advanced Mode fields in the Add Revision modal
test(
  "Admin can view Advanced Mode fields in the Add Revision modal",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act('Choose "Advanced Mode"');
    await agent.act("Look at its fields");
    await agent.act('Press "Cancel"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can add a revision in Preset Mode and see it attached
test(
  "Admin can add a revision in Preset Mode and see it attached",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act('Choose a "Preset"');
    await agent.act('Choose a "Model Folder"');
    await agent.act('Keep "Apply immediately after adding" checked');
    await agent.act('Press "Add Revision"');
    await agent.act('Open the "Current Revision" tab');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can add a revision manually in Advanced Mode without a preset
test(
  "Admin can add a revision manually in Advanced Mode without a preset",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act('Choose "Advanced Mode"');
    await agent.act('Choose a "Model Folder"');
    await agent.act('Choose the "custom" runtime');
    await agent.act('Fill "Start Command"');
    await agent.act('Press "Add Revision"');
    await agent.act('Open the "Current Revision" tab');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can update a deployment's Desired Replicas via the Edit modal
test(
  "Admin can update a deployment's Desired Replicas via the Edit modal",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Edit" in "Basic Information"');
    await agent.act('Increase "Desired Replicas"');
    await agent.act('Press "Save"');
    await agent.act('Press "Edit" again');
    await agent.act('Press "Cancel"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Add Auto Scaling Rule modal fields
test(
  "Admin can view the Add Auto Scaling Rule modal fields",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Rules" in "Auto-scaling"');
    await agent.act("Look at the rule fields");
    await agent.act('Press "Cancel"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can create and then delete an auto-scaling rule
test(
  "Admin can create and then delete an auto-scaling rule",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Rules" in "Auto-scaling"');
    await agent.act('Choose a "Metric Name"');
    await agent.act('Keep "Scale Out"');
    await agent.act('Set a "Max Threshold"');
    await agent.act('Press "OK"');
    await agent.act('Delete the new rule from the "Auto-scaling" table');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Revision History tab structure
test(
  "Admin can view the Revision History tab structure",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act('Enter a unique name in "Deployment Name"');
    await agent.act('Press "Create"');
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Open the "Revision History" tab');
    await agent.act("Look at its filter and table");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees the "Deployment is ready" banner when the deployment is ready with a running replica
test(
  'admin sees the "Deployment is ready" banner when the deployment is ready with a running replica',
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act("Open a ready deployment that has a running replica");
    await agent.act('Look at the "Deployment is ready" banner');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin can open the chat page from "Test in Chat" in the ready banner
test(
  'admin can open the chat page from "Test in Chat" in the ready banner',
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act("Open a ready deployment that has a running replica");
    await agent.act('Press "Test in Chat"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees a warning instead of the ready banner when the desired replica count is 0
test(
  "admin sees a warning instead of the ready banner when the desired replica count is 0",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Open a deployment whose "Desired Replicas" is 0');
    await agent.act("Look at the banner above the deployment name");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin sees a warning instead of the ready banner when no replica is running
test(
  "admin sees a warning instead of the ready banner when no replica is running",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act("Open a deployment with no running replica");
    await agent.act("Look at the banner above the deployment name");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin does not see the replica warning once the deployment is stopped
test(
  "admin does not see the replica warning once the deployment is stopped",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act("Open a stopped deployment");
    await agent.act("Look at the banners above the deployment name");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin does not see the "No revision is deployed" warning once the deployment is stopped
test(
  'admin does not see the "No revision is deployed" warning once the deployment is stopped',
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act("Open a stopped deployment without a revision");
    await agent.act("Look at the banners above the deployment name");
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › admin cannot see "Test in Chat" when chat is in the menu blocklist
test(
  'admin cannot see "Test in Chat" when chat is in the menu blocklist',
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act(
      "Open a ready deployment that has a running replica while chat is blocked in the menu",
    );
    await agent.act('Look for "Test in Chat" in the ready banner');
  },
);
