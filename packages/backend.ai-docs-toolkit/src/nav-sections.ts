/**
 * Top-level sections of a navigation, read back from the groups that
 * `loadBookConfig` returns. A site without sections has none.
 */
import type { NavGroup, NavItem } from "./book-config.js";
import { pageSlug, type PageUrls } from "./page-address.js";

export interface NavSection {
  title: string;
  /** In authored order; pages outside a category have `category: ""`. */
  groups: NavGroup[];
  /** Every page of the section, in reading order. */
  pages: NavItem[];
}

export function navSections(navGroups: readonly NavGroup[]): NavSection[] {
  const byTitle = new Map<string, NavSection>();
  for (const group of navGroups) {
    if (group.section === undefined) continue;
    let section = byTitle.get(group.section);
    if (!section) {
      section = { title: group.section, groups: [], pages: [] };
      byTitle.set(group.section, section);
    }
    section.groups.push(group);
    section.pages.push(...group.items);
  }
  return [...byTitle.values()];
}

/** Page id to section name. */
export function sectionTitleBySlug(
  navGroups: readonly NavGroup[],
  pageUrls: PageUrls,
): Map<string, string> {
  return new Map(
    navSections(navGroups).flatMap((section) =>
      section.pages.map((page): [string, string] => [
        pageSlug(page.path, pageUrls),
        section.title,
      ]),
    ),
  );
}

/** Whether some page lies below another page, which gives the sidebar its third level. */
export function hasSubpages(navGroups: readonly NavGroup[]): boolean {
  return navGroups.some((group) =>
    group.items.some((item) => item.parentPath !== undefined),
  );
}
