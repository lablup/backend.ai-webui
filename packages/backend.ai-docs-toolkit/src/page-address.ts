/**
 * Where a page is written and how other pages link to it (ADR 0071).
 *
 * `filename` is the default: `<lang>/<basename>.html`. `folder` keeps the
 * source path: `<lang>/user-guide/fleet/`, with `index.md` as its folder's page.
 */
import path from "path";
import { RESERVED_HOME_SLUG, slugFromNavPath } from "./markdown-processor.js";

export type PageUrls = "filename" | "folder";

export function resolvePageUrls(
  config: { website?: { pageUrls?: string } } | undefined,
): PageUrls {
  const value = config?.website?.pageUrls ?? "filename";
  if (value !== "filename" && value !== "folder") {
    throw new Error(
      `website.pageUrls must be "filename" or "folder", got ${JSON.stringify(value)}`,
    );
  }
  return value;
}

/**
 * The page id: a basename, or in folder mode the path as written, without the
 * extension and a trailing `/index`.
 */
export function pageSlug(navPath: string, pageUrls: PageUrls): string {
  if (pageUrls === "filename") return slugFromNavPath(navPath);
  const segments = path.posix
    .normalize(navPath)
    .replace(/\.[^./]+$/, "")
    .split("/");
  if (!segments.every((s) => /^[\w~-][\w.~-]*$/.test(s))) {
    throw new Error(
      `Cannot use navigation path "${navPath}" as a page address: file and ` +
        `folder names may hold only letters a-z, digits and - _ . ~ and may not start with a dot.`,
    );
  }
  if (segments.length > 1 && segments.at(-1) === RESERVED_HOME_SLUG) {
    segments.pop();
    if (segments.length === 1 && segments[0] === RESERVED_HOME_SLUG) {
      throw new Error(
        `Cannot use navigation path "${navPath}" as a page address: "${RESERVED_HOME_SLUG}" is the home page, rename the folder.`,
      );
    }
  }
  return segments.join("/");
}

/** File of the page, relative to the language folder. */
export function pageFile(slug: string, pageUrls: PageUrls): string {
  return pageUrls === "filename" || slug === RESERVED_HOME_SLUG
    ? `${slug}.html`
    : `${slug}/index.html`;
}

/** Address of the page, relative to the language folder; the folder-mode home is "". */
export function pageUrl(slug: string, pageUrls: PageUrls): string {
  if (pageUrls === "filename") return `${slug}.html`;
  return slug === RESERVED_HOME_SLUG ? "" : `${slug}/`;
}

/** Folders between the page's address and the language folder. */
export function pageDepth(slug: string, pageUrls: PageUrls): number {
  return pageUrls === "filename" || slug === RESERVED_HOME_SLUG
    ? 0
    : slug.split("/").length;
}

/** Prefix from the page to the language folder: `./`, or `../../` two folders deep. */
export function langRoot(slug: string, pageUrls: PageUrls): string {
  return "../".repeat(pageDepth(slug, pageUrls)) || "./";
}

/** Prefix from the published `<slug>.md`, which sits beside the page's folder. */
export function markdownRoot(slug: string): string {
  return "../".repeat(slug.split("/").length - 1);
}

/** Link from one page to another of the same language. */
export function pageHref(
  fromSlug: string,
  toSlug: string,
  pageUrls: PageUrls,
): string {
  return langRoot(fromSlug, pageUrls) + pageUrl(toSlug, pageUrls);
}

/** The slug as part of an element id. */
export function idPrefix(slug: string): string {
  return slug.replaceAll("/", "-");
}

/** Decode part of a link; a malformed escape leaves it as written. */
export function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/**
 * Read a relative link to another Markdown file. Null when `href` is not one;
 * `slug` is undefined when the navigation holds no such page.
 */
export function parseFileLink(
  href: string,
  sourceFile: string,
  slugByPath: ReadonlyMap<string, string>,
): { slug: string | undefined; hash: string } | null {
  const hashAt = href.indexOf("#");
  const file = hashAt === -1 ? href : href.slice(0, hashAt);
  if (
    !/\.md(?:\?.*)?$/i.test(file) ||
    /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(file)
  ) {
    return null;
  }
  const target = path.posix.join(
    path.posix.dirname(sourceFile),
    safeDecode(file.replace(/\?.*$/, "")),
  );
  return {
    slug: slugByPath.get(target),
    hash: hashAt === -1 ? "" : href.slice(hashAt + 1),
  };
}

/** Id of the `<section>` around the page. */
export function pageSectionId(slug: string): string {
  return `chapter-${idPrefix(slug)}`;
}
