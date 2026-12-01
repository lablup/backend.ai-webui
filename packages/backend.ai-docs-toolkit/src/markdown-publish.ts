/**
 * Rewrite a page's Markdown source for publication at `<lang>/<slug>.md`.
 *
 * Only what would otherwise break at the published URL changes: image paths
 * (made relative to the language root, as the HTML build resolves them),
 * fragment links whose anchor lives on another page, and the `|version|`
 * template variables. Front matter, `<a id>` lines, directives and headings
 * are left alone — the WebUI splits the file on them.
 */
import path from "path";
import { substituteTemplateVars } from "./markdown-processor.js";
import type { AnchorRegistry } from "./markdown-processor-web.js";

export interface PublishMarkdownOptions {
  /** `book.config.yaml` nav path of the page, e.g. `overview/overview.md`. */
  navPath: string;
  /** Value substituted for `|version|`, the same one the HTML build uses. */
  version: string;
  /** Slug of the other page that owns `anchorId`, or undefined to leave the link. */
  resolveAnchorPage: (anchorId: string) => string | undefined;
}

export interface PublishedMarkdown {
  markdown: string;
  crossPageLinks: number;
}

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;
// Same image pattern as the HTML pipeline's `rewriteImagePathsForWeb`.
const IMAGE_RE = /!\[([^\]]*)\]\(([^)]+\.(?:png|jpe?g|gif|svg|webp))\)/gi;
const FRAGMENT_LINK_RE = /\]\(#([^)\s]+)\)/g;

export function rewriteMarkdownForPublish(
  source: string,
  opts: PublishMarkdownOptions,
): PublishedMarkdown {
  const frontmatter = FRONTMATTER_RE.exec(source)?.[0] ?? "";
  let body = source.slice(frontmatter.length);

  body = substituteTemplateVars(body, opts.version);

  const navDir = path.posix.dirname(opts.navPath);
  body = body.replace(IMAGE_RE, (match, alt: string, imgPath: string) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(imgPath)) return match;
    const fromLangRoot = path.posix.normalize(path.posix.join(navDir, imgPath));
    if (fromLangRoot.startsWith("../")) return match;
    return `![${alt}](${fromLangRoot})`;
  });

  let crossPageLinks = 0;
  body = body.replace(FRAGMENT_LINK_RE, (match, rawId: string) => {
    let anchorId = rawId;
    try {
      anchorId = decodeURIComponent(rawId);
    } catch {
      // Malformed escape: look it up as written.
    }
    const page = opts.resolveAnchorPage(anchorId);
    if (!page) return match;
    crossPageLinks++;
    return `](${page}.md#${rawId})`;
  });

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
