/**
 * Unit tests for the chapter markup of the PDF document (html-builder.ts).
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";

import { buildFullDocument } from "./html-builder.js";
import { processMarkdownFiles } from "./markdown-processor.js";
import { resolveConfig } from "./config.js";

async function buildDocument(pages: Record<string, string>): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "html-builder-test-"));
  try {
    fs.mkdirSync(path.join(root, "src", "en"), { recursive: true });
    for (const [file, markdown] of Object.entries(pages)) {
      fs.writeFileSync(path.join(root, "src", "en", file), markdown);
    }
    const config = resolveConfig({
      title: "Guide",
      company: "Lablup",
      projectRoot: root,
    });
    const chapters = await processMarkdownFiles(
      "en",
      Object.keys(pages).map((file) => ({ title: file, path: file })),
      config.srcDir,
      "1.0",
      config,
    );
    return buildFullDocument(
      chapters,
      { title: "Guide", version: "1.0", lang: "en" },
      config,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

/** The h1 elements after the table of contents. */
const chapterH1s = (html: string) =>
  html.slice(html.indexOf('<section class="chapter"')).match(/<h1.*?<\/h1>/g);

test("buildFullDocument — the visible chapter title is the page's only h1", async () => {
  const html = await buildDocument({
    "start.md": "# Quick & easy start\n\nText.\n\n## First\n",
    "next.md": "# Next\n\nText.\n",
  });

  assert.deepEqual(chapterH1s(html), [
    '<h1 id="start-quick-easy-start" class="chapter-title-text">Quick &amp; easy start</h1>',
    '<h1 id="next-next" class="chapter-title-text">Next</h1>',
  ]);
});

test("buildFullDocument — the contents link to the chapter title", async () => {
  const html = await buildDocument({ "start.md": "# Quick start\n\nText.\n" });

  assert.match(html, /<a href="#start-quick-start">/);
  assert.equal(html.match(/ id="start-quick-start"/g)?.length, 1);
});

test("buildFullDocument — a page without an H1 still gets a title", async () => {
  const html = await buildDocument({ "start.md": "Text.\n\n## First\n" });

  assert.deepEqual(chapterH1s(html), [
    '<h1 class="chapter-title-text">start.md</h1>',
  ]);
});
