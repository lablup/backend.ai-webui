import { test, expect, type Page } from "@playwright/test";

// A plain-http host name that is not localhost, so the page is not a secure
// context and has no navigator.clipboard.
const PLAIN_HTTP_HOST = "docs.test";
test.use({
  launchOptions: {
    args: [`--host-resolver-rules=MAP ${PLAIN_HTTP_HOST} 127.0.0.1`],
  },
});

const PAGE = "/0.1/ko/features.html";
const HEADING = "코드 블록";
const COPIED = "복사됨!";

const headingOf = (page: Page) =>
  page.locator("h2", { hasText: HEADING }).first();
const linkOf = (page: Page) => headingOf(page).locator("a.hash-link");
const statusOf = (page: Page) => page.locator(".doc-heading-copied");

/** Record every text handed to navigator.clipboard.writeText. */
async function recordWrites(page: Page, outcome: "resolve" | "reject") {
  await page.addInitScript((result) => {
    const writes: string[] = [];
    Object.assign(window, { __writes: writes });
    navigator.clipboard.writeText = (text: string) => {
      writes.push(text);
      return result === "resolve"
        ? Promise.resolve()
        : Promise.reject(new Error("denied"));
    };
  }, outcome);
}
const writesOf = (page: Page) =>
  page.evaluate(() => (window as unknown as { __writes: string[] }).__writes);

test("a click on # jumps to the heading and copies its address without the query", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${PAGE}?from=search`);
  const before = await headingOf(page).boundingBox();
  await headingOf(page).hover();
  await linkOf(page).click();

  await expect(statusOf(page)).toHaveText(COPIED);
  await expect(linkOf(page)).toHaveCSS("opacity", "1");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const { origin, pathname, hash, search } = new URL(page.url());
  expect(hash).toMatch(/^#features-%[0-9A-F]{2}/);
  expect(search).toBe("?from=search");
  expect(copied).toBe(`${origin}${pathname}${hash}`);

  const after = await headingOf(page).boundingBox();
  expect([after?.width, after?.height]).toEqual([
    before?.width,
    before?.height,
  ]);
  await expect(headingOf(page)).toHaveText(`${HEADING}#`);
  await expect(statusOf(page)).toBeEmpty();

  await page.goto("about:blank");
  await page.goto(copied);
  await expect(headingOf(page)).toBeInViewport();
});

test("the label sits beside the #, clear of the heading text", async ({
  page,
}) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await linkOf(page).click();
  await expect(statusOf(page)).toHaveText(COPIED);
  const link = (await linkOf(page).boundingBox())!;
  const label = (await statusOf(page).boundingBox())!;
  expect(label.x).toBeGreaterThanOrEqual(link.x + link.width);
  const middle = (box: { y: number; height: number }) => box.y + box.height / 2;
  expect(Math.abs(middle(label) - middle(link))).toBeLessThan(2);
});

test("the page title and its label stay clear of the sticky topbar", async ({
  page,
}) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await page.locator("h1 > a.hash-link").click();
  await expect(statusOf(page)).toHaveText(COPIED);
  const topbar = (await page.locator(".bai-topbar").boundingBox())!;
  const label = (await statusOf(page).boundingBox())!;
  expect(label.y).toBeGreaterThanOrEqual(topbar.y + topbar.height);
});

test("the label stays inside a narrow viewport", async ({ page }) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await page.setViewportSize({ width: 500, height: 800 });
  // Push the "#" to the right edge of the text column.
  const link = (await linkOf(page).boundingBox())!;
  const heading = (await headingOf(page).boundingBox())!;
  const room = heading.x + heading.width - link.x - link.width;
  await headingOf(page).evaluate(
    (el, width) => {
      el.style.paddingLeft = `${width}px`;
    },
    Math.floor(room) - 1,
  );
  await linkOf(page).click();
  await expect(statusOf(page)).toHaveText(COPIED);
  const label = (await statusOf(page).boundingBox())!;
  const linkNow = (await linkOf(page).boundingBox())!;
  expect(label.x + label.width).toBeLessThanOrEqual(500);
  expect(label.y + label.height).toBeLessThanOrEqual(linkNow.y + 1);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(500);
});

test("a hidden label does not widen the page when the window narrows", async ({
  page,
}) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await headingOf(page).evaluate((el) => {
    el.style.paddingLeft = "400px";
  });
  await linkOf(page).click();
  await expect(statusOf(page)).toHaveText(COPIED);
  await expect(statusOf(page)).toBeEmpty();
  await headingOf(page).evaluate((el) => el.removeAttribute("style"));
  await page.setViewportSize({ width: 500, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(500);
});

test("Tab shows the # and Enter copies like a click", async ({ page }) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await linkOf(page).evaluate((el) => {
    const links = [...document.querySelectorAll<HTMLElement>("a, button")];
    links[links.indexOf(el as HTMLElement) - 1].focus();
  });
  await page.keyboard.press("Tab");
  await expect(linkOf(page)).toBeFocused();
  await expect(linkOf(page)).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(statusOf(page)).toHaveText(COPIED);
  expect(await writesOf(page)).toEqual([page.url()]);
  expect(new URL(page.url()).hash).not.toBe("");
});

test("clicks with a modifier key and middle clicks copy nothing", async ({
  page,
}) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  // Keep the browser from opening tabs, windows or downloads for them. The
  // page's own listener runs first, so this does not hide them from it.
  await page.evaluate(() => {
    window.addEventListener("click", (e) => e.preventDefault());
    window.addEventListener("auxclick", (e) => e.preventDefault());
  });
  for (const key of ["Meta", "Control", "Shift", "Alt"] as const) {
    await linkOf(page).dispatchEvent("click", {
      button: 0,
      [{
        Meta: "metaKey",
        Control: "ctrlKey",
        Shift: "shiftKey",
        Alt: "altKey",
      }[key]]: true,
    });
  }
  await linkOf(page).click({ button: "middle" });
  await page.waitForTimeout(200);
  expect(await writesOf(page)).toEqual([]);
  await expect(statusOf(page)).toBeEmpty();
});

test("a refused copy still jumps and shows nothing", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await recordWrites(page, "reject");
  await page.goto(PAGE);
  await linkOf(page).click();
  await expect(page).toHaveURL(/#features-/);
  await page.waitForTimeout(200);
  expect(await writesOf(page)).toHaveLength(1);
  await expect(statusOf(page)).toBeEmpty();
  expect(errors).toEqual([]);
});

test("repeated presses are each announced", async ({ page }) => {
  await recordWrites(page, "resolve");
  await page.goto(PAGE);
  await statusOf(page).evaluate((el) => {
    const texts: string[] = [];
    Object.assign(window, { __texts: texts });
    new MutationObserver(() => texts.push(el.textContent ?? "")).observe(el, {
      childList: true,
    });
  });
  for (let i = 0; i < 2; i++) {
    await linkOf(page).click();
    await expect(statusOf(page)).toHaveText(COPIED);
    await page.waitForTimeout(100);
  }
  await expect(statusOf(page)).toBeEmpty();
  expect(
    await page.evaluate(
      () => (window as unknown as { __texts: string[] }).__texts,
    ),
  ).toEqual([COPIED, "", COPIED, ""]);
});

test("copies on a plain-http site and gives the focus back to the link", async ({
  page,
  baseURL,
}) => {
  await page.goto(`http://${PLAIN_HTTP_HOST}:${new URL(baseURL!).port}${PAGE}`);
  expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
  await page.evaluate(() => {
    document.addEventListener("copy", () => {
      const field = document.activeElement as HTMLTextAreaElement;
      Object.assign(window, { __copied: field.value });
    });
    // Runs after the page's own click listener, before the browser's jump.
    window.addEventListener("click", () => {
      Object.assign(window, { __focused: document.activeElement?.className });
    });
  });
  await linkOf(page).focus();
  await page.keyboard.press("Enter");
  await expect(statusOf(page)).toHaveText(COPIED);
  const seen = await page.evaluate(() => {
    const w = window as unknown as { __copied: string; __focused: string };
    return [w.__copied, w.__focused];
  });
  expect(seen).toEqual([page.url(), "hash-link"]);
});
