/**
 * Rewrite a page's Markdown source for publication at `<lang>/<slug>.md`.
 *
 * Only what would otherwise break at the published URL changes: image paths
 * (made relative to the language root, as the HTML build resolves them),
 * fragment links whose anchor lives on another page, and the `|version|`
 * template variables. Front matter, `<a id>` lines, directives, headings and
 * code are left alone — the WebUI splits the file on those markers.
 */
import path from "path";
import type { AnchorRegistry } from "./markdown-processor-web.js";

export interface PublishMarkdownOptions {
  /** Path of the file actually read, relative to `src/<lang>/` (POSIX). */
  sourcePath: string;
  /** Value substituted for `|version|`, the same one the HTML build uses. */
  version: string;
  /** Slug of the other page that owns `anchorId`, or undefined to leave the link. */
  resolveAnchorPage: (anchorId: string) => string | undefined;
  /** Prefix from the published file to the language root. Default: "". */
  rootPrefix?: string;
  /** Page of a link to another Markdown file; null leaves the link. */
  resolveFileLink?: (
    href: string,
  ) => { slug: string | undefined; hash: string } | null;
  /** Clock for `|year|` / `|date|` / `|version_date|`; tests pin it. */
  now?: Date;
}

export interface PublishedMarkdown {
  markdown: string;
  crossPageLinks: number;
}

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;
// Same image pattern as the HTML pipeline's `rewriteImagePathsForWeb`.
const IMAGE_RE = /!\[([^\]]*)\]\(([^)]+\.(?:png|jpe?g|gif|svg|webp))\)/gi;
const FRAGMENT_LINK_RE = /\]\(#([^)\s]+)\)/g;
const FILE_LINK_RE = /\]\(([^)\s#]+\.md(?:#[^)\s]*)?)\)/gi;
// No whitespace inside the bars and no neighbouring `|` or word character,
// so a table cell such as `| col | version |` never matches.
const TEMPLATE_VAR_RE =
  /(?<![|\w])\|(year|version_date|version|date)\|(?![|\w])/g;
const FENCE_OPEN_RE = /^ {0,3}(`{3,}|~{3,})/;

const splitLines = (text: string): string[] => text.split(/(?<=\n)/);

/** Apply `rewrite` to everything outside fenced blocks and inline code spans. */
function mapProse(text: string, rewrite: (prose: string) => string): string {
  const lines = splitLines(text);
  const out: string[] = [];
  let prose = "";
  for (let i = 0; i < lines.length; i++) {
    const open = FENCE_OPEN_RE.exec(lines[i]);
    // A backtick fence's info string may not contain a backtick (CommonMark).
    const isFence =
      open !== null &&
      !(open[1][0] === "`" && lines[i].slice(open[0].length).includes("`"));
    if (!isFence) {
      prose += lines[i];
      continue;
    }
    out.push(mapParagraphs(prose, rewrite));
    prose = "";
    const fence = open[1];
    const closeRe = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`);
    let block = lines[i];
    while (++i < lines.length) {
      block += lines[i];
      if (closeRe.test(lines[i])) break;
    }
    out.push(block);
  }
  out.push(mapParagraphs(prose, rewrite));
  return out.join("");
}

/** Code spans never cross a blank line, so match them paragraph by paragraph. */
function mapParagraphs(
  text: string,
  rewrite: (prose: string) => string,
): string {
  return text
    .split(/(\n[ \t]*\n)/)
    .map((part, i) => (i % 2 ? part : mapOutsideInlineCode(part, rewrite)))
    .join("");
}

/** A code span opens with a backtick run and closes at the next run of the same length. */
function mapOutsideInlineCode(
  text: string,
  rewrite: (prose: string) => string,
): string {
  let result = "";
  let proseStart = 0;
  let i = 0;
  while (i < text.length) {
    if (text[i] !== "`") {
      i++;
      continue;
    }
    let runEnd = i;
    while (text[runEnd] === "`") runEnd++;
    const run = runEnd - i;
    let close = -1;
    for (let j = runEnd; j < text.length;) {
      if (text[j] !== "`") {
        j++;
        continue;
      }
      let k = j;
      while (text[k] === "`") k++;
      if (k - j === run) {
        close = k;
        break;
      }
      j = k;
    }
    if (close === -1) {
      i = runEnd;
      continue;
    }
    result += rewrite(text.slice(proseStart, i)) + text.slice(i, close);
    proseStart = i = close;
  }
  return result + rewrite(text.slice(proseStart));
}

function substituteVariables(text: string, version: string, now: Date): string {
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const values: Record<string, string> = {
    year,
    version,
    version_date: `${year}.${month}.${day}`,
    date: `${year}/${month}/${day}`,
  };
  return splitLines(text)
    .map((line) =>
      /^\s*\|/.test(line)
        ? line
        : line.replace(TEMPLATE_VAR_RE, (_, name: string) => values[name]),
    )
    .join("");
}

export function rewriteMarkdownForPublish(
  source: string,
  opts: PublishMarkdownOptions,
): PublishedMarkdown {
  const frontmatter = FRONTMATTER_RE.exec(source)?.[0] ?? "";
  // The HTML build substitutes before parsing, so code is included there too.
  let body = substituteVariables(
    source.slice(frontmatter.length),
    opts.version,
    opts.now ?? new Date(),
  );

  const sourceDir = path.posix.dirname(opts.sourcePath);
  const rootPrefix = opts.rootPrefix ?? "";
  let crossPageLinks = 0;
  body = mapProse(body, (prose) =>
    prose
      .replace(IMAGE_RE, (match, alt: string, imgPath: string) => {
        if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(imgPath)) return match;
        const fromLangRoot = path.posix.normalize(
          path.posix.join(sourceDir, imgPath),
        );
        if (fromLangRoot.startsWith("../")) return match;
        return `![${alt}](${rootPrefix}${fromLangRoot})`;
      })
      .replace(FRAGMENT_LINK_RE, (match, rawId: string) => {
        let anchorId = rawId;
        try {
          anchorId = decodeURIComponent(rawId);
        } catch {
          // Malformed escape: look it up as written.
        }
        const page = opts.resolveAnchorPage(anchorId);
        if (!page) return match;
        crossPageLinks++;
        return `](${rootPrefix}${page}.md#${rawId})`;
      })
      .replace(FILE_LINK_RE, (match, href: string) => {
        const target = opts.resolveFileLink?.(href);
        if (!target?.slug) return match;
        const hash = target.hash ? `#${target.hash}` : "";
        return `](${rootPrefix}${target.slug}.md${hash})`;
      }),
  );

  return { markdown: frontmatter + body, crossPageLinks };
}

/**
 * Resolve an anchor to the page that owns it, mirroring the HTML build's
 * `rewriteCrossPageLinks`: an anchor present on the current page stays local,
 * otherwise an explicit `<a id>` wins over a heading. Unknown anchors stay.
 */
export function anchorPageResolver(
  registry: AnchorRegistry,
  currentSlug: string,
): (anchorId: string) => string | undefined {
  return (anchorId) => {
    const entries = registry.anchors.get(anchorId);
    if (!entries || entries.length === 0) return undefined;
    if (entries.some((e) => e.chapterSlug === currentSlug)) return undefined;
    return (entries.find((e) => e.source === "explicit") ?? entries[0])
      .chapterSlug;
  };
}
