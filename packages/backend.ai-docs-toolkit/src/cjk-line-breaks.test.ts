import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { joinWideLines } from "./cjk-line-breaks.js";
import { resolveConfig } from "./config.js";
import { processMarkdownFiles } from "./markdown-processor.js";
import { processMarkdownFilesForWeb } from "./markdown-processor-web.js";
import { generatePdfStyles } from "./styles.js";
import { generateWebsiteStyles } from "./styles-web.js";
import { defaultTheme } from "./theme.js";
import { buildSearchIndex } from "./search-index-builder.js";

describe("joinWideLines", () => {
  const cases: Array<[name: string, html: string, joined: string]> = [
    ["kana and kanji", "グラフで\n確認できます", "グラフで確認できます"],
    ["Chinese", "可以在\n这里查看", "可以在这里查看"],
    ["indented lines", "表示期間を \n  選択", "表示期間を選択"],
    [
      "inline tags on either side",
      "<strong>期間</strong>\n<a href=\"#x\">を選択</a>",
      "<strong>期間</strong><a href=\"#x\">を選択</a>",
    ],
    ["punctuation before code", "できます。\n<code>ls</code>", "できます。<code>ls</code>"],
    ["punctuation after Latin text", "CPU\n（コア）", "CPU（コア）"],
    ["three lines", "一行\n二行\n三行", "一行二行三行"],
  ];
  for (const [name, html, joined] of cases) {
    it(`joins ${name}`, () => assert.equal(joinWideLines(html, "ja"), joined));
  }

  const kept: Array<[name: string, html: string]> = [
    ["Korean", "세션을\n시작합니다"],
    ["Korean next to a Chinese character", "세션\n中"],
    ["English", "Start a\nsession"],
    ["Thai", "การใช้\nเซสชัน"],
    ["Japanese next to Latin text", "使用して\nSFTPに"],
    ["a written line break", "一行<br>\n二行"],
    ["separate blocks", "<p>一行</p>\n<p>二行</p>"],
    ["list items", "<li>一行</li>\n<li>二行</li>"],
    ["code blocks", "<pre><code># 一行\n二行</code></pre>"],
    ["comments", "<!-- 一行\n二行 -->"],
  ];
  for (const [name, html] of kept) {
    it(`leaves ${name} alone`, () => assert.equal(joinWideLines(html, "ja"), html));
  }

  it("joins on Japanese and Chinese pages only", () => {
    const html = "WebUI\n「설정」";
    for (const lang of ["ja", "ja-JP", "zh-HK", "zh-cn"]) {
      assert.equal(joinWideLines(html, lang), "WebUI「설정」");
    }
    for (const lang of ["ko", "en", "th"]) {
      assert.equal(joinWideLines(html, lang), html);
    }
  });

  it("goes on after a code block", () => {
    assert.equal(
      joinWideLines("一\n二<pre>三\n四</pre>五\n六", "zh-TW"),
      "一二<pre>三\n四</pre>五六",
    );
  });
});

describe("where a line may break", () => {
  it("is at spaces in Korean and between characters in Japanese", () => {
    const site = generateWebsiteStyles();
    assert.match(site, /:lang\(ko\) body \{\s*word-break: keep-all;/);
    assert.match(site, /:lang\(ja\) body \{\s*line-break: strict;/);
    assert.match(site, /:lang\(ja\) :is\(th, td\)[^{]*\{\s*word-break: keep-all;/);
    const theme = defaultTheme;
    assert.match(generatePdfStyles(theme, "ko"), /word-break: keep-all;/);
    assert.doesNotMatch(generatePdfStyles(theme, "ja"), /keep-all/);
    assert.match(generatePdfStyles(theme, "zh-HK"), /line-break: strict;/);
  });
});

describe("a wrapped Japanese page", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-cjk-"));
  after(() => fs.rmSync(root, { recursive: true, force: true }));
  const src = path.join(root, "src");
  fs.mkdirSync(path.join(src, "ja"), { recursive: true });
  fs.writeFileSync(
    path.join(src, "ja/page.md"),
    "# 題\n\n統計をグ\nラフで表示します。\n\n- 項目を\n  選択\n\n:::note\n設定を\n変更\n:::\n\n```\n一行\n二行\n```\n",
  );
  const config = resolveConfig({ title: "t", projectRoot: root });
  const nav = [{ title: "題", path: "page.md" }];

  const check = (html: string) => {
    assert.match(html, /統計をグラフで表示します。/);
    assert.match(html, /項目を選択/);
    assert.match(html, /設定を変更/);
    assert.match(html, /一行[^二]*\n[^二]*二行/);
  };

  it("has no gaps on the site and in the search data", async () => {
    const chapters = await processMarkdownFilesForWeb("ja", nav, src, "1", config, {
      multiPage: true,
    });
    check(chapters[0].htmlContent);
    assert.match(
      buildSearchIndex(chapters, "ja").documents[0].body,
      /統計をグラフで表示します。/,
    );
  });

  it("has no gaps in the PDF", async () => {
    const chapters = await processMarkdownFiles("ja", nav, src, "1", config);
    check(chapters[0].htmlContent);
  });
});
