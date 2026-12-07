import { expect, unique } from "e2e";
import {
  ASSISTANT_SWITCH_STORAGE_KEY,
  assistantConnection,
  test,
} from "../../utils/webui-assistant";

// The test server has no chat endpoint, so the custom endpoint's `/models`
// probe is answered here, as e2e/project/settings/webui-assistant.spec.ts does.
const MOCK_BASE_URL = "https://e2e-webui-assistant.example.com/v1";
const MOCK_MODEL = "e2e-agent-mock-model";
// The e2e-agent model can take over a minute per call.
const ACT_TIMEOUT = 300_000;

test(
  "the user turns on the WebUI Assistant, connects it to a deployment and asks a question",
  {
    session: "user",
    tags: ["draft"],
    skip: "draft: needs a running chat-model deployment the user can reach; the test server has none and the Playwright original mocks no deployment or chat reply",
  },
  async ({ app, agent }) => {
    await app.open("/start");
    await agent.act("Open User Settings from the user menu in the header");
    await agent.act('Under "Experimental features", turn on "WebUI Assistant"');
    await agent.act("Close User Settings");
    await agent.act('Press the "Open WebUI Assistant" button in the header');
    await agent.act(
      'In the "Connect WebUI Assistant" dialog, choose a running deployment in the "Deployment" field',
    );
    await agent.act(
      'If a "Token" field appears for a private deployment, choose one of its tokens',
    );
    await agent.act('Press "Connect"');
    await agent.act('Ask "How do I mount a folder to a session?" and send it');
  },
);

test(
  "the user connects the WebUI Assistant to a custom OpenAI-compatible endpoint",
  { session: "user", timeout: 1_500_000 },
  async ({ app, agent, screen, browser, assistantConnectionRestore }) => {
    const corsHeaders = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "authorization, content-type",
      "access-control-allow-methods": "GET, OPTIONS",
    };
    await browser.route(`${MOCK_BASE_URL}/models`, async (route) => {
      if (route.request.method === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          object: "list",
          data: [{ id: MOCK_MODEL, object: "model", owned_by: "e2e" }],
        },
      });
    });
    // The switch is device-local, so this fresh browser starts with it off.
    await browser.addInitScript((key: string) => {
      window.localStorage.setItem(key, "true");
    }, ASSISTANT_SWITCH_STORAGE_KEY);

    await app.open("/start");
    const openButton = screen.getByRole("button", "Open WebUI Assistant");
    await expect(openButton).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(() => assistantConnection(browser), { timeout: 30_000 })
      .not.toBeUndefined();
    await assistantConnectionRestore.snapshot();

    await agent.act(
      'Press the "Open WebUI Assistant" button in the header once and leave the "Connect WebUI Assistant" dialog it opens open',
      { timeout: ACT_TIMEOUT },
    );
    const modal = screen.getByRole("dialog", "Connect WebUI Assistant");
    await expect(modal).toBeVisible({ timeout: 15_000 });

    await agent.act(
      'In the "Connect WebUI Assistant" dialog, switch to "Custom endpoint"',
      { timeout: ACT_TIMEOUT },
    );
    await expect(modal.getByRole("radio", "Custom endpoint")).toBeChecked();
    await expect(modal.getByRole("textbox", "Base URL")).toBeVisible();

    await agent.act('Enter {url} in "Base URL" and {key} in "API key"', {
      params: { url: MOCK_BASE_URL, key: unique("e2e-agent-mock-key") },
      timeout: ACT_TIMEOUT,
    });
    await expect(modal.getByRole("textbox", "Base URL")).toHaveValue(
      MOCK_BASE_URL,
    );

    await agent.act('Press "Connect" in the "Connect WebUI Assistant" dialog', {
      timeout: ACT_TIMEOUT,
    });
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await expect(
      screen
        .getByRole("status")
        .filter({ hasText: "The WebUI Assistant is connected." })
        .first(),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      screen.getByRole("textbox", "Ask a question about WebUI"),
    ).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(() => assistantConnection(browser), { timeout: 30_000 })
      .toMatchObject({ baseURL: MOCK_BASE_URL, hasApiKey: true });
  },
);
