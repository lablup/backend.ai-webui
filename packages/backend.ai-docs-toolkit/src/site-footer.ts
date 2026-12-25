/** The footer of `website.footer`: groups of links across the full width, on every page. */
import type { ResolvedDocConfig } from "./config.js";
import { escapeHtml } from "./markdown-extensions.js";
import { resolvePageUrls } from "./page-address.js";
import {
  externalMark,
  localizedText,
  resolveSiteLink,
  siteLinkAttrs,
  type FindPage,
} from "./site-links.js";

/**
 * Empty when the site has no footer groups. A link to a page that this version
 * or language does not have is left out, because one footer serves them all.
 */
export function buildSiteFooter(
  config: ResolvedDocConfig,
  lang: string,
  fromSlug: string,
  findPage: FindPage,
  copyrightHtml: string,
): string {
  const footer = config.website?.footer;
  if (!footer) return "";
  if (!Array.isArray(footer.groups)) {
    throw new Error('website.footer: "groups" must be a list');
  }
  const pageUrls = resolvePageUrls(config);
  const groups = footer.groups.flatMap((group, i) => {
    const where = `website.footer.groups[${i}]`;
    const title = localizedText(group?.title, lang, `${where}.title`);
    if (!Array.isArray(group.links)) {
      throw new Error(`${where}: "links" must be a list`);
    }
    const links = group.links.flatMap((entry, j) => {
      const at = `${where}.links[${j}]`;
      const label = localizedText(entry?.label, lang, `${at}.label`);
      const link = resolveSiteLink(
        entry.link,
        at,
        fromSlug,
        findPage,
        pageUrls,
      );
      if (!link) return [];
      return [
        `<li><a ${siteLinkAttrs(link)}>${escapeHtml(label)}${externalMark(link, lang)}</a></li>`,
      ];
    });
    if (links.length === 0) return [];
    const id = `site-footer-${i}`;
    return [
      `<div class="site-footer__group">
      <p class="site-footer__title" id="${id}">${escapeHtml(title)}</p>
      <ul aria-labelledby="${id}">${links.join("")}</ul>
    </div>`,
    ];
  });
  if (groups.length === 0) return "";
  return `<footer class="site-footer">
  <div class="site-footer__inner">
    <div class="site-footer__groups">
    ${groups.join("\n    ")}
    </div>
    ${copyrightHtml ? `<p class="site-footer__legal">${copyrightHtml}</p>` : ""}
  </div>
</footer>`;
}
