// Scenario tests of the AI agent feature (rules: e2e/README.md).
// Agents live in the browser's storage, not on the server: a change is checked
// after a reload. The experimental switch is an account setting, so every test
// signs in as an account of its own that it removes afterwards.
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsCreatedAccount, navigateTo } from '../../utils/test-util';
import {
  type APIRequestContext,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/ai-agent',
};

const PASSWORD = 'E2e-scenario-Pass-1!';
const ENDPOINT_URL = 'http://127.0.0.1:9/v1';

type Account = { email: string; password: string };
type Agent = { id: string; name: string; description: string };
type Stored = {
  agents: Array<{ id: string; name: string; description?: string }>;
  endpoints: Record<string, { endpoint_url?: string }>;
};

const AGENTS_KEY = 'backendaiwebui.settings.user.extra_ai_agents';
const ENDPOINTS_KEY = 'backendaiwebui.settings.user.agent_endpoints';

const unique = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** An account with AI agents switched on. */
async function createAccount(
  cleanup: (remove: () => Promise<unknown>) => void,
): Promise<Account> {
  const { myUser, myProjects } = await apiGql<{
    myUser: { domainId: string };
    myProjects: { items: { entityId: string; name: string }[] };
  }>(`{ myUser { domainId } myProjects { items { entityId name } } }`);
  const name = `e2e-scn-ai-${unique()}`;
  const account = { email: `${name}@example.com`, password: PASSWORD };
  const { createUser } = await apiGql<{ createUser: { entityId: string } }>(
    `mutation ($input: CreateUserInput!) {
       createUser(input: $input) { entityId }
     }`,
    {
      input: {
        domainId: myUser.domainId,
        email: account.email,
        username: name,
        password: PASSWORD,
        projectIds: [
          myProjects.items.find((p) => p.name === 'default')?.entityId,
        ],
      },
    },
  );
  const id = createUser.entityId;
  cleanup(async () => {
    await apiGql(`mutation ($id: UUID!) { deleteUser(id: $id) { entityId } }`, {
      id,
    });
    await apiGql(`mutation ($id: UUID!) { purgeUser(id: $id) { entityId } }`, {
      id,
    });
  });
  await apiGql(
    `mutation ($input: CreateAppConfigFragmentInput!) {
       createAppConfigFragment(input: $input) { entityId }
     }`,
    {
      input: {
        scope: { userId: id },
        name: 'userConfig',
        settings: { settings: { experimental_ai_agents: true } },
      },
    },
    account,
  );
  return account;
}

/** Saves an agent in the browser before the app first loads. */
async function saveAgent(page: Page, agent: Agent) {
  const now = new Date().toISOString();
  const profile = {
    ...agent,
    icon: '🤖',
    systemPrompt: 'You answer scenario tests.',
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
  const binding = { endpoint: ENDPOINT_URL, endpoint_url: ENDPOINT_URL };
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of entries) {
        if (localStorage.getItem(key) === null) {
          localStorage.setItem(key, value);
        }
      }
    },
    [
      [AGENTS_KEY, JSON.stringify([profile])],
      [ENDPOINTS_KEY, JSON.stringify({ [agent.id]: binding })],
    ],
  );
}

/** What the browser keeps of the user's own agents. */
async function storedAgents(page: Page): Promise<Stored> {
  return page.evaluate(
    ([agents, endpoints]) => ({
      agents: JSON.parse(localStorage.getItem(agents) ?? '[]'),
      endpoints: JSON.parse(localStorage.getItem(endpoints) ?? '{}'),
    }),
    [AGENTS_KEY, ENDPOINTS_KEY] as const,
  );
}

async function openAgents(
  page: Page,
  request: APIRequestContext,
  account: Account,
) {
  await loginAsCreatedAccount(page, request, account.email, account.password);
  await navigateTo(page, 'project/default/ai-agent');
  // A new account's first load reads its settings before the page shows.
  await expect(
    page.getByRole('button', { name: 'Add', exact: true }),
  ).toBeVisible({ timeout: 30_000 });
}

const agentCard = (page: Page, name: string): Locator =>
  page.locator('.agent-card').filter({
    has: page.getByText(name, { exact: true }),
  });

async function openCardMenu(page: Page, name: string, item: string) {
  const card = agentCard(page, name);
  await card.hover();
  await card.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('menuitem', { name: item }).click();
}

const newAgent = (): Agent => {
  const id = unique();
  return {
    id,
    name: `e2e-scn-agent-${id}`,
    description: 'Saved for a scenario test',
  };
};

test.describe('AI agent scenarios', { tag: ['@ai-agent'] }, () => {
  test(
    'A user can create an AI agent',
    { tag: ['@scenario', '@sc:ai-agent.create'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const account = await createAccount(cleanup);
      await openAgents(page, request, account);
      const { name, description } = newAgent();

      await page.getByRole('button', { name: 'Add', exact: true }).click();
      const dialog = page.getByRole('dialog', { name: 'Create AI Agent' });
      await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
      await dialog
        .getByRole('textbox', { name: 'Description' })
        .fill(description);
      await dialog
        .getByRole('textbox', { name: 'System Prompt' })
        .fill('You answer scenario tests.');
      await dialog
        .getByRole('textbox', { name: 'Endpoint URL' })
        .fill(ENDPOINT_URL);
      await dialog.getByRole('button', { name: 'Create' }).click();

      await expect(dialog).toBeHidden();
      await page.reload();
      await expect(agentCard(page, name)).toContainText(description, {
        timeout: 30_000,
      });
      const { agents, endpoints } = await storedAgents(page);
      expect(agents.map((a) => [a.name, a.description])).toEqual([
        [name, description],
      ]);
      expect(endpoints[agents[0].id]?.endpoint_url).toBe(ENDPOINT_URL);
    },
  );

  test(
    'A user can edit an AI agent',
    { tag: ['@scenario', '@sc:ai-agent.edit'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const agent = newAgent();
      const account = await createAccount(cleanup);
      await saveAgent(page, agent);
      await openAgents(page, request, account);
      const name = `${agent.name}-renamed`;
      const description = 'Edited by a scenario test';

      await openCardMenu(page, agent.name, 'Edit');
      const dialog = page.getByRole('dialog', { name: 'Edit AI Agent' });
      await expect(dialog.getByRole('textbox', { name: 'Name' })).toHaveValue(
        agent.name,
      );
      await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
      await dialog
        .getByRole('textbox', { name: 'Description' })
        .fill(description);
      await dialog.getByRole('button', { name: 'Save' }).click();

      await expect(dialog).toBeHidden();
      await page.reload();
      await expect(agentCard(page, name)).toContainText(description, {
        timeout: 30_000,
      });
      await expect(agentCard(page, agent.name)).toHaveCount(0);
      expect((await storedAgents(page)).agents.map((a) => a.id)).toEqual([
        agent.id,
      ]);
    },
  );

  test(
    'A user can delete an AI agent',
    { tag: ['@scenario', '@sc:ai-agent.delete'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      const agent = newAgent();
      const account = await createAccount(cleanup);
      await saveAgent(page, agent);
      await openAgents(page, request, account);

      await openCardMenu(page, agent.name, 'Delete Agent');
      const dialog = page.getByRole('dialog', { name: 'Delete this agent?' });
      await dialog.getByRole('textbox').fill(agent.name);
      await dialog.getByRole('button', { name: 'Delete' }).click();

      await expect(agentCard(page, agent.name)).toHaveCount(0);
      await page.reload();
      // A built-in agent shows that the list has loaded.
      await expect(agentCard(page, 'Code Reviewer')).toBeVisible({
        timeout: 30_000,
      });
      await expect(agentCard(page, agent.name)).toHaveCount(0);
      const { agents, endpoints } = await storedAgents(page);
      expect(agents).toEqual([]);
      expect(endpoints[agent.id]).toBeUndefined();
    },
  );

  test(
    'A user can open a chat with an AI agent',
    {
      tag: ['@scenario', '@sc:ai-agent.open-chat'],
      annotation: [
        ROUTE,
        { type: 'route', description: '/project/:projectName/chat' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const agent = newAgent();
      const account = await createAccount(cleanup);
      await saveAgent(page, agent);
      await openAgents(page, request, account);

      await agentCard(page, agent.name).click();

      await expect(page).toHaveURL(
        new RegExp(`/project/default/chat.*agentId=${agent.id}`),
      );
      await expect(page.getByText(agent.name).first()).toBeVisible();
    },
  );
});
