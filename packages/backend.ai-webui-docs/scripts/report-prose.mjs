#!/usr/bin/env node
/**
 * Lists lines of the manual to read again: the phrases of the "Phrases to
 * Delete" table in DOCUMENTATION-STYLE-GUIDE.md and long English sentences.
 * Report only: a hit is not an error, and the exit code is 0.
 *
 * Usage: node scripts/report-prose.mjs [file.md | folder…]   (default: the pages the branch changed)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const pkgRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const LANGS = ["en", "ko", "ja", "th"];
const MAX_WORDS = 30;
// Phrases that are also the end or the start of another word: ถูกต้อง is "correct",
// 지원하는 is "that supports".
const WHOLE = { ถูก: "ถูก(?!ต้อง)", 원하는: "(?<!지)원하는" };

/** `{ en: [...], ko: [...], … }` from the guide's table: `;` separates phrases, hints in parentheses are dropped. */
export function readPhrases(guide) {
  return Object.fromEntries(
    LANGS.map((lang) => {
      const row = guide.match(new RegExp(`^\\| ${lang} \\| (.+) \\|$`, "m"));
      if (!row) throw new Error(`no "${lang}" row in "Phrases to Delete"`);
      const phrases = row[1]
        .replace(/\([^)]*\)/g, "")
        .split(";")
        .map((p) => p.replace("〜", "").trim())
        .filter((p) => p.length > 1);
      return [lang, phrases];
    }),
  );
}

/** Hits of one page: `{ line, text }`, code blocks skipped. */
export function reportPage(markdown, lang, phrases) {
  const patterns = phrases.map((phrase) => {
    // A phrase may be split over two lines; "…" is any words up to the end of the sentence.
    const escaped = phrase
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\s*…\s*/g, "(?:(?!。|[.!?]\\s)[^])*?")
      .replace(/\s+/g, "\\s+");
    const source =
      lang === "en" ? `\\b${escaped}\\b` : (WHOLE[phrase] ?? escaped);
    return [phrase, new RegExp(source, "gi")];
  });
  const hits = [];
  let fence = null;
  let paragraph = [];
  let start = 0;

  const flush = () => {
    const text = paragraph.join("\n");
    const lineAt = (index) =>
      start + text.slice(0, index).split("\n").length - 1;
    for (const [phrase, pattern] of patterns) {
      const lines = [...text.matchAll(pattern)].map((m) => lineAt(m.index));
      for (const line of new Set(lines)) hits.push({ line, text: phrase });
    }
    if (lang === "en" && !/^\s*(#|\||:::|<|!\[)/.test(text)) {
      // The list mark and a leading "**Field**:" are not part of the sentence.
      const label = text.match(/^\s*([-*]\s+|\d+\.\s+)?(\*\*[^*]+\*\*:)?/)[0];
      const body = text.slice(label.length);
      for (const { 0: sentence, index } of body.matchAll(
        /\S[\s\S]*?(?:[.!?](?=\s)|$)/g,
      )) {
        const words = sentence.split(/\s+/).filter(Boolean);
        if (words.length > MAX_WORDS) {
          hits.push({
            line: lineAt(label.length + index),
            text: `${words.length} words: ${words.join(" ").slice(0, 60)}…`,
          });
        }
      }
    }
    paragraph = [];
  };

  markdown.split("\n").forEach((line, index) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) {
      flush();
      fence = fence ? null : mark;
      return;
    }
    if (fence) return;
    const alone = /^\s*(#|\||:::|<|!\[|$)/.test(line);
    if (alone || /^\s*([-*]|\d+\.)\s/.test(line)) flush();
    if (paragraph.length === 0) start = index + 1;
    paragraph.push(line);
    if (alone) flush();
  });
  flush();
  return hits.sort((a, b) => a.line - b.line);
}

/** Pages changed since the branch left origin/main, new files included. */
function changedPages() {
  const git = (...args) =>
    execFileSync("git", args, { cwd: pkgRoot, encoding: "utf8" });
  let base = "HEAD";
  try {
    base = git("merge-base", "origin/main", "HEAD").trim();
  } catch {
    console.log("no origin/main here: only uncommitted pages are listed");
  }
  const names =
    git(
      "diff",
      "--name-only",
      "--relative",
      "--diff-filter=d",
      base,
      "--",
      "src",
    ) + git("ls-files", "--others", "--exclude-standard", "--", "src");
  return names
    .split("\n")
    .filter((file) => file.endsWith(".md"))
    .map((file) => path.join(pkgRoot, file));
}

function main(args) {
  const phrases = readPhrases(
    fs.readFileSync(path.join(pkgRoot, "DOCUMENTATION-STYLE-GUIDE.md"), "utf8"),
  );
  // pnpm runs scripts in the package folder; INIT_CWD is where the user typed.
  const cwd = process.env.INIT_CWD ?? process.cwd();
  const files = args.length
    ? args.flatMap((arg) => {
        const file = path.resolve(cwd, arg);
        if (!fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) {
          return [file];
        }
        return fs
          .readdirSync(file, { recursive: true })
          .filter((name) => name.endsWith(".md"))
          .map((name) => path.join(file, name));
      })
    : changedPages();
  let total = 0;
  for (const file of files) {
    const lang = path
      .relative(path.join(pkgRoot, "src"), file)
      .split(path.sep)[0];
    if (!phrases[lang] || !file.endsWith(".md") || !fs.existsSync(file)) {
      console.log(
        `${file}: skipped, not a page under src/{${LANGS.join(",")}}`,
      );
      continue;
    }
    const hits = reportPage(fs.readFileSync(file, "utf8"), lang, phrases[lang]);
    total += hits.length;
    for (const { line, text } of hits) {
      console.log(`${path.relative(cwd, file)}:${line}: ${text}`);
    }
  }
  console.log(`${total} lines to read again in ${files.length} page(s).`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2));
}
