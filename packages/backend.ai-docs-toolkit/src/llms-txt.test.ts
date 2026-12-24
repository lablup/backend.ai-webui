import { test } from "node:test";
import assert from "node:assert/strict";

import { buildLlmsTxt, llmsSectionsFromNav } from "./llms-txt.js";
import { slugFromNavPath } from "./markdown-processor.js";

test("buildLlmsTxt — H1, blockquote, then one H2 file list per section", () => {
  const out = buildLlmsTxt({
    title: "Backend.AI WebUI User Guide",
    summary: "How to use the Backend.AI WebUI.",
    sections: [
      {
        title: "Getting Started",
        links: [
          { title: "Quickstart", url: "quickstart.md" },
          { title: "Overview", url: "overview.md" },
        ],
      },
      {
        title: "Workloads",
        links: [{ title: "Sessions", url: "session_page.md" }],
      },
    ],
  });
  assert.equal(
    out,
    [
      "# Backend.AI WebUI User Guide",
      "",
      "> How to use the Backend.AI WebUI.",
      "",
      "## Getting Started",
      "",
      "- [Quickstart](quickstart.md)",
      "- [Overview](overview.md)",
      "",
      "## Workloads",
      "",
      "- [Sessions](session_page.md)",
      "",
    ].join("\n"),
  );
});

test("buildLlmsTxt — omits the blockquote when there is no summary", () => {
  const out = buildLlmsTxt({ title: "T", summary: "  ", sections: [] });
  assert.equal(out, "# T\n");
});

test("buildLlmsTxt — skips empty sections and appends notes after a colon", () => {
  const out = buildLlmsTxt({
    title: "T",
    sections: [
      { title: "Empty", links: [] },
      { title: "S", links: [{ title: "A", url: "a.md", notes: "about A" }] },
    ],
  });
  assert.ok(!out.includes("## Empty"));
  assert.ok(out.includes("- [A](a.md): about A\n"));
});

test("buildLlmsTxt — keeps every value on one line and escapes link syntax", () => {
  const out = buildLlmsTxt({
    title: "Multi\nline  title",
    summary: "one\ntwo",
    sections: [
      {
        title: "Storage & Data",
        links: [{ title: "Folder [beta]", url: "my page (1).md" }],
      },
    ],
  });
  assert.ok(out.startsWith("# Multi line title\n\n> one two\n"));
  assert.ok(out.includes("## Storage & Data\n"));
  assert.ok(out.includes("- [Folder \\[beta\\]](my%20page%20%281%29.md)"));
});

test("llmsSectionsFromNav — one section per category, published pages only", () => {
  const sections = llmsSectionsFromNav(
    [
      {
        category: "Getting Started",
        items: [{ path: "quickstart.md" }, { path: "overview/overview.md" }],
      },
      { category: "Reference", items: [{ path: "missing/missing.md" }] },
    ],
    new Map([
      ["quickstart", "Quickstart"],
      ["overview", "Overview"],
    ]),
    slugFromNavPath,
    "Manual",
  );
  assert.deepEqual(sections, [
    {
      title: "Getting Started",
      links: [
        { title: "Quickstart", url: "quickstart.md" },
        { title: "Overview", url: "overview.md" },
      ],
    },
    { title: "Reference", links: [] },
  ]);
});

test("llmsSectionsFromNav — an anonymous category takes the fallback heading", () => {
  const [section] = llmsSectionsFromNav(
    [{ category: "", items: [{ path: "a.md" }] }],
    new Map([["a", "A"]]),
    slugFromNavPath,
    "Backend.AI WebUI User Guide",
  );
  assert.equal(section.title, "Backend.AI WebUI User Guide");
});
