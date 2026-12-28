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

// What follows the name cannot start with a name character, so a long name is read only once.
const CALLOUT_RE =
  /^([ \t]*)!!![ \t]+([A-Za-z][\w-]*)((?:[^\w\n\r\u2028\u2029-].*)?)$/;
const LIST_ITEM_RE = /^[ \t]*([-*+]|\d+[.)])([ \t]+)/;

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

/** Drop `columns` columns of indentation; what follows stays as written. */
function dedent(line: string, columns: number): string {
  let at = 0;
  let i = 0;
  for (; at < columns && /[ \t]/.test(line[i] ?? ""); i++) {
    at += line[i] === "\t" ? 4 - (at % 4) : 1;
  }
  return " ".repeat(Math.max(0, at - columns)) + line.slice(i);
}

/**
 * The column where the list item around an indented line starts its text, 0
 * outside a list, or null when the line is indented code. With `callouts`, the
 * body of a `!!!` callout that is not converted yet counts like a list item.
 */
function contentColumn(
  lines: readonly string[],
  index: number,
  callouts = false,
): number | null {
  const indent = indentOf(lines[index]);
  let outer = indent;
  for (let i = index - 1; i >= 0 && outer > 0; i--) {
    if (!lines[i].trim() || indentOf(lines[i]) >= outer) continue;
    outer = indentOf(lines[i]);
    const item = LIST_ITEM_RE.exec(lines[i]);
    let column = outer + 4;
    if (item) {
      // Text more than 4 columns after the marker is code inside the item.
      const marker = outer + item[1].length;
      const text =
        marker + indentOf(lines[i].slice(item[0].length - item[2].length));
      column = text - marker > 4 ? marker + 1 : text;
    } else if (!callouts || !CALLOUT_RE.test(lines[i])) continue;
    if (column > indent) continue;
    if (contentColumn(lines, i, callouts) === null) return null;
    return indent - column > 3 ? null : column;
  }
  return indent > 3 ? null : 0;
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
    const column = open && contentColumn(lines, i);
    if (
      !open ||
      column === null ||
      !/^[\w \t-]*$/.test(title ? open[3].slice(0, title.index) : open[3])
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
    // Outside a list, `convertIndentedNotes` would quote lines indented by 3.
    const pad = column > 0 ? " ".repeat(indent) : "";
    result.push(
      ...block
        .join("\n")
        .split("\n")
        .map((line) => (line.trim() ? pad + line : "")),
    );
  }
  return result.join("\n");
}

const DIAGRAM_OPEN_RE = /^([ \t]*)<!--\s*diagram:\s*(\S+?)(\s.*?)?-->\s*$/;
const DIAGRAM_MARK_RE = /^\s*<!--\s*diagram:/;
const DIAGRAM_CLOSE_RE = /^\s*<!--\s*\/diagram\s*-->\s*$/;
const IMAGE_FILE_RE = /\.(?:svg|png|jpe?g|gif|webp)$/i;

export interface DiagramOptions {
  /** `markdown.diagrams`: the image folder the markers name files in. */
  folder: string;
  /** Source folder and language, to read the files. */
  srcDir: string;
  lang: string;
  /** Told about a block that shows no image. */
  report?: (problem: string) => void;
}

/**
 * Replace the lines of each diagram block by what `render` returns. A block
 * that cannot be read stays as written and is reported; one in code is text.
 */
function replaceDiagrams(
  markdown: string,
  render: (file: string, alt: string) => string,
  report: (problem: string) => void = () => {},
  callouts = false,
): string {
  const lines = markdown.split("\n");
  const inCode = fencedCodeLines(lines);
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const column =
      !inCode[i] && DIAGRAM_MARK_RE.test(lines[i])
        ? contentColumn(lines, i, callouts)
        : null;
    const open = column === null ? null : DIAGRAM_OPEN_RE.exec(lines[i]);
    const file = open?.[2] ?? "";
    const end = open
      ? lines.findIndex(
          (line, j) =>
            j > i &&
            !inCode[j] &&
            (DIAGRAM_CLOSE_RE.test(line) || DIAGRAM_MARK_RE.test(line)),
        )
      : -1;
    const close = end !== -1 && DIAGRAM_CLOSE_RE.test(lines[end]) ? end : -1;
    if (!open || close === -1) {
      if (open) report(`diagram: ${file} (no closing marker)`);
      else if (column !== null) {
        report(`${lines[i].trim()} (not a diagram marker)`);
      }
      result.push(lines[i]);
      continue;
    }
    if (
      !IMAGE_FILE_RE.test(file) ||
      /(?:^\/|\\|(?:^|\/)\.\.(?:\/|$))/.test(file)
    ) {
      report(`diagram: ${file} (not an image in the folder)`);
      result.push(...lines.slice(i, close + 1));
    } else {
      const alt = /\balt=(["'])(.*?)\1/.exec(open[3] ?? "")?.[2];
      const name = path.posix.basename(file, path.posix.extname(file));
      result.push(
        (column ? open[1] : "") +
          render(file, alt || name.replace(/[-_]+/g, " ")),
        "",
      );
    }
    i = close;
  }
  return result.join("\n");
}

/** The checked folders of `website.sharedImageDirs` and `markdown.diagrams`. */
export function sharedFolders(
  config:
    | {
        website?: { sharedImageDirs?: string[] };
        markdown?: { diagrams?: string };
      }
    | undefined,
): string[] {
  const folders = (config?.website?.sharedImageDirs ?? []).map((value) =>
    imageFolder("website.sharedImageDirs", value),
  );
  const diagrams = config?.markdown?.diagrams;
  if (diagrams) folders.push(imageFolder("markdown.diagrams", diagrams));
  return [...new Set(folders)];
}

/**
 * Where an image is published in the language folder, from its path relative
 * to that folder in the source; null for a file that is not published. A shared
 * folder lies next to the language folder and is published inside it.
 */
export function publishedImagePath(
  fromLangDir: string,
  shared: readonly string[] = [],
): string | null {
  if (!fromLangDir.startsWith("../")) return fromLangDir;
  const fromSrcDir = fromLangDir.slice(3);
  return shared.some((folder) => fromSrcDir.startsWith(`${folder}/`))
    ? fromSrcDir
    : null;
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
  { folder, srcDir, lang, report = () => {} }: DiagramOptions,
): string {
  let described = 0;
  const render = (file: string, alt: string): string => {
    const source = sharedImageFile(srcDir, lang, path.join(folder, file));
    let description = "";
    if (!fs.existsSync(source)) {
      report(`diagram: ${folder}/${file} (no such file)`);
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
      `<img src="/${folder}/${escapeHtml(file)}" alt="${text}"${id && ` aria-describedby="${id}"`} style="background:#fff;border-radius:8px;max-width:100%;height:auto">` +
      `<figcaption style="color:var(--bai-text-2)">${text}</figcaption>` +
      (id && `<div id="${id}" hidden>${escapeHtml(description)}</div>`) +
      `</figure>`
    );
  };
  return replaceDiagrams(markdown, render, report);
}

/** Diagrams as plain images, for the published `.md` copy. */
export function diagramsToImages(
  markdown: string,
  baseUrl: string,
  callouts = false,
): string {
  return replaceDiagrams(
    markdown,
    (file, alt) => `![${alt.replace(/[\\[\]]/g, "\\$&")}](${baseUrl}/${file})`,
    undefined,
    callouts,
  );
}

/** Check a folder setting: a path inside the documents folder, without `..`. */
export function imageFolder(name: string, value: unknown): string {
  const given = typeof value === "string" ? value : "";
  const start = given.startsWith("./") ? 2 : 0;
  let end = given.length;
  while (end > start && given[end - 1] === "/") end--;
  const folder = given.slice(start, end);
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
