/**
 * Link and image checks of `build:web`: the two finders, and how strict and
 * `--no-strict` builds treat what they report.
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 */

import { afterEach, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { loadToolkitConfig, resolveConfig } from "./config.js";
import { LFS_POINTER_HEADER } from "./lfs-pointer.js";
import { findMarkdownFileLinks, findMissingImages } from "./link-check.js";
import { generateWebsite } from "./website-generator.js";

describe("findMarkdownFileLinks", () => {
  it("finds links to .md files, with or without a folder or an anchor", () => {
    assert.deepEqual(
      findMarkdownFileLinks(
        '<a href="sessions.md">a</a><a class="x" href="../vfolder/vfolder.md#share">b</a><a href=\'/start.MD\'>c</a>',
      ),
      ["sessions.md", "../vfolder/vfolder.md", "/start.MD"],
    );
  });

  it("leaves converted, external and non-.md links alone", () => {
    const html = [
      '<a href="#create">a</a>',
      '<a href="./sessions.html#create">b</a>',
      '<a href="https://github.com/o/r/blob/main/README.md">c</a>',
      '<a href="//example.test/README.md">d</a>',
      '<a href="files/report.pdf?name=a.md">e</a>',
      '<a id="readme.md"></a>',
      '<!-- <a href="draft.md">f</a> -->',
      "<code>&lt;a href=&quot;x.md&quot;&gt;</code>",
    ].join("\n");
    assert.deepEqual(findMarkdownFileLinks(html), []);
  });
});

describe("findMissingImages", () => {
  const served = new Set([
    "images/a.png",
    "images/my shot.png",
    "images/a&b.png",
  ]);
  const missing = (html: string) =>
    findMissingImages(html, (p) => served.has(p));

  it("resolves relative and escaped URLs before looking them up", () => {
    assert.deepEqual(
      missing(
        '<img src="./images/a.png" /><img alt="x" src="images/a.png?v=2"><img src="images/my%20shot.png"><img src="images/a&amp;b.png">',
      ),
      [],
    );
  });

  it("reports each missing image once, as written", () => {
    assert.deepEqual(
      missing(
        '<img src="./images/b.png"><img src="./images/b.png"><img src="../images/a.png">',
      ),
      ["./images/b.png", "../images/a.png"],
    );
  });

  it("skips images this build does not serve, and comments", () => {
    assert.deepEqual(
      missing(
        '<img src="https://example.test/x.png"><img src="data:image/png;base64,AA=="><img src="/logo.avif"><!-- <img src="images/old.png"> -->',
      ),
      [],
    );
  });
});

/** A two-language project; `files` (relative to `src/`) replace or add sources. */
function makeProject(files: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-link-check-"));
  const write = (rel: string, content: string) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("package.json", JSON.stringify({ version: "1.0.0" }));
  write(
    "docs-toolkit.config.yaml",
    "title: Fixture\ncompany: Fixture Inc.\nsrcDir: src\ndistDir: dist\nversionSource: ./package.json\n",
  );
  write(
    "src/book.config.yaml",
    `title: Fixture
description: A fixture.
languages: [en, ko]
navigation:
  en: &nav
    - { title: Start, path: start.md }
    - { title: Sessions, path: sessions/sessions.md }
  ko: *nav
`,
  );
  const defaults = {
    "en/start.md": "# Start\n\n![Shot](images/shot.png)\n",
    "en/images/shot.png": "png",
    "en/sessions/sessions.md":
      "# Sessions\n\n![Nested](images/nested.png)\n\n[Start](#start)\n",
    "en/sessions/images/nested.png": "png",
    // A translated page may reuse the English screenshots.
    "ko/start.md":
      '# Start\n\n![Shot](../en/images/shot.png)\n\n<img src="../en/sessions/images/nested.png">\n',
    "ko/sessions/sessions.md": "# Sessions\n",
  };
  for (const [rel, content] of Object.entries({ ...defaults, ...files })) {
    write(`src/${rel}`, content);
  }
  return resolveConfig(loadToolkitConfig(root));
}

describe("generateWebsite — link and image checks", () => {
  let output: string[];

  beforeEach(() => {
    output = [];
    for (const method of ["log", "warn", "error"] as const) {
      mock.method(console, method, (...args: unknown[]) => {
        output.push(args.join(" "));
      });
    }
    mock.method(process, "exit", (code: number) => {
      throw new Error(`exit ${code}`);
    });
  });
  afterEach(() => mock.restoreAll());

  it("a project without broken references passes in strict mode", async () => {
    await generateWebsite(makeProject({}), { lang: "all", strict: true });
  });

  for (const [name, start, reported] of [
    [
      "an image that does not exist",
      "![Typo](images/typo.png)",
      "./images/typo.png",
    ],
    [
      "an image in a folder that is not copied",
      "![Asset](assets/logo.png)",
      "./assets/logo.png",
    ],
    [
      "a raw <img> that does not exist",
      '<img src="images/typo.png">',
      "images/typo.png",
    ],
    [
      "a link to another page's .md file",
      "[Sessions](sessions/sessions.md#sessions)",
      "sessions/sessions.md",
    ],
  ]) {
    it(`${name} fails a strict build and only warns otherwise`, async () => {
      const config = makeProject({
        "en/start.md": `# Start\n\n${start}\n`,
        "en/assets/logo.png": "png",
      });
      await assert.rejects(
        generateWebsite(config, { lang: "all", strict: true }),
        /exit 1/,
      );
      assert.ok(
        output.includes(`  [start.md] ${reported}`),
        `not reported:\n${output.join("\n")}`,
      );
      assert.match(output.join("\n"), /build failed — 1 link \/ image problem/);

      // The deploy, the PR preview and the release bundle build this way.
      // The strict build stopped before it wrote the site's index.html.
      const siteIndex = path.join(config.distDir, "web", "index.html");
      assert.ok(!fs.existsSync(siteIndex));
      output.length = 0;
      await generateWebsite(config, { lang: "all", strict: false });
      assert.ok(output.includes(`  [start.md] ${reported}`));
      assert.ok(fs.existsSync(siteIndex));
      assert.doesNotMatch(output.join("\n"), /build failed/);
    });
  }

  let webDir = "";
  const startMarkdown = () =>
    fs.readFileSync(path.join(webDir, "en", "start.md"), "utf-8");
  /** The links of a strict build's two English pages, by their text. */
  const linksOf = async (start: string, sessions: string) => {
    const config = makeProject({
      "en/start.md": `# Start\n\n${start}\n`,
      "en/sessions/sessions.md": `# Sessions\n\n${sessions}\n`,
    });
    webDir = path.join(config.distDir, "web");
    await generateWebsite(config, { lang: "all", strict: true });
    const links = ["start.html", "sessions.html"]
      .map((page) =>
        fs.readFileSync(path.join(webDir, "en", page), "utf-8"),
      )
      .join("\n")
      .matchAll(/<a\s[^<>]*?href="([^"]*#[^"]*)"[^<>]*>([^<>]+)<\/a>/g);
    return Object.fromEntries(
      Array.from(links, ([, href, text]) => [text, href]),
    );
  };

  it("a link opens the <a id> of another page, not a heading of the same name here", async () => {
    const links = await linksOf(
      "[Their logs](#logs)\n\n## Logs\n\nText.",
      '<a id="logs"></a>\n\n## Session logs',
    );
    assert.equal(links["Their logs"], "./sessions.html#logs");
    // The page's Markdown copy agrees with it.
    assert.match(startMarkdown(), /\[Their logs\]\(sessions\.md#logs\)/);
  });

  it("a link stays on its page when the name is only here, or an <a id> here too", async () => {
    const heading = await linksOf("[Our logs](#logs)\n\n## Logs", "Text.");
    assert.equal(heading["Our logs"], "#start-logs");
    assert.match(startMarkdown(), /\[Our logs\]\(#logs\)/);
    const link = "[Our logs](#logs)\n\n";
    const id = '<a id="logs"></a>\n\n## Logs';
    assert.equal((await linksOf(link + id, "Text."))["Our logs"], "#logs");
    assert.equal((await linksOf(link + id, id))["Our logs"], "#logs");
    assert.equal((await linksOf(id, link + id))["Our logs"], "#logs");
  });

  it("a link that matches no heading and no <a id> fails a strict build", async () => {
    await assert.rejects(linksOf("[Logs](#logs)", "## Session logs"), /exit 1/);
    assert.match(output.join("\n"), /#logs/);
  });

  it("an image in another language's folder that is not copied fails a strict build", async () => {
    const config = makeProject({
      "ko/start.md": "# Start\n\n![Logo](../en/assets/logo.png)\n",
      "en/assets/logo.png": "png",
    });
    await assert.rejects(
      generateWebsite(config, { lang: "all", strict: true }),
      /exit 1/,
    );
    assert.ok(output.includes("  [start.md] ../en/assets/logo.png"));
  });

  it("a Git LFS pointer is reported as a pointer, not as a missing image", async () => {
    const config = makeProject({
      "en/images/shot.png": `${LFS_POINTER_HEADER}\noid sha256:0\nsize 1\n`,
    });
    await assert.rejects(
      generateWebsite(config, { lang: "all", strict: true }),
      /LFS/,
    );
    assert.doesNotMatch(output.join("\n"), /Missing images/);
  });
});
