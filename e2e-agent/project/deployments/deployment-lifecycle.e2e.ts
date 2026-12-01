import { test } from "@e2e-dev/web";

const skip =
  "draft: act-only flow from #11499, awaiting completion by automation";
const adminDraft = { session: "admin", tags: ["draft"], skip };

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the deployments list with expected columns and controls
test(
  "Admin can view the deployments list with expected columns and controls",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act(
      'Look at the "Serving", "Paused" and "Terminated" tabs, the "Refresh" and "Create Deployment" buttons and the table columns',
    );
    await agent.act(
      'Hover the help icon on the "Serving" tab, then on the "Paused" tab',
    );
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can create a new deployment and permanently delete it
test(
  "Admin can create a new deployment and permanently delete it",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act(
      'Find the new deployment in the list and press its "delete" icon',
    );
    await agent.act(
      'Type the deployment name in the "Delete Deployment" dialog and press "Delete"',
    );
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can see why a paused deployment is paused
test(
  "Admin can see why a paused deployment is paused",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act(
      'Press "Edit" in "Basic Information", set "Desired Replicas" to 0 and press "Save"',
    );
    await agent.act('Open "Deployments" and choose the "Paused" tab');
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act(
      'Press "Edit" in "Basic Information", set "Desired Replicas" to 0 and press "Save"',
    );
    await agent.act('Open "Deployments" and choose the "Paused" tab');
    await agent.act("Reload the page");
    await agent.act('Choose the "Serving" tab, then the "Paused" tab again');
    await agent.act(
      'Delete the new deployment from the "Paused" tab, typing its name to confirm',
    );
  },
);

test(
  "Admin adds the first revision from the prompt shown after creating a deployment",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Add Revision"',
    );
    await agent.act(
      'In "Add Revision", choose a "Preset" and a "Model Folder", then press "Add Revision"',
    );
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Basic Information and empty-state sections of a newly created deployment
test(
  "Admin can view the Basic Information and empty-state sections of a newly created deployment",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act(
      'Look at the "No revision is deployed" banner, the "Basic Information" card, the revision tabs and the "Replicas", "Auto-scaling" and "Access Tokens" sections',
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act('Choose "Advanced Mode" and look at its fields');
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision"');
    await agent.act(
      'Choose a "Preset" and a "Model Folder", keep "Apply immediately after adding" checked, and press "Add Revision"',
    );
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Revision" and choose "Advanced Mode"');
    await agent.act('Choose a "Model Folder" and the "custom" runtime');
    await agent.act('Fill "Start Command" and press "Add Revision"');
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Edit" in "Basic Information"');
    await agent.act('Increase "Desired Replicas" by 1 and press "Save"');
    await agent.act('Press "Edit" again, then "Cancel"');
  },
);

// ported from: e2e/project/deployments/deployment-lifecycle.spec.ts › Admin can view the Add Auto Scaling Rule modal fields
test(
  "Admin can view the Add Auto Scaling Rule modal fields",
  adminDraft,
  async ({ app, agent }) => {
    await app.open("/deployments");
    await agent.act('Press "Create Deployment"');
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
    await agent.act(
      'In the "Add a revision to start serving" dialog, press "Later"',
    );
    await agent.act('Press "Add Rules" in "Auto-scaling"');
    await agent.act(
      'Choose a "Metric Name", keep "Scale Out" and set a "Max Threshold"',
    );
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
    await agent.act(
      'Enter a unique name in "Deployment Name" and press "Create"',
    );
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
      'With "chat" in the menu blocklist, open a ready deployment that has a running replica',
    );
    await agent.act('Look for "Test in Chat" in the ready banner');
  },
);
