/**
 * `|version|` and the dates in the text of a site built from more than one
 * git worktree: a released version names itself, not the checkout.
 */

import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { loadToolkitConfig, resolveConfig } from "./config.js";
import { generateWebsite } from "./website-generator.js";

const SNAPSHOT_DAY = "2025-01-02T12:00:00.000Z";

// Git sets these for hooks, and they win over `cwd`: without this, the commits
// below would land in the developer's repository.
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

/** An archived version as the site build finds it, with one commit of its own. */
function writeArchive(minor: string, versionLine: string): void {
  const dir = `.docs-archive/docs-archive__${minor}`;
  writeSource(`${dir}/src`, versionLine);
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      [
        ...["user.name=Test", "user.email=test@example.test"],
        ...["commit.gpgsign=false", "core.hooksPath=/dev/null"],
      ]
        .flatMap((setting) => ["-c", setting])
        .concat(args),
      {
        cwd: path.join(root, dir),
        stdio: "pipe",
        env: {
          ...process.env,
          GIT_AUTHOR_DATE: SNAPSHOT_DAY,
          GIT_COMMITTER_DATE: SNAPSHOT_DAY,
        },
      },
    );
  git("init", "-q");
  git("add", ".");
  git("commit", "-q", "-m", "snapshot");
}

function writeSource(src: string, versionLine: string): void {
  write(
    `${src}/book.config.yaml`,
    `title: Fixture Guide
languages: [en]
navigation:
  en:
    - title: About
      path: about.md
`,
  );
  write(`${src}/en/about.md`, `# About\n\n${versionLine}\n\nUpdated: |date|\n`);
}

describe("version and dates in the text of a multi-version site", () => {
  before(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-body-version-"));
    write("package.json", JSON.stringify({ version: "26.11.0-alpha.0" }));
    writeSource("src", "Version: |version|.|version_date|");
    writeArchive("26.10", "Version: |version|.|version_date|");
    writeArchive("26.9", "Version: |version|.|version_date|");
    writeArchive("26.4", "Version: v|version|.|version_date|");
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
  - label: "26.10"
    source: { kind: archive-branch, ref: docs-archive/26.10 }
    latest: true
    pdfTag: v26.10.1
  - label: "26.9"
    source: { kind: archive-branch, ref: docs-archive/26.9 }
  - label: "26.4"
    source: { kind: archive-branch, ref: docs-archive/26.4 }
    pdfTag: v26.4.10
og:
  baseUrl: https://docs.example.test
`,
    );
    await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
      lang: "en",
      strict: false,
    });
  });

  after(() => fs.rmSync(root, { recursive: true, force: true }));

  /** The same lines of the page and of the Markdown published beside it. */
  const texts = (version: string) =>
    ["html", "md"].map((ext) =>
      fs
        .readFileSync(
          path.join(root, "dist/web", version, `en/about.${ext}`),
          "utf8",
        )
        .match(/(?<=^(?:<p>)?)(?:Version|Updated): [^<\n]*/gm),
    );

  it("shows the release a version is pinned to and the day of its snapshot", () => {
    const expected = ["Version: v26.10.1.2025.01.02", "Updated: 2025/01/02"];
    assert.deepEqual(texts("26.10"), [expected, expected]);
  });

  it("shows the label of a version that is not pinned, as the header does", () => {
    const expected = ["Version: 26.9.2025.01.02", "Updated: 2025/01/02"];
    assert.deepEqual(texts("26.9"), [expected, expected]);
  });

  it("shows one v for a source that writes it before the variable", () => {
    const expected = ["Version: v26.4.10.2025.01.02", "Updated: 2025/01/02"];
    assert.deepEqual(texts("26.4"), [expected, expected]);
  });

  it("keeps the checkout's version and the day of the build in next", () => {
    for (const lines of texts("next")) {
      assert.match(lines?.[0] ?? "", /^Version: v26\.11\.0-alpha\.0/);
      assert.doesNotMatch(lines?.join() ?? "", /2025/);
    }
  });
});
