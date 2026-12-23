import { test } from "@e2e-dev/web";

// ported from: e2e/admin/agent/resource-group-detail-drawer.spec.ts › Superadmin can open the resource group detail drawer and see the default option tabs
test(
  "the superadmin opens the resource group detail drawer and sees the default session options",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/admin/agent?tab=resourceGroup");
    await agent.act("Open a resource group by pressing its name");
    await agent.act(
      'Read the "Default Session Options" section of the resource group',
    );
  },
);

// ported from: e2e/admin/agent/resource-group-detail-drawer.spec.ts › Superadmin can edit the default session options of a resource group
test(
  "the superadmin goes from a resource group to the session defaults of its scheduling profile",
  {
    session: "admin",
    tags: ["draft"],
    skip: "draft: act-only flow from #11969, awaiting completion by automation",
  },
  async ({ app, agent }) => {
    await app.open("/admin/agent?tab=resourceGroup");
    await agent.act("Open a resource group by pressing its name");
    await agent.act(
      'Press "Edit in profile" next to the "Scheduling Profile" options',
    );
  },
);
