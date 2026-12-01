import { test } from "node:test";
import assert from "node:assert/strict";

import {
  anchorPageResolver,
  rewriteMarkdownForPublish,
} from "./markdown-publish.js";
import type { AnchorEntry, AnchorRegistry } from "./markdown-processor-web.js";

const noAnchors = () => undefined;

test("rewriteMarkdownForPublish — keeps front matter, <a id> lines, directives and headings", () => {
  const source = [
    "---",
    "navTitle: Overview |version|",
    "---",
    "",
    '<a id="intro"></a>',
    "",
    "# Overview",
    "",
    ":::note",
    "Body text.",
    ":::",
    "",
  ].join("\n");
  const { markdown, crossPageLinks } = rewriteMarkdownForPublish(source, {
    navPath: "overview/overview.md",
    version: "26.9.0",
    resolveAnchorPage: noAnchors,
  });
  assert.equal(markdown, source);
  assert.equal(crossPageLinks, 0);
});

test("rewriteMarkdownForPublish — resolves image paths against the language root", () => {
  const { markdown } = rewriteMarkdownForPublish(
    [
      "![a](../images/a.png)",
      "![b](images/b.png)",
      "![c](https://example.com/c.png)",
      "![d](/abs/d.png)",
      "![e](../../outside/e.png)",
    ].join("\n"),
    {
      navPath: "overview/overview.md",
      version: "x",
      resolveAnchorPage: noAnchors,
    },
  );
  assert.equal(
    markdown,
    [
      "![a](images/a.png)",
      "![b](overview/images/b.png)",
      "![c](https://example.com/c.png)",
      "![d](/abs/d.png)",
      "![e](../../outside/e.png)",
    ].join("\n"),
  );
});

test("rewriteMarkdownForPublish — a top-level page keeps images/ paths", () => {
  const { markdown } = rewriteMarkdownForPublish("![a](images/a.png)", {
    navPath: "quickstart.md",
    version: "x",
    resolveAnchorPage: noAnchors,
  });
  assert.equal(markdown, "![a](images/a.png)");
});

test("rewriteMarkdownForPublish — points cross-page anchors at the owning page", () => {
  const { markdown, crossPageLinks } = rewriteMarkdownForPublish(
    "See [this](#local) and [that](#elsewhere) and [gone](#missing).",
    {
      navPath: "a/a.md",
      version: "x",
      resolveAnchorPage: (id) => (id === "elsewhere" ? "b" : undefined),
    },
  );
  assert.equal(
    markdown,
    "See [this](#local) and [that](b.md#elsewhere) and [gone](#missing).",
  );
  assert.equal(crossPageLinks, 1);
});

test("rewriteMarkdownForPublish — decodes the anchor for lookup but keeps it as written", () => {
  const seen: string[] = [];
  const { markdown } = rewriteMarkdownForPublish("[x](#%EC%84%B8%EC%85%98)", {
    navPath: "a.md",
    version: "x",
    resolveAnchorPage: (id) => (seen.push(id), "b"),
  });
  assert.deepEqual(seen, ["세션"]);
  assert.equal(markdown, "[x](b.md#%EC%84%B8%EC%85%98)");
});

test("rewriteMarkdownForPublish — substitutes |version| in the body only", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "---\nnavTitle: |version|\n---\nDocument Version: |version|.\n",
    { navPath: "d.md", version: "26.9.0", resolveAnchorPage: noAnchors },
  );
  assert.equal(
    markdown,
    "---\nnavTitle: |version|\n---\nDocument Version: 26.9.0.\n",
  );
});

function registry(entries: Record<string, AnchorEntry[]>): AnchorRegistry {
  return { anchors: new Map(Object.entries(entries)), resolvedIds: new Set() };
}

const entry = (
  chapterSlug: string,
  source: AnchorEntry["source"],
): AnchorEntry => ({
  chapterSlug,
  filePath: `${chapterSlug}/${chapterSlug}.md`,
  source,
  resolvedId: "unused",
});

test("anchorPageResolver — same-page anchors stay local, explicit anchors win", () => {
  const resolve = anchorPageResolver(
    registry({
      local: [entry("a", "heading"), entry("b", "explicit")],
      shared: [entry("b", "heading"), entry("c", "explicit")],
      other: [entry("b", "heading")],
    }),
    "a",
  );
  assert.equal(resolve("local"), undefined);
  assert.equal(resolve("shared"), "c");
  assert.equal(resolve("other"), "b");
  assert.equal(resolve("unknown"), undefined);
});
