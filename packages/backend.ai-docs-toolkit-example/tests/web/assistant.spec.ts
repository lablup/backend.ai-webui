import { test, expect, type Page, type Route } from "@playwright/test";
import fs from "node:fs";
import {
  buildAssistantButton,
  buildAssistantPanel,
} from "../../node_modules/backend.ai-docs-toolkit/dist/assistant.js";
import { buildSiteFooter } from "../../node_modules/backend.ai-docs-toolkit/dist/site-footer.js";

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
    headers: { ...cors, "content-type": "Text/Event-Stream; charset=utf-8" },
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

test("keeps the numbers of steps that something separates", async ({
  page,
}) => {
  const text =
    "1. Open\n\n2. Run\n```\ncmd\n```\n3. Check\n   - detail\n4. Close";
  await open(
    page,
    stream([
      ["delta", { text }],
      ["done", {}],
    ]),
  );
  await page.getByRole("button", { name: "Ask AI" }).click();
  await field(page).fill("How?");
  await field(page).press("Enter");
  const lists = panel(page).locator(".assistant__answer ol");
  await expect(lists).toHaveCount(4);
  expect(
    await lists.evaluateAll((all) =>
      all.map((list) => (list as HTMLOListElement).start),
    ),
  ).toEqual([1, 2, 3, 4]);
});

test("does not send the Enter that accepts a composition", async ({ page }) => {
  const asked = await open(page, stream([["done", {}]]));
  await page.getByRole("button", { name: "Ask AI" }).click();
  await field(page).fill("にほん");
  // What Safari sends: the composition has ended, and only keyCode tells.
  await field(page).dispatchEvent("keydown", {
    key: "Enter",
    keyCode: 229,
    isComposing: false,
    bubbles: true,
    cancelable: true,
  });
  await expect(field(page)).toHaveValue("にほん");
  expect(asked).toHaveLength(0);
});

test("opens with the labelled key, wherever the layout has it", async ({
  page,
}) => {
  await open(page, stream([["done", {}]]));
  /* Returns true when the page leaves the key to the browser. */
  const press = (key: string, code: string) =>
    page.evaluate(
      (init) =>
        document.body.dispatchEvent(
          new KeyboardEvent("keydown", {
            ...init,
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
          }),
        ),
      { key, code },
    );
  // Ctrl+C on a Dvorak layout is the key that a QWERTY layout names I.
  expect(await press("c", "KeyI")).toBe(true);
  await expect(panel(page)).toBeHidden();
  expect(await press("i", "KeyG")).toBe(false);
  await expect(panel(page)).toBeVisible();
  expect(await press("ㅑ", "KeyI")).toBe(false);
  await expect(panel(page)).toBeHidden();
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

test("closes with Escape after a click on its texts or on Try again", async ({
  page,
}) => {
  await open(page, (r) => r.fulfill({ headers: cors, status: 500 }));
  const opener = page.getByRole("button", { name: "Ask AI" });
  await opener.click();
  await panel(page).getByText("Answers are written by AI").click();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();

  await opener.click();
  await field(page).fill("x");
  await field(page).press("Enter");
  await panel(page).getByRole("button", { name: "Try again" }).click();
  await expect(
    panel(page).getByRole("button", { name: "Try again" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
});

test("draws an answer in small pieces once per frame, not once per piece", async ({
  page,
}) => {
  await open(page, stream([]));
  await page.evaluate(() => {
    const encoder = new TextEncoder();
    const event = (name: string, data: unknown) =>
      encoder.encode(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`);
    window.fetch = async () => {
      let sent = 0;
      const body = new ReadableStream({
        pull(controller) {
          if (sent++ < 500) controller.enqueue(event("delta", { text: "a " }));
          else controller.enqueue(event("done", {}));
        },
      });
      return new Response(body, {
        headers: { "content-type": "text/event-stream" },
      });
    };
    const counter = { draws: 0 };
    Object.assign(window, { counter });
    new MutationObserver((records) => {
      const isDraw = (r: MutationRecord) =>
        (r.target as Element).className === "assistant__answer";
      if (records.some(isDraw)) counter.draws++;
    }).observe(document.body, { childList: true, subtree: true });
  });
  await page.getByRole("button", { name: "Ask AI" }).click();
  await field(page).fill("x");
  await field(page).press("Enter");
  await expect(page.getByRole("status")).toHaveText("The answer is complete.");
  await expect(panel(page).locator(".assistant__answer")).toHaveText(
    "a ".repeat(500).trim(),
  );
  const draws = await page.evaluate(
    () => (window as unknown as { counter: { draws: number } }).counter.draws,
  );
  expect(draws).toBeLessThan(100);
});

for (const [name, status, event] of [
  ["a broken event", 200, "event: delta\ndata: {broken\n\n"],
  ["the end of the answer", 200, "event: done\ndata: {}\n\n"],
  ["an error", 500, "event: delta\ndata: {}\n\n"],
] as const) {
  test(`closes a connection that the server keeps open after ${name}`, async ({
    page,
  }) => {
    await open(page, stream([]));
    await page.evaluate(
      ([code, text]) => {
        window.fetch = async (_url, init) => {
          Object.assign(window, { signal: init?.signal });
          const body = new ReadableStream({
            start: (c) => c.enqueue(new TextEncoder().encode(text)),
          });
          return new Response(body, {
            status: code,
            headers: { "content-type": "text/event-stream" },
          });
        };
      },
      [status, event] as const,
    );
    await page.getByRole("button", { name: "Ask AI" }).click();
    await field(page).fill("x");
    await field(page).press("Enter");
    await expect(
      panel(page).getByRole("button", { name: "Try again" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as unknown as { signal: AbortSignal }).signal.aborted,
      ),
    ).toBe(true);
  });
}

/** Adds the panel and a footer of four groups to a page of the built example. */
async function addPanel(page: Page, path: string) {
  await page.goto(path);
  const config = {
    website: {
      assistant: { endpoint: ENDPOINT },
      footer: {
        groups: ["One", "Two", "Three", "Four"].map((title) => ({
          title,
          links: [{ label: "Link", link: "https://example.com/" }],
        })),
      },
    },
  } as never;
  await page.addStyleTag({
    content: asset("assistant.css") + asset("site-footer.css"),
  });
  await page.evaluate(
    (html) => {
      document
        .querySelector(".bai-topbar__actions")!
        .insertAdjacentHTML("beforebegin", html.button);
      document
        .querySelector(".doc-page")!
        .insertAdjacentHTML("afterend", html.footer + html.panel);
    },
    {
      button: buildAssistantButton(config, "en"),
      panel: buildAssistantPanel(config, "en"),
      footer: buildSiteFooter(config, "en", "features", () => "", "Lablup"),
    },
  );
  await page.addScriptTag({ content: asset("assistant.js") });
}

const layout = (page: Page) =>
  page.evaluate(() => {
    const boxes = (selector: string) =>
      [...document.querySelectorAll(selector)]
        .map((node) => node.getBoundingClientRect())
        .filter((box) => box.width > 0)
        .map((box) => ({ left: box.left, right: box.right }));
    return {
      sidebar: boxes(".doc-sidebar")[0],
      main: boxes(".doc-main")[0],
      toc: boxes(".doc-toc")[0],
      groups: boxes(".site-footer__group"),
      header: boxes(".bai-topbar__brand, .bai-topbar__actions"),
      panel: boxes(".assistant")[0],
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });

test.describe("beside the page", () => {
  for (const path of ["/0.1/en/features.html", "/0.1/en/index.html"]) {
    test(`opens without moving ${path}`, async ({ page }) => {
      await addPanel(page, path);
      for (const width of [
        1181, 1280, 1440, 1551, 1680, 1859, 1860, 1920, 2560,
      ]) {
        await page.setViewportSize({ width, height: 900 });
        const closed = await layout(page);
        await page.keyboard.press("Control+i");
        const open = await layout(page);
        const at = `${width}px`;
        expect(open.sidebar, at).toEqual(closed.sidebar);
        expect(open.header, at).toEqual(closed.header);
        expect(open.main.left, at).toBeCloseTo(closed.main.left, 1);
        const columns = closed.groups.map((group) => Math.round(group.left));
        for (const group of open.groups) {
          expect(columns, at).toContain(Math.round(group.left));
        }
        const edges = [open.main, open.toc, ...open.groups].filter(Boolean);
        for (const { right } of edges) {
          expect(right, at).toBeLessThanOrEqual(open.panel.left + 0.5);
        }
        // The page contents stay while the text column keeps 680px beside them.
        expect(Boolean(open.toc), at).toBe(
          Boolean(closed.toc) && width >= 1860,
        );
        if (open.toc) {
          expect(open.main.right - open.main.left, at).toBeGreaterThan(680);
        }
        // The free margin holds the whole panel, so no line wraps differently.
        if (width === 2560) expect(open.main, at).toEqual(closed.main);
        expect(open.overflow, at).toBe(0);
        await page.keyboard.press("Escape");
        expect(await layout(page), at).toEqual(closed);
      }
    });
  }

  test("covers the page below 1181px, as before", async ({ page }) => {
    await addPanel(page, "/0.1/en/features.html");
    await page.setViewportSize({ width: 1180, height: 900 });
    const closed = await layout(page);
    await page.keyboard.press("Control+i");
    const open = await layout(page);
    expect({ ...open, panel: undefined }).toEqual(closed);
  });

  test("keeps the reader at the same place when the text wraps again", async ({
    page,
  }) => {
    await addPanel(page, "/0.1/en/features.html");
    await page.setViewportSize({ width: 1280, height: 500 });
    // Long paragraphs above the heading get more lines in a narrower column.
    await page.evaluate(() => {
      const heading = [...document.querySelectorAll(".doc-main h2")].at(-1)!;
      for (let i = 0; i < 12; i++) {
        const text = document.createElement("p");
        text.textContent = "Words that fill the line. ".repeat(20);
        heading.before(text);
      }
      document.body.style.paddingBottom = "900px";
      window.scrollTo(0, heading.getBoundingClientRect().top - 200);
    });
    const top = () =>
      page.evaluate(
        () =>
          [...document.querySelectorAll(".doc-main h2")]
            .at(-1)!
            .getBoundingClientRect().top,
      );
    const height = () =>
      page.evaluate(() => document.querySelector(".doc-main")!.scrollHeight);
    const [before, tall] = [await top(), await height()];
    await page.keyboard.press("Control+i");
    expect(await height()).toBeGreaterThan(tall + 100);
    // One wrapped line of the paragraph at the top edge is as far as it may go.
    expect(Math.abs((await top()) - before)).toBeLessThan(60);
    await page.keyboard.press("Escape");
    expect(Math.abs((await top()) - before)).toBeLessThan(2);
  });
});
