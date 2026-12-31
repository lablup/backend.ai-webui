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
    sourcePath: "overview/overview.md",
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
      sourcePath: "overview/overview.md",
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
    sourcePath: "quickstart.md",
    version: "x",
    resolveAnchorPage: noAnchors,
  });
  assert.equal(markdown, "![a](images/a.png)");
});

test("rewriteMarkdownForPublish — points cross-page anchors at the owning page", () => {
  const { markdown, crossPageLinks } = rewriteMarkdownForPublish(
    "See [this](#local) and [that](#elsewhere) and [gone](#missing).",
    {
      sourcePath: "a/a.md",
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
    sourcePath: "a.md",
    version: "x",
    resolveAnchorPage: (id) => (seen.push(id), "b"),
  });
  assert.deepEqual(seen, ["세션"]);
  assert.equal(markdown, "[x](b.md#%EC%84%B8%EC%85%98)");
});

test("rewriteMarkdownForPublish — substitutes |version| in the body only", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "---\nnavTitle: |version|\n---\nDocument Version: |version|.\n",
    { sourcePath: "d.md", version: "26.9.0", resolveAnchorPage: noAnchors },
  );
  assert.equal(
    markdown,
    "---\nnavTitle: |version|\n---\nDocument Version: 26.9.0.\n",
  );
});

const opts = {
  sourcePath: "a/a.md",
  version: "26.9.0",
  resolveAnchorPage: (id: string) => (id === "elsewhere" ? "b" : undefined),
  now: new Date(2026, 11, 1),
};

test("rewriteMarkdownForPublish — keeps shell line continuations byte for byte", () => {
  const source = [
    "```shell",
    "$ ssh \\",
    "    -i ~/.ssh/id_ed25519 -p 30722 \\",
    "    work@127.0.0.1",
    "```",
    "",
    'curl -H "Content-Type: application/json" -X GET \\',
    '  -H "Authorization: BackendAI $API_TOKEN"',
    "",
  ].join("\n");
  assert.equal(rewriteMarkdownForPublish(source, opts).markdown, source);
});

test("rewriteMarkdownForPublish — leaves table cells containing version alone", () => {
  const source = [
    "| col | version |",
    "|---|---|",
    "|a|version|",
    "| x | |version| |",
    "",
  ].join("\n");
  assert.equal(rewriteMarkdownForPublish(source, opts).markdown, source);
});

test("rewriteMarkdownForPublish — substitutes template variables in prose", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "©2015-|year| Lablup Inc.\nDocument Version: |version|.|version_date|\nUpdated: |date|\nNot a var: | version | or |version\n|\n",
    opts,
  );
  assert.equal(
    markdown,
    "©2015-2026 Lablup Inc.\nDocument Version: 26.9.0.2026.12.01\nUpdated: 2026/12/01\nNot a var: | version | or |version\n|\n",
  );
});

test("rewriteMarkdownForPublish — substitutes variables inside code, as the HTML build does", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "```\nv: |version|\n```\n`|version|`\n",
    opts,
  );
  assert.equal(markdown, "```\nv: 26.9.0\n```\n`26.9.0`\n");
});

test("rewriteMarkdownForPublish — leaves images and fragment links in code untouched", () => {
  const source = [
    "```md",
    "![a](../images/a.png) [x](#elsewhere)",
    "```",
    "~~~~",
    "![a](../images/a.png)",
    "```",
    "[x](#elsewhere)",
    "~~~~",
    "Inline `![a](../images/a.png)` and ``[x](#elsewhere)`` stay;",
    "prose [x](#elsewhere) and ![a](../images/a.png) change.",
    "",
  ].join("\n");
  const { markdown, crossPageLinks } = rewriteMarkdownForPublish(source, opts);
  assert.equal(
    markdown,
    source.replace(
      "prose [x](#elsewhere) and ![a](../images/a.png) change.",
      "prose [x](b.md#elsewhere) and ![a](images/a.png) change.",
    ),
  );
  assert.equal(crossPageLinks, 1);
});

test("rewriteMarkdownForPublish — an unmatched backtick does not hide the rest of the line", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "A ` tick then [x](#elsewhere)\n",
    opts,
  );
  assert.equal(markdown, "A ` tick then [x](b.md#elsewhere)\n");
});

test("rewriteMarkdownForPublish — an unclosed code span ends at the paragraph", () => {
  const { markdown } = rewriteMarkdownForPublish(
    "mount ``user1` folder.\n\n![a](../images/a.png) ``x``\n",
    opts,
  );
  assert.equal(
    markdown,
    "mount ``user1` folder.\n\n![a](images/a.png) ``x``\n",
  );
});

test("rewriteMarkdownForPublish — resolves images against the file actually read", () => {
  // A pathFallbacks entry served from another directory than its nav path.
  const { markdown } = rewriteMarkdownForPublish("![a](../images/a.png)", {
    ...opts,
    sourcePath: "legacy/deep/page.md",
  });
  assert.equal(markdown, "![a](legacy/images/a.png)");
});

function registry(entries: Record<string, AnchorEntry[]>): AnchorRegistry {
  return {
    anchors: new Map(Object.entries(entries)),
    resolvedIds: new Set(),
    slugByPath: new Map(),
  };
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

test("anchorPageResolver — an <a id> wins, here first, then a heading here", () => {
  const resolve = anchorPageResolver(
    registry({
      local: [entry("b", "heading"), entry("a", "heading")],
      own: [entry("b", "explicit"), entry("a", "explicit")],
      repeated: [entry("b", "explicit"), entry("a", "heading")],
      elsewhere: [entry("a", "heading"), entry("b", "explicit")],
      shared: [entry("b", "heading"), entry("c", "explicit")],
      other: [entry("b", "heading")],
    }),
    "a",
    new Set(["repeated"]),
  );
  assert.equal(resolve("local"), undefined);
  assert.equal(resolve("own"), undefined);
  assert.equal(resolve("repeated"), undefined);
  assert.equal(resolve("elsewhere"), "b");
  assert.equal(resolve("shared"), "c");
  assert.equal(resolve("other"), "b");
  assert.equal(resolve("unknown"), undefined);
});

test("rewriteMarkdownForPublish — a written v is kept once", () => {
  const publish = (version: string) =>
    rewriteMarkdownForPublish("Version: v|version|, dev|version|\n", {
      sourcePath: "index.md",
      version,
      resolveAnchorPage: () => undefined,
    }).markdown;
  assert.equal(publish("v26.4.10"), "Version: v26.4.10, dev|version|\n");
  assert.equal(publish("26.4"), "Version: v|version|, dev|version|\n");
});
