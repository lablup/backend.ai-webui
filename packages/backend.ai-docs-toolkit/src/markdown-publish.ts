/**
 * Rewrite a page's Markdown source for publication at `<lang>/<slug>.md`.
 *
 * Only what would otherwise break at the published URL changes: image paths
 * (made relative to the language root, as the HTML build resolves them),
 * fragment links whose anchor lives on another page, and the `|version|`
 * template variables. Front matter, `<a id>` lines, directives, headings and
 * code are left alone — the WebUI splits the file on those markers.
 */
import { mapOutsideCode } from "./code-fences.js";
import { diagramsToImages, publishedImagePath } from "./site-syntax.js";
import path from "path";
import type { AnchorRegistry } from "./markdown-processor-web.js";
import { safeDecode } from "./page-address.js";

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
  /** Image folders beside the language folder that are published inside it. */
  sharedFolders?: readonly string[];
  /** `markdown.callouts`: a block in the body of a `!!!` callout is not code. */
  callouts?: boolean;
  /** `markdown.diagrams`: show diagram blocks as images of this folder. */
  diagramFolder?: string;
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
const FRAGMENT_LINK_RE = /(\]\()(#[^)\s]+)(?=\))/g;
// Also with a title, in `<…>`, as a reference definition and as an HTML link.
const LINK_RE =
  /(\]\([ \t]*<?|^ {0,3}\[[^\]\n]+\]:[ \t]*<?|<a\s[^<>]*?\bhref\s*=\s*["']?)([^)\s<>"']+)/gim;
// No whitespace inside the bars and no neighbouring `|` or word character,
// so a table cell such as `| col | version |` never matches.
const TEMPLATE_VAR_RE =
  /(?<![|\w])\|(year|version_date|version|date)\|(?![|\w])/g;

const splitLines = (text: string): string[] => text.split(/(?<=\n)/);

/** Apply `rewrite` to everything outside fenced blocks and inline code spans. */
export const mapProse = (
  text: string,
  rewrite: (prose: string) => string,
): string => mapOutsideCode(text, (prose) => mapParagraphs(prose, rewrite));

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

/** `v|version|` (the 26.4 manual) with a version such as `v26.4.10` shows one `v`. */
export const dropDoubledV = (text: string, version: string): string =>
  version.startsWith("v")
    ? text.replace(/(?<![|\w])v(?=\|version\|(?![|\w]))/g, "")
    : text;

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
        : dropDoubledV(line, version).replace(
            TEMPLATE_VAR_RE,
            (_, name: string) => values[name],
          ),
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
  const linkRe = opts.resolveFileLink ? LINK_RE : FRAGMENT_LINK_RE;
  let crossPageLinks = 0;
  body = mapProse(body, (prose) =>
    prose
      .replace(IMAGE_RE, (match, alt: string, imgPath: string) => {
        if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(imgPath)) return match;
        const published = publishedImagePath(
          path.posix.normalize(path.posix.join(sourceDir, imgPath)),
          opts.sharedFolders,
        );
        return published === null
          ? match
          : `![${alt}](${rootPrefix}${published})`;
      })
      .replace(linkRe, (match, lead: string, href: string) => {
        if (href.startsWith("#")) {
          const page = opts.resolveAnchorPage(safeDecode(href.slice(1)));
          if (!page) return match;
          crossPageLinks++;
          return `${lead}${rootPrefix}${page}.md${href}`;
        }
        const target = opts.resolveFileLink?.(href);
        if (!target?.slug) return match;
        const hash = target.hash ? `#${target.hash}` : "";
        return `${lead}${rootPrefix}${target.slug}.md${hash}`;
      }),
  );

  if (opts.diagramFolder) {
    body = diagramsToImages(
      body,
      `${rootPrefix}${opts.diagramFolder}`,
      opts.callouts,
    );
  }

  return { markdown: frontmatter + body, crossPageLinks };
}

/**
 * Resolve an anchor to the page that owns it, mirroring the HTML build's
 * `rewriteCrossPageLinks`: an `<a id>` of the current page stays local, then an
 * `<a id>` of another page wins over any heading, and a heading of the current
 * page over one elsewhere. Unknown anchors stay. `ownIds` are the ids in the
 * current page's HTML; the registry holds an `<a id>` two pages repeat only once.
 */
export function anchorPageResolver(
  registry: AnchorRegistry,
  currentSlug: string,
  ownIds: ReadonlySet<string> = new Set(),
): (anchorId: string) => string | undefined {
  return (anchorId) => {
    const entries = registry.anchors.get(anchorId);
    if (!entries || entries.length === 0) return undefined;
    const here = entries.filter((e) => e.chapterSlug === currentSlug);
    if (here.some((e) => e.source === "explicit" || ownIds.has(anchorId)))
      return undefined;
    const explicit = entries.find((e) => e.source === "explicit");
    if (here.length > 0) return explicit?.chapterSlug;
    return (explicit ?? entries[0]).chapterSlug;
  };
}
