import { test } from "node:test";
import assert from "node:assert/strict";

import { contentTypeFor } from "./content-type.js";

test("contentTypeFor — text files of a website build name UTF-8", () => {
  const expected = {
    "ko/quickstart.html": "text/html; charset=utf-8",
    "ko/quickstart.md": "text/markdown; charset=utf-8",
    "ko/llms.txt": "text/plain; charset=utf-8",
    "robots.txt": "text/plain; charset=utf-8",
    "sitemap.xml": "application/xml; charset=utf-8",
    "ko/search-index.json": "application/json; charset=utf-8",
    "assets/site.webmanifest": "application/manifest+json; charset=utf-8",
  };
  for (const [file, type] of Object.entries(expected)) {
    assert.equal(contentTypeFor(file), type, file);
  }
});

test("contentTypeFor — ignores the case of the extension", () => {
  assert.equal(contentTypeFor("ko/README.MD"), "text/markdown; charset=utf-8");
});

test("contentTypeFor — images carry no charset, unknown files are binary", () => {
  assert.equal(contentTypeFor("ko/images/a.webp"), "image/webp");
  assert.equal(contentTypeFor("ko/file.unknown"), "application/octet-stream");
});
