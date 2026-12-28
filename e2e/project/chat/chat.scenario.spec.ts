// Scenario tests of the Chat feature (rules: e2e/README.md).
// The stack serves no model, so the OpenAI-compatible API the page calls is
// mocked (`@mock`). Chat history is the browser's own, new in every test.
import { selectRevisionModalOption } from '../../utils/deployment-fixtures';
import { test } from '../../utils/scenario-api';
import {
  createDeployment,
  createModelFolder,
  findDeployment,
} from '../../utils/scenario-deployment';
import { loginAsAdmin, loginAsUser, navigateTo } from '../../utils/test-util';
import {
  type APIRequestContext,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';

const ROUTE = { type: 'route', description: '/project/:projectName/chat' };

// A page's first load can take longer than an assertion waits.
const PAGE_LOAD = { timeout: 30_000 };
// A replica takes a while to start.
const REPLICA_START = { timeout: 90_000 };

const MODEL_HOST = 'http://e2e-model.invalid';
const MODELS = ['e2e-model-a', 'e2e-model-b'];

type ContentPart = {
  type: string;
  text?: string;
  image_url?: { url: string };
};
type Completion = {
  model: string;
  messages: { role: string; content: string | ContentPart[] }[];
  temperature?: number;
  max_tokens?: number;
};

const textOf = (content: string | ContentPart[]) =>
  typeof content === 'string'
    ? content
    : content.map((part) => part.text ?? '').join('');

const lastUserText = ({ messages }: Completion) =>
  textOf(messages.filter((m) => m.role === 'user').at(-1)!.content);

const answerTo = (model: string, question: string) =>
  `${model} answers: ${question}`;

const streamOf = (model: string, content: string) =>
  [
    { delta: { role: 'assistant', content }, finish_reason: null },
    { delta: {}, finish_reason: 'stop' },
  ]
    .map(
      (choice) =>
        `data: ${JSON.stringify({
          id: 'chatcmpl-e2e',
          object: 'chat.completion.chunk',
          created: 0,
          model,
          choices: [{ index: 0, ...choice }],
        })}\n\n`,
    )
    .join('') + 'data: [DONE]\n\n';

/** Stands in for the model server; returns the completion requests it got. */
async function mockModelServer(page: Page) {
  const requests: Completion[] = [];
  const headers = { 'Access-Control-Allow-Origin': '*' };
  await page.route(`${MODEL_HOST}/v1/models`, (route) =>
    route.fulfill({
      headers,
      json: { data: MODELS.map((id) => ({ id, object: 'model' })) },
    }),
  );
  await page.route(`${MODEL_HOST}/v1/chat/completions`, async (route) => {
    const body: Completion = route.request().postDataJSON();
    requests.push(body);
    await route.fulfill({
      headers,
      contentType: 'text/event-stream',
      body: streamOf(body.model, answerTo(body.model, lastUserText(body))),
    });
  });
  return requests;
}

/** The model a chat pane answers with, as its selector shows it. */
const modelSelect = (scope: Page | Locator, model: string) =>
  scope.getByRole('button', { name: `Select Model ${model}` });

const composer = (scope: Page | Locator) =>
  scope.getByRole('textbox', { name: 'Type your message here...' });

const messages = (scope: Page | Locator) =>
  scope.getByTestId('chat-message-list');

async function send(scope: Page | Locator, text: string) {
  await composer(scope).fill(text);
  await composer(scope).press('Enter');
}

/** Connects the chat to an OpenAI-compatible address of the user's own. */
async function connectCustomEndpoint(page: Page, baseURL: string) {
  await page
    .getByRole('combobox', { name: 'Deployment', exact: true })
    .click(PAGE_LOAD);
  await page
    .getByRole('button', { name: 'Connect a custom deployment…' })
    .click();
  await page.getByRole('textbox', { name: 'Base URL' }).fill(baseURL);
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
}

/** The chat page of the everyday user, connected to the mocked model server. */
async function openCustomChat(page: Page, request: APIRequestContext) {
  await loginAsUser(page, request);
  const requests = await mockModelServer(page);
  await navigateTo(
    page,
    `project/default/chat?baseURL=${encodeURIComponent(`${MODEL_HOST}/v1`)}`,
  );
  await expect(modelSelect(page, MODELS[0])).toBeVisible(PAGE_LOAD);
  return requests;
}

/** Sends a message and waits for the model's answer to it. */
async function converse(page: Page, text: string) {
  await send(page, text);
  await expect(messages(page)).toContainText(
    answerTo(MODELS[0], text),
    PAGE_LOAD,
  );
}

const historyPanel = (page: Page) =>
  page.getByRole('complementary', { name: 'History' });

async function openHistory(page: Page) {
  await page.getByRole('button', { name: 'History' }).click();
  await expect(historyPanel(page)).toBeVisible();
  return historyPanel(page);
}

async function renameChat(page: Page, title: string) {
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Chat title' });
  await input.fill(title);
  await input.press('Enter');
  await expect(
    page.getByRole('heading', { name: title, exact: true }),
  ).toBeVisible();
}

test.describe('Chat scenarios', { tag: ['@chat'] }, () => {
  test(
    'A user can pick a deployment, send a message and get an answer',
    {
      tag: ['@scenario', '@sc:chat.send', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const folder = await createModelFolder(cleanup);
      const deployment = await createDeployment(cleanup, {
        folderId: folder.id,
        replicas: 1,
      });
      await expect
        .poll(
          async () =>
            (await findDeployment(deployment.name))?.replicas.items.map(
              (replica) => `${replica.state} ${replica.traffic}`,
            ),
          REPLICA_START,
        )
        .toContain('RUNNING ACTIVE');
      const requests = await mockModelServer(page);
      // The stack issues no deployment address, so the mocked model server's
      // address is put into the server's answer about the deployment.
      await page.route('**/admin/gql', async (route) => {
        if (!route.request().postData()?.includes('query ChatCardQuery(')) {
          return route.fallback();
        }
        // The server refuses a write request it cannot tell is same-origin,
        // and the re-sent request loses what told it so.
        const response = await route.fetch({
          headers: {
            ...route.request().headers(),
            'sec-fetch-site': 'same-origin',
          },
        });
        const json = await response.json();
        if (json.data?.deployment) {
          json.data.deployment.url = `${MODEL_HOST}/`;
        }
        await route.fulfill({ response, json });
      });

      await navigateTo(page, 'project/default/chat');
      await selectRevisionModalOption(page, 'Deployment', deployment.name);
      await expect(modelSelect(page, MODELS[0])).toBeVisible(PAGE_LOAD);
      await converse(page, 'Which deployment is this?');

      expect(requests).toHaveLength(1);
      expect(requests[0].model).toBe(MODELS[0]);
      expect(lastUserText(requests[0])).toBe('Which deployment is this?');
    },
  );

  test(
    'A user can send a message with a file attached',
    {
      tag: ['@scenario', '@sc:chat.attach-file', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      const requests = await openCustomChat(page, request);
      // A one-pixel PNG.
      const png =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

      const chooser = page.waitForEvent('filechooser');
      await page.getByRole('button', { name: 'Attachments' }).click();
      await (
        await chooser
      ).setFiles({
        name: 'e2e-dot.png',
        mimeType: 'image/png',
        buffer: Buffer.from(png, 'base64'),
      });
      await expect(
        page.getByRole('img', { name: 'e2e-dot.png' }),
      ).toBeVisible();
      await converse(page, 'What is in this picture?');

      await expect(
        messages(page).getByRole('img', { name: 'e2e-dot.png' }),
      ).toBeVisible();
      expect(requests).toHaveLength(1);
      expect(requests[0].messages.at(-1)!.content).toEqual([
        { type: 'text', text: 'What is in this picture?' },
        {
          type: 'image_url',
          image_url: { url: `data:image/png;base64,${png}` },
        },
      ]);
    },
  );

  test(
    'A user can send one input to several chats and compare the answers',
    {
      tag: ['@scenario', '@sc:chat.compare', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      const requests = await openCustomChat(page, request);
      const panes = page
        .locator('.astryx-card:not(:has(.astryx-card))')
        .filter({ has: composer(page) });
      await page.getByRole('button', { name: 'Add comparison chat' }).click();
      await expect(panes).toHaveCount(2);
      const added = panes.last();
      await modelSelect(added, MODELS[0]).click();
      await page.getByRole('option', { name: MODELS[1], exact: true }).click();
      await expect(modelSelect(added, MODELS[1])).toBeVisible();

      await send(panes.first(), 'Compare yourselves.');

      await expect(messages(panes.first())).toContainText(
        answerTo(MODELS[0], 'Compare yourselves.'),
        PAGE_LOAD,
      );
      await expect(messages(added)).toContainText(
        answerTo(MODELS[1], 'Compare yourselves.'),
        PAGE_LOAD,
      );
      expect(requests.map((r) => [r.model, lastUserText(r)]).sort()).toEqual(
        MODELS.map((model) => [model, 'Compare yourselves.']),
      );
    },
  );

  test(
    'A user can change the model parameters and send a message',
    {
      tag: ['@scenario', '@sc:chat.edit-parameters', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      const requests = await openCustomChat(page, request);
      await page.getByRole('button', { name: 'Parameters' }).click();
      await page.getByRole('switch', { name: 'Parameters' }).click();
      // The number boxes are named alike; each sits under its own label.
      const numberOf = (label: string) =>
        page
          .locator('form div')
          .filter({ has: page.getByText(label, { exact: true }) })
          .filter({ has: page.getByRole('spinbutton') })
          .last()
          .getByRole('spinbutton');
      await numberOf('Temperature').fill('0.2');
      await numberOf('Max Tokens').fill('128');
      await numberOf('Max Tokens').press('Tab');
      await page.keyboard.press('Escape');
      await converse(page, 'Answer briefly.');

      expect(requests).toHaveLength(1);
      expect(requests[0].temperature).toBe(0.2);
      expect(requests[0].max_tokens).toBe(128);
    },
  );

  test(
    'A user can reopen a past chat',
    {
      tag: ['@scenario', '@sc:chat.open-history', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await openCustomChat(page, request);
      await converse(page, 'Remember the blue door.');
      await renameChat(page, 'e2e blue door');
      await page.getByRole('button', { name: 'New Chat' }).click();
      await expect(page.getByText('Remember the blue door.')).not.toBeVisible();

      await (await openHistory(page)).getByText('e2e blue door').click();

      await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}/);
      await expect(messages(page)).toContainText(
        answerTo(MODELS[0], 'Remember the blue door.'),
        PAGE_LOAD,
      );
    },
  );

  test(
    'A user can rename a chat',
    {
      tag: ['@scenario', '@sc:chat.rename', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await openCustomChat(page, request);
      await converse(page, 'Name this chat.');

      await renameChat(page, 'e2e renamed chat');

      await page.reload();
      const panel = await openHistory(page);
      await panel.getByText('e2e renamed chat').click();
      await expect(
        page.getByRole('heading', { name: 'e2e renamed chat', exact: true }),
      ).toBeVisible(PAGE_LOAD);
      await expect(messages(page)).toContainText('Name this chat.');
    },
  );

  test(
    'A user can delete a chat history',
    {
      tag: ['@scenario', '@sc:chat.delete', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await openCustomChat(page, request);
      await converse(page, 'The first chat.');
      await renameChat(page, 'e2e kept chat');
      // A new chat starts on the default deployment, not on the custom one.
      await page.getByRole('button', { name: 'New Chat' }).click();
      await expect(page.getByText('The first chat.')).not.toBeVisible();
      await connectCustomEndpoint(page, `${MODEL_HOST}/v1`);
      await expect(modelSelect(page, MODELS[0])).toBeVisible(PAGE_LOAD);
      await converse(page, 'The second chat.');
      await renameChat(page, 'e2e dropped chat');

      const panel = await openHistory(page);
      await panel
        .getByRole('row')
        .filter({ hasText: 'e2e dropped chat' })
        .getByRole('button', { name: 'Delete Chat' })
        .click();

      await expect(panel.getByText('e2e dropped chat')).toHaveCount(0);
      await expect(panel.getByText('e2e kept chat')).toBeVisible();
      await page.reload();
      await openHistory(page);
      await expect(historyPanel(page).getByText('e2e kept chat')).toBeVisible();
      await expect(
        historyPanel(page).getByText('e2e dropped chat'),
      ).toHaveCount(0);
    },
  );

  test(
    'A user sees why a connection failed',
    {
      tag: ['@scenario', '@sc:chat.connection-error'],
      annotation: ROUTE,
    },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      await navigateTo(page, 'project/default/chat');
      // A reserved top-level domain: the name never resolves.
      await connectCustomEndpoint(page, 'http://e2e-unreachable.invalid/v1');

      const alert = page.getByRole('alert');
      await expect(alert).toContainText(
        'Could not reach the endpoint.',
        PAGE_LOAD,
      );
      await expect(alert).toContainText('Check the address and your network.');
    },
  );
});
