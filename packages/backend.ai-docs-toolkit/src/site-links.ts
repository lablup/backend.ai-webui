/** Links and texts that a site writes in its settings: the footer and the welcome page. */
import type { LocalizedText } from "./config.js";
import { WEBSITE_LABELS } from "./config.js";
import { escapeHtml } from "./markdown-extensions.js";
import { pageHref, pageSlug, type PageUrls } from "./page-address.js";

/** Whether this language has the page and, when one is given, the anchor on it. */
export type HasPage = (slug: string, anchor?: string) => boolean;

export function pageLookup(
  chapters: ReadonlyArray<{ slug: string; htmlContent: string }>,
): HasPage {
  const bySlug = new Map(chapters.map((c) => [c.slug, c.htmlContent]));
  return (slug, anchor) => {
    const html = bySlug.get(slug);
    return (
      html !== undefined &&
      (!anchor || html.includes(`id="${escapeHtml(anchor)}"`))
    );
  };
}

export interface SiteLink {
  href: string;
  /** Opens in a new tab. */
  external: boolean;
}

/**
 * Read a `link` value: an `http(s)://` address, or a navigation path with an
 * optional `#anchor`. Null when this language has no such page or anchor. Any
 * other form stops the build.
 */
export function resolveSiteLink(
  link: unknown,
  where: string,
  fromSlug: string,
  hasPage: HasPage,
  pageUrls: PageUrls,
): SiteLink | null {
  if (typeof link === "string") {
    if (/^https?:\/\/[^\s/]/i.test(link)) {
      return { href: new URL(link).href, external: true };
    }
    const page = /^(?!\/)([^:#?\\]+\.md)(?:#([^#\s]+))?$/i.exec(link);
    if (page) {
      const [, navPath, anchor] = page;
      const slug = pageSlug(navPath, pageUrls);
      if (!hasPage(slug, anchor)) return null;
      const href = pageHref(fromSlug, slug, pageUrls);
      return { href: anchor ? `${href}#${anchor}` : href, external: false };
    }
  }
  throw new Error(
    `${where}: "link" must be an https:// address or a navigation path such as "quickstart.md", got ${JSON.stringify(link)}`,
  );
}

export function isExternalLink(link: unknown): boolean {
  return typeof link === "string" && /^https?:\/\//i.test(link);
}

/** The attributes of an `<a>` to `link`. */
export function siteLinkAttrs(link: SiteLink): string {
  return `href="${escapeHtml(link.href)}"${link.external ? ' target="_blank" rel="noopener noreferrer"' : ""}`;
}

/** Arrow and screen-reader text after the name of a link that leaves the site. */
export function externalMark(link: SiteLink, lang: string): string {
  if (!link.external) return "";
  const labels = WEBSITE_LABELS[lang] ?? WEBSITE_LABELS.en;
  return `<svg class="ext-mark" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1h6v6M9 1 1.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span class="sr-only"> (${escapeHtml(labels.opensInNewTab)})</span>`;
}

/** The text for one language: its own, then `default`, then English, then the first. */
export function localizedText(
  text: LocalizedText | undefined,
  lang: string,
  where: string,
): string {
  const value =
    typeof text === "object" && text !== null
      ? (text[lang] ?? text.default ?? text.en ?? Object.values(text)[0])
      : text;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${where}: a text is missing`);
  }
  return value.trim();
}
