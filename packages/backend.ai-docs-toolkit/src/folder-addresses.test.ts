/**
 * `website.pageUrls: folder`, `markdown.headingIds: source` and
 * `markdown.fileLinks` (ADR 0071), checked on the files a build writes.
 */
import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import { createHeadingIds, splitExplicitId } from "./heading-ids.js";
import { processMarkdownFilesForWeb } from "./markdown-processor-web.js";
import {
  langRoot,
  pageFile,
  pageHref,
  pageSlug,
  parseFileLink,
} from "./page-address.js";
import { generateWebsite } from "./website-generator.js";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const PAGES: Record<string, string> = {
  "index.md":
    "# Start here {#start}\n\nRead [the pools](user-guide/fleet.md#pools).\n",
  "user-guide/fleet.md": [
    "# Fleet {#fleet}",
    "",
    "![Pools](../images/pools.png)",
    "",
    "## Pools {#pools}",
    "",
    "## Backend sync {#backend_sync}",
    "",
    "## Rules",
    "",
    "## Rules",
    "",
    '<span id="fallback-configuration"></span>',
    "",
    "[API](../api/index.md) [Admin](../api/admin.md#keys) [Here](#pools) [Home](../index.md)",
    "",
    "[Site](https://example.com/a.md)",
    "",
    "```md",
    "[x](../api/index.md)",
    "```",
    "",
  ].join("\n"),
  "api/index.md":
    "# API\n\n[Fallback](../user-guide/fleet.md#fallback-configuration)\n",
  "api/admin.md": "# Admin\n\n## Keys {#keys}\n",
  "guide/admin.md": "# Another admin\n",
};

const roots: string[] = [];

async function build(options: {
  settings: string;
  pages?: Record<string, string>;
  strict?: boolean;
  /** Source files left out, `ko/b.md`. */
  missing?: string[];
}): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-folder-addresses-"));
  roots.push(root);
  const write = (rel: string, content: string | Buffer) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  const pages = options.pages ?? PAGES;
  write("package.json", '{"name":"fixture","version":"1.2.3"}');
  write(
    "docs-toolkit.config.yaml",
    `title: Fixture\ncompany: Fixture Inc.\nversionSource: ./package.json\nog:\n  baseUrl: https://docs.example.com\n${options.settings}`,
  );
  const nav = Object.keys(pages)
    .map((p) => `    - { path: ${p} }\n`)
    .join("");
  write(
    "src/book.config.yaml",
    `title: Fixture\nlanguages: [en, ko]\nnavigation:\n  en:\n${nav}  ko:\n${nav}`,
  );
  for (const lang of ["en", "ko"]) {
    for (const [file, text] of Object.entries(pages)) {
      if (options.missing?.includes(`${lang}/${file}`)) continue;
      write(`src/${lang}/${file}`, text);
    }
    write(`src/${lang}/images/pools.png`, PNG);
  }
  await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
    lang: "all",
    strict: options.strict ?? true,
  });
  return path.join(root, "dist", "web");
}

const FOLDER =
  "website:\n  pageUrls: folder\nmarkdown:\n  headingIds: source\n  fileLinks: true\n";

let output: string[] = [];
before(() => {
  for (const method of ["log", "warn", "error"] as const) {
    mock.method(console, method, (...args: unknown[]) => {
      output.push(args.join(" "));
    });
  }
  mock.method(process, "exit", (code: number) => {
    throw new Error(`exit ${code}`);
  });
});
after(() => {
  mock.restoreAll();
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

describe("page addresses", () => {
  it("keeps the source path in folder mode and the file name otherwise", () => {
    assert.equal(pageSlug("user-guide/fleet.md", "filename"), "fleet");
    assert.equal(pageSlug("user-guide/fleet.md", "folder"), "user-guide/fleet");
    assert.equal(pageSlug("api/index.md", "folder"), "api");
    assert.equal(pageSlug("index.md", "folder"), "index");
    assert.equal(pageSlug("API/v24.09_.md", "folder"), "API/v24.09_");
    assert.throws(() => pageSlug("index/index.md", "folder"), /home page/);
    assert.equal(pageSlug("index/a.md", "folder"), "index/a");
    for (const file of ["a b.md", "../a.md", "a/.b.md", "한글.md"]) {
      assert.throws(() => pageSlug(file, "folder"), /navigation path/, file);
    }
    assert.equal(pageFile("api", "folder"), "api/index.html");
    assert.equal(pageFile("index", "folder"), "index.html");
  });

  it("links pages relative to their own depth", () => {
    assert.equal(pageHref("a", "b", "filename"), "./b.html");
    assert.equal(
      pageHref("api/admin", "user-guide/fleet", "folder"),
      "../../user-guide/fleet/",
    );
    assert.equal(pageHref("api", "index", "folder"), "../");
    assert.equal(pageHref("index", "api", "folder"), "./api/");
    assert.equal(langRoot("index", "folder"), "./");
  });

  it("reads only relative links to Markdown files", () => {
    const slugs = new Map([["api/index.md", "api"]]);
    const parse = (href: string) => parseFileLink(href, "guide/a.md", slugs);
    assert.deepEqual(parse("../api/index.md#keys"), {
      slug: "api",
      hash: "keys",
    });
    assert.deepEqual(parse("b.md"), { slug: undefined, hash: "" });
    for (const href of [
      "https://x.io/a.md",
      "/a.md",
      "#a",
      "a.png",
      "mailto:a@b.md",
    ]) {
      assert.equal(parse(href), null, href);
    }
  });
});

describe("heading ids", () => {
  it("splits an explicit id off the title", () => {
    assert.deepEqual(splitExplicitId("Sync {#backend_sync}"), {
      text: "Sync",
      id: "backend_sync",
    });
    assert.deepEqual(splitExplicitId("Sync {: #a .wide }"), {
      text: "Sync",
      id: "a",
    });
    assert.equal(splitExplicitId("New {#__init\\_\\_}").id, "__init__");
    for (const text of [
      "Plain",
      "Set {a, b}",
      "Use {#}",
      'Bad {#a"b}',
      "Use {{#if}}",
      "Length of ${#arr}",
      "Title{#a}",
    ]) {
      assert.deepEqual(splitExplicitId(text), { text });
    }
  });

  it("numbers repeated titles and leaves explicit ids alone", () => {
    const next = createHeadingIds(["rules"]);
    assert.deepEqual(
      [
        "Rules",
        "Rules",
        "Log_ingest & more",
        "한글 제목",
        "!!",
        "Search results",
      ].map(next),
      [
        "rules_1",
        "rules_2",
        "log_ingest-more",
        "한글-제목",
        "_1",
        "search-results_1",
      ],
    );
  });
});

describe("a site with folder addresses", () => {
  let web: string;
  const read = (rel: string) => fs.readFileSync(path.join(web, rel), "utf-8");
  before(async () => {
    web = await build({ settings: FOLDER });
  });

  it("writes one folder per page, also for pages with the same file name", () => {
    for (const file of [
      "en/index.html",
      "en/user-guide/fleet/index.html",
      "en/api/index.html",
      "en/api/admin/index.html",
      "en/guide/admin/index.html",
      "en/user-guide/fleet.md",
      "en/api.md",
    ]) {
      assert.ok(fs.existsSync(path.join(web, file)), file);
    }
  });

  it("points every link, script and image of every page at a file that exists", () => {
    const pages = fs
      .readdirSync(web, { recursive: true, encoding: "utf-8" })
      .filter((f) => /^(en|ko)\/.*\.html$/.test(f));
    assert.equal(pages.length, 10);
    let checked = 0;
    for (const page of pages) {
      const base = new URL(`http://x/${page.replace(/index\.html$/, "")}`);
      const html = read(page).replace(/<pre[\s\S]*?<\/pre>/g, "");
      for (const [, href] of html.matchAll(/\s(?:href|src|value)="([^"]+)"/g)) {
        const url = new URL(href, base);
        if (url.host !== "x") continue;
        const target = decodeURIComponent(url.pathname);
        const file = path.join(
          web,
          target.endsWith("/") ? `${target}index.html` : target,
        );
        assert.ok(fs.existsSync(file), `${page}: ${href}`);
        if (url.hash && file.endsWith(".html")) {
          const id = decodeURIComponent(url.hash.slice(1));
          assert.ok(
            fs.readFileSync(file, "utf-8").includes(` id="${id}"`),
            `${page}: ${href}`,
          );
        }
        checked++;
      }
    }
    assert.ok(checked > 200, `${checked} links`);
  });

  it("uses heading ids as written and numbers repeated titles", () => {
    const html = read("en/user-guide/fleet/index.html");
    for (const id of ["fleet", "pools", "backend_sync", "rules", "rules_1"]) {
      assert.match(html, new RegExp(`<h[12] id="${id}">`));
    }
    assert.ok(!html.includes("{#"));
  });

  it("rewrites file links, but not in code or to other sites", () => {
    const html = read("en/user-guide/fleet/index.html");
    assert.ok(html.includes('href="../../api/"'));
    assert.ok(html.includes('href="../../api/admin/#keys"'));
    assert.ok(html.includes('href="https://example.com/a.md"'));
    assert.match(html.replace(/<[^>]+>/g, ""), /\[x\]\(\.\.\/api\/index\.md\)/);
    assert.ok(
      read("en/api/index.html").includes(
        'href="../user-guide/fleet/#fallback-configuration"',
      ),
    );
  });

  it("makes the root index.md the home page", () => {
    const html = read("en/index.html");
    assert.match(html, /<h1 id="start">Start here/);
    assert.ok(!html.includes("home-hero"));
    assert.ok(!html.includes("doc-sidebar-intro"));
    assert.ok(!html.includes('class="breadcrumb"'));
  });

  it("loads the search index from the language folder", () => {
    assert.ok(
      read("en/user-guide/fleet/index.html").includes(
        'data-lang-root="../../"',
      ),
    );
    const urls = JSON.parse(read("en/search-index.json")).documents.map(
      (d: { url: string }) => d.url,
    );
    assert.deepEqual(urls, [
      "./",
      "./user-guide/fleet/",
      "./api/",
      "./api/admin/",
      "./guide/admin/",
    ]);
  });

  it("lists folder addresses in the sitemap and as canonical", () => {
    assert.ok(
      read("sitemap.xml").includes(
        "https://docs.example.com/en/user-guide/fleet/<",
      ),
    );
    assert.ok(
      read("en/api/index.html").includes(
        'rel="canonical" href="https://docs.example.com/en/api/"',
      ),
    );
  });

  it("publishes Markdown whose links and images work from its own folder", () => {
    const md = read("en/user-guide/fleet.md");
    assert.ok(md.includes("![Pools](../images/pools.png)"));
    assert.ok(md.includes("[API](../api.md) [Admin](../api/admin.md#keys)"));
    assert.ok(md.includes("```md\n[x](../api/index.md)\n```"));
  });
});

describe("folder addresses with versions", () => {
  it("links versions, languages and assets from any depth", async () => {
    const web = await build({
      settings: `${FOLDER}versions:\n  - { label: next, source: { kind: workspace } }\n  - { label: "1.0", source: { kind: workspace }, latest: true }\n`,
    });
    const html = fs.readFileSync(
      path.join(web, "next/en/user-guide/fleet/index.html"),
      "utf-8",
    );
    assert.match(html, /href="\.\.\/\.\.\/\.\.\/\.\.\/assets\/styles\./);
    assert.ok(html.includes('data-root-depth="5"'));
    assert.ok(
      html.includes(
        'class="docs-banner__link" href="../../../../1.0/en/user-guide/fleet/"',
      ),
    );
    assert.ok(html.includes('value="../../../ko/user-guide/fleet/"'));
    assert.ok(
      fs
        .readFileSync(path.join(web, "latest/en/index.html"), "utf-8")
        .includes("../../1.0/en/"),
    );
  });
});

describe("broken file links", () => {
  it("fails a strict build on a missing file or anchor", async () => {
    output = [];
    await assert.rejects(
      build({
        settings: FOLDER,
        pages: {
          "a.md": "# A\n\n[x](gone.md) [y](b.md#gone)\n",
          "b.md": "# B\n",
        },
      }),
      /exit 1/,
    );
    assert.ok(output.includes("  [a.md] gone.md"), output.join("\n"));
    assert.ok(output.includes("  [a.md] b.md#gone"));
  });

  it("finds a heading by its title with prefixed ids and .html addresses", async () => {
    const web = await build({
      settings: "markdown:\n  fileLinks: true\n",
      pages: {
        "a.md": "# A\n\n[x](guide/b.md#keys)\n",
        "guide/b.md": "# B\n\n## Keys\n",
      },
    });
    assert.ok(
      fs
        .readFileSync(path.join(web, "en/a.html"), "utf-8")
        .includes('href="./b.html#b-keys"'),
    );
  });
});

describe("file links and ids in unusual places", () => {
  const read = (web: string, rel: string) =>
    fs.readFileSync(path.join(web, rel), "utf-8");

  it("reports a link to a page that is not translated yet", async () => {
    output = [];
    await assert.rejects(
      build({
        settings: FOLDER,
        pages: { "a.md": "# A\n\n[x](b.md)\n", "b.md": "# B\n" },
        missing: ["ko/b.md"],
      }),
      /exit 1/,
    );
    assert.equal(output.filter((l) => l === "  [a.md] b.md").length, 1);
  });

  it("accepts the full id and an anchor that several pages have", async () => {
    const top = '<a id="top"></a>\n\n';
    const web = await build({
      settings: "markdown:\n  fileLinks: true\n",
      pages: {
        "a.md": `# A\n\n${top}[x](b.md#b-keys) [y](b.md#top)\n`,
        "b.md": `# B\n\n${top}## Keys\n`,
      },
    });
    const html = read(web, "en/a.html");
    assert.ok(html.includes('href="./b.html#b-keys"'));
    assert.ok(html.includes('href="./b.html#top"'));
  });

  it("keeps ids that hold Markdown, a percent sign or other quotes", async () => {
    const web = await build({
      settings: FOLDER,
      pages: {
        "a.md":
          "# A\n\n## New {#__init__}\n\n## All {#cov-100%}\n\n<b id='one'></b><b id=two></b>\n",
        "b.md":
          "# B\n\n[x](a.md#__init__) [y](a.md#cov-100%) [z](a.md#one) [w](a.md#two)\n",
      },
    });
    const html = read(web, "en/a/index.html");
    assert.match(html, /<h2 id="__init__">New<a /);
    assert.match(html, /<h2 id="cov-100%">All<a /);
  });

  it("keeps ids of a page apart and reports one written twice", async () => {
    output = [];
    const web = await build({
      settings: FOLDER,
      pages: {
        "a.md":
          '# A\n\n<span id="rules"></span>\n\n## Rules\n\n## One {#dup}\n\n## Two {#dup}\n',
      },
    });
    assert.match(read(web, "en/a/index.html"), /<h2 id="rules_1">Rules/);
    assert.ok(
      output.some((l) => /"dup" is used more than once in a\.md/.test(l)),
    );
    assert.ok(!output.some((l) => /"rules" is used/.test(l)));
  });

  it("finds images of HTML tags and links from a deeper page", async () => {
    const web = await build({
      settings: FOLDER,
      pages: {
        "g/a.md":
          "# A\n\n<img src='../images/pools.png'>\n\n[full size](../images/pools.png) [other](https://x.io/a.png)\n",
      },
    });
    const html = read(web, "en/g/a/index.html");
    assert.match(html, /<img src="\.\.\/\.\.\/images\/pools\.png"/);
    assert.ok(html.includes('<a href="../../images/pools.png">full size'));
    assert.ok(html.includes('href="https://x.io/a.png"'));
  });

  it("reports file links in any form", async () => {
    output = [];
    await assert.rejects(
      build({
        settings: FOLDER,
        pages: {
          "a.md":
            "# A\n\n<a href='g1.md'>1</a> <a href=g2.md>2</a> <A HREF=\"g3.md\">3</A> [4](g4.md?x=1)\n",
        },
      }),
      /exit 1/,
    );
    for (const href of ["g1.md", "g2.md", "g3.md", "g4.md?x=1"]) {
      assert.ok(output.includes(`  [a.md] ${href}`), href);
    }
  });

  it("reports a link to an id that only another page has", async () => {
    output = [];
    const web = await build({
      settings: FOLDER,
      strict: false,
      pages: {
        "a.md": "# A\n\n[x](#install)\n",
        "b.md": "# B\n\n## Install\n",
      },
    });
    assert.match(read(web, "en/a/index.html"), /<a href="#install">x</);
    assert.ok(read(web, "en/a.md").includes("[x](#install)"));
    assert.ok(output.includes("  [a.md] #install"));
  });

  it("keeps heading ids apart from the id of the page section", async () => {
    const web = await build({
      settings: FOLDER,
      pages: { "overview.md": "# Overview\n\n## Chapter overview\n" },
    });
    assert.match(
      read(web, "en/overview/index.html"),
      /<h2 id="chapter-overview_1">/,
    );
  });

  it("fails on an id the page frame uses", async () => {
    await assert.rejects(
      build({
        settings: FOLDER,
        pages: { "a.md": "# A\n\n## Results {#search-results}\n" },
      }),
      /a\.md: the id "search-results"/,
    );
  });

  it("resolves links from the file read for a path fallback", async () => {
    const web = await build({
      settings: `${FOLDER}pathFallbacks:\n  guide/setup.md: legacy/setup.md\n`,
      pages: {
        "guide/setup.md": "",
        "legacy/setup.md": "# Setup\n\n[x](install.md)\n",
        "legacy/install.md": "# Install\n\n[y](setup.md)\n",
      },
      missing: ["en/guide/setup.md", "ko/guide/setup.md"],
    });
    assert.ok(
      read(web, "en/guide/setup/index.html").includes(
        'href="../../legacy/install/"',
      ),
    );
    assert.ok(
      read(web, "en/guide/setup.md").includes("(../legacy/install.md)"),
    );
  });

  it("repairs malformed cross-references with the ids of the page", async () => {
    const web = await build({
      settings: FOLDER,
      pages: {
        "g/a.md": '# A\n\n## Pools\n\n<a href="#Pools <pools>">x</a>\n',
      },
    });
    assert.ok(read(web, "en/g/a/index.html").includes('<a href="#pools">x'));
  });

  it("leaves an image path in a code sample as written", async () => {
    const web = await build({
      settings: FOLDER,
      pages: {
        "g/a.md": `# A\n\n\`\`\`bash\necho '<img src="./x.png">'\n\`\`\`\n`,
      },
    });
    const text = read(web, "en/g/a/index.html").replace(/<[^>]+>/g, "");
    assert.ok(text.includes('src="./x.png"'));
  });

  it("rewrites every kind of link in the published Markdown once", async () => {
    const web = await build({
      settings: FOLDER,
      pages: {
        "overview.md": "# Overview\n\n## Limits\n",
        "api/overview.md": "# API overview\n",
        "api/index.md": [
          "# API",
          "",
          '[a](../overview.md#limits) [b](overview.md "Title") [c](<overview.md>) [d][ref]',
          "",
          '<a href="../overview.md#limits">e</a>',
          "",
          "<a href='../overview.md'>f</a> <a href=../overview.md>g</a>",
          "",
          "[ref]: ../overview.md",
          "",
        ].join("\n"),
      },
    });
    const md = read(web, "en/api.md");
    assert.ok(md.includes("[a](overview.md#limits)"));
    assert.ok(md.includes('[b](api/overview.md "Title")'));
    assert.ok(md.includes("[c](<api/overview.md>)"));
    assert.ok(md.includes('<a href="overview.md#limits">'));
    assert.ok(md.includes("<a href='overview.md'>f</a>"));
    assert.ok(md.includes("<a href=overview.md>g</a>"));
    assert.ok(md.includes("[ref]: overview.md"));
  });

  it("keeps ids unique when all pages are one document", async () => {
    await build({
      settings: FOLDER,
      pages: { "a.md": "# A\n", "b.md": "# B\n" },
    });
    const root = roots.at(-1)!;
    for (const p of ["a", "b"]) {
      fs.writeFileSync(
        path.join(root, `src/en/${p}.md`),
        `# ${p}\n\n## Same {#same}\n\n[x](#same)\n`,
      );
    }
    const chapters = await processMarkdownFilesForWeb(
      "en",
      [{ path: "a.md" }, { path: "b.md" }],
      path.join(root, "src"),
      "1",
      resolveConfig(loadToolkitConfig(root)),
    );
    assert.deepEqual(
      chapters.map((c) => c.headings[1]),
      ["a-same", "b-same"].map((id) => ({ level: 2, text: "Same", id })),
    );
    assert.ok(chapters[1].htmlContent.includes('<a href="#b-same">x'));
  });
});

describe("settings", () => {
  it("rejects unknown values", async () => {
    await assert.rejects(
      build({ settings: "website:\n  pageUrls: folders\n" }),
      /website\.pageUrls/,
    );
    await assert.rejects(
      build({ settings: "markdown:\n  headingIds: raw\n" }),
      /markdown\.headingIds/,
    );
  });
});
