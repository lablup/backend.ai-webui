/**
 * Finds references in a rendered chapter that the published site cannot serve:
 * links to another page's `.md` source, and images that were not copied.
 */
import path from "node:path";
import { decodeHtmlEntities } from "./markdown-extensions.js";

// The comment branch comes first, so tags inside a comment are not reported.
const TAG_RE = /<!--[\s\S]*?(?:-->|$)|<(a|img)\b([^<>]*)>/gi;
const HREF_RE = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const SRC_RE = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
/** `https:`, `data:`, `mailto:`, … and `//host/path`. */
const EXTERNAL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/** Distinct local URLs of every `<tag>`, without query and fragment. */
function localUrls(html: string, tag: "a" | "img"): string[] {
  const attribute = tag === "a" ? HREF_RE : SRC_RE;
  const urls = new Set<string>();
  for (const [, name, attributes] of html.matchAll(TAG_RE)) {
    if (name?.toLowerCase() !== tag) continue;
    const match = attribute.exec(attributes);
    const url = decodeHtmlEntities(match?.[1] ?? match?.[2] ?? "").trim();
    if (EXTERNAL_RE.test(url)) continue;
    const filePath = url.split(/[?#]/, 1)[0];
    if (filePath) urls.add(filePath);
  }
  return [...urls];
}

/**
 * Links to a `.md` file. The build converts only `#anchor` links, so these
 * would not open the HTML page of the chapter they name.
 */
export function findMarkdownFileLinks(html: string): string[] {
  return localUrls(html, "a").filter((url) => /\.md$/i.test(url));
}

/**
 * Images the page asks for that `isServed` does not know. It receives the path
 * relative to the language root, which is where every page of a language lives.
 */
export function findMissingImages(
  html: string,
  isServed: (pathFromLangRoot: string) => boolean,
): string[] {
  return localUrls(html, "img").filter((url) => {
    // Site-absolute: served from outside this language, or not by this build.
    if (url.startsWith("/")) return false;
    let decoded = url;
    try {
      decoded = decodeURIComponent(url);
    } catch {
      // Malformed escape: look it up as written.
    }
    return !isServed(path.posix.normalize(decoded));
  });
}
