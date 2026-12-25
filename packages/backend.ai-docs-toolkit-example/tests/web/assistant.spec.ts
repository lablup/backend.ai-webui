import { test, expect, type Page, type Route } from "@playwright/test";
import fs from "node:fs";
import {
  buildAssistantButton,
  buildAssistantPanel,
} from "../../node_modules/backend.ai-docs-toolkit/dist/assistant.js";

const SITE = "http://docs.test";
const ENDPOINT = "http://127.0.0.1:9/ask";
const asset = (name: string) =>
  fs.readFileSync(
    new URL(
      `../../node_modules/backend.ai-docs-toolkit/templates/assets/${name}`,
      import.meta.url,
    ),
    "utf-8",
  );

interface Asked {
  body: Record<string, unknown>;
  headers: Record<string, string>;
}

/** A page with the panel, and an endpoint that answers with `respond`. */
async function open(
  page: Page,
  respond: (route: Route) => Promise<void> | void,
  timeoutSeconds = 60,
): Promise<Asked[]> {
  const asked: Asked[] = [];
  const config = {
    website: { assistant: { endpoint: ENDPOINT, timeoutSeconds } },
  } as never;
  const html = `<!doctype html><html lang="en"><head><title>Login</title><style>${asset("assistant.css")}</style></head>
<body>${buildAssistantButton(config, "en")}${buildAssistantPanel(config, "en")}<script>${asset("assistant.js")}</script></body></html>`;
  await page.route(`${SITE}/**`, (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
  );
  await page.route(ENDPOINT, async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      asked.push({
        body: request.postDataJSON(),
        headers: await request.allHeaders(),
      });
    }
    await respond(route);
  });
  await page.goto(`${SITE}/next/en/login.html?token=private#start`);
  return asked;
}

const cors = { "access-control-allow-origin": "*" };
const stream = (events: Array<[string, unknown]>) => (route: Route) =>
  route.fulfill({
    headers: { ...cors, "content-type": "text/event-stream; charset=utf-8" },
    body: events
      .map(
        ([name, data]) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`,
      )
      .join(""),
  });
const panel = (page: Page) =>
  page.getByRole("complementary", { name: "Ask about this manual" });
const field = (page: Page) => page.getByLabel("Your question");

test("sends the question, the page and the language, and shows the answer with its sources", async ({
  page,
}) => {
  const asked = await open(
    page,
    stream([
      ["delta", { text: "Open **Ses" }],
      ["delta", { text: "sions**.\n\n1. First\n2. Second" }],
      ["sources", { sources: [{ title: "Sessions", url: `${SITE}/s.html` }] }],
      ["done", {}],
    ]),
  );
  await page.keyboard.press("Control+i");
  await expect(field(page)).toBeFocused();
  await field(page).fill("How?");
  await field(page).press("Enter");

  await expect(panel(page).locator("strong")).toHaveText("Sessions");
  await expect(panel(page).locator(".assistant__answer li")).toHaveCount(2);
  await expect(
    panel(page).getByRole("link", { name: "Sessions" }),
  ).toHaveAttribute("href", `${SITE}/s.html`);
  await expect(page.getByRole("status")).toHaveText("The answer is complete.");
  expect(asked).toHaveLength(1);
  // The query string of the page stays on the page.
  expect(asked[0].body).toEqual({
    question: "How?",
    page: { url: `${SITE}/next/en/login.html#start`, title: "Login" },
    language: "en",
  });
  expect(asked[0].headers.referer).toBeUndefined();
  expect(asked[0].headers.cookie).toBeUndefined();
});

test("never turns an answer into markup or a script address", async ({
  page,
}) => {
  await open(
    page,
    stream([
      [
        "delta",
        {
          text: '<img src=x onerror="window.hit=1"> [a](javascript:window.hit=1) [b](data:text/html,x) [ok](https://example.com/)',
        },
      ],
      [
        "sources",
        {
          sources: [
            { title: "bad", url: "javascript:window.hit=1" },
            { title: "<b>good</b>", url: "https://example.com/doc" },
          ],
        },
      ],
      ["done", {}],
    ]),
  );
  await page.keyboard.press("Control+i");
  await field(page).fill("x");
  await field(page).press("Enter");
  await expect(panel(page).locator(".assistant__sources")).toBeVisible();
  await expect(panel(page).locator("img, b, script")).toHaveCount(0);
  const hrefs = await panel(page)
    .locator("a")
    .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs).toEqual(["https://example.com/", "https://example.com/doc"]);
  for (const link of await panel(page).locator("a").all()) {
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  expect(await page.evaluate(() => (window as never)["hit"])).toBeUndefined();
});

for (const [name, respond, message] of [
  [
    "a failure",
    (r: Route) => r.fulfill({ status: 500, headers: cors }),
    "could not be loaded",
  ],
  [
    "too many questions",
    (r: Route) => r.fulfill({ status: 429, headers: cors }),
    "Too many questions",
  ],
  [
    "an empty answer",
    (r: Route) => r.fulfill({ headers: cors, json: { answer: "" } }),
    "no answer to this question",
  ],
  [
    "an answer that was cut off",
    stream([["delta", { text: "Half" }]]),
    "ended before the answer was complete",
  ],
  [
    "a streamed answer over the limit",
    stream([
      ["delta", { text: "word ".repeat(9000) }],
      ["done", {}],
    ]),
    "too long",
  ],
  [
    "a whole answer over the limit",
    (r: Route) =>
      r.fulfill({ headers: cors, json: { answer: "word ".repeat(9000) } }),
    "too long",
  ],
  ["no connection", (r: Route) => r.abort(), "could not be loaded"],
] as const) {
  test(`says so on ${name}, and can ask again`, async ({ page }) => {
    const asked = await open(page, respond);
    await page.keyboard.press("Control+i");
    await field(page).fill("x");
    await field(page).press("Enter");
    await expect(panel(page).locator(".assistant__note")).toContainText(
      message,
    );
    const before = asked.length;
    await panel(page).getByRole("button", { name: "Try again" }).click();
    await expect.poll(() => asked.length).toBe(before + 1);
    await expect(panel(page).locator(".assistant__turn")).toHaveCount(1);
  });
}

test("stops on request and on a timeout", async ({ page }) => {
  await open(page, () => {}, 1);
  await page.keyboard.press("Control+i");
  await field(page).fill("x");
  await field(page).press("Enter");
  await panel(page).getByRole("button", { name: "Stop" }).click();
  await expect(panel(page).locator(".assistant__note")).toHaveText(
    "You stopped this answer.",
  );
  await field(page).fill("y");
  await field(page).press("Enter");
  await expect(panel(page).locator(".assistant__note").last()).toHaveText(
    "The answer took too long.",
  );
});

test("closes with Escape, returns the focus, and keeps the conversation until it is cleared", async ({
  page,
}) => {
  await open(page, (r) =>
    r.fulfill({ headers: cors, json: { answer: "Kept" } }),
  );
  const opener = page.getByRole("button", { name: "Ask AI" });
  await opener.click();
  await field(page).fill("x");
  await field(page).press("Enter");
  await expect(panel(page)).toContainText("Kept");
  await field(page).press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(opener).toHaveAttribute("aria-expanded", "false");

  await page.reload();
  await opener.click();
  await expect(panel(page)).toContainText("Kept");
  await panel(page).getByRole("button", { name: "Clear" }).click();
  await expect(panel(page).locator(".assistant__turn")).toHaveCount(0);
  await expect(field(page)).toBeFocused();
});
