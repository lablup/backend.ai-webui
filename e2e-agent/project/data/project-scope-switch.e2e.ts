import { test } from "@e2e-dev/web";

const draft = {
  session: "user",
  tags: ["draft"],
  skip: "draft: act-only flow from #12151, awaiting completion by automation",
};

test(
  "the user sees personal project folders from another project and narrows the list by project scope",
  draft,
  async ({ app, agent }) => {
    await app.open("/data");
    await agent.act(
      'Open the "Select Project" selector in the header and choose a project that is not listed under the "Personal" group',
    );
    await agent.act(
      'With "All" selected in the project scope switch, read the "Project" column of the folder list',
    );
    await agent.act('Choose "Current Project" in the project scope switch');
    await agent.act('Choose "My Project" in the project scope switch');
    await agent.act('Open the "Trash" tab');
  },
);

test(
  "the user filters the folder list by usage mode from the search filter",
  draft,
  async ({ app, agent }) => {
    await app.open("/data");
    await agent.act(
      'Open the search filter above the folder list and choose the "Usage Mode" property',
    );
    await agent.act('Choose "General" as its value');
    await agent.act('Read the "Usage Mode" column of the folder list');
  },
);

test(
  "the user creates a folder in their personal project while another project is selected",
  draft,
  async ({ app, agent }) => {
    await app.open("/data");
    await agent.act(
      'Open the "Select Project" selector in the header and choose a project that is not listed under the "Personal" group',
    );
    await agent.act('Choose "Current Project" in the project scope switch');
    await agent.act('Press "Create Folder"');
    await agent.act('Choose "My Project" in the "Target Project" field');
    await agent.act('Enter a folder name in the "Folder name" field');
    await agent.act('Press "Create"');
    await agent.act(
      'Find the new folder in the list and read its "Project" column and the selected project scope',
    );
  },
);
