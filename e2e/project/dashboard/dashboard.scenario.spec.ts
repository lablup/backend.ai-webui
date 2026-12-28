// Scenario tests of the Dashboard feature (rules: e2e/README.md).
import {
  createAccount,
  signIn,
  uniqueName,
  type Cleanup,
  type ScenarioAccount,
} from '../../utils/scenario-account';
import { apiGql, gql, test } from '../../utils/scenario-api';
import {
  navigateTo,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, type APIRequestContext, type Page } from '@playwright/test';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};
const START_ROUTE = {
  type: 'route',
  description: '/project/:projectName/session/start',
};
const DASHBOARD = 'project/default/dashboard';

/** The `userConfig` document the signed-in account has stored on the server. */
async function readUserConfig(
  page: Page,
  { userId }: ScenarioAccount,
): Promise<Record<string, any>> {
  const { scopedAppConfigFragments } = await gql<{
    scopedAppConfigFragments: {
      items: { name: string; settings: unknown }[];
    };
  }>(
    page,
    `query ($scope: AppConfigFragmentScope!) {
       scopedAppConfigFragments(scope: $scope, limit: 100) {
         items { name settings }
       }
     }`,
    { scope: { userId } },
  );
  const settings = scopedAppConfigFragments.items.find(
    (item) => item.name === 'userConfig',
  )?.settings;
  return (typeof settings === 'string' ? JSON.parse(settings) : settings) ?? {};
}

/**
 * An image the `default` resource group can run: ready, of its agent's
 * architecture, and not one another scenario registers (named `e2e-…`).
 */
async function serverImage(): Promise<{ entityId: string; name: string }> {
  const { adminAgents } = await apiGql<{
    adminAgents: {
      items: { architecture: string; resourceGroup: { name: string } }[];
    };
  }>(
    `{ adminAgents(limit: 100) { items { architecture resourceGroup { name } } } }`,
  );
  const { architecture } = adminAgents.items.find(
    (agent) => agent.resourceGroup.name === 'default',
  )!;
  const { adminImages } = await apiGql<{
    adminImages: { items: { entityId: string; name: string }[] };
  }>(
    `query ($architecture: String!) {
       adminImages(
         filter: {
           architecture: { equals: $architecture }
           state: { equals: READY }
           NOT: [{ name: { startsWith: "e2e-" } }]
         }
         limit: 1
       ) { items { entityId name } }
     }`,
    { architecture },
  );
  return adminImages.items[0];
}

/**
 * Creates a session as the signed-in (superadmin) account, registers its
 * termination and waits until it runs.
 */
async function createRunningSession(
  page: Page,
  cleanup: Cleanup,
  { projectId }: ScenarioAccount,
): Promise<{ id: string; name: string }> {
  const image = await serverImage();
  const name = uniqueName('session');
  const { createSession } = await gql<{
    createSession: { entityId: string };
  }>(
    page,
    `mutation ($input: CreateSessionInput!) {
       createSession(input: $input) { entityId }
     }`,
    {
      input: {
        projectId,
        imageId: image.entityId,
        name,
        sessionType: 'INTERACTIVE',
        resources: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '268435456' },
        ],
      },
    },
  );
  const id = createSession.entityId;
  cleanup(async () => {
    await apiGql(
      `mutation ($id: UUID!) {
         terminateSession(id: $id, force: true) { entityId }
       }`,
      { id },
    );
    // The account cannot be purged while its session still holds resources.
    await expectState(id, 'TERMINATED');
  });
  await expectState(id, 'RUNNING');
  return { id, name };
}

const expectState = (id: string, state: string) =>
  expect
    .poll(
      async () =>
        (
          await apiGql<{ session: { state: string } }>(
            `query ($id: UUID!) { session(id: $id) { state } }`,
            { id },
          )
        ).session.state,
      { timeout: 45_000 },
    )
    .toBe(state);

/** A new account on its dashboard. Sessions need a superadmin. */
async function openDashboard(
  page: Page,
  request: APIRequestContext,
  cleanup: Cleanup,
  role?: 'SUPERADMIN',
): Promise<ScenarioAccount> {
  const account = await createAccount(cleanup, { role });
  await signIn(page, request, account);
  await navigateTo(page, DASHBOARD);
  // The first board after a sign-in loads the app and every card.
  await expect(card(page, 'mySession')).toBeVisible({ timeout: 30_000 });
  return account;
}

const card = (page: Page, id: string) =>
  page.locator(`[data-board-item-id="${id}"]`);

const sider = (page: Page) => page.locator('.dashboard-edit-sider');

const editToggle = (page: Page) => page.getByTestId('dashboard-edit-toggle');

/** The dashboard the account has stored on the server, as text. */
const storedDashboard = async (page: Page, account: ScenarioAccount) =>
  JSON.stringify(
    (await readUserConfig(page, account)).dashboard?.project ?? null,
  );

/** Adds a custom panel (a session table) with `title` from the edit sider. */
async function addPanel(page: Page, title: string) {
  await editToggle(page).click();
  await sider(page).getByRole('button', { name: 'Add', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add panel' });
  await dialog.getByRole('textbox', { name: 'Title' }).fill(title);
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog).toBeHidden();
}

const panel = (page: Page, title: string) =>
  page
    .locator('[data-board-item-id]')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });

test.describe('Dashboard scenarios', { tag: ['@dashboard'] }, () => {
  test(
    'A user can view their resource usage and session summary',
    { tag: ['@scenario', '@sc:dashboard.view'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup, 'SUPERADMIN');
      const session = await createRunningSession(page, cleanup, account);
      await page.reload();

      // A reload boots the whole app again.
      await expect(card(page, 'mySession')).toContainText(/Running\s*1/, {
        timeout: 30_000,
      });
      await expect(card(page, 'myRecentSessions')).toContainText(session.name);
      await expect(card(page, 'myTotalResource')).toContainText(
        /CPU\s*1\s*Core/,
      );
    },
  );

  test(
    'A user can remove, add and reset dashboard panels',
    { tag: ['@scenario', '@sc:dashboard.edit-panels'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      await expect(card(page, 'resourcePresets')).toHaveCount(0);

      await editToggle(page).click();
      await sider(page)
        .getByRole('checkbox', { name: 'My Sessions', exact: true })
        .uncheck();
      await expect(card(page, 'mySession')).toHaveCount(0);
      await sider(page)
        .getByRole('checkbox', { name: 'Resource Presets', exact: true })
        .check();
      await expect(card(page, 'resourcePresets')).toBeVisible();
      await expect
        .poll(() => storedDashboard(page, account))
        .toContain('"key":"resourcePresets"');

      await page.reload();
      // A reload boots the whole app again.
      await expect(card(page, 'resourcePresets')).toBeVisible({
        timeout: 30_000,
      });
      await expect(card(page, 'mySession')).toHaveCount(0);

      await editToggle(page).click();
      await page.getByTestId('dashboard-reset-layout').click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(card(page, 'mySession')).toBeVisible();
      await expect(card(page, 'resourcePresets')).toHaveCount(0);
      await expect
        .poll(() => storedDashboard(page, account))
        .not.toContain('"key":"resourcePresets"');
    },
  );

  test(
    'A user can add a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.create-custom-panel'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      const title = uniqueName('panel');

      await addPanel(page, title);
      await expect(panel(page, title)).toBeVisible();
      await expect.poll(() => storedDashboard(page, account)).toContain(title);

      await page.reload();
      // A reload boots the whole app again.
      await expect(panel(page, title)).toBeVisible({ timeout: 30_000 });
    },
  );

  test(
    'A user can edit a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.edit-custom-panel'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      const title = uniqueName('panel');
      const renamed = uniqueName('renamed');
      await addPanel(page, title);
      await expect.poll(() => storedDashboard(page, account)).toContain(title);

      await sider(page)
        .getByTestId('dashboard-custom-panels')
        .getByRole('button', { name: 'Edit', exact: true })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Edit panel' });
      await dialog.getByRole('textbox', { name: 'Title' }).fill(renamed);
      await dialog.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(dialog).toBeHidden();

      await expect(panel(page, renamed)).toBeVisible();
      await expect(panel(page, title)).toHaveCount(0);
      await expect
        .poll(() => storedDashboard(page, account))
        .toContain(renamed);
      expect(await storedDashboard(page, account)).not.toContain(title);
    },
  );

  test(
    'A user can delete a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.delete-custom-panel'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      const title = uniqueName('panel');
      await addPanel(page, title);
      await expect.poll(() => storedDashboard(page, account)).toContain(title);

      await sider(page)
        .getByTestId('dashboard-custom-panels')
        .getByRole('button', { name: 'Delete', exact: true })
        .click();
      await page.getByRole('button', { name: 'Confirm' }).click();

      await expect(panel(page, title)).toHaveCount(0);
      await expect
        .poll(() => storedDashboard(page, account))
        .not.toContain(title);
    },
  );

  test(
    'A user can change the auto refresh interval and the period',
    { tag: ['@scenario', '@sc:dashboard.change-refresh'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      let requests = 0;
      page.on('request', (sent) => {
        if (sent.postData()?.includes('query SessionStatusPanelQuery('))
          requests += 1;
      });

      await page
        .getByTestId('dashboard-filter-bar')
        .getByRole('button', { name: /auto/i })
        .click();
      await page
        .getByRole('menuitemradio', { name: '5 s', exact: true })
        .click();
      await expect
        .poll(() => storedDashboard(page, account))
        .toContain('"refresh":"5s"');
      // Two more reads of a card without a click.
      const before = requests;
      await expect
        .poll(() => requests, { timeout: 20_000 })
        .toBeGreaterThan(before + 1);

      const activity = card(page, 'myActivity');
      await activity.scrollIntoViewIfNeeded();
      // The list is read from the start of the picked range.
      const week = 7 * 24 * 60 * 60_000;
      const asked = page.waitForRequest((sent) => {
        if (!sent.postData()?.includes('query AuditLogPanelScopedListQuery('))
          return false;
        const { filter } = sent.postDataJSON().variables;
        const after = filter.AND.find((c: any) => c.createdAt?.after);
        return (
          Math.abs(Date.parse(after.createdAt.after) - (Date.now() - week)) <
          10 * 60_000
        );
      });
      await activity.getByRole('button', { name: /Last 24 hours/ }).click();
      await page
        .getByRole('button', { name: 'Last 7 days', exact: true })
        .click();
      await asked;
      await expect(
        activity.getByRole('button', { name: /Last 7 days/ }),
      ).toBeVisible();
    },
  );

  test(
    'A user can go from a panel to the session list and a session detail',
    {
      tag: ['@scenario', '@sc:dashboard.open-detail'],
      annotation: [
        ROUTE,
        { type: 'route', description: '/project/:projectName/session' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup, 'SUPERADMIN');
      const session = await createRunningSession(page, cleanup, account);
      await page.reload();

      await card(page, 'mySession')
        .getByRole('button', { name: 'View in Sessions' })
        .click();
      await expect(page).toHaveURL(/\/session\?.*statusCategory=running/);
      await expect(
        page.getByRole('row').filter({ hasText: session.name }),
      ).toBeVisible();

      await navigateTo(page, DASHBOARD);
      await card(page, 'myRecentSessions')
        .getByText(session.name, { exact: true })
        .click();
      const detail = page.getByRole('dialog', { name: /Session Info/ });
      await expect(detail).toContainText(session.name);
      await expect(detail).toContainText(session.id);
    },
  );

  test(
    'A user can open session, folder and deployment creation from the start cards',
    {
      tag: ['@scenario', '@sc:dashboard.open-start-cards'],
      annotation: [ROUTE, START_ROUTE],
    },
    async ({ page, request, cleanup }) => {
      await openDashboard(page, request, cleanup);

      await card(page, 'start.session')
        .getByRole('button', { name: 'Start Session' })
        .click();
      await expect(page).toHaveURL(/\/project\/default\/session\/start/);
      await expect(
        page.getByRole('heading', { name: 'Session Type' }),
      ).toBeVisible();

      await navigateTo(page, DASHBOARD);
      await card(page, 'start.folder')
        .getByRole('button', { name: 'Create Folder' })
        .click();
      const folder = page.getByRole('dialog', {
        name: 'Create a new storage folder',
      });
      await expect(
        folder.getByRole('textbox', { name: 'Folder name' }),
      ).toBeVisible();
      await folder.getByRole('button', { name: 'Cancel' }).click();
      await expect(folder).toBeHidden();

      await card(page, 'start.deployment')
        .getByRole('button', { name: 'Create Deployment' })
        .click();
      const deployment = page.getByRole('dialog', {
        name: 'Create Deployment',
      });
      await expect(deployment).toBeVisible();
      await deployment.getByRole('button', { name: 'Cancel' }).click();
      await expect(deployment).toBeHidden();
    },
  );

  test(
    'A user can import a notebook, GitHub or GitLab repository by its address',
    {
      tag: ['@scenario', '@sc:dashboard.import-repository', '@mock'],
      annotation: [ROUTE, START_ROUTE],
    },
    async ({ page, request, cleanup }) => {
      // Only a superadmin may launch the test server's image.
      const account = await createAccount(cleanup, { role: 'SUPERADMIN' });
      const image = await serverImage();
      await signIn(page, request, account);

      // The import needs GitHub, and its sessions download from outside: the
      // repository answer and the session creation are mocked, so nothing
      // leaves the test server. The folders are made for real.
      await page.route(
        (url) =>
          ![webuiEndpoint, webServerEndpoint].some(
            (endpoint) => new URL(endpoint).hostname === url.hostname,
          ),
        (route) => route.abort(),
      );
      await page.route('https://api.github.com/repos/**', (route) =>
        route.fulfill({
          status: 200,
          headers: { 'access-control-allow-origin': '*' },
          json: { default_branch: 'main' },
        }),
      );
      const created: any[] = [];
      await page.route('**/api/admin/gql', async (route) => {
        const body = route.request().postDataJSON();
        // The configured import image is not on the test server: its lookup
        // asks for the server's own image instead.
        if (body?.query?.includes('query useStartSessionImageIdQuery')) {
          body.variables.filter = {
            name: { equals: image.name },
          };
          return route.continue({ postData: JSON.stringify(body) });
        }
        if (!body?.query?.includes('mutation useStartSessionCreateMutation'))
          return route.continue();
        created.push(body.variables.input);
        await route.fulfill({
          json: { errors: [{ message: 'e2e: session creation is mocked' }] },
        });
      });
      const repo = uniqueName('repo');
      const folderNames = [repo, `${repo}-lab`];
      const foldersNamed = async (name: string) =>
        (
          await apiGql<{ adminVFolders: { items: { entityId: string }[] } }>(
            `query ($name: String!) {
               adminVFolders(filter: { name: { equals: $name } }) {
                 items { entityId }
               }
             }`,
            { name },
          )
        ).adminVFolders.items;
      cleanup(async () => {
        for (const name of folderNames) {
          for (const { entityId } of await foldersNamed(name)) {
            const id = { id: entityId };
            await apiGql(
              `mutation ($id: UUID!) { deleteVFolder(id: $id) { entityId } }`,
              id,
            );
            await apiGql(
              `mutation ($id: UUID!) { purgeVFolder(id: $id) { entityId } }`,
              id,
            );
          }
        }
      });

      await navigateTo(page, DASHBOARD);
      await card(page, 'start.url')
        .getByRole('button', { name: 'Start Now' })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Start From URL' });
      /** The mocked launch is refused; its message opens over the dialog. */
      const dismissRefusal = async () => {
        const refusal = page.getByRole('dialog', {
          name: 'Cannot start the session',
        });
        await refusal.getByRole('button', { name: 'OK' }).click();
        await expect(refusal).toBeHidden();
      };
      const tab = (name: RegExp) =>
        dialog.getByRole('button', { name }).click();

      await tab(/Import Notebook/);
      await dialog
        .getByRole('textbox', { name: 'Notebook URL' })
        .fill('https://github.com/e2e/repo/blob/main/note.ipynb');
      await dialog.getByRole('button', { name: 'Import & Run' }).click();
      await expect.poll(() => created.length).toBe(1);
      await dismissRefusal();
      expect(created[0].bootstrapScript).toContain(
        'curl -O https://raw.githubusercontent.com/e2e/repo/main/note.ipynb',
      );

      await tab(/Import GitHub Repository/);
      await dialog
        .getByRole('textbox', { name: 'GitHub URL' })
        .fill(`https://github.com/e2e/${repo}`);
      await dialog.getByRole('button', { name: 'Get To Folder' }).click();
      await expect.poll(() => created.length).toBe(2);
      await dismissRefusal();
      expect(created[1].batch.startupCommand).toContain(
        `https://codeload.github.com/e2e/${repo}/zip/main`,
      );
      await expect.poll(() => foldersNamed(repo)).toHaveLength(1);

      await tab(/Import GitLab Repository/);
      await dialog
        .getByRole('textbox', { name: 'GitLab URL' })
        .fill(`https://gitlab.com/e2e/${repo}-lab`);
      await dialog.getByRole('button', { name: 'Get To Folder' }).click();
      await expect.poll(() => created.length).toBe(3);
      expect(created[2].batch.startupCommand).toContain(
        `https://gitlab.com/e2e/${repo}-lab/-/archive/master/${repo}-lab-master.zip`,
      );
      await expect.poll(() => foldersNamed(`${repo}-lab`)).toHaveLength(1);
    },
  );

  test(
    'A user can turn on the Hugging Face import tab and open it',
    {
      tag: ['@scenario', '@sc:dashboard.enable-huggingface'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await openDashboard(page, request, cleanup);
      const startFromURL = page.getByRole('dialog', { name: 'Start From URL' });
      const huggingFaceTab = startFromURL.getByRole('button', {
        name: /Import Hugging Face Model/,
      });
      const openStartFromURL = () =>
        card(page, 'start.url')
          .getByRole('button', { name: 'Start Now' })
          .click();

      await openStartFromURL();
      await expect(
        startFromURL.getByRole('button', { name: /Import Notebook/ }),
      ).toBeVisible();
      await expect(huggingFaceTab).toHaveCount(0);
      await startFromURL.getByRole('button', { name: 'Close' }).click();

      await page.getByTestId('user-dropdown-button').click();
      await page.getByRole('menuitem', { name: 'Preferences' }).click();
      const settings = page.getByTestId('user-settings-modal');
      await settings
        .getByTestId('items-experimental-import-from-huggingface')
        .getByRole('checkbox')
        .check();
      await settings
        .getByRole('button', { name: 'Close', exact: true })
        .click();
      await expect
        .poll(async () => (await readUserConfig(page, account)).settings)
        .toMatchObject({ experimental_import_from_huggingface: true });

      await openStartFromURL();
      await huggingFaceTab.click();
      await expect(
        startFromURL.getByRole('textbox', {
          name: 'Hugging Face Model URL or ID',
        }),
      ).toBeVisible();
    },
  );
});
