/** Top-level sections, checked on the files a build writes. */
import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import { generateWebsite } from "./website-generator.js";

const PAGES = [
  "start/install.md",
  "start/first-run.md",
  "ops/deploy.md",
  "ops/runbooks/index.md",
  "ops/runbooks/backlog.md",
  "ops/backup.md",
  "release-notes.md",
];

const SECTIONS = `
    - section: Get started
      items:
        - path: start/install.md
        - path: start/first-run.md
    - section: Operations & care
      items:
        - path: ops/deploy.md
        - category: Runbooks
          path: ops/runbooks/index.md
          items:
            - path: ops/runbooks/backlog.md
        - path: ops/backup.md
    - section: Release notes
      items:
        - path: release-notes.md
`;

const roots: string[] = [];
const warnings: string[] = [];

async function build(
  navigation: string,
  home = false,
  strict = true,
): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-sections-"));
  roots.push(root);
  const write = (rel: string, content: string) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("package.json", '{"name":"fixture","version":"1.2.3"}');
  write(
    "docs-toolkit.config.yaml",
    "title: Fixture\ncompany: Fixture Inc.\nversionSource: ./package.json\nwebsite:\n  pageUrls: folder\n",
  );
  write(
    "src/book.config.yaml",
    `title: Fixture\nlanguages: [en]\nnavigation:\n  en:${navigation}`,
  );
  for (const page of home ? [...PAGES, "index.md"] : PAGES) {
    const name = page.replace(/\.md$/, "").split("/").at(-1);
    write(`src/en/${page}`, `# The ${name} page\n\nText.\n`);
  }
  await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
    lang: "all",
    strict,
  });
  return path.join(root, "dist", "web");
}

const between = (html: string, open: RegExp, close: string): string => {
  const start = html.search(open);
  return start === -1 ? "" : html.slice(start, html.indexOf(close, start));
};
const tabs = (html: string) =>
  between(html, /<nav class="bai-sections"/, "</nav>");
const sidebar = (html: string) =>
  between(html, /<nav class="doc-sidebar-groups"/, "</nav>");
const links = (html: string) =>
  [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(
    ([, href, text]) => `${text.replace(/<[^>]+>/g, "").trim()} ${href}`,
  );

before(() => {
  for (const method of ["log", "warn", "error"] as const) {
    mock.method(console, method, (...args: unknown[]) => {
      if (method === "warn") warnings.push(args.join(" "));
    });
  }
});
after(() => {
  mock.restoreAll();
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

describe("a site with sections", () => {
  let web: string;
  const read = (rel: string) => fs.readFileSync(path.join(web, rel), "utf-8");
  before(async () => {
    web = await build(SECTIONS);
  });

  it("links every section to its first page and marks the current one", () => {
    const deploy = tabs(read("en/ops/deploy/index.html"));
    assert.deepEqual(links(deploy), [
      "Get started ../../start/install/",
      "Operations &amp; care ../../ops/deploy/",
      "Release notes ../../release-notes/",
    ]);
    assert.equal(deploy.match(/aria-current="page"/g)?.length, 1);
    const backup = tabs(read("en/ops/backup/index.html"));
    assert.match(backup, /href="..\/..\/ops\/deploy\/" aria-current="true"/);
  });

  it("lists only the pages of the current section, in the written order", () => {
    assert.deepEqual(links(sidebar(read("en/ops/backup/index.html"))), [
      "The deploy page ../../ops/deploy/",
      "Runbooks ../../ops/runbooks/",
      "The backlog page ../../ops/runbooks/backlog/",
      "The backup page ../../ops/backup/",
    ]);
  });

  it("offers the sections in the narrow-screen menu", () => {
    const menu = between(
      read("en/ops/backup/index.html"),
      /<details class="doc-sidebar-sections"/,
      "</details>",
    );
    assert.equal(links(menu).length, 3);
    assert.match(menu, /__current">Operations &amp; care</);
  });

  it("puts section and category in the breadcrumb", () => {
    const crumbs = (page: string) =>
      links(between(read(page), /<nav class="breadcrumb"/, "</nav>"));
    assert.deepEqual(crumbs("en/ops/runbooks/backlog/index.html").slice(1), [
      "Operations &amp; care ../../../ops/deploy/",
      "Runbooks ../../../ops/runbooks/",
    ]);
  });

  it("names the section when the next page is in another one", () => {
    assert.match(
      read("en/ops/backup/index.html"),
      /sublabel">Next &middot; Release notes</,
    );
    assert.ok(
      !/sublabel">Next &middot;/.test(read("en/ops/deploy/index.html")),
    );
  });

  it("shows a card per section on the generated home page", () => {
    const html = read("en/index.html");
    assert.equal(html.match(/class="home-card"/g)?.length, 3);
    assert.equal(links(sidebar(html)).length, 3);
  });

  it("titles llms.txt by section, with loose pages in one list", () => {
    const text = read("en/llms.txt");
    assert.deepEqual(text.match(/^## .*/gm), [
      "## Get started",
      "## Operations & care",
      "## Operations & care: Runbooks",
      "## Release notes",
    ]);
    assert.match(
      text,
      /## Operations & care\n\n- .*ops\/deploy\.md.*\n- .*ops\/backup\.md/,
    );
  });

  it("names the section of a page in the search index", () => {
    const { documents } = JSON.parse(read("en/search-index.json"));
    const deploy = documents.find((d: { url: string }) =>
      d.url.endsWith("ops/deploy/"),
    );
    assert.equal(deploy.path, "Operations & care");
  });

  it("links the section styles", () => {
    assert.match(
      read("en/ops/deploy/index.html"),
      /href="\.\.\/\.\.\/\.\.\/assets\/sections\.[^"]+\.css"/,
    );
  });
});

it("uses a root index.md of a section as the home page", async () => {
  const web = await build(
    `${SECTIONS}    - section: Home\n      items:\n        - path: index.md\n`,
    true,
  );
  const html = fs.readFileSync(path.join(web, "en/index.html"), "utf-8");
  assert.match(tabs(html), /href="\.\/" aria-current="page">Home</);
  assert.ok(!html.includes("home-card"));
});

it("drops entries that are not sections, with a warning", async () => {
  warnings.length = 0;
  const web = await build(
    `${SECTIONS}    - path: stray.md\n    - section: Release notes\n      items: [{ path: release-notes.md }]\n    - section: Empty\n      items: []\n`,
  );
  const html = fs.readFileSync(path.join(web, "en/index.html"), "utf-8");
  assert.equal(links(tabs(html)).length, 3);
  assert.equal(
    warnings.filter((w) => w.includes("book.config.yaml")).length,
    3,
  );
});

it("adds nothing to a site without sections", async () => {
  const web = await build(
    "\n    - category: All\n      items:\n        - path: ops/deploy.md\n        - path: ops/backup.md\n",
  );
  const html = fs.readFileSync(
    path.join(web, "en/ops/deploy/index.html"),
    "utf-8",
  );
  assert.ok(!/bai-sections|data-sections|doc-sidebar-sections/.test(html));
  assert.ok(
    !fs
      .readdirSync(path.join(web, "assets"))
      .some((f) => f.startsWith("sections")),
  );
});

it("keeps the category in the breadcrumb of a site without sections", async () => {
  const web = await build(
    "\n    - category: The backup page\n      items:\n        - path: ops/backup.md\n",
  );
  assert.match(
    fs.readFileSync(path.join(web, "en/ops/backup/index.html"), "utf-8"),
    /breadcrumb__item--category">The backup page</,
  );
});

it("keeps a page in the first section that lists it, with a warning", async () => {
  warnings.length = 0;
  const web = await build(`
    - section: Guide
      items: [{ path: start/install.md }, { path: ops/deploy.md }]
    - section: Reference
      items: [{ path: ops/deploy.md }, { path: ops/backup.md }]
`);
  const html = fs.readFileSync(
    path.join(web, "en/ops/deploy/index.html"),
    "utf-8",
  );
  assert.equal(tabs(html).match(/aria-current/g)?.length, 1);
  assert.match(tabs(html), /href="\.\.\/\.\.\/ops\/backup\/">Reference</);
  assert.ok(warnings.some((w) => w.includes('already in section "Guide"')));
});

it("does not link a category to a page of another section", async () => {
  const web = await build(`
    - section: Guide
      items: [{ path: start/install.md }]
    - section: Operations
      items:
        - category: Runbooks
          path: start/install.md
          items: [{ path: ops/runbooks/backlog.md }]
`);
  const html = fs.readFileSync(
    path.join(web, "en/ops/runbooks/backlog/index.html"),
    "utf-8",
  );
  assert.match(html, /<span class="doc-sidebar-group__label">Runbooks</);
});

it("links the right pages when a listed page has no file", async () => {
  const web = await build(
    SECTIONS.replace("start/install.md", "start/missing.md"),
    false,
    false,
  );
  const html = fs.readFileSync(
    path.join(web, "en/ops/runbooks/backlog/index.html"),
    "utf-8",
  );
  const list = sidebar(html);
  assert.match(
    list,
    /class="doc-sidebar-group__label" href="\.\.\/\.\.\/\.\.\/ops\/runbooks\/">Runbooks</,
  );
  assert.match(
    list,
    /href="\.\.\/\.\.\/\.\.\/ops\/runbooks\/backlog\/" class="active" aria-current="page">/,
  );
  assert.match(list, /href="\.\.\/\.\.\/\.\.\/ops\/backup\/">/);
});

it("styles a category name with a page on a site without sections", async () => {
  const web = await build(`
    - category: Runbooks
      path: ops/runbooks/index.md
      items: [{ path: ops/runbooks/backlog.md }]
`);
  const html = fs.readFileSync(
    path.join(web, "en/ops/runbooks/index.html"),
    "utf-8",
  );
  assert.match(html, /assets\/sections\.[^"]+\.css"/);
  assert.match(sidebar(html), />1\. The backlog page</);
  assert.equal(tabs(html), "");
});
