/**
 * "Last updated" dates of a site built from more than one git worktree, as
 * the hosted manual is: `next` from the checkout, a version from its archive.
 */

import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { loadToolkitConfig, resolveConfig } from "./config.js";
import { generateWebsite } from "./website-generator.js";

const ARCHIVE_REF = "docs-archive/26.4";
const NEXT_DAY = "2025-03-04T12:00:00.000Z";
const ARCHIVE_DAY = "2025-01-02T12:00:00.000Z";

// Git sets these for hooks and `rebase --exec`, and they win over `cwd`:
// without this, the commits below would land in the developer's repository.
for (const name of [
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_COMMON_DIR",
]) {
  delete process.env[name];
}

let root: string;

function write(rel: string, content: string): void {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function git(args: string[], date = NEXT_DAY): void {
  execFileSync(
    "git",
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.test",
      "-c",
      "commit.gpgsign=false",
      "-c",
      "core.hooksPath=/dev/null",
      ...args,
    ],
    {
      cwd: root,
      stdio: "pipe",
      env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
    },
  );
}

function writeSource(): void {
  write(
    "src/book.config.yaml",
    `title: Fixture Guide
languages: [en]
navigation:
  en:
    - title: Quickstart
      path: quickstart.md
`,
  );
  write("src/en/quickstart.md", "# Quickstart\n\nText.\n");
}

describe("last updated dates of a multi-version site", () => {
  before(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-dates-"));
    git(["init", "-q", "-b", "archive"]);
    writeSource();
    git(["add", "."]);
    git(["commit", "-q", "-m", "archive"], ARCHIVE_DAY);
    git(["branch", "-m", ARCHIVE_REF]);

    git(["checkout", "-q", "--orphan", "main"]);
    write(".gitignore", ".docs-archive/\ndist/\n");
    write("package.json", JSON.stringify({ version: "26.9.2" }));
    write(
      "docs-toolkit.config.yaml",
      `title: Fixture Guide
srcDir: src
distDir: dist
versionSource: ./package.json
languageLabels:
  en: English
versions:
  - label: next
    source: { kind: workspace }
  - label: "26.4"
    source: { kind: archive-branch, ref: ${ARCHIVE_REF} }
    latest: true
og:
  baseUrl: https://docs.example.test
`,
    );
    git(["add", "."]);
    git(["commit", "-q", "-m", "main"]);
    git([
      "worktree",
      "add",
      "-q",
      `.docs-archive/${ARCHIVE_REF.replace("/", "__")}`,
      ARCHIVE_REF,
    ]);

    await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
      lang: "en",
      strict: false,
    });
  });

  after(() => fs.rmSync(root, { recursive: true, force: true }));

  const page = (version: string) =>
    fs.readFileSync(
      path.join(root, "dist/web", version, "en/quickstart.html"),
      "utf8",
    );

  it("dates an archived page by the commit in the archive's worktree", () => {
    assert.match(page("26.4"), /class="last-updated">[^<]*Jan 2, 2025</);
    assert.ok(page("26.4").includes(`"dateModified":"${ARCHIVE_DAY}"`));
  });

  it("dates a page of the checkout by the checkout's own history", () => {
    assert.match(page("next"), /class="last-updated">[^<]*Mar 4, 2025</);
    assert.ok(page("next").includes(`"dateModified":"${NEXT_DAY}"`));
  });

  it("gives the sitemap the same dates", () => {
    const sitemap = fs.readFileSync(
      path.join(root, "dist/web/sitemap.xml"),
      "utf8",
    );
    const dates = [...sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(
      (match) => match[1].slice(0, 10),
    );
    assert.ok(dates.includes(ARCHIVE_DAY.slice(0, 10)), dates.join());
    assert.ok(dates.includes(NEXT_DAY.slice(0, 10)), dates.join());
    assert.equal(new Set(dates).size, 2, dates.join());
  });
});
