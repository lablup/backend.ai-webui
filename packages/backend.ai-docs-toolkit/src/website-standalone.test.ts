/**
 * Standalone (`build:web --standalone`) website builds: one version, built
 * from the workspace, that links nowhere outside itself.
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 */

import { describe, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { loadToolkitConfig, resolveConfig } from "./config.js";
import type { ResolvedDocConfig } from "./config.js";
import { standaloneLabelFor, standaloneVersions } from "./versions.js";
import {
  generateWebsite,
  stripRemoteCssImports,
  toStandaloneConfig,
} from "./website-generator.js";

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

function write(root: string, rel: string, content: string | Buffer): void {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/** Answers the build's requests for PDFs; `size` is undefined for a 404. */
function serve(t: TestContext, size: (url: string) => number | undefined) {
  return t.mock.method(globalThis, "fetch", async (url: string) => {
    const bytes = size(url);
    return bytes === undefined
      ? new Response(null, { status: 404 })
      : new Response(null, { headers: { "content-length": String(bytes) } });
  });
}

/** A two-language project configured like the hosted multi-version site. */
function makeProject(): ResolvedDocConfig {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-standalone-"));
  write(root, "package.json", JSON.stringify({ version: "26.9.2" }));
  write(
    root,
    "docs-toolkit.config.yaml",
    `title: Fixture Guide
company: Fixture Inc.
srcDir: src
distDir: dist
versionSource: ./package.json
languageLabels:
  en: English
  ko: 한국어
versions:
  - label: next
    source: { kind: workspace }
  - label: "26.4"
    source: { kind: archive-branch, ref: docs-archive/26.4 }
    latest: true
    pdfTag: v26.4.10
legacyDocsUrl: https://legacy.example.test/
website:
  editBaseUrl: https://github.example.test/edit/main/src
  repoUrl: https://github.example.test/repo
  pdfBaseUrl: https://github.example.test/download/{tag}
og:
  baseUrl: https://docs.example.test
`,
  );
  write(
    root,
    "src/book.config.yaml",
    `title: Fixture Guide
description: A fixture.
languages: [en, ko]
navigation:
  en:
    - title: Quickstart
      path: quickstart.md
    - title: Sessions
      path: sessions.md
  ko:
    - title: 빠른 시작
      path: quickstart.md
    - title: 세션
      path: sessions.md
`,
  );
  for (const lang of ["en", "ko"]) {
    write(
      root,
      `src/${lang}/quickstart.md`,
      "# Quickstart\n\n## Start\n\n![Shot](images/shot.png)\n\nSee [sessions](#sessions).\n",
    );
    write(
      root,
      `src/${lang}/sessions.md`,
      '<a id="sessions"></a>\n\n# Sessions\n\n## Create\n\nText.\n',
    );
    write(root, `src/${lang}/images/shot.png`, PNG_1X1);
  }
  return resolveConfig(loadToolkitConfig(root));
}

function listFiles(dir: string, prefix = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory()
      ? listFiles(path.join(dir, entry.name), rel)
      : [rel];
  });
}

describe("standaloneLabelFor", () => {
  it("uses MAJOR.MINOR for a stable version, with or without the v", () => {
    assert.equal(standaloneLabelFor("26.9.2"), "26.9");
    assert.equal(standaloneLabelFor("v26.10.0"), "26.10");
  });

  it("uses next for any prerelease, including the display form", () => {
    assert.equal(standaloneLabelFor("26.11.0-alpha.0"), "next");
    assert.equal(standaloneLabelFor("v26.10.0-rc.1 (abc1234)"), "next");
  });

  it("rejects a version it cannot read", () => {
    assert.throws(() => standaloneLabelFor("latest"), /--version-label/);
  });
});

describe("standaloneVersions", () => {
  it("is one latest workspace entry marked singleVersion", () => {
    const v = standaloneVersions("26.9");
    assert.equal(v.enabled, true);
    assert.equal(v.singleVersion, true);
    assert.deepEqual(
      v.entries.map((e) => [e.label, e.source.kind, e.isLatest]),
      [["26.9", "workspace", true]],
    );
    assert.equal(v.latest?.label, "26.9");
  });

  it("rejects a label the hosted site could not have", () => {
    assert.throws(() => standaloneVersions("26.9.2"), /MAJOR|\[0-9\]/);
    assert.throws(() => standaloneVersions("../x"));
  });
});

describe("toStandaloneConfig", () => {
  it("drops versions, legacy URL, og.baseUrl and GitHub links, and moves the output", () => {
    const config = toStandaloneConfig(makeProject());
    assert.equal(config.versions, undefined);
    assert.equal(config.legacyDocsUrl, null);
    assert.equal(config.og?.baseUrl, undefined);
    assert.equal(config.website?.editBaseUrl, undefined);
    assert.equal(config.website?.repoUrl, undefined);
    assert.equal(config.website?.pdfBaseUrl, undefined);
    assert.equal(config.website?.outDir, "web-standalone");
  });
});

describe("stripRemoteCssImports", () => {
  it("removes only remote @import lines", () => {
    const css =
      "@import url('https://fonts.example.test/a.css');\n@import url('./local.css');\nbody{}\n";
    assert.equal(
      stripRemoteCssImports(css),
      "@import url('./local.css');\nbody{}\n",
    );
  });
});

describe("generateWebsite — standalone", () => {
  it("writes one self-contained version with no outside links", async (t) => {
    const config = makeProject();
    const requests = serve(t, () => 1024 ** 2);
    const stale = path.join(config.distDir, "web-standalone", "stale.html");
    write(path.dirname(stale), "stale.html", "old");

    const result = await generateWebsite(config, {
      lang: "all",
      strict: true,
      standalone: { label: "26.9" },
    });
    assert.deepEqual(
      result.versionsBuilt.map((v) => v.label),
      ["26.9"],
    );
    assert.equal(requests.mock.callCount(), 0);

    const out = path.join(config.distDir, "web-standalone");
    const files = listFiles(out);
    // The archive version and the multi-version extras are not built.
    assert.ok(!fs.existsSync(stale), "earlier output was not cleared");
    assert.ok(!files.some((f) => /^(26\.4|next|latest|en|ko)\//.test(f)));
    for (const absent of ["sitemap.xml", "robots.txt"]) {
      assert.ok(!files.includes(absent), `${absent} was written`);
    }
    assert.ok(!files.some((f) => f.startsWith("assets/version-banner.")));
    for (const present of [
      "index.html",
      "llms.txt",
      "favicon.ico",
      "26.9/en/index.html",
      "26.9/en/quickstart.html",
      "26.9/en/quickstart.md",
      "26.9/en/llms.txt",
      "26.9/en/search-index.json",
      "26.9/en/images/shot.png",
      "26.9/ko/sessions.html",
    ]) {
      assert.ok(files.includes(present), `${present} is missing`);
    }

    const rootIndex = fs.readFileSync(path.join(out, "index.html"), "utf-8");
    assert.match(rootIndex, /26\.9\//);

    // Nothing points at the public site, GitHub, the legacy docs, another
    // version or a remote font.
    const forbidden =
      /docs\.example\.test|github\.example\.test|legacy\.example\.test|fonts\.googleapis|26\.4\/|\bnext\//;
    for (const file of files.filter((f) => /\.(html|css|txt|md|js)$/.test(f))) {
      const body = fs.readFileSync(path.join(out, file), "utf-8");
      assert.doesNotMatch(body, forbidden, `${file} links outside the bundle`);
      if (file.endsWith(".html")) {
        assert.doesNotMatch(body, /id="version-switcher"/, file);
      }
    }

    const page = fs.readFileSync(
      path.join(out, "26.9/en/quickstart.html"),
      "utf-8",
    );
    assert.match(page, /src="\.\/images\/shot\.png"/);
    assert.match(page, /href="\.\.\/\.\.\/assets\/styles\.[^"]+\.css"/);
    assert.match(page, /href="\.\.\/ko\/quickstart\.html"/);
    assert.doesNotMatch(page, /property="og:url"/);

    const llms = fs.readFileSync(path.join(out, "26.9/en/llms.txt"), "utf-8");
    assert.match(llms, /\]\(quickstart\.md\)/);
    assert.doesNotMatch(llms, /https?:\/\//);
    const rootLlms = fs.readFileSync(path.join(out, "llms.txt"), "utf-8");
    assert.match(rootLlms, /\]\(26\.9\/en\/llms\.txt\)/);
  });

  it("leaves the default build's output where it was", async (t) => {
    const config = makeProject();
    serve(t, () => undefined);
    await generateWebsite(config, { lang: "en", strict: false });
    assert.ok(fs.existsSync(path.join(config.distDir, "web", "robots.txt")));
    assert.ok(!fs.existsSync(path.join(config.distDir, "web-standalone")));
  });
});

describe("generateWebsite — PDF menu", () => {
  it("is on every page of a released version, with the files of its language", async (t) => {
    const config = makeProject();
    const root = config.projectRoot;
    fs.cpSync(
      path.join(root, "src"),
      path.join(root, ".docs-archive/docs-archive__26.4/src"),
      { recursive: true },
    );
    serve(t, (url) =>
      url.endsWith("_ko.min.pdf") ? undefined : 3 * 1024 ** 2,
    );
    await generateWebsite(config, { lang: "all", strict: false });

    const web = path.join(config.distDir, "web");
    const links = (page: string) =>
      [
        ...fs
          .readFileSync(path.join(web, page), "utf-8")
          .matchAll(/role="menuitem"[^>]*href="[^"]*_v26\.4\.10_([^"]+)"/g),
      ].map((match) => match[1]);
    for (const page of ["index.html", "quickstart.html", "sessions.html"]) {
      assert.deepEqual(links(`26.4/en/${page}`), ["en.pdf", "en.min.pdf"]);
      assert.deepEqual(links(`26.4/ko/${page}`), ["ko.pdf"]);
      const read = (version: string) =>
        fs.readFileSync(path.join(web, `${version}/en/${page}`), "utf-8");
      assert.match(read("26.4"), /pdf-menu\.[^"]+\.css/);
      assert.match(read("26.4"), /pdf-menu\.[^"]+\.js/);
      // Neither the menu nor its assets.
      assert.doesNotMatch(read("next"), /pdf-menu/);
    }
  });
});
