// Scenario tests of the Sessions feature (rules: e2e/README.md).
import { requireAddress } from '../../utils/app-address-env';
import { apiGql, test } from '../../utils/scenario-api';
import { imageId, resourceGroupId } from '../../utils/scenario-project';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import {
  expect as baseExpect,
  type Locator,
  type Page,
} from '@playwright/test';

// The pages read the server after they open, which takes more than the
// default 5 seconds when the stack is busy.
const expect = baseExpect.configure({ timeout: 30_000 });

type Cleanup = (remove: () => Promise<unknown>) => void;

type SessionRow = {
  entityId: string;
  name: string;
  state: string;
  result: string;
  sessionType: string;
  tier: number;
  clusterMode: string;
  clusterSize: number;
};

const FINISHED = ['TERMINATED', 'CANCELLED'];

const uniqueName = (label: string) => `e2e-${label}-${Date.now().toString(36)}`;

/** The own sessions whose name holds `name`. */
const sessionsNamed = async (name: string): Promise<SessionRow[]> => {
  const { mySessions } = await apiGql<{
    mySessions: { items: SessionRow[] };
  }>(
    `query ($name: String!) {
       mySessions(filter: { name: { contains: $name } }, limit: 20) {
         items { entityId name state result sessionType tier clusterMode clusterSize }
       }
     }`,
    { name },
  );
  return mySessions.items;
};

const sessionState = async (name: string) =>
  (await sessionsNamed(name))[0]?.state;

const waitForState = (name: string, state: string, timeout = 60_000) =>
  expect.poll(() => sessionState(name), { timeout }).toBe(state);

/** Registered before a session is made: ends every session named like `name`. */
const endSessionsAfter = (cleanup: Cleanup, name: string) =>
  cleanup(async () => {
    for (const session of await sessionsNamed(name)) {
      if (FINISHED.includes(session.state)) continue;
      await apiGql(
        `mutation ($id: UUID!) { terminateSession(id: $id, force: true) { entityId } }`,
        { id: session.entityId },
      );
    }
    // The agent's resources are free again only once they have ended.
    await expect
      .poll(
        async () =>
          (await sessionsNamed(name)).every((session) =>
            FINISHED.includes(session.state),
          ),
        { timeout: 60_000 },
      )
      .toBe(true);
  });

/** A session made by the API, the smallest one unless `input` says otherwise. */
const createSession = async (
  cleanup: Cleanup,
  name: string,
  input: Record<string, unknown> = {},
) => {
  const { myProjects } = await apiGql<{
    myProjects: { items: { entityId: string; name: string }[] };
  }>(`{ myProjects(limit: 100) { items { entityId name } } }`);
  endSessionsAfter(cleanup, name);
  const { createSession: created } = await apiGql<{
    createSession: { entityId: string };
  }>(
    `mutation ($input: CreateSessionInput!) {
       createSession(input: $input) { entityId }
     }`,
    {
      input: {
        projectId: myProjects.items.find((p) => p.name === 'default')!.entityId,
        imageId: await imageId(),
        resourceGroupId: await resourceGroupId(),
        name,
        sessionType: 'INTERACTIVE',
        resources: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '268435456' },
        ],
        ...input,
      },
    },
  );
  return created.entityId;
};

/** More CPU than any agent of the stack has, so the session stays pending. */
const NO_ROOM = [
  { slotName: 'cpu', quantity: '512' },
  { slotName: 'mem', quantity: '268435456' },
];

type History = { name?: string; params: string };
type UserConfig = {
  settings?: Record<string, unknown>;
  recentSessionHistory?: History[];
};

/** The server-side settings of the signed-in account. */
const readUserConfig = async () => {
  const { myUser } = await apiGql<{ myUser: { entityId: string } }>(
    `{ myUser { entityId } }`,
  );
  const { scopedAppConfigFragments } = await apiGql<{
    scopedAppConfigFragments: {
      items: { entityId: string; name: string; settings: UserConfig }[];
    };
  }>(
    `query ($scope: AppConfigFragmentScope!) {
       scopedAppConfigFragments(scope: $scope, limit: 100) {
         items { entityId name settings }
       }
     }`,
    { scope: { userId: myUser.entityId } },
  );
  return scopedAppConfigFragments.items.find(
    (item) => item.name === 'userConfig',
  );
};

const writeUserConfig = (id: string, set: UserConfig) =>
  apiGql(
    `mutation ($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
       updateAppConfigFragment(id: $id, input: $input) { entityId }
     }`,
    { id, input: { set } },
  );

/**
 * The launcher records what it launched in the account's history. Takes the
 * records of this test out again, and puts back what they pushed out. Only its
 * own, as tests of other workers write there too.
 */
const forgetHistoryAfter = async (cleanup: Cleanup, name: string) => {
  const earlier = (await readUserConfig())?.settings.recentSessionHistory ?? [];
  cleanup(async () => {
    const config = await readUserConfig();
    if (!config) return;
    const others = (config.settings.recentSessionHistory ?? []).filter(
      (item) => !item.name?.startsWith(name),
    );
    const restored = earlier.filter(
      (item) =>
        !item.name?.startsWith('e2e-') &&
        others.every((other) => other.params !== item.params),
    );
    await writeUserConfig(config.entityId, {
      recentSessionHistory: [...others, ...restored].slice(0, 5),
    });
  });
};

/**
 * Turns the session monitor on for the account, and afterwards puts back only
 * that setting. An account that stored nothing yet gets its settings removed.
 */
const turnMonitorOn = async (cleanup: Cleanup) => {
  const config = await readUserConfig();
  if (!config) {
    const { myUser } = await apiGql<{ myUser: { entityId: string } }>(
      `{ myUser { entityId } }`,
    );
    const { createAppConfigFragment } = await apiGql<{
      createAppConfigFragment: { entityId: string };
    }>(
      `mutation ($input: CreateAppConfigFragmentInput!) {
         createAppConfigFragment(input: $input) { entityId }
       }`,
      {
        input: {
          scope: { userId: myUser.entityId },
          name: 'userConfig',
          settings: { settings: { experimental_session_monitor: true } },
        },
      },
    );
    cleanup(() =>
      apiGql(
        `mutation ($id: UUID!) { purgeAppConfigFragment(id: $id) { entityId } }`,
        { id: createAppConfigFragment.entityId },
      ),
    );
    return;
  }
  const before = config.settings.settings ?? {};
  cleanup(async () => {
    const settings = { ...(await readUserConfig())?.settings.settings };
    if ('experimental_session_monitor' in before) {
      settings.experimental_session_monitor =
        before.experimental_session_monitor;
    } else {
      delete settings.experimental_session_monitor;
    }
    await writeUserConfig(config.entityId, { settings });
  });
  await writeUserConfig(config.entityId, {
    settings: { ...before, experimental_session_monitor: true },
  });
};

/**
 * Adds a resource preset to the ones the launcher is told it can use. A real
 * preset would be seen by every user of the shared server.
 */
const addPresetToLauncher = async (
  page: Page,
  preset: {
    name: string;
    resourceSlots: { slotName: string; quantity: string }[];
    available: boolean;
  },
) => {
  await page.route('**/api/admin/gql', async (route) => {
    const query = route.request().postDataJSON()?.query;
    if (!query?.includes('query useSessionResourcePresetsQuery(')) {
      return route.fallback();
    }
    // The re-sent request loses the browser's same-origin mark, and the
    // manager then rejects it as another origin's.
    const response = await route.fetch({
      headers: {
        ...route.request().headers(),
        'sec-fetch-site': 'same-origin',
      },
    });
    const json = await response.json();
    json.data?.resourcePresetAvailabilities?.presets.push({
      presetId: '00000000-0000-4000-8000-000000000001',
      sharedMemory: null,
      resourceGroupId: null,
      ...preset,
    });
    await route.fulfill({ response, json });
  });
};

/** Opens the launcher and names the session. */
const openLauncher = async (page: Page, name: string) => {
  await navigateTo(page, 'project/default/session/start');
  await page.getByRole('textbox', { name: 'Session Name' }).fill(name);
};

/** On the environments step: the resource group is picked by name. */
const pickDefaultResourceGroup = async (page: Page) => {
  const group = page.getByRole('combobox', { name: 'Resource Group' });
  await group.click();
  await page.getByRole('option', { name: 'default', exact: true }).click();
  await expect(group).toContainText('default');
};

const toEnvironmentStep = async (page: Page) => {
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await pickDefaultResourceGroup(page);
};

const launch = async (page: Page) => {
  await page.getByRole('button', { name: 'Skip to review' }).click();
  await page.getByRole('button', { name: 'Launch', exact: true }).click();
  await confirmNoFolder(page);
};

const confirmNoFolder = async (page: Page) => {
  const start = page
    .getByRole('alertdialog')
    .or(page.getByRole('dialog'))
    .getByRole('button', { name: 'Start', exact: true });
  await start.click();
};

/** The session list, narrowed to the sessions of the test. */
const openList = async (page: Page, query = '') => {
  await navigateTo(page, `project/default/session${query}`);
};

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

const openDrawer = async (page: Page, id: string) => {
  await navigateTo(page, `project/default/session?sessionDetail=${id}`);
  const drawer = page.getByRole('dialog', { name: 'Session Info' });
  await expect(drawer).toBeVisible();
  return drawer;
};

/** A READY image with the app `jupyter` that an agent of the stack can run. */
const jupyterImageId = async () => {
  const { adminAgents, adminImages } = await apiGql<{
    adminAgents: { items: { architecture: string }[] };
    adminImages: {
      items: {
        entityId: string;
        name: string;
        architecture: string;
        labels: { key: string; value: string }[];
      }[];
    };
  }>(
    `{ adminAgents { items { architecture } }
       adminImages(filter: { state: { equals: READY } }, limit: 100) {
         items { entityId name architecture labels { key value } }
       } }`,
  );
  const architectures = adminAgents.items.map((agent) => agent.architecture);
  return adminImages.items.find(
    (image) =>
      architectures.includes(image.architecture) &&
      !image.name.includes('e2e-') &&
      image.labels.some(
        (label) =>
          label.key === 'ai.backend.service-ports' &&
          /(^|,)jupyter:http:/.test(label.value),
      ),
  )?.entityId;
};

/** The ingress gateway group whose addresses are under `domain`. */
const gatewayGroupId = async (domain: string) => {
  const { adminIngressGatewayGroups } = await apiGql<{
    adminIngressGatewayGroups: {
      items: { entityId: string; wildcardDomain: string | null }[];
    };
  }>(
    `{ adminIngressGatewayGroups(limit: 100) {
         items { entityId wildcardDomain }
       } }`,
  );
  return adminIngressGatewayGroups.items.find(
    (group) => group.wildcardDomain === domain,
  )?.entityId;
};

/** The app addresses the session still holds, on every gateway group. */
const addressesOf = async (sessionId: string) => {
  const { adminIngressGatewayGroups } = await apiGql<{
    adminIngressGatewayGroups: {
      items: { ingressFrontends: { items: { entityId: string }[] } }[];
    };
  }>(
    `{ adminIngressGatewayGroups(limit: 100) {
         items {
           ingressFrontends(filter: { entityType: { equals: "session" } }, limit: 100) {
             items { entityId }
           }
         }
       } }`,
  );
  return adminIngressGatewayGroups.items
    .flatMap((group) => group.ingressFrontends.items)
    .filter((frontend) => frontend.entityId === sessionId).length;
};

/** The window a click on `button` opens once the app has its address. */
const openedBy = async (page: Page, button: Locator) => {
  const [opened] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 120_000 }),
    button.click(),
  ]);
  return opened;
};

test.describe('Session scenarios', { tag: ['@session'] }, () => {
  // One at a time: the launcher and the monitor write the settings of the one
  // account these tests share.
  test.describe.configure({ mode: 'default' });

  test(
    'A user can create an interactive session that reaches running',
    {
      tag: ['@scenario', '@sc:session.create-interactive'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('interactive');
      await forgetHistoryAfter(cleanup, name);
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await page.getByRole('radio', { name: 'Interactive' }).check();
      await toEnvironmentStep(page);
      await launch(page);

      await waitForState(name, 'RUNNING');
      expect((await sessionsNamed(name))[0].sessionType).toBe('INTERACTIVE');
      await openList(page);
      await expect(rowOf(page, name)).toContainText('RUNNING');
    },
  );

  test(
    'A user can create a batch session that becomes completed when it ends',
    {
      tag: ['@scenario', '@sc:session.create-batch'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('batch');
      await forgetHistoryAfter(cleanup, name);
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await page.getByRole('radio', { name: 'Batch' }).check();
      await page
        .getByRole('textbox', { name: 'Startup Command' })
        .fill('echo done');
      await toEnvironmentStep(page);
      await launch(page);

      await waitForState(name, 'TERMINATED');
      const [session] = await sessionsNamed(name);
      expect(session.sessionType).toBe('BATCH');
      expect(session.result).toBe('SUCCESS');
      await openList(page, '?statusCategory=finished');
      await expect(rowOf(page, name)).toContainText('TERMINATED');
    },
  );

  test(
    'A user can create several sessions with the same settings',
    {
      tag: ['@scenario', '@sc:session.create-multiple'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('multi');
      await forgetHistoryAfter(cleanup, name);
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await toEnvironmentStep(page);
      await page.getByRole('button', { name: 'Skip to review' }).click();
      await page
        .getByRole('button', { name: 'Launch Multiple Sessions' })
        .click();
      await page.getByRole('menuitem').click();
      const dialog = page.getByRole('dialog', {
        name: 'Launch Multiple Sessions',
      });
      await expect(dialog.getByRole('spinbutton')).toHaveValue('2');
      await dialog.getByRole('button', { name: 'Start', exact: true }).click();
      await confirmNoFolder(page);

      await expect
        .poll(async () => (await sessionsNamed(name)).length, {
          timeout: 30_000,
        })
        .toBe(2);
      await openList(page);
      for (const session of await sessionsNamed(name)) {
        await expect(rowOf(page, session.name)).toBeVisible();
      }
    },
  );

  test(
    'A user can create a session with a chosen cluster size and mode',
    {
      tag: ['@scenario', '@sc:session.create-cluster'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('cluster');
      await forgetHistoryAfter(cleanup, name);
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await toEnvironmentStep(page);
      await page.getByRole('radio', { name: 'Single Node' }).check();
      await page
        .getByRole('group', { name: 'Value' })
        .filter({ hasText: 'Container' })
        .getByRole('spinbutton')
        .fill('2');
      await launch(page);

      await waitForState(name, 'RUNNING');
      const [session] = await sessionsNamed(name);
      expect(session.clusterMode).toBe('SINGLE_NODE');
      expect(session.clusterSize).toBe(2);
      const drawer = await openDrawer(page, session.entityId);
      await expect(drawer).toContainText(/Single\s*\(2\)/);
    },
  );

  test(
    'A user can create a session with a resource preset',
    {
      tag: ['@scenario', '@sc:session.create-with-preset', '@mock'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('preset');
      await forgetHistoryAfter(cleanup, name);
      // Mocked: a preset on the server is global, seen by every user.
      const preset = uniqueName('cpu1');
      await addPresetToLauncher(page, {
        name: preset,
        resourceSlots: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '268435456' },
        ],
        available: true,
      });
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await toEnvironmentStep(page);
      await page.getByRole('button', { name: /^Resource Presets/ }).click();
      await page.getByRole('option', { name: preset }).click();
      await launch(page);

      await waitForState(name, 'RUNNING');
      const [{ entityId }] = await sessionsNamed(name);
      // The session the server made holds the amounts of the preset.
      const { session } = await apiGql<{
        session: {
          resourceAllocation: {
            requested: { slotName: string; quantity: string }[];
          };
        };
      }>(
        `query ($id: UUID!) {
           session(id: $id) {
             resourceAllocation { requested { slotName quantity } }
           }
         }`,
        { id: entityId },
      );
      const requested = Object.fromEntries(
        session.resourceAllocation.requested.map((slot) => [
          slot.slotName,
          Number(slot.quantity),
        ]),
      );
      expect(requested).toMatchObject({ cpu: 1, mem: 268435456 });
      const drawer = await openDrawer(page, entityId);
      await expect(drawer).toContainText(/CPU\s*1\s*Core/);
      await expect(drawer).toContainText(/Memory\s*0\.25\s*GiB/);
    },
  );

  test(
    'A user can create a session with a data folder mounted',
    {
      tag: ['@scenario', '@sc:session.create-with-folder'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('folder');
      await forgetHistoryAfter(cleanup, name);
      const folder = uniqueName('data');
      const { adminStorageVolumes } = await apiGql<{
        adminStorageVolumes: { items: { entityId: string }[] };
      }>(`{ adminStorageVolumes(limit: 1) { items { entityId } } }`);
      const { createVFolder } = await apiGql<{
        createVFolder: { entityId: string };
      }>(
        `mutation ($input: CreateVFolderInput!) {
           createVFolder(input: $input) { entityId }
         }`,
        {
          input: {
            name: folder,
            storageVolumeId: adminStorageVolumes.items[0].entityId,
          },
        },
      );
      cleanup(async () => {
        const id = createVFolder.entityId;
        // A folder is deleted only once it is ready, and purged once deleted.
        for (const mutation of ['deleteVFolder', 'purgeVFolder']) {
          await expect(async () => {
            await apiGql(
              `mutation ($id: UUID!) { ${mutation}(id: $id) { entityId } }`,
              { id },
            );
          }).toPass({ timeout: 30_000 });
        }
      });
      // Cleanups run newest first: the session ends before its folder goes.
      endSessionsAfter(cleanup, name);

      await openLauncher(page, name);
      await toEnvironmentStep(page);
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByRole('combobox', { name: 'Select Folder' }).click();
      await page.getByRole('option', { name: folder }).click();
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Skip to review' }).click();
      await page.getByRole('button', { name: 'Launch', exact: true }).click();

      await waitForState(name, 'RUNNING');
      const drawer = await openDrawer(
        page,
        (await sessionsNamed(name))[0].entityId,
      );
      await expect(drawer).toContainText(folder);
    },
  );

  test(
    'A user can create a session with the settings of a recent one',
    {
      tag: ['@scenario', '@sc:session.create-from-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('history');
      await forgetHistoryAfter(cleanup, name);
      endSessionsAfter(cleanup, name);
      await openLauncher(page, name);
      await toEnvironmentStep(page);
      await page.getByRole('radio', { name: 'Single Node' }).check();
      await page
        .getByRole('group', { name: 'Value' })
        .filter({ hasText: 'Container' })
        .getByRole('spinbutton')
        .fill('2');
      // The number is taken when the input is left.
      await page.keyboard.press('Tab');
      // The launcher keeps its settings in the address a moment after a change,
      // and records that address: launch once they are there.
      await expect
        .poll(() => decodeURIComponent(page.url()))
        .toContain('"cluster_size":2');
      await launch(page);
      await waitForState(name, 'RUNNING');
      const [first] = await sessionsNamed(name);
      expect(first.clusterSize).toBe(2);
      // Session names are unique among unfinished sessions.
      await apiGql(
        `mutation ($id: UUID!) { terminateSession(id: $id, force: true) { entityId } }`,
        { id: first.entityId },
      );
      await waitForState(name, 'TERMINATED');

      await navigateTo(page, 'project/default/session/start');
      await page.getByRole('button', { name: 'Recent History' }).click();
      await page
        .getByRole('dialog', { name: 'Recent History' })
        .getByText(name)
        .click();
      await expect(
        page.getByRole('dialog', { name: 'Recent History' }),
      ).toBeHidden();
      // The settings of the recent session open on the review step; a name of
      // this test is given to the new one.
      await page
        .getByRole('button', { name: 'Go to step 1: Session Type' })
        .click();
      await page
        .getByRole('textbox', { name: 'Session Name' })
        .fill(`${name}-again`);
      await launch(page);

      await waitForState(`${name}-again`, 'RUNNING');
      const [second] = await sessionsNamed(`${name}-again`);
      expect(second.clusterMode).toBe('SINGLE_NODE');
      expect(second.clusterSize).toBe(2);
      await openList(page);
      await expect(rowOf(page, `${name}-again`)).toBeVisible();
    },
  );

  test(
    'A user over the resource limit cannot create a session and sees why',
    {
      tag: ['@scenario', '@sc:session.create-over-limit', '@mock'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      // Mocked: the launcher's own inputs stop at the limit, and a preset over
      // it would be a global one on the server.
      const preset = uniqueName('cpu512');
      await addPresetToLauncher(page, {
        name: preset,
        resourceSlots: NO_ROOM,
        available: false,
      });

      await openLauncher(page, uniqueName('overlimit'));
      await toEnvironmentStep(page);
      await page.getByRole('button', { name: /^Resource Presets/ }).click();

      const option = page.getByRole('option', { name: preset });
      await expect(option).toBeDisabled();
      await expect(option).toContainText(
        'Exceeds the resources you can allocate with the current resource group and image',
      );
      // The launcher may still be reading the presets through the mock.
      await page.unrouteAll({ behavior: 'wait' });
    },
  );

  test.fixme(
    'A user can create a session that starts after another one ends',
    {
      tag: ['@scenario', '@sc:session.create-dependent'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        {
          type: 'fixme',
          description:
            'Cannot run: The v2 session launcher has no dependency input.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can find sessions by type, status and name',
    {
      tag: ['@scenario', '@sc:session.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const base = uniqueName('list');
      await createSession(cleanup, `${base}-web`);
      const batch = await createSession(cleanup, `${base}-job`, {
        sessionType: 'BATCH',
        batch: { startupCommand: 'sleep 600' },
      });
      await waitForState(`${base}-web`, 'RUNNING');
      await waitForState(`${base}-job`, 'RUNNING');

      await openList(page);
      await expect(rowOf(page, `${base}-web`)).toBeVisible();
      await expect(rowOf(page, `${base}-job`)).toBeVisible();

      // By type.
      await page.getByRole('button', { name: /^Batch/ }).click();
      await expect(rowOf(page, `${base}-web`)).toBeHidden();
      await expect(rowOf(page, `${base}-job`)).toBeVisible();
      await page.getByRole('button', { name: /^All/ }).click();

      // By name.
      const search = page.locator('.bai-power-search').getByRole('combobox');
      await search.click();
      await page
        .getByRole('option', { name: 'Session Name', exact: true })
        .click();
      await page
        .getByRole('textbox', { name: 'Value', exact: true })
        .fill(`${base}-web`);
      await page.getByRole('button', { name: 'Apply', exact: true }).click();
      await expect(rowOf(page, `${base}-job`)).toBeHidden();
      await expect(rowOf(page, `${base}-web`)).toBeVisible();

      // By status: an ended session is only in the finished list.
      await apiGql(
        `mutation ($id: UUID!) { terminateSession(id: $id, force: true) { entityId } }`,
        { id: batch },
      );
      await waitForState(`${base}-job`, 'TERMINATED');
      await openList(page, '?statusCategory=finished');
      await expect(rowOf(page, `${base}-job`)).toBeVisible();
      await expect(rowOf(page, `${base}-web`)).toBeHidden();
    },
  );

  test(
    'A user can view a session detail from the list',
    {
      tag: ['@scenario', '@sc:session.view-detail'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/session/:sessionId',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('detail');
      const id = await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      await openList(page);
      await rowOf(page, name).getByRole('link', { name }).click();

      // The name in the list leads to the page of the session.
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { name })).toBeVisible();
      await expect(main).toContainText(id);
      await expect(main).toContainText('RUNNING');
      const { session } = await apiGql<{
        session: { mainKernelGroup: { image: { image: string } } };
      }>(
        `query ($id: UUID!) {
           session(id: $id) { mainKernelGroup { image { image } } }
         }`,
        { id },
      );
      // The page writes the words of the image's name apart and capitalised.
      const [repository] = session.mainKernelGroup.image.image.split(':');
      const words = repository.split('/').at(-1)!.replaceAll('-', ' ');
      await expect(main).toContainText(new RegExp(words, 'i'));
    },
  );

  test(
    'A user can view the audit log on the session page',
    {
      tag: ['@scenario', '@sc:session.view-page'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/session/:sessionId',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('page');
      const id = await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      await navigateTo(page, `project/default/session/${id}`);
      await expect(page.getByRole('heading', { name })).toBeVisible();
      await page.getByRole('button', { name: 'Audit log' }).click();

      await expect(page).toHaveURL(/tab=audit-log/);
      await expect(
        page.getByRole('row').filter({ hasText: /create/i }),
      ).not.toHaveCount(0);
    },
  );

  test(
    'A user can see why a session is waiting in its scheduling history',
    {
      tag: ['@scenario', '@sc:session.view-scheduling-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('waiting');
      const id = await createSession(cleanup, name, { resources: NO_ROOM });
      await waitForState(name, 'PENDING');

      const drawer = await openDrawer(page, id);
      await expect(drawer).toContainText('Why it is waiting');
      // The server records no reason for a session that waits for room: the
      // drawer says what it does know.
      await expect(drawer).toContainText(
        'It waits for a policy limit or for free resources. The server gives no detailed reason.',
      );
      await drawer
        .getByRole('button', { name: 'Session Scheduling History' })
        .click();

      const history = page.getByRole('dialog', {
        name: 'Session Scheduling History',
      });
      await expect(
        history.getByRole('row').filter({ hasText: /pending/i }),
      ).not.toHaveCount(0);
    },
  );

  test.fixme(
    'A user can view the container log of a session',
    {
      tag: ['@scenario', '@sc:session.view-logs'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        {
          type: 'fixme',
          description: 'Cannot run: v2 returns an empty log body.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can rename a session',
    {
      tag: ['@scenario', '@sc:session.rename'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('rename');
      const renamed = `${name}-new`;
      const id = await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      const drawer = await openDrawer(page, id);
      await drawer.getByRole('button', { name: 'Edit' }).click();
      const input = drawer.getByRole('textbox', { name: 'Session Name' });
      await input.fill(renamed);
      await input.press('Enter');

      await expect(
        drawer.getByRole('heading', { name: renamed }),
      ).toBeVisible();
      await expect
        .poll(async () => (await sessionsNamed(name))[0].name)
        .toBe(renamed);
    },
  );

  test(
    'A user can stop their session and start it again',
    {
      tag: ['@scenario', '@sc:session.stop-start'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('stop');
      const id = await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      const drawer = await openDrawer(page, id);
      await drawer.getByRole('button', { name: 'Stop Session' }).click();
      await waitForState(name, 'STOPPED');
      await openDrawer(page, id);
      await expect(drawer).toContainText('STOPPED');

      await drawer.getByRole('button', { name: 'Start Session' }).click();
      await waitForState(name, 'RUNNING');
      await openDrawer(page, id);
      await expect(drawer).toContainText('RUNNING');
    },
  );

  test(
    'A user can change the tier of their pending session',
    {
      tag: ['@scenario', '@sc:session.change-priority'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('tier');
      await createSession(cleanup, name, { resources: NO_ROOM });
      await waitForState(name, 'PENDING');

      await openList(page);
      await rowOf(page, name).getByRole('button', { name: 'Settings' }).click();
      const dialog = page.getByRole('dialog', { name: 'Session Settings' });
      await dialog.getByRole('spinbutton', { name: 'Tier' }).fill('42');
      await dialog.getByRole('button', { name: 'Save' }).click();

      await expect(rowOf(page, name)).toContainText('42');
      expect((await sessionsNamed(name))[0].tier).toBe(42);
    },
  );

  test(
    'A user can see their running sessions in the session monitor',
    {
      tag: ['@scenario', '@sc:session.monitor'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      // The monitor is off until the account turns it on.
      await turnMonitorOn(cleanup);
      const name = uniqueName('monitor');
      await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      await navigateTo(page, 'project/default/dashboard');
      await page.getByTestId('button-session-monitor').click();

      const monitor = page.getByRole('dialog', { name: 'Session monitor' });
      await expect(monitor.getByRole('button', { name })).toBeVisible();
      // The status stands right after the name and resources of its session.
      await expect(monitor).toContainText(new RegExp(`${name}.{0,60}RUNNING`));
    },
  );

  test(
    'A user can terminate a session and find it in the finished list',
    {
      tag: ['@scenario', '@sc:session.terminate'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('terminate');
      await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      await openList(page);
      await rowOf(page, name)
        .getByRole('button', { name: 'Terminate Session' })
        .click();
      await page
        .getByRole('dialog', { name: 'Terminate Session' })
        .getByRole('button', { name: 'Terminate', exact: true })
        .click();

      await waitForState(name, 'TERMINATED');
      await openList(page, '?statusCategory=finished');
      await expect(rowOf(page, name)).toContainText('TERMINATED');
    },
  );

  test(
    'A user can force terminate a session that does not end',
    {
      tag: ['@scenario', '@sc:session.force-terminate'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const name = uniqueName('force');
      await createSession(cleanup, name);
      await waitForState(name, 'RUNNING');

      await openList(page);
      await rowOf(page, name)
        .getByRole('button', { name: 'Terminate Session' })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Terminate Session' });
      await dialog.getByRole('checkbox', { name: 'Force Terminate' }).check();
      await expect(dialog).toContainText('regardless of its current status');
      await dialog.getByRole('button', { name: 'Force Terminate' }).click();

      await waitForState(name, 'TERMINATED');
      await openList(page, '?statusCategory=finished');
      await expect(rowOf(page, name)).toContainText('TERMINATED');
    },
  );

  test(
    'A user can open an app such as a terminal or Jupyter from a session',
    {
      tag: ['@scenario', '@sc:session.launch-app'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const { domain } = requireAddress('A');
      // The addresses of an ended session are released about a minute later.
      test.setTimeout(6 * 60_000);
      const imageId = await jupyterImageId();
      test.skip(!imageId, 'needs a READY image with the app "jupyter"');
      const group = await gatewayGroupId(domain);
      test.skip(!group, `needs an ingress gateway group of ${domain}`);
      await loginAsAdmin(page, request);
      const name = uniqueName('apps');
      let id: string | undefined;
      // Registered first, so it runs after the session has ended.
      cleanup(async () => {
        if (!id) return;
        await expect.poll(() => addressesOf(id!), { timeout: 150_000 }).toBe(0);
      });
      id = await createSession(cleanup, name, {
        imageId,
        resources: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '536870912' },
        ],
        // The stack has no default group: an app without one does not start.
        ingressFrontends: ['jupyter', 'ttyd'].map((appName) => ({
          appName,
          ingressGatewayGroupId: group,
        })),
      });
      // backend.ai's stack smoke gives a session of this image 120 seconds.
      await waitForState(name, 'RUNNING', 120_000);
      const address = `^https://[a-z0-9-]+\\.${domain.replaceAll('.', '\\.')}`;

      const drawer = await openDrawer(page, id);
      await drawer.getByRole('button', { name: 'See App Dialog' }).click();
      const jupyter = await openedBy(
        page,
        page
          .getByRole('dialog', { name: 'App', exact: true })
          .getByRole('button', { name: 'Jupyter Notebook' }),
      );
      await expect(jupyter).toHaveURL(new RegExp(`${address}/tree`));
      // The gateway may not carry the new address yet: a user reloads.
      await expect(async () => {
        try {
          await expect(
            jupyter.getByRole('tab', { name: 'Running' }),
          ).toBeVisible({ timeout: 10_000 });
        } catch (error) {
          await jupyter.reload();
          throw error;
        }
      }).toPass({ timeout: 60_000 });

      // A fresh page: the notice of the first app lies over the drawer.
      const again = await openDrawer(page, id);
      const terminal = await openedBy(
        page,
        again.getByRole('button', { name: 'Execute Terminal App' }),
      );
      await expect(terminal).toHaveURL(new RegExp(`${address}/`));
      // The terminal is drawn on a canvas, so its socket is read, from a reload
      // on. ttyd sends a title and preferences whether or not a shell runs: only
      // output frames (type `0`) count, and the echo of the command does not
      // hold its result.
      await expect(async () => {
        let output = '';
        const watched = terminal
          .waitForEvent('websocket', { timeout: 10_000 })
          .then((socket) =>
            socket.on('framereceived', ({ payload }) => {
              const message = payload.toString();
              if (message.startsWith('0')) output += message.slice(1);
            }),
          );
        await Promise.all([watched, terminal.reload()]);
        // Typed once the shell has written its prompt.
        await expect.poll(() => output, { timeout: 10_000 }).not.toBe('');
        await terminal.locator('.xterm-screen').click();
        await terminal.keyboard.type('echo $((6*7*1000))\n');
        await expect.poll(() => output, { timeout: 10_000 }).toContain('42000');
      }).toPass({ timeout: 60_000 });
    },
  );

  test.fixme(
    'A user can open an app directly from a token address',
    {
      tag: ['@scenario', '@sc:session.launch-app-link'],
      annotation: [
        { type: 'route', description: '/applauncher' },
        {
          type: 'fixme',
          description:
            'Cannot run: The v2 server has no token login. The address signs in with POST /server/token-login, and internal/api/rest/auth/gen/auth.gen.go of the server has only /v2/auth/*.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open an app directly from an education address',
    {
      tag: ['@scenario', '@sc:session.launch-edu-app-link'],
      annotation: [
        { type: 'route', description: '/edu-applauncher' },
        {
          type: 'fixme',
          description: 'Cannot run: Apps cannot be opened on v2.',
        },
      ],
    },
    async () => {},
  );
});
