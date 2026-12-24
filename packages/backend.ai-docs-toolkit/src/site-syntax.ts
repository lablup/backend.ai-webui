/**
 * Opt-in Markdown syntax of the website build (ADR 0071): `!!!` callouts
 * (`markdown.callouts`) and SVG diagram markers (`markdown.diagrams`).
 */
import fs from "node:fs";
import path from "node:path";
import { fencedCodeLines } from "./code-fences.js";
import {
  ADMONITION_TYPES,
  admonitionLines,
  decodeHtmlEntities,
  escapeHtml,
  stripHtmlTags,
  type AdmonitionType,
} from "./markdown-extensions.js";

const CALLOUT_RE = /^([ \t]*)!!![ \t]+([A-Za-z][\w-]*)(.*)$/;
const LIST_ITEM_RE = /^[ \t]*(?:[-*+]|\d+[.)])[ \t]/;

/** Columns of leading white space; a tab goes to the next multiple of 4. */
function indentOf(line: string): number {
  let columns = 0;
  for (const ch of line) {
    if (ch === " ") columns++;
    else if (ch === "\t") columns += 4 - (columns % 4);
    else break;
  }
  return columns;
}

const dedent = (line: string, columns: number): string =>
  " ".repeat(Math.max(0, indentOf(line) - columns)) + line.trimStart();

/** Whether an indented line at `index` belongs to a list and is not code. */
function isInList(lines: readonly string[], index: number): boolean {
  let indent = indentOf(lines[index]);
  for (let i = index - 1; i >= 0 && indent > 0; i--) {
    if (!lines[i].trim() || indentOf(lines[i]) >= indent) continue;
    if (LIST_ITEM_RE.test(lines[i])) return true;
    indent = indentOf(lines[i]);
  }
  return false;
}

/**
 * Convert `!!! type "Title"` and its body, indented by 4, to the callout that
 * `:::type[Title]` gives. A type the toolkit does not have is shown as a note
 * under its own name.
 */
export function convertCallouts(
  markdown: string,
  lang?: string,
  titles?: Record<string, Record<string, string>>,
): string {
  const lines = markdown.split("\n");
  const inCode = fencedCodeLines(lines);
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const open = inCode[i] ? null : CALLOUT_RE.exec(lines[i].trimEnd());
    const title = open && /"(.*)"\s*$/.exec(open[3]);
    const indent = indentOf(lines[i]);
    if (
      !open ||
      !/^[\w \t-]*$/.test(title ? open[3].slice(0, title.index) : open[3]) ||
      (indent > 3 && !isInList(lines, i))
    ) {
      result.push(lines[i]);
      continue;
    }
    const body: string[] = [];
    while (
      i + 1 < lines.length &&
      (!lines[i + 1].trim() || indentOf(lines[i + 1]) >= indent + 4)
    ) {
      body.push(dedent(lines[++i], indent + 4));
    }
    while (body.length > 0 && !body[body.length - 1].trim()) body.pop();
    const name = open[2].toLowerCase();
    const known = (ADMONITION_TYPES as readonly string[]).includes(name);
    const block = admonitionLines(
      known ? (name as AdmonitionType) : "note",
      title?.[1] || (known ? null : open[2]),
      convertCallouts(body.join("\n"), lang, titles),
      lang,
      titles,
      // The stylesheet upper-cases headings; a title someone wrote stays as written.
      title?.[1] ? ' style="text-transform:none"' : "",
    );
    const pad = " ".repeat(indent);
    result.push(
      ...block
        .join("\n")
        .split("\n")
        .map((line) => (line.trim() ? pad + line : "")),
    );
  }
  return result.join("\n");
}

const DIAGRAM_OPEN_RE = /^([ \t]*)<!--\s*diagram:\s*([^\s>]+)([^>]*)-->\s*$/;
const DIAGRAM_CLOSE_RE = /^\s*<!--\s*\/diagram\s*-->\s*$/;
const IMAGE_FILE_RE = /\.(?:svg|png|jpe?g|gif|webp)$/i;

export interface DiagramOptions {
  /** `markdown.diagrams`: the image folder the markers name files in. */
  folder: string;
  /** Source folder and language, to read the files. */
  srcDir: string;
  lang: string;
}

/** Replace the lines of each diagram block by what `render` returns. */
function replaceDiagrams(
  markdown: string,
  render: (file: string, alt: string) => string,
): string {
  const lines = markdown.split("\n");
  const inCode = fencedCodeLines(lines);
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const open = inCode[i] ? null : DIAGRAM_OPEN_RE.exec(lines[i]);
    const file = open?.[2] ?? "";
    const close = open
      ? lines.findIndex((line, j) => j > i && DIAGRAM_CLOSE_RE.test(line))
      : -1;
    if (!open || close === -1) {
      result.push(lines[i]);
      continue;
    }
    if (
      !IMAGE_FILE_RE.test(file) ||
      /(?:^\/|\\|(?:^|\/)\.\.(?:\/|$))/.test(file)
    ) {
      console.warn(`Diagram skipped, not an image in the folder: ${file}`);
      result.push(...lines.slice(i, close + 1));
    } else {
      const alt = /\balt=(["'])(.*?)\1/.exec(open[3])?.[2];
      const name = path.posix.basename(file, path.posix.extname(file));
      result.push(
        open[1] + render(file, alt || name.replace(/[-_]+/g, " ")),
        "",
      );
    }
    i = close;
  }
  return result.join("\n");
}

/** The file of a shared image: the language's own copy first. */
export function sharedImageFile(
  srcDir: string,
  lang: string,
  relativePath: string,
): string {
  const own = path.join(srcDir, lang, relativePath);
  return fs.existsSync(own) ? own : path.join(srcDir, relativePath);
}

/**
 * Show diagrams as images with their alt text as the caption. An image keeps
 * the styles and ids inside the SVG apart from the page. Diagrams are drawn for
 * paper, so the background is white in the dark theme too.
 */
export function convertDiagrams(
  markdown: string,
  { folder, srcDir, lang }: DiagramOptions,
): string {
  let described = 0;
  return replaceDiagrams(markdown, (file, alt) => {
    const source = sharedImageFile(srcDir, lang, path.join(folder, file));
    let description = "";
    if (!fs.existsSync(source)) {
      console.warn(`Diagram not found: ${folder}/${file} (${lang})`);
    } else if (/\.svg$/i.test(file)) {
      const desc = /<desc\b[^>]*>([\s\S]*?)<\/desc>/i.exec(
        fs.readFileSync(source, "utf-8"),
      )?.[1];
      description = decodeHtmlEntities(stripHtmlTags(desc ?? ""))
        .replace(/\s+/g, " ")
        .trim();
    }
    const text = escapeHtml(alt);
    const id = description ? `diagram-description-${++described}` : "";
    return (
      `<figure class="diagram" style="margin:1.5em 0;text-align:center">` +
      `<img src="/${folder}/${escapeHtml(file)}" alt="${text}"${id && ` aria-describedby="${id}"`} style="background:#fff;border-radius:8px;max-width:100%">` +
      `<figcaption style="margin-top:.5em;font-size:.875em;opacity:.8">${text}</figcaption>` +
      (id && `<div id="${id}" hidden>${escapeHtml(description)}</div>`) +
      `</figure>`
    );
  });
}

/** Diagrams as plain images, for the published `.md` copy. */
export function diagramsToImages(markdown: string, baseUrl: string): string {
  return replaceDiagrams(
    markdown,
    (file, alt) => `![${alt.replace(/[[\]]/g, "\\$&")}](${baseUrl}/${file})`,
  );
}

/** Check a folder setting: a path inside the documents folder, without `..`. */
export function imageFolder(name: string, value: unknown): string {
  const folder =
    typeof value === "string" ? value.replace(/^\.\/|\/+$/g, "") : "";
  if (
    !/^[\w.~-]+(?:\/[\w.~-]+)*$/.test(folder) ||
    /(?:^|\/)\.\.?(?:\/|$)/.test(folder)
  ) {
    throw new Error(
      `${name} must be a folder below the documents folder such as "shared/images", got ${JSON.stringify(value)}`,
    );
  }
  return folder;
}
