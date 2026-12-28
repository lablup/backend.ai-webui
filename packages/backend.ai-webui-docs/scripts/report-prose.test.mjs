// Unit tests for report-prose.mjs (`pnpm run test:scripts`). The "real guide"
// test guards the table format the report reads.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readPhrases, reportPage } from "./report-prose.mjs";

const phrases = readPhrases(
  readFileSync(
    new URL("../DOCUMENTATION-STYLE-GUIDE.md", import.meta.url),
    "utf8",
  ),
);
const texts = (markdown, lang) =>
  reportPage(markdown, lang, phrases[lang]).map(
    ({ line, text }) => `${line}: ${text}`,
  );

test("the real guide has phrases for every language, without the hints", () => {
  for (const lang of ["en", "ko", "ja", "th"]) {
    assert.ok(phrases[lang].length > 10, lang);
    assert.ok(
      phrases[lang].every((p) => !/[()→]/.test(p)),
      lang,
    );
  }
});

test("reports the line of a phrase, whole words only in English", () => {
  assert.deepEqual(texts("Adjust it.\nJust click.", "en"), ["2: just"]);
  assert.deepEqual(texts("삭제를 수행합니다.", "ko"), ["1: 수행합니다"]);
});

test("skips code blocks, a fence of another length inside them included", () => {
  assert.deepEqual(
    texts("````md\n```\nplease\n```\nplease\n````\nplease", "en"),
    ["7: please"],
  );
});

test("the Thai word for correct is not the passive", () => {
  assert.deepEqual(texts("รหัสผ่านถูกต้อง", "th"), []);
  assert.deepEqual(texts("เซสชันถูกสร้าง", "th"), ["1: ถูก"]);
});

test("counts the words of a sentence across wrapped lines", () => {
  const long = `${"word ".repeat(20)}\n${"word ".repeat(11)}end.`;
  assert.match(texts(`Short.\n\n${long}`, "en")[0], /^3: 32 words/);
});

test("finds a phrase that is split over two lines, at its first line", () => {
  assert.deepEqual(texts("Press it. Please\nnote that it ends.", "en"), [
    "1: please",
    "1: please note that",
    "2: note that",
  ]);
});

test("a colon does not end a sentence, but a field label is left out", () => {
  const words = "word ".repeat(20);
  assert.match(texts(`${words}one: ${words}end.`, "en")[0], /^1: 42 words/);
  assert.deepEqual(texts(`- **Field**: ${"word ".repeat(29)}end.`, "en"), []);
});

test("the Korean word for support is not the listed phrase", () => {
  assert.deepEqual(texts("GPU를 지원하는 이미지", "ko"), []);
  assert.deepEqual(texts("원하는 이미지", "ko"), ["1: 원하는"]);
});
