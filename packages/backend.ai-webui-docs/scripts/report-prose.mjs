#!/usr/bin/env node
/**
 * Lists lines of the manual to read again: the phrases of the "Phrases to
 * Delete" table in DOCUMENTATION-STYLE-GUIDE.md and long English sentences.
 * Report only: a hit is not an error, and the exit code is 0.
 *
 * Usage: node scripts/report-prose.mjs [file.md…]   (default: the pages the branch changed)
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

/** `{ en: [...], ko: [...], … }` from the guide's table; hints in parentheses are dropped. */
export function readPhrases(guide) {
  return Object.fromEntries(
    LANGS.map((lang) => {
      const row = guide.match(new RegExp(`^\\| ${lang} \\| (.+) \\|$`, "m"));
      if (!row) throw new Error(`no "${lang}" row in "Phrases to Delete"`);
      const phrases = row[1]
        .replace(/\([^)]*\)/g, "")
        .split(/[;,…+]/)
        .map((p) => p.replace("〜", "").trim())
        .filter((p) => p.length > 1);
      return [lang, phrases];
    }),
  );
}

/** Hits of one page: `{ line, text }`, code blocks skipped. */
export function reportPage(markdown, lang, phrases) {
  const patterns = phrases.map((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // ถูกต้อง ("correct") is not the passive ถูก.
    const source =
      lang === "en"
        ? `\\b${escaped}\\b`
        : phrase === "ถูก"
          ? "ถูก(?!ต้อง)"
          : escaped;
    return [phrase, new RegExp(source, "i")];
  });
  const hits = [];
  let fence = null;
  let paragraph = [];
  let start = 0;

  const flush = () => {
    if (lang === "en" && paragraph.length > 0) {
      for (const sentence of paragraph.join(" ").split(/(?<=[.!?:])\s+/)) {
        const words = sentence.split(/\s+/).filter(Boolean).length;
        if (words > MAX_WORDS) {
          hits.push({
            line: start,
            text: `${words} words: ${sentence.slice(0, 60)}…`,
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
    for (const [phrase, pattern] of patterns) {
      if (pattern.test(line)) hits.push({ line: index + 1, text: phrase });
    }
    if (/^\s*(#|\||:::|<|!\[|$)/.test(line)) {
      flush();
      return;
    }
    if (/^\s*([-*]|\d+\.)\s/.test(line)) flush();
    if (paragraph.length === 0) start = index + 1;
    paragraph.push(line.trim());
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
    ? args.map((file) => path.resolve(cwd, file))
    : changedPages();
  let total = 0;
  for (const file of files) {
    const lang = path
      .relative(path.join(pkgRoot, "src"), file)
      .split(path.sep)[0];
    if (!phrases[lang] || !fs.existsSync(file)) {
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
