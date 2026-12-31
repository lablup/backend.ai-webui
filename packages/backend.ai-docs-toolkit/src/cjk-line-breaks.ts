/**
 * Join lines that Markdown wrapped in the middle of Japanese or Chinese text.
 *
 * A browser shows a line break as a space, and these languages have none between
 * words. CSS Text lets a browser drop the break, but Chromium keeps it, and so
 * does the search index. Korean and Thai use spaces, so their breaks stay.
 */

/** Text characters and full-width punctuation; no Hangul. */
const WIDE = "\\p{scx=Han}\\p{scx=Hira}\\p{scx=Kana}\\u3000-\\u303f\\uff01-\\uff60";
/** Punctuation that brings its own space, so Latin text follows without one. */
const PUNCTUATION = "、。，．：；！？「」『』（）【】〈〉《》〔〕";
/** Tags that do not interrupt a line. */
const INLINE =
  "(?:</?(?:a|b|code|del|em|i|kbd|mark|s|small|span|strong|sub|sup|u)(?:\\s[^<>]*)?>)*";

const BREAK = "[ \\t]*\\r?\\n[ \\t]*";
const JOINED = new RegExp(
  `([${WIDE}]${INLINE})${BREAK}(?=${INLINE}[${WIDE}])` +
    `|([${PUNCTUATION}]${INLINE})${BREAK}(?=${INLINE}[\\w])` +
    `|([\\w]${INLINE})${BREAK}(?=${INLINE}[${PUNCTUATION}])`,
  "gu",
);

/**
 * Where a line may break, by language. Korean breaks at its spaces. Japanese and
 * Chinese break between characters: with `keep-all` only punctuation would end a
 * line, which leaves short lines on the site and stretched ones in the PDF.
 */
export const LINE_BREAK_CSS: Readonly<Record<string, string>> = {
  ko: "word-break: keep-all;",
  ja: "line-break: strict;",
  zh: "line-break: strict;",
};

/** `zh` of `zh-HK`, as `:lang(zh)` matches it. */
const primaryTag = (lang: string): string => lang.toLowerCase().split("-")[0];

export const lineBreakCss = (lang: string | undefined): string | undefined =>
  LINE_BREAK_CSS[primaryTag(lang ?? "")];

/** Parts whose line breaks are shown or are code. */
const KEPT =
  /<(pre|script|style|svg|textarea)\b[\s\S]*?<\/\1\b[^>]*>|<!--[\s\S]*?--!?>/i;

/** Languages without spaces between words, whose wrapped lines are joined. */
export const UNSPACED_LANGS: readonly string[] = ["ja", "zh"];

export function joinWideLines(html: string, lang: string): string {
  if (!UNSPACED_LANGS.includes(primaryTag(lang))) return html;
  let out = "";
  let rest = html;
  for (;;) {
    const kept = KEPT.exec(rest);
    const text = kept ? rest.slice(0, kept.index) : rest;
    out += text.replace(JOINED, "$1$2$3");
    if (!kept) return out;
    out += kept[0];
    rest = rest.slice(kept.index + kept[0].length);
  }
}
