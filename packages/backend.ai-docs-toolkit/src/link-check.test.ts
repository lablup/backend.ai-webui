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
