/**
 * Markdown processor for web preview with extended syntax support.
 * Supports: admonitions, code block titles, line highlighting, details/summary.
 */

import fs from "fs";
import path from "path";
import { Marked } from "marked";
import {
  slugify,
  deduplicateH1,
  substituteTemplateVars,
  normalizeRstTables,
  convertIndentedNotes,
  resolveMarkdownPath,
} from "./markdown-processor.js";
import type { Chapter, Heading } from "./markdown-processor.js";
import {
  processAdmonitions,
  processCodeBlockMeta,
  parseHighlightLines,
  parseShellSessionLines,
  escapeHtml,
  stripHtmlTags,
  decodeHtmlEntities,
  getFigureLabel,
  parseImageSizeHint,
  parseFrontmatter,
  frontmatterString,
} from "./markdown-extensions.js";
import {
  convertCallouts,
  convertDiagrams,
  imageFolder,
  publishedImagePath,
  sharedFolders,
} from "./site-syntax.js";
import { joinWideLines } from "./cjk-line-breaks.js";
import { mapOutsideCode } from "./code-fences.js";
import { dropDoubledV, mapProse } from "./markdown-publish.js";
import {
  createHeadingIds,
  FRAME_IDS,
  splitExplicitId,
} from "./heading-ids.js";
import {
  idPrefix,
  pageSectionId,
  pageFile,
  pageHref,
  pageSlug,
  parseFileLink,
  safeDecode,
  resolvePageUrls,
  type PageUrls,
} from "./page-address.js";
import type { ResolvedDocConfig } from "./config.js";
import { DEFAULT_CODE_LIGHT_THEME } from "./config.js";
import { highlight as shikiHighlight } from "./shiki-highlighter.js";
import { findMarkdownFileLinks } from "./link-check.js";

export type { Chapter, Heading };

interface NavEntry {
  /** Optional since FR-3277 — frontmatter `navTitle` / H1 supply the label. */
  title?: string;
  path: string;
}

// ── Anchor resolution types ────────────────────────────────────

export interface AnchorEntry {
  /** Chapter slug that owns this anchor */
  chapterSlug: string;
  /** Nav path of the source file (e.g., "vfolder/vfolder.md") */
  filePath: string;
  /** Source: heading-derived or explicit <a id> tag */
  source: "heading" | "explicit";
  /** The final ID as it appears in the rendered HTML */
  resolvedId: string;
}

export interface AnchorRegistry {
  /** Maps raw anchor ID (as written in markdown) to its entries */
  anchors: Map<string, AnchorEntry[]>;
  /** Set of all resolved IDs for quick "already resolved?" checks */
  resolvedIds: Set<string>;
  /** Rendered page by source path, for links to `.md` files */
  slugByPath: Map<string, string>;
}

export interface LinkDiagnostic {
  type:
    | "broken-link"
    | "duplicate-anchor"
    | "ambiguous-link"
    | "duplicate-page"
    | "markdown-file-link"
    | "missing-image"
    | "moved-address";
  /**
   * The anchor; for `markdown-file-link` and `missing-image`, the URL; for
   * `duplicate-page`, the slug the pages share.
   */
  anchorId: string;
  /** Set when the link names a file: the href as written. */
  href?: string;
  sourceFile: string;
  message: string;
}

/**
 * Rewrite image paths for web preview.
 * Resolves relative image paths from the md file's directory to absolute URL paths
 * that the preview server can serve.
 */
function rewriteImagePathsForWeb(
  markdown: string,
  mdFilePath: string,
  lang: string,
  srcDir: string,
  shared: readonly string[] = [],
): string {
  const mdDir = path.dirname(mdFilePath);
  const langDir = path.resolve(srcDir, lang);
  // Without shared folders, paths in inline code are rewritten as before.
  const mapText = shared.length > 0 ? mapProse : mapOutsideCode;
  return mapText(markdown, (prose) => prose.replace(
    /!\[([^\]]*)\]\(([^)]+\.(?:png|jpe?g|gif|svg|webp))\)/gi,
    (match, alt, imgPath) => {
      // Skip already-absolute URLs
      if (/^(?:https?|file):\/\//.test(imgPath)) return match;

      // Treat leading-slash paths as already web-absolute
      if (imgPath.startsWith("/")) return match;

      // Resolve relative to the md file's directory
      const resolved = path.resolve(mdDir, imgPath);

      // Only files of the language directory and of shared folders are published
      const published = publishedImagePath(
        path.relative(langDir, resolved).split(path.sep).join("/"),
        shared,
      );
      return published === null ? match : `![${alt}](/${published})`;
    },
  ));
}

/**
 * Fix legacy malformed cross-reference links where HTML tags leaked into href.
 * This handles a narrow edge case from RST-to-Markdown migration.
 */
function fixMalformedCrossReferences(
  html: string,
  toId: (anchor: string) => string,
): string {
  return html.replace(
    /href="#([^"]*)<([^>]+)>[^"]*"/g,
    (_, _text, anchor) => `href="#${toId(anchor)}"`,
  );
}

// ── Anchor resolution functions ────────────────────────────────

interface RenderedChapter {
  chapter: Chapter;
  /** Nav path. */
  filePath: string;
  /** The file read, relative to the language folder; differs for a path fallback. */
  sourcePath: string;
}

/** An `id` on any element, `<span id="pools">` included. */
const ELEMENT_ID_RE =
  /<[a-z][a-z0-9-]*\s(?:[^<>]*?\s)?id=(?:"([^"<>]+)"|'([^'<>]+)'|([^\s"'<>=`]+))/gi;

export function elementIds(html: string): string[] {
  return Array.from(
    html.matchAll(ELEMENT_ID_RE),
    ([, double, single, bare]) => double ?? single ?? bare,
  );
}

const URL_ATTR_RE =
  /(\s(?:href|src)=)(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+))/gi;

/** Rewrite `href` and `src` in tags; null leaves one as written. */
function mapUrls(
  html: string,
  tagRe: RegExp,
  rewrite: (url: string) => string | null,
): string {
  return html.replace(tagRe, (tag) =>
    tag.replace(URL_ATTR_RE, (match, lead, double, single, bare) => {
      const url = rewrite(double ?? single ?? bare);
      return url === null ? match : `${lead}"${url}"`;
    }),
  );
}

/**
 * Make relative image addresses in HTML tags and links start at the language
 * folder, as `rewriteImagePathsForWeb` does for `![](…)`. Folder addresses put
 * the page deeper than its source, so the written path would not work.
 */
function rewriteHtmlImagePaths(html: string, sourcePath: string): string {
  return mapUrls(html, /<(?:a|img|source)\s[^<>]*>/gi, (url) => {
    if (!/^(?![a-z][a-z0-9+.-]*:|\/)[^?#]+\.(?:png|jpe?g|gif|svg|webp)$/i.test(url))
      return null;
    const target = path.posix.join(path.posix.dirname(sourcePath), url);
    return target.startsWith("../") ? null : `/${target}`;
  });
}

/**
 * Build a global anchor registry from rendered chapters.
 * Uses actual heading IDs from the Marked renderer (guarantees ID accuracy)
 * and extracts explicit <a id="..."> anchors from rendered HTML.
 */
function buildAnchorRegistryFromRendered(
  rendered: RenderedChapter[],
  sourceIds: boolean,
  diagnostics: LinkDiagnostic[],
): AnchorRegistry {
  const anchors = new Map<string, AnchorEntry[]>();
  const resolvedIds = new Set<string>();
  const slugByPath = new Map([
    ...rendered.map((r) => [r.sourcePath, r.chapter.slug] as const),
    ...rendered.map(
      (r) => [path.posix.normalize(r.filePath), r.chapter.slug] as const,
    ),
  ]);

  const addEntry = (rawId: string, entry: AnchorEntry) => {
    const existing = anchors.get(rawId) ?? [];
    existing.push(entry);
    anchors.set(rawId, existing);
    resolvedIds.add(entry.resolvedId);
  };

  for (const { chapter, filePath } of rendered) {
    // Register headings using IDs from the Marked renderer (already accurate)
    for (const heading of chapter.headings) {
      resolvedIds.add(heading.id);

      // Derive the raw slug by stripping the chapter-slug prefix
      const prefix = idPrefix(chapter.slug) + "-";
      const rawSlug =
        !sourceIds && heading.id.startsWith(prefix)
        ? heading.id.slice(prefix.length)
        : heading.id;

      addEntry(rawSlug, {
        chapterSlug: chapter.slug,
        filePath,
        source: "heading",
        resolvedId: heading.id,
      });
    }

    if (sourceIds) {
      // Ids belong to their page here, so every page registers its own.
      const headingIds = new Set(chapter.headings.map((h) => h.id));
      const seen = new Set<string>();
      for (const id of elementIds(chapter.htmlContent)) {
        if (seen.has(id)) {
          diagnostics.push({
            type: "duplicate-anchor",
            anchorId: id,
            sourceFile: filePath,
            message: `The id "${id}" is used more than once in ${filePath}; links open the first one`,
          });
          continue;
        }
        seen.add(id);
        if (FRAME_IDS.has(id) || id === pageSectionId(chapter.slug)) {
          throw new Error(
            `${filePath}: the id "${id}" is used by the page itself, choose another one.`,
          );
        }
        if (headingIds.has(id)) continue;
        addEntry(id, {
          chapterSlug: chapter.slug,
          filePath,
          source: "explicit",
          resolvedId: id,
        });
      }
      continue;
    }

    // Extract explicit <a ... id="..."> anchors from rendered HTML
    const explicitRegex = /<a\s+[^>]*?\bid="([^"]+)"[^>]*>/g;
    let match;
    while ((match = explicitRegex.exec(chapter.htmlContent)) !== null) {
      const anchorId = match[1];
      // Skip heading IDs (already registered above)
      if (resolvedIds.has(anchorId)) continue;

      addEntry(anchorId, {
        chapterSlug: chapter.slug,
        filePath,
        source: "explicit",
        resolvedId: anchorId,
      });
      resolvedIds.add(anchorId);
    }
  }

  return { anchors, resolvedIds, slugByPath };
}

/**
 * Detect duplicate anchors across different chapters and record diagnostics.
 */
function detectDuplicateAnchors(
  registry: AnchorRegistry,
  diagnostics: LinkDiagnostic[],
): void {
  for (const [anchorId, entries] of registry.anchors) {
    const chaptersWithExplicit = [
      ...new Set(
        entries.filter((e) => e.source === "explicit").map((e) => e.filePath),
      ),
    ];
    if (chaptersWithExplicit.length > 1) {
      diagnostics.push({
        type: "duplicate-anchor",
        anchorId,
        sourceFile: chaptersWithExplicit.join(", "),
        message: `Duplicate explicit anchor <a id="${anchorId}"> in: ${chaptersWithExplicit.join(", ")}`,
      });
    }
  }
}

/**
 * Detect pages that share a slug: both are written to `<slug>.html`, so only
 * the last one would be published. One page listed twice loses nothing.
 */
function detectDuplicatePages(
  pages: ReadonlyArray<{ slug: string; filePath: string }>,
  diagnostics: LinkDiagnostic[],
  pageUrls: PageUrls,
): void {
  const pathsBySlug = new Map<string, Set<string>>();
  for (const { slug, filePath } of pages) {
    const paths = pathsBySlug.get(slug) ?? new Set();
    pathsBySlug.set(slug, paths.add(path.posix.normalize(filePath)));
  }
  for (const [slug, paths] of pathsBySlug) {
    if (paths.size < 2) continue;
    const files = [...paths].join(", ");
    diagnostics.push({
      type: "duplicate-page",
      anchorId: slug,
      sourceFile: files,
      message: `${pageFile(slug, pageUrls)}: ${files}`,
    });
  }
}

/**
 * Rewrite fragment-only links (#anchor) using the global anchor registry.
 *
 * Resolution order for each href="#anchorId":
 * 1. If anchorId is already a resolved ID (e.g., chapter-prefixed heading ID) → skip
 * 2. Look up anchorId in registry
 * 3. Prefer entries in the current chapter (same-page priority), but an
 *    explicit `<a id>` of another chapter over a heading that is only here
 * 4. For cross-chapter links:
 *    - single-page mode: rewrite to #resolvedId
 *    - multi-page mode: rewrite to ./targetChapter.html#resolvedId
 */
function rewriteCrossPageLinks(
  html: string,
  currentChapterSlug: string,
  registry: AnchorRegistry,
  diagnostics: LinkDiagnostic[],
  sourceFile: string,
  multiPage: boolean,
  pageUrls: PageUrls,
  sourceIds: boolean,
): string {
  const reportedAnchors = new Set<string>();
  const ownIds = new Set(elementIds(html));
  return html.replace(/href="#([^"]+)"/g, (fullMatch, rawAnchorId: string) => {
    // Marked URL-encodes non-ASCII characters in href attributes (e.g. Korean,
    // Japanese). Decode here so the registry lookup uses the same unencoded
    // form that slugify() and buildAnchorRegistryFromRendered() produce.
    const anchorId = safeDecode(rawAnchorId);
    // Already a resolved ID (e.g., heading hash-links from the renderer) → skip
    // But only if the ID belongs to the current chapter; otherwise fall through
    // to cross-chapter resolution below.
    if (registry.resolvedIds.has(anchorId)) {
      const entries = registry.anchors.get(anchorId);
      const inCurrentChapter = entries?.some(
        (e) => e.chapterSlug === currentChapterSlug,
      );
      // The registry holds a repeated `<a id>` once, so ask the page itself.
      if (!entries || (inCurrentChapter && ownIds.has(anchorId))) {
        return fullMatch;
      }
    }

    // With ids as written, `#id` means this page, as in the source.
    const entries = registry.anchors
      .get(anchorId)
      ?.filter((e) => !sourceIds || e.chapterSlug === currentChapterSlug);
    if (!entries || entries.length === 0) {
      if (!reportedAnchors.has(anchorId)) {
        reportedAnchors.add(anchorId);
        diagnostics.push({
          type: "broken-link",
          anchorId,
          sourceFile,
          message: `No matching anchor found for #${anchorId}`,
        });
      }
      return fullMatch;
    }

    // Prefer entries in the current chapter (same-page priority)
    const sameChapter = entries.filter(
      (e) => e.chapterSlug === currentChapterSlug,
    );
    if (sameChapter.length > 0) {
      // Explicit anchors keep their raw ID which already works in-page
      const explicit = sameChapter.find((e) => e.source === "explicit");
      if (explicit) return fullMatch;
      const elsewhere = entries.find((e) => e.source === "explicit");
      // Heading-only: rewrite to chapter-prefixed resolved ID
      if (!elsewhere) return `href="#${sameChapter[0].resolvedId}"`;
      // Single-page mode: the <a id> is in the same document
      if (!multiPage) return fullMatch;
      return `href="${pageHref(currentChapterSlug, elsewhere.chapterSlug, pageUrls)}#${elsewhere.resolvedId}"`;
    }

    // Cross-chapter link — resolve target first so diagnostic is accurate
    const targetExplicit = entries.find((e) => e.source === "explicit");
    const target = targetExplicit ?? entries[0];

    const uniqueChapters = [...new Set(entries.map((e) => e.chapterSlug))];
    if (uniqueChapters.length > 1 && !reportedAnchors.has(anchorId)) {
      reportedAnchors.add(anchorId);
      diagnostics.push({
        type: "ambiguous-link",
        anchorId,
        sourceFile,
        message: `Ambiguous link #${anchorId} found in chapters: ${uniqueChapters.join(", ")}. Resolved to: ${target.chapterSlug}`,
      });
    }

    if (multiPage) {
      return `href="${pageHref(currentChapterSlug, target.chapterSlug, pageUrls)}#${target.resolvedId}"`;
    }

    // Single-page mode: explicit <a id> tags are all in one page, link works as-is
    if (target.source === "explicit") {
      return fullMatch;
    }
    return `href="#${target.resolvedId}"`;
  });
}

/**
 * Rewrite links to other Markdown files (`fleet.md#pools`) to their pages.
 * A link whose file or anchor does not exist is reported as broken.
 */
function rewriteFileLinks(
  { chapter, filePath, sourcePath }: RenderedChapter,
  idsBySlug: ReadonlyMap<string, ReadonlySet<string>>,
  registry: AnchorRegistry,
  diagnostics: LinkDiagnostic[],
  pageUrls: PageUrls,
): string {
  const reported = new Set<string>();
  const report = (href: string, message: string) => {
    if (reported.has(href)) return;
    reported.add(href);
    diagnostics.push({
      type: "broken-link",
      anchorId: href.split("#")[1] ?? "",
      href,
      sourceFile: filePath,
      message,
    });
  };
  return mapUrls(chapter.htmlContent, /<a\s[^<>]*>/gi, (href) => {
    const target = parseFileLink(href, sourcePath, registry.slugByPath);
    if (!target) return null;
    if (target.slug === undefined) {
      report(href, `No page of this site for ${href}`);
      return null;
    }
    const page = pageHref(chapter.slug, target.slug, pageUrls);
    if (!target.hash) return page || "./";
    const anchorId = safeDecode(target.hash);
    if (idsBySlug.get(target.slug)?.has(anchorId)) {
      return `${page}#${target.hash}`;
    }
    // With prefixed ids, a heading is also found by its title alone.
    const heading = registry.anchors
      .get(anchorId)
      ?.find((e) => e.chapterSlug === target.slug);
    if (!heading) report(href, `No anchor #${anchorId} for ${href}`);
    return `${page}#${heading?.resolvedId ?? target.hash}`;
  });
}

/**
 * Log link and image diagnostics to the console.
 */
export function reportLinkDiagnostics(diagnostics: LinkDiagnostic[]): void {
  const broken = diagnostics.filter((d) => d.type === "broken-link");
  const duplicates = diagnostics.filter((d) => d.type === "duplicate-anchor");
  const ambiguous = diagnostics.filter((d) => d.type === "ambiguous-link");
  const markdownFiles = diagnostics.filter(
    (d) => d.type === "markdown-file-link",
  );
  const missingImages = diagnostics.filter((d) => d.type === "missing-image");
  const duplicatePages = diagnostics.filter((d) => d.type === "duplicate-page");

  const moved = diagnostics.filter((d) => d.type === "moved-address");
  if (moved.length > 0) {
    console.warn(`\n⚠ Old addresses that lead nowhere (${moved.length}):`);
    for (const d of moved) console.warn(`  ${d.message}`);
  }
  if (duplicatePages.length > 0) {
    console.warn(
      `\n⚠ Pages with the same address (${duplicatePages.length}) — only the last one is published, rename the others:`,
    );
    for (const d of duplicatePages) {
      console.warn(`  ${d.message}`);
    }
  }
  if (duplicates.length > 0) {
    console.warn(`\n⚠ Duplicate anchors (${duplicates.length}):`);
    for (const d of duplicates) {
      console.warn(`  ${d.message}`);
    }
  }
  if (broken.length > 0) {
    console.warn(`\n⚠ Broken links (${broken.length}):`);
    for (const d of broken) {
      console.warn(`  [${d.sourceFile}] ${d.href ?? `#${d.anchorId}`}`);
    }
  }
  if (markdownFiles.length > 0) {
    console.warn(
      `\n⚠ Links to .md files (${markdownFiles.length}) — link to an #anchor on that page instead:`,
    );
    for (const d of markdownFiles) {
      console.warn(`  [${d.sourceFile}] ${d.anchorId}`);
    }
  }
  if (missingImages.length > 0) {
    console.warn(
      `\n⚠ Missing images (${missingImages.length}) — not in an images/ folder the build copies:`,
    );
    for (const d of missingImages) {
      console.warn(`  [${d.sourceFile}] ${d.anchorId}`);
    }
  }
  if (ambiguous.length > 0) {
    console.log(`\nℹ Ambiguous links (${ambiguous.length}):`);
    for (const d of ambiguous) {
      console.log(`  [${d.sourceFile}] ${d.message}`);
    }
  }
}

/**
 * Build a custom Marked renderer for web preview.
 * Handles headings with anchor links, images with doc-image class,
 * and code blocks with title/line-highlighting support.
 *
 * Code blocks: F4 swaps the legacy `escapeHtml` body with Shiki-tokenized
 * inner HTML. Tokenization is async (Shiki loads grammars on demand) so a
 * pre-pass populates `highlightedCode` (keyed by `lang\0source`) before
 * `marked.parse()` runs. The renderer is purely sync here — it just looks
 * up the pre-rendered HTML, falling back to `escapeHtml` if the lookup
 * misses (defensive: should not happen because the pre-pass walks the
 * exact same tokens marked will render).
 */
function buildWebRenderer(
  chapterSlug: string,
  headings: Heading[],
  options?: {
    chapterIndex?: number;
    lang?: string;
    figureLabels?: Record<string, string>;
    /** Pre-rendered Shiki HTML keyed by `${lang}\0${code}`. */
    highlightedCode?: Map<string, string>;
    /** `{#id}` of each heading in page order, for `markdown.headingIds: source`. */
    explicitIds?: ReadonlyArray<string | undefined>;
    /** The id of a title; unset when ids start with the page's name. */
    sourceHeadingId?: (title: string) => string;
  },
) {
  let imgCounter = 0;
  const chapterIndex = options?.chapterIndex ?? 0;
  const figureLabel = getFigureLabel(options?.lang, options?.figureLabels);
  const highlightedCode = options?.highlightedCode;

  return {
    heading(rawText: string, level: number, _raw: string): string {
      const sourceHeadingId = options?.sourceHeadingId;
      const explicitId = options?.explicitIds?.[headings.length];
      const text = explicitId
        ? rawText.slice(0, rawText.lastIndexOf("{")).trimEnd()
        : rawText;
      const plainText = decodeHtmlEntities(stripHtmlTags(text));
      const id = sourceHeadingId
        ? (explicitId ?? sourceHeadingId(plainText))
        : `${idPrefix(chapterSlug)}-${explicitId ?? slugify(plainText)}`;
      headings.push({ level, text: plainText, id });
      const escapedPlainText = escapeHtml(plainText);
      return `<h${level} id="${id}">${text}<a class="hash-link" href="#${id}" aria-label="Direct link to ${escapedPlainText}">#</a></h${level}>\n`;
    },
    image(href: string, title: string | null, text: string): string {
      const titleAttr = title ? ` title="${title}"` : "";
      const { cleanAlt, sizeHint } = parseImageSizeHint(text || "");

      let styleAttr = "";
      if (sizeHint && sizeHint !== "auto") {
        styleAttr = ` style="width:${sizeHint}"`;
      }

      if (chapterIndex > 0) {
        imgCounter++;
        const figNum = `${figureLabel} ${chapterIndex}.${imgCounter}`;
        const caption = cleanAlt
          ? `<figcaption>${figNum} &mdash; ${escapeHtml(cleanAlt)}</figcaption>`
          : `<figcaption>${figNum}</figcaption>`;
        return `<figure class="doc-figure"><img src="${href}" alt="${cleanAlt}" class="doc-image"${titleAttr}${styleAttr} />${caption}</figure>\n`;
      }

      return `<img src="${href}" alt="${cleanAlt}" class="doc-image"${titleAttr}${styleAttr} />\n`;
    },
    code(code: string, infostring: string | undefined): string {
      const info = infostring || "";
      const langMatch = info.match(/^(\w+)/);
      const titleMatch = info.match(/data-title="([^"]*)"/);
      const highlightMatch = info.match(/data-highlight="([^"]*)"/);

      const lang = langMatch?.[1] || "";
      const title = titleMatch?.[1] || "";
      const highlightSpec = highlightMatch?.[1] || "";
      const highlightLines = parseHighlightLines(highlightSpec);

      // F4: line-highlight feature (data-highlight="1,3-5") wraps each line
      // in `.code-line.highlighted`. Mixing this with Shiki's per-token
      // colored spans is messy (we'd have to walk Shiki's output and split
      // by line preserving colors), so when an author uses data-highlight
      // we fall back to the legacy un-highlighted line wrappers. This keeps
      // the line-highlight feature working unchanged. Authors who want
      // both can land that in a follow-up; F4 spec doesn't require it.
      //
      // Shellsession blocks (FR-2756) take precedence over the highlight
      // path: even when a shellsession block sets `data-highlight=…`, we
      // must still pull the prompt-stripped HTML from the precompute map
      // (the legacy line-wrap path would leak literal `$` prompts into
      // the DOM and clipboard). Combining shellsession with line-highlight
      // is intentionally out of scope for v1.
      const isShellSession = lang === "shellsession" || lang === "console";
      let codeHtml: string;
      if (isShellSession) {
        const key = `${lang}|||${code}`;
        const pre = highlightedCode?.get(key);
        codeHtml = pre ?? escapeHtml(code);
      } else if (highlightLines.size > 0) {
        const lines = code.split("\n");
        codeHtml = lines
          .map((line, idx) => {
            const lineNum = idx + 1;
            const cls = highlightLines.has(lineNum)
              ? "code-line highlighted"
              : "code-line";
            return `<span class="${cls}">${escapeHtml(line)}</span>`;
          })
          .join("\n");
      } else {
        // Look up Shiki's pre-rendered output. The pre-pass uses the exact
        // same `(lang, code)` tuple, so a miss means either the pre-pass
        // wasn't run (catalog mode) or the renderer was invoked with a
        // token that didn't go through Marked's lexer (no realistic path
        // today, but defensive). Fall back to escaped plaintext.
        const key = `${lang}|||${code}`;
        const pre = highlightedCode?.get(key);
        codeHtml = pre ?? escapeHtml(code);
      }

      // Add `language-{lang}` for legacy CSS hooks (existing themes target
      // these classes). Shiki adds its own `.shiki` / `.line` classes inside
      // the `<code>` body — both shells coexist without conflict.
      const langClass = lang
        ? ` class="language-${lang} shiki-host"`
        : ` class="shiki-host"`;
      const preBlock = `<pre${langClass}><code>${codeHtml}</code></pre>`;

      // Emit the BAI dark frame whenever we have either a language hint
      // or a title — the header renders a language pill (left), filename
      // text slot (middle, flex-grows so the copy button lands flush
      // right), and an empty slot the runtime copy script populates with
      // its SVG button. Plain fenced blocks with no lang/title fall
      // through to bare <pre>; code-copy.js still wraps them with the
      // doc-code-block-wrapper at runtime so they get the dark frame.
      if (lang || title) {
        const langPill = lang
          ? `<span class="code-block-lang">${escapeHtml(lang)}</span>`
          : "";
        const titleText = title
          ? `<span class="code-block-title-text">${escapeHtml(title)}</span>`
          : `<span class="code-block-title-text" aria-hidden="true"></span>`;
        return `<div class="code-block-wrapper"><div class="code-block-title">${langPill}${titleText}</div>${preBlock}</div>\n`;
      }

      return preBlock + "\n";
    },
  };
}

export interface WebProcessingOptions {
  /** Do not print the diagnostics. */
  silent?: boolean;
  /** Enable multi-page link resolution (default: false) */
  multiPage?: boolean;
  /**
   * If provided, the processor pushes link diagnostics into this array
   * instead of (only) printing warnings. The website generator uses this
   * to decide whether to fail under `--strict`.
   */
  diagnosticsSink?: LinkDiagnostic[];
  /** Receives the anchor registry the cross-page link rewrite used. */
  onAnchorRegistry?: (registry: AnchorRegistry) => void;
  /** Clock for `|year|` / `|date|` / `|version_date|`. Default: the build's. */
  now?: Date;
}

/**
 * Strip the outer `<span class="line">…</span>` Shiki wraps around every
 * tokenized line. Used by the shellsession path so each command's
 * inline-styled tokens can be re-wrapped under our own `.cmd-line` shell
 * without producing a nested `.line` element. Returns the input unchanged
 * if the expected wrapper is absent (defensive: future Shiki versions or
 * the plaintext fallback may emit a different shape).
 */
function unwrapShikiSingleLine(html: string): string {
  const open = '<span class="line">';
  const close = "</span>";
  if (html.startsWith(open) && html.endsWith(close)) {
    return html.slice(open.length, html.length - close.length);
  }
  return html;
}

/**
 * Walk the rendered markdown's tokens and pre-tokenize every fenced code
 * block via Shiki. Returns a map keyed by `${lang}|||${rawCode}` whose
 * value is the pre-rendered inner HTML for `<code>`. The renderer in
 * `buildWebRenderer` reads from this map synchronously.
 *
 * Shiki tokenization is async (loadLanguage / loadTheme), but the actual
 * `codeToHtml` call is synchronous once the grammar is loaded. We do the
 * loading upfront here so the marked render pipeline stays sync.
 *
 * The cache inside `shikiHighlight` makes repeat blocks (across chapters or
 * across languages) free after the first sighting — important for the
 * "≤ +50% wall-clock per language" budget when building all 4 langs.
 *
 * Shellsession blocks (FR-2756) take a different path: they are parsed
 * line-by-line and the prompt is stripped from the DOM. Cmd lines run
 * through Shiki as `bash` in parallel (Promise.all) so a long transcript
 * doesn't serialize highlighter calls. Shellsession runs even when
 * `data-highlight=` is set on the fence — the line-highlight overlay is
 * not currently combined with shellsession (out of scope for v1), but
 * we must not skip the prompt-stripping pass, otherwise a shellsession
 * block with `{1}` highlighting would leak literal `$` prompts into the
 * DOM and clipboard.
 */
async function precomputeShikiBlocks(
  markdown: string,
  theme: string,
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const seen = new Set<string>();

  // Lex the same markdown the renderer will parse so we see the same `text`
  // marked passes to `code()`. Walking marked's lexer output (rather than
  // a regex over the raw markdown) handles list-indented code blocks, CRLF
  // normalization, and the trailing-newline trimming the lexer applies —
  // any of which would cause key mismatches if we tokenized by regex.
  const lexer = new Marked();
  const tokens = lexer.lexer(markdown);

  type AnyToken = {
    type: string;
    lang?: string;
    text?: string;
    tokens?: AnyToken[];
    items?: AnyToken[];
  };

  const visit = async (node: AnyToken | AnyToken[]): Promise<void> => {
    if (Array.isArray(node)) {
      for (const child of node) await visit(child);
      return;
    }
    if (node.type === "code" && typeof node.text === "string") {
      const info = (node.lang ?? "").trim();
      const langMatch = info.match(/^(\w+)/);
      const lang = langMatch?.[1] ?? "";
      const isShellSession = lang === "shellsession" || lang === "console";
      const hasLineHighlight = /data-highlight="[^"]*\d+/.test(info);

      // For non-shellsession blocks with line-highlight, the renderer
      // takes its legacy line-wrapping path and ignores the Shiki map,
      // so we skip pre-tokenization. Shellsession blocks must NOT skip
      // — even with highlighting set, they need the prompt-stripping
      // pass or `$` characters would land in the DOM/clipboard.
      if (hasLineHighlight && !isShellSession) return;

      const key = `${lang}|||${node.text}`;
      if (!seen.has(key)) {
        seen.add(key);
        if (isShellSession) {
          // Terminal transcript: split into prompt/cmd/output rows. The
          // prompt is removed from the DOM here and restored visually
          // by CSS ::before on .cmd-line so drag-copy / button-copy
          // never include the prompt char (FR-2756). Cmd lines are
          // tokenized in parallel via Promise.all so a long transcript
          // doesn't serialize highlighter calls.
          const lines = parseShellSessionLines(node.text);
          const segments = await Promise.all(
            lines.map(async (ln) => {
              if (ln.type === "cmd") {
                const tokenized = await shikiHighlight({
                  code: ln.text,
                  lang: "bash",
                  theme,
                });
                // Shiki always wraps a single line in <span class="line">…</span>;
                // unwrap so we can put our own .cmd-line wrapper on it without
                // emitting nested .line elements.
                const inner = unwrapShikiSingleLine(tokenized.innerHtml);
                return `<span class="line cmd-line" data-prompt="${ln.prompt ?? " "}">${inner}</span>`;
              }
              return `<span class="line output-line">${escapeHtml(ln.text)}</span>`;
            }),
          );
          map.set(key, segments.join("\n"));
        } else {
          const result = await shikiHighlight({
            code: node.text,
            lang,
            theme,
          });
          map.set(key, result.innerHtml);
        }
      }
    }
    if (node.tokens) await visit(node.tokens);
    if (node.items) await visit(node.items);
  };

  await visit(tokens as unknown as AnyToken[]);
  return map;
}

export async function processMarkdownFilesForWeb(
  lang: string,
  navigation: NavEntry[],
  srcDir: string,
  version: string,
  config?: ResolvedDocConfig,
  options?: WebProcessingOptions,
): Promise<Chapter[]> {
  const diagnostics: LinkDiagnostic[] = [];
  let chapterIndex = 0;

  const pathFallbacks = config?.pathFallbacks ?? {};
  const admonitionTitles = config?.admonitionTitles;
  const figureLabels = config?.figureLabels;
  // F4: Shiki theme. Resolved config always has a value; in the bare
  // `processMarkdownFilesForWeb({ config: undefined })` path we fall back
  // to the same default the resolver would pick.
  const shikiTheme = config?.code?.lightTheme ?? DEFAULT_CODE_LIGHT_THEME;

  const pageUrls = resolvePageUrls(config);
  const diagrams =
    config?.markdown?.diagrams &&
    imageFolder("markdown.diagrams", config.markdown.diagrams);
  const headingIds = config?.markdown?.headingIds ?? "prefixed";
  if (headingIds !== "prefixed" && headingIds !== "source") {
    throw new Error(
      `markdown.headingIds must be "prefixed" or "source", got ${JSON.stringify(headingIds)}`,
    );
  }
  const multiPage = options?.multiPage ?? false;
  // One document of all pages needs the page's name in front of every id.
  const sourceIds = headingIds === "source" && multiPage;

  // ── Pass 1: Render all chapters to HTML ──────────────────────
  const rendered: RenderedChapter[] = [];

  for (const nav of navigation) {
    let mdPath: string;
    try {
      mdPath = resolveMarkdownPath(lang, nav.path, srcDir, pathFallbacks);
    } catch {
      console.warn(`Skipping missing file: ${nav.path} (${lang})`);
      continue;
    }

    chapterIndex++;
    let markdown = fs.readFileSync(mdPath, "utf-8");
    // Frontmatter (FR-3277): strip before any preprocessing and surface
    // `navTitle` — the short sidebar label co-located with the page.
    const { attributes: frontmatter, body: markdownBody } =
      parseFrontmatter(markdown);
    markdown = markdownBody;
    const fmNavTitle = frontmatterString(frontmatter, "navTitle");
    const chapterSlug = pageSlug(nav.path, pageUrls);

    // Pre-processing pipeline (reused from PDF processor)
    markdown = deduplicateH1(markdown);
    if (config?.markdown?.callouts) {
      markdown = convertCallouts(markdown, lang, admonitionTitles);
    }
    // The preview serves no shared images, so there the block stays as written.
    if (diagrams && multiPage) {
      markdown = convertDiagrams(markdown, {
        folder: diagrams,
        srcDir,
        lang,
        report: (problem) =>
          diagnostics.push({ type: "broken-link", anchorId: "", href: problem, sourceFile: nav.path, message: problem }),
      });
    }
    markdown = substituteTemplateVars(
      dropDoubledV(markdown, version),
      version,
      options?.now,
    );
    markdown = rewriteImagePathsForWeb(
      markdown,
      mdPath,
      lang,
      srcDir,
      // The preview serves no shared images.
      multiPage ? sharedFolders(config) : [],
    );
    markdown = normalizeRstTables(markdown);
    markdown = convertIndentedNotes(markdown);

    // Extended syntax pre-processing
    markdown = processAdmonitions(markdown, lang, admonitionTitles);
    markdown = processCodeBlockMeta(markdown);

    // F4: pre-tokenize all fenced code blocks via Shiki so the marked
    // renderer (which is sync) can read pre-rendered HTML by lookup. The
    // shared in-memory cache makes this a near-noop for repeating snippets
    // across chapters / languages.
    const highlightedCode = await precomputeShikiBlocks(markdown, shikiTheme);

    const headings: Heading[] = [];
    const marked = new Marked();
    const explicitIds: Array<string | undefined> = [];
    const htmlIds: string[] = [];
    if (headingIds === "source") {
      marked.walkTokens(marked.lexer(markdown), (token) => {
        if (token.type === "html") htmlIds.push(...elementIds(token.text));
        if (token.type !== "heading") return;
        explicitIds.push(splitExplicitId(token.text).id);
      });
    }
    marked.use({
      renderer: buildWebRenderer(chapterSlug, headings, {
        explicitIds,
        sourceHeadingId: sourceIds
          ? createHeadingIds([
              pageSectionId(chapterSlug),
              ...htmlIds,
              ...explicitIds.filter((id) => id !== undefined),
            ])
          : undefined,
        chapterIndex,
        lang,
        figureLabels,
        highlightedCode,
      }),
    });

    const sourcePath = path
      .relative(path.join(srcDir, lang), mdPath)
      .split(path.sep)
      .join("/");
    let htmlContent = joinWideLines(await marked.parse(markdown), lang);
    if (multiPage && pageUrls === "folder") {
      htmlContent = rewriteHtmlImagePaths(htmlContent, sourcePath);
    }

    // Sidebar label precedence (FR-3277): frontmatter `navTitle` →
    // book.config `title` → page H1 → nav path. Config titles remain
    // supported so archived snapshots (pre-migration src) keep rendering.
    const chapterTitle =
      fmNavTitle ??
      nav.title ??
      headings.find((h) => h.level === 1)?.text ??
      nav.path;

    rendered.push({
      chapter: { title: chapterTitle, slug: chapterSlug, htmlContent, headings },
      filePath: nav.path,
      sourcePath,
    });
  }

  // ── Build anchor registry from rendered HTML (accurate IDs) ──
  const registry = buildAnchorRegistryFromRendered(
    rendered,
    sourceIds,
    diagnostics,
  );
  if (!sourceIds) detectDuplicateAnchors(registry, diagnostics);
  detectDuplicatePages(
    rendered.map((r) => ({ slug: r.chapter.slug, filePath: r.filePath })),
    diagnostics,
    pageUrls,
  );
  options?.onAnchorRegistry?.(registry);

  // ── Pass 2: Rewrite cross-page links using the registry ──────
  const idsBySlug =
    multiPage && config?.markdown?.fileLinks
      ? new Map(
          rendered.map(({ chapter }) => [
            chapter.slug,
            new Set(elementIds(chapter.htmlContent)),
          ]),
        )
      : undefined;
  for (const page of rendered) {
    const { chapter, filePath } = page;
    chapter.htmlContent = fixMalformedCrossReferences(
      chapter.htmlContent,
      (anchor) =>
        sourceIds ? anchor : `${idPrefix(chapter.slug)}-${slugify(anchor)}`,
    );
    chapter.htmlContent = rewriteCrossPageLinks(
      chapter.htmlContent,
      chapter.slug,
      registry,
      diagnostics,
      filePath,
      multiPage,
      pageUrls,
      sourceIds,
    );
    if (idsBySlug) {
      chapter.htmlContent = rewriteFileLinks(
        page,
        idsBySlug,
        registry,
        diagnostics,
        pageUrls,
      );
    } else {
      for (const url of findMarkdownFileLinks(chapter.htmlContent)) {
        diagnostics.push({
          type: "markdown-file-link",
          anchorId: url,
          sourceFile: filePath,
          message: `Link to a .md file: ${url}`,
        });
      }
    }
  }

  // ── Report diagnostics ───────────────────────────────────────
  if (diagnostics.length > 0 && !options?.silent) {
    reportLinkDiagnostics(diagnostics);
  }

  // Forward diagnostics to caller (used by --strict in the website generator).
  if (options?.diagnosticsSink) {
    for (const d of diagnostics) options.diagnosticsSink.push(d);
  }

  return rendered.map((r) => r.chapter);
}

/**
 * Process in-memory catalog markdown entries (not from files).
 * Used for the style catalog mode to render sample markdown through the full pipeline.
 */
export async function processCatalogMarkdownForWeb(
  entries: Array<{ title: string; markdown: string }>,
): Promise<Chapter[]> {
  const chapters: Chapter[] = [];

  for (const entry of entries) {
    let markdown = entry.markdown;
    const chapterSlug = slugify(entry.title);

    // Extended syntax pre-processing
    markdown = processAdmonitions(markdown);
    markdown = processCodeBlockMeta(markdown);

    // F4: catalog mode uses default Shiki theme — there's no toolkit config
    // available here. Operators who want a different theme will see it
    // applied in the real `build:web` path which threads `config.code` in.
    const highlightedCode = await precomputeShikiBlocks(
      markdown,
      DEFAULT_CODE_LIGHT_THEME,
    );

    const headings: Heading[] = [];
    const marked = new Marked();
    marked.use({
      renderer: buildWebRenderer(chapterSlug, headings, { highlightedCode }),
    });

    const htmlContent = await marked.parse(markdown);

    chapters.push({
      title: entry.title,
      slug: chapterSlug,
      htmlContent,
      headings,
    });
  }

  return chapters;
}
