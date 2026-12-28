/** Welcome page, third level, footer and question panel, checked on the files a build writes. */
import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadBookConfig } from "./book-config.js";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import { ASSISTANT_ENDPOINT_ENV, resolveAssistant } from "./assistant.js";
import { generateWebsite } from "./website-generator.js";

const PAGES = ["start.md", "folders.md", "share.md", "admin/roles.md"];
const FLAT = `
    - category: Guide
      items:
        - path: start.md
        - path: folders.md
        - path: share.md
        - path: admin/roles.md
`;
const NESTED = FLAT.replace(
  "        - path: share.md\n        - path: admin/roles.md\n",
  "          items:\n            - path: share.md\n            - path: admin/roles.md\n",
);
const WELCOME = `
title: What do <you> need?
description: Plain & simple.
eyebrow: Fixture manual
tasksTitle: Common <tasks>
tasks:
  - { title: Start here, note: Menu, link: start.md#first }
sections:
  - type: steps
    half: true
    title: In order
    items:
      - { title: One, link: start.md }
      - { title: Two }
  - type: links
    half: true
    title: Elsewhere
    items:
      - { title: Other site, icon: globe, link: "https://example.com/docs" }
      - { title: Folders, link: folders.md }
  - type: cards
    title: Features
    items:
      - { title: Folders, icon: folder, description: Files, action: Read, link: folders.md }
  - type: goals
    title: Goals
    items:
      - { title: I want to share, note: Share, link: share.md }
`;
const FOOTER = `
  footer:
    groups:
      - title: { en: Manual, ko: 매뉴얼 }
        links:
          - { label: { default: Folders, ko: 폴더 }, link: folders.md }
          - { label: Gone, link: gone.md }
      - title: Company
        links:
          - { label: "A <b>", link: "https://example.com/?a=1&b=2" }
`;

const roots: string[] = [];
const warnings: string[] = [];

interface Fixture {
  navigation?: string;
  website?: string;
  files?: Record<string, string>;
  strict?: boolean;
  standalone?: boolean;
}

async function build(f: Fixture = {}): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-parts-"));
  roots.push(root);
  const write = (rel: string, content: string) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("package.json", '{"name":"fixture","version":"1.2.3"}');
  write(
    "docs-toolkit.config.yaml",
    `title: Fixture\ncompany: Fixture Inc.\nversionSource: ./package.json\nwebsite:\n  repoUrl: https://example.com/repo\n${f.website ?? ""}`,
  );
  const navigation = f.navigation ?? FLAT;
  write(
    "src/book.config.yaml",
    `title: Fixture\nlanguages: [en, ko]\nnavigation:\n  en:${navigation}  ko:${navigation}`,
  );
  for (const lang of ["en", "ko"]) {
    for (const page of PAGES) {
      const name = page.replace(/\.md$/, "").split("/").at(-1);
      write(
        `src/${lang}/${page}`,
        `# The ${name} page\n\n<a id="first"></a>\n\nText.\n`,
      );
    }
  }
  for (const [rel, content] of Object.entries(f.files ?? {})) {
    write(rel, content);
  }
  await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
    lang: "all",
    strict: f.strict ?? true,
    ...(f.standalone && { standalone: { label: "1.2" } }),
  });
  return path.join(root, "dist", f.standalone ? "web-standalone" : "web");
}

const read = (out: string, rel: string) =>
  fs.readFileSync(path.join(out, rel), "utf-8");
const allFiles = (out: string) =>
  (fs.readdirSync(out, { recursive: true }) as string[])
    .filter((rel) => fs.statSync(path.join(out, rel)).isFile())
    .sort();
const between = (html: string, open: string, close: string): string => {
  const start = html.indexOf(open);
  return start === -1 ? "" : html.slice(start, html.indexOf(close, start));
};
const sidebar = (html: string) =>
  between(html, '<aside class="doc-sidebar', "</aside>");

before(() => {
  delete process.env[ASSISTANT_ENDPOINT_ENV];
  mock.method(console, "log", () => {});
  mock.method(console, "warn", (...args: unknown[]) => {
    warnings.push(args.join(" "));
  });
});
after(() => {
  mock.restoreAll();
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

describe("a site that uses none of the parts", () => {
  it("writes no file and no markup of them", async () => {
    const out = await build();
    const files = allFiles(out);
    assert.ok(
      !files.some((f) => /welcome|nav-tree|site-footer|assistant/.test(f)),
    );
    for (const f of files.filter((name) => name.endsWith(".html"))) {
      assert.doesNotMatch(
        read(out, f),
        /welcome-|doc-tree|site-footer|assistant/,
        f,
      );
    }
    assert.match(read(out, "en/start.html"), /<footer class="docfoot">/);
  });
});

describe("third sidebar level", () => {
  let out: string;
  before(async () => {
    out = await build({ navigation: NESTED });
  });

  it("folds the third level only, and opens it around the current page", () => {
    const start = sidebar(read(out, "en/start.html"));
    assert.doesNotMatch(start, /<details/);
    assert.match(
      start,
      /<button class="doc-tree__toggle" type="button" aria-expanded="false" aria-controls="doc-tree-branch-0" aria-label="Pages under The folders page">/,
    );
    assert.match(start, /id="doc-tree-branch-0" hidden>/);
    for (const page of ["folders", "share"]) {
      const html = sidebar(read(out, `en/${page}.html`));
      assert.match(html, /aria-expanded="true"/, page);
      assert.match(html, /id="doc-tree-branch-0">/, page);
      assert.equal(html.match(/aria-current="page"/g)?.length, 1, page);
    }
  });

  it("keeps the parent a link, apart from the button that unfolds it", () => {
    const html = sidebar(read(out, "en/start.html"));
    assert.match(
      html,
      /<a class="doc-tree__link" href="\.\/folders\.html">The folders page<\/a><button/,
    );
  });

  it("names the parent page in the breadcrumb and labels the button in Korean", () => {
    const html = read(out, "ko/share.html");
    const crumbs = between(html, 'class="breadcrumb', "</nav>");
    assert.match(crumbs, /href="\.\/folders\.html"/);
    assert.match(sidebar(html), /aria-label="The folders page의 하위 페이지"/);
  });

  it("changes nothing else: same pages, previous and next, sitemap, search and Markdown", async () => {
    const flat = await build();
    const rest = (dir: string) =>
      allFiles(dir).filter((f) => !/nav-tree|manifest|\.html$/.test(f));
    assert.deepEqual(rest(out), rest(flat));
    for (const f of rest(flat).filter((name) =>
      /\.(md|txt|json)$/.test(name),
    )) {
      assert.equal(read(out, f), read(flat, f), f);
    }
    for (const page of ["share", "roles"]) {
      const pager = (dir: string) =>
        between(
          read(dir, `en/${page}.html`),
          '<nav class="pagination-nav',
          "</nav>",
        );
      assert.equal(pager(out), pager(flat), page);
    }
  });

  it("names a category's own page once, with the pages under it in the sidebar", async () => {
    const out = await build({
      navigation: `
    - category: Guide
      path: folders.md
      items:
        - path: start.md
        - path: folders.md
          items:
            - path: share.md
            - path: admin/roles.md
`,
    });
    const html = read(out, "en/share.html");
    for (const page of ["folders", "start", "share", "roles"]) {
      const links = sidebar(html).split(`href="./${page}.html"`).length - 1;
      assert.equal(links, 1, page);
    }
    const crumbs = between(html, 'class="breadcrumb"', "</nav>");
    assert.match(crumbs, /href="\.\/folders\.html">Guide</);
    assert.equal(crumbs.split('href="./folders.html"').length - 1, 1);
  });

  it("drops what goes below the third level, with a warning", async () => {
    warnings.length = 0;
    const deep = await build({
      navigation: `
    - path: start.md
      items:
        - path: folders.md
          items:
            - path: share.md
`,
    });
    assert.ok(fs.existsSync(path.join(deep, "en/folders.html")));
    assert.ok(!fs.existsSync(path.join(deep, "en/share.html")));
    assert.ok(warnings.some((w) => w.includes("one level below a page only")));
  });
});

describe("the first level as header sections, with a third level", () => {
  const GROUPS = `
    - category: Guide
      items:
        - path: start.md
        - path: folders.md
        - path: share.md
    - category: Admin
      items:
        - path: admin/roles.md
`;
  const SECTIONS = GROUPS.replaceAll("- category:", "- section:").replace(
    "        - path: share.md\n",
    "          items:\n            - path: share.md\n",
  );

  it("gives the PDF the same chapters in the same order", () => {
    const chapters = (navigation: string) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "docs-parts-"));
      roots.push(dir);
      fs.writeFileSync(
        path.join(dir, "book.config.yaml"),
        `title: Fixture\nlanguages: [en]\nnavigation:\n  en:${navigation}`,
      );
      return loadBookConfig(dir).navigation.en.map((n) => [n.title, n.path]);
    };
    assert.equal(chapters(GROUPS).length, 4);
    assert.deepEqual(chapters(SECTIONS), chapters(GROUPS));
  });

  it("keeps every address, Markdown copy and llms.txt", async () => {
    const [before, after] = [
      await build({ navigation: GROUPS }),
      await build({ navigation: SECTIONS }),
    ];
    const pages = (dir: string) =>
      allFiles(dir).filter((f) => !f.startsWith("assets/"));
    assert.deepEqual(pages(after), pages(before));
    for (const f of pages(before).filter((name) => /\.(md|txt)$/.test(name))) {
      assert.equal(read(after, f), read(before, f), f);
    }
  });

  it("lists the open section only, and names the next one in the pager", async () => {
    const out = await build({ navigation: SECTIONS });
    const html = read(out, "en/share.html");
    const tabs = between(html, '<nav class="bai-sections"', "</nav>");
    assert.match(tabs, /aria-current="true"[^>]*>(?:<[^>]+>)*Guide/);
    assert.match(sidebar(html), /aria-expanded="true"/);
    assert.doesNotMatch(sidebar(html), /class="doc-tree__link"[^>]*roles/);
    assert.match(
      between(html, '<nav class="pagination-nav', "</nav>"),
      /&middot; Admin/,
    );
  });
});

describe("welcome page", () => {
  const website = "  welcomePage: welcome.yaml\n";

  it("replaces the home page of the languages that have the file", async () => {
    const out = await build({
      website,
      files: { "src/en/welcome.yaml": WELCOME },
    });
    const html = read(out, "en/index.html");
    assert.match(html, /<div class="doc-page doc-page--welcome">/);
    assert.match(html, /<h1[^>]*>What do &lt;you&gt; need\?<\/h1>/);
    assert.match(html, /href="\.\/start\.html#first"/);
    assert.match(
      html,
      /href="https:\/\/example\.com\/docs" target="_blank" rel="noopener noreferrer"/,
    );
    assert.match(html, /<ol class="welcome-list welcome-list--steps">/);
    assert.equal(html.match(/welcome-band--halves/g)?.length, 1);
    assert.equal(html.match(/<h1/g)?.length, 1);
    assert.match(html, /assets\/welcome\.[\w-]+\.css/);
    // The browser tab, share cards and search engines name the document too.
    const doc = /<title>(.*) - English<\/title>/.exec(html)?.[1];
    assert.ok(doc);
    assert.ok(
      html.includes(
        `<meta property="og:title" content="What do &lt;you&gt; need? - ${doc}" />`,
      ),
    );
    // The narrow-screen drawer still lists the pages.
    assert.match(sidebar(html), /folders\.html/);

    const ko = read(out, "ko/index.html");
    assert.match(ko, /doc-page--home/);
    assert.doesNotMatch(ko, /welcome\./);
    assert.doesNotMatch(read(out, "en/start.html"), /welcome\./);
  });

  it("heads the tasks, and puts the version switcher beside the title when there is no eyebrow", async () => {
    const page = async (content: string) =>
      read(
        await build({ website, files: { "src/en/welcome.yaml": content } }),
        "en/index.html",
      );
    const full = await page(WELCOME);
    assert.match(
      full,
      /<h2 [^>]*id="welcome-tasks-title">Common &lt;tasks&gt;<\/h2>\s*<ul class="welcome-tasks" aria-labelledby="welcome-tasks-title">/,
    );
    assert.doesNotMatch(full, /welcome-hero__top--title/);

    const short = await page(
      WELCOME.replace(/eyebrow: .*\n/, "").replace(/tasksTitle: .*\n/, ""),
    );
    assert.doesNotMatch(short, /welcome-tasks-title|welcome-hero__eyebrow/);
    assert.match(short, /<ul class="welcome-tasks">/);
    assert.match(
      between(short, "welcome-hero__top--title", "</div>\n"),
      /<h1 class="welcome-hero__title">/,
    );
  });

  it("finds a heading by its own id, whatever the page adds in front of it", async () => {
    const heading = "# The start page\n\n## Set up\n\n## 첫 단계\n\nText.\n";
    const links = `
title: Fixture
tasks:
  - { title: A, link: start.md#set-up }
  - { title: B, link: "start.md#%EC%B2%AB-%EB%8B%A8%EA%B3%84" }
`;
    for (const [mode, prefix] of [
      ["prefixed", "start-"],
      ["source", ""],
    ]) {
      const out = await build({
        website: `${website}markdown:\n  headingIds: ${mode}\n`,
        files: { "src/en/start.md": heading, "src/en/welcome.yaml": links },
        strict: false,
      });
      const html = read(out, "en/index.html");
      const page = read(out, "en/start.html");
      for (const id of [`${prefix}set-up`, `${prefix}첫-단계`]) {
        assert.ok(page.includes(`id="${id}"`), `${mode}: ${id} on the page`);
        assert.ok(html.includes(`href="./start.html#${id}"`), `${mode}: ${id}`);
      }
    }
  });

  it("links index.md to the home page", async () => {
    const out = await build({
      website,
      files: {
        "src/en/welcome.yaml":
          "title: Fixture\ntasks:\n  - { title: Home, link: index.md }\n",
      },
    });
    assert.match(
      between(read(out, "en/index.html"), 'class="welcome-tasks"', "</ul>"),
      /href="\.\/index\.html"/,
    );
  });

  it("stops at a language that also has a root index.md", async () => {
    await assert.rejects(
      build({
        website: `${website}  pageUrls: folder\n`,
        navigation: `\n    - path: index.md${FLAT}`,
        files: {
          "src/en/index.md": "# Home\n",
          "src/ko/index.md": "# Home\n",
          "src/en/welcome.yaml": WELCOME,
        },
      }),
      /two home pages/,
    );
  });

  it("reports a link to a missing page or anchor and leaves the item out", async () => {
    const files = {
      "src/en/welcome.yaml": WELCOME.replace("start.md#first", "start.md#gone"),
    };
    // A strict build ends the process, so this one only reports.
    warnings.length = 0;
    const out = await build({ website, files, strict: false });
    assert.ok(
      warnings.some(
        (w) => w.includes("start.md#gone") && w.includes("tasks[0]"),
      ),
    );
    assert.doesNotMatch(read(out, "en/index.html"), /welcome-task/);
  });

  for (const [name, content, message] of [
    ["an unknown key", WELCOME.replace("eyebrow", "eyebrw"), /eyebrw/],
    ["an unknown section", WELCOME.replace("cards", "crads"), /crads/],
    ["an unknown icon", WELCOME.replace("globe", "planet"), /planet/],
    [
      "a script address",
      WELCOME.replace("https://example.com/docs", "javascript:alert(1)"),
      /must be an https/,
    ],
    [
      "an address without TLS",
      WELCOME.replace("https://example.com/docs", "http://example.com/docs"),
      /must be an https/,
    ],
  ] as const) {
    it(`stops the build at ${name}`, async () => {
      await assert.rejects(
        build({ website, files: { "src/en/welcome.yaml": content } }),
        message,
      );
    });
  }

  it("keeps a step without its link in an offline copy", async () => {
    const out = await build({
      website,
      standalone: true,
      files: {
        "src/en/welcome.yaml": `
title: Fixture
sections:
  - type: steps
    title: Steps
    items:
      - { title: Install the server, link: "https://example.com/docs" }
      - { title: Log in, link: start.md }
  - type: links
    title: Links
    items:
      - { title: Elsewhere, link: "https://example.com/docs" }
`,
      },
    });
    const page = allFiles(out).find((f) => f.endsWith("en/index.html"));
    const html = read(out, page!);
    assert.match(html, /welcome-step__title">Install the server</);
    assert.match(html, />Log in</);
    assert.doesNotMatch(html, /Elsewhere|example\.com\/docs/);
  });

  it("does not accept a path outside the language folder", async () => {
    await assert.rejects(
      build({ website: "  welcomePage: ../welcome.yaml\n" }),
      /website\.welcomePage/,
    );
  });
});

describe("footer", () => {
  it("shows the groups in the page's language on every page, in place of the old footer", async () => {
    const out = await build({ website: FOOTER });
    for (const page of ["index", "start"]) {
      const ko = between(
        read(out, `ko/${page}.html`),
        '<footer class="site-footer">',
        "</footer>",
      );
      assert.match(ko, />매뉴얼</, page);
      assert.match(ko, /href="\.\/folders\.html">폴더</, page);
      assert.match(ko, /새 탭에서 열림/, page);
      assert.match(ko, /Fixture Inc\./, page);
      assert.doesNotMatch(ko, /Gone/, page);
      assert.doesNotMatch(read(out, `ko/${page}.html`), /docfoot/, page);
    }
    const en = read(out, "en/start.html");
    assert.match(en, /href="https:\/\/example\.com\/\?a=1&amp;b=2"/);
    assert.match(en, />A &lt;b&gt;</);
  });

  it("keeps only its own pages in an offline copy, without the question panel", async () => {
    const out = await build({
      website: `${FOOTER}  assistant:\n    endpoint: /api/ask\n`,
      standalone: true,
    });
    const page = allFiles(out).find((f) => f.endsWith("en/start.html"));
    const html = read(out, page!);
    const footer = between(html, '<footer class="site-footer">', "</footer>");
    assert.match(footer, /folders\.html/);
    assert.doesNotMatch(footer, /example\.com/);
    assert.ok(!allFiles(out).some((f) => f.includes("assistant")));
    assert.doesNotMatch(html, /assistant/);
  });

  it("finds a heading by its own id, whatever the page adds in front of it", async () => {
    const heading = "# The start page\n\n## Set up\n\n## 첫 단계\n\nText.\n";
    const website = `
  footer:
    groups:
      - title: T
        links:
          - { label: A, link: start.md#set-up }
          - { label: B, link: "start.md#%EC%B2%AB-%EB%8B%A8%EA%B3%84" }
          - { label: Gone, link: start.md#gone }
`;
    for (const [mode, prefix] of [
      ["prefixed", "start-"],
      ["source", ""],
    ]) {
      const out = await build({
        website: `${website}markdown:\n  headingIds: ${mode}\n`,
        files: { "src/en/start.md": heading },
      });
      const page = read(out, "en/start.html");
      const footer = between(
        read(out, "en/index.html"),
        '<footer class="site-footer">',
        "</footer>",
      );
      for (const id of [`${prefix}set-up`, `${prefix}첫-단계`]) {
        assert.ok(page.includes(`id="${id}"`), `${mode}: ${id} on the page`);
        assert.ok(
          footer.includes(`href="./start.html#${id}"`),
          `${mode}: ${id}`,
        );
      }
      assert.doesNotMatch(footer, /Gone/);
    }
  });

  it("links index.md to the home page, made from a file or not", async () => {
    const out = await build({
      website:
        "  footer:\n    groups:\n      - { title: T, links: [{ label: Home, link: index.md }] }\n",
    });
    for (const page of ["en/start", "ko/index"]) {
      assert.match(
        between(
          read(out, `${page}.html`),
          '<footer class="site-footer">',
          "</footer>",
        ),
        /href="\.\/index\.html">Home</,
        page,
      );
    }
  });

  for (const link of ["javascript:alert(1)", "http://example.com/"]) {
    it(`stops the build at ${link}, which is not https or a page`, async () => {
      await assert.rejects(
        build({ website: FOOTER.replace("folders.md", `"${link}"`) }),
        /website\.footer\.groups\[0\]\.links\[0\].*must be an https/,
      );
    });
  }
});

describe("question panel", () => {
  const withEndpoint = (endpoint: string) =>
    `  assistant:\n    endpoint: ${endpoint}\n`;

  it("is on every page of a deployment that sets the address", async () => {
    process.env[ASSISTANT_ENDPOINT_ENV] = "https://ask.example.com/v1";
    try {
      const out = await build();
      for (const page of ["index", "start"]) {
        const html = read(out, `en/${page}.html`);
        assert.match(html, /data-endpoint="https:\/\/ask\.example\.com\/v1"/);
        assert.match(
          html,
          /data-assistant-open aria-expanded="false"[^>]* hidden/,
        );
        assert.match(html, /assets\/assistant\.[\w-]+\.js/);
      }
    } finally {
      delete process.env[ASSISTANT_ENDPOINT_ENV];
    }
  });

  it("can be switched off by the deployment", async () => {
    const website = {
      website: { assistant: { endpoint: "https://a.example" } },
    };
    assert.equal(
      resolveAssistant(website, { [ASSISTANT_ENDPOINT_ENV]: "" }),
      undefined,
    );
    assert.equal(
      resolveAssistant(website, { [ASSISTANT_ENDPOINT_ENV]: "/api/ask" })
        ?.endpoint,
      "/api/ask",
    );
  });

  it("stops at a setting that looks like a secret, without repeating it", async () => {
    const secret = "sk-abcdefghijklmnop1234";
    for (const website of [
      `${withEndpoint("https://a.example")}    apiKey: ${secret}\n`,
      `${withEndpoint("https://a.example")}    headers: { x: ${secret} }\n`,
      `${withEndpoint("https://a.example")}    note: ${secret}\n`,
      withEndpoint(`https://user:${secret}@a.example/`),
      withEndpoint(`https://a.example/?k=${secret}`),
      withEndpoint(`https://a.example/${secret}`),
    ]) {
      await assert.rejects(build({ website }), (error: Error) => {
        assert.match(error.message, /server behind the endpoint/);
        assert.ok(!error.message.includes(secret), error.message);
        return true;
      });
    }
  });

  it("stops a standalone build at a secret too", async () => {
    const website = `${withEndpoint("https://a.example")}    apiKey: abc\n`;
    await assert.rejects(
      build({ website, standalone: true }),
      /server behind the endpoint/,
    );
  });

  it("does not take an ordinary address for a secret", () => {
    for (const endpoint of [
      "https://ghostwriter-assistant.example.com/ask",
      "https://sk-telecom-documentation.example.com/ask",
      "https://a.example/skills-and-questions/ask",
    ]) {
      const website = { assistant: { endpoint } };
      assert.equal(resolveAssistant({ website }, {})?.endpoint, endpoint);
    }
  });

  it("accepts only https, this computer, or a path on the same server", () => {
    const of = (endpoint: string) =>
      resolveAssistant({ website: { assistant: { endpoint } } }, {});
    assert.equal(of("http://127.0.0.1:8150/ask")?.timeoutSeconds, 60);
    for (const bad of [
      "http://a.example/ask",
      "//a.example/ask",
      "ask",
      "javascript:alert(1)",
    ]) {
      assert.throws(() => of(bad), /website\.assistant\.endpoint/, bad);
    }
  });
});
