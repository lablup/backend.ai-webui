/**
 * Shared loader for `book.config.yaml`.
 *
 * Both the PDF and the web pipelines read the same `book.config.yaml`. The
 * raw YAML is permissive enough that authors often write `title:` as a YAML
 * block scalar (`title: |`) so the cover page can render the title across
 * multiple lines. That same value is also surfaced as `<title>`, the sidebar
 * header, and the PDF metadata — places where embedded newlines render as
 * literal `\n` glyphs and look broken.
 *
 * F1 introduces a single read site for the book config so both pipelines
 * agree on what `title` means:
 *
 *   - `title`           — single-line, whitespace-collapsed; safe for HTML
 *                         `<title>`, sidebar headers, console logs, and
 *                         PDF filename templates.
 *   - `titleMultiline`  — the original (possibly multi-line) form, preserved
 *                         only for the PDF cover page where line breaks are
 *                         load-bearing for visual layout.
 *
 * F3 extends the `navigation` schema to accept either the legacy flat list
 * form or a list of `{ category, items }` groups — see the doc-comment on
 * `RawNavigation` below. The loader normalizes whichever form it sees into
 * BOTH:
 *
 *   - `navigation`        — flat `Record<lang, NavItem[]>`. Backward-
 *                           compatible shape; what the PDF pipeline reads
 *                           and what the web cross-language slug map joins
 *                           on. Group ordering is preserved when flattening.
 *   - `navigationGroups`  — categorized `Record<lang, NavGroup[]>`. The web
 *                           sidebar reads this to render collapsible groups
 *                           and to compute the per-page breadcrumb category.
 *                           Flat input is wrapped in a single anonymous
 *                           group with `category: ""` (rendered as an
 *                           uncategorized flat list — visually identical to
 *                           the legacy sidebar).
 *
 * Soft-failure on grouped-form structural problems (empty category strings,
 * empty `items`) — a warning is printed and the offending group is dropped,
 * but the build does not crash. The PDF pipeline never sees the categories
 * (it consumes the flat `navigation`), so structural issues in the grouped
 * form never affect PDF builds.
 *
 * A list of `{ section, items }` entries adds one level above the groups; see
 * `RawNavSection` and `nav-sections.ts`.
 */

import fs from "fs";
import path from "path";
import { parse as parseYaml } from "yaml";

/** Single navigation item — same in both flat and grouped forms. */
export interface NavItem {
  /**
   * Optional sidebar label (FR-3277). When omitted, the page's
   * frontmatter `navTitle` — falling back to its H1 — supplies the
   * label at build time, so `book.config.yaml` can hold structure only.
   */
  title?: string;
  path: string;
  /**
   * Path of the page this one belongs under. Set by the loader, which lists
   * such pages right after their parent, so a page list needs no recursion.
   */
  parentPath?: string;
}

/** A page entry as written; `items` are the pages under it. */
type RawNavItem = NavItem & { items?: NavItem[] };

/** A category group (F3 grouped form). */
export interface NavGroup {
  /**
   * Localized category label shown in the sidebar and breadcrumb. Empty
   * string is reserved for the synthetic "uncategorized" group produced
   * when the input was the legacy flat form. Authors should never write
   * an empty `category:` themselves — the loader drops such groups with a
   * warning to avoid silently rendering an unlabeled drawer.
   */
  category: string;
  items: NavItem[];
  /**
   * Page the category name links to; also one of `items`, so every consumer
   * of the page list sees it.
   */
  indexPath?: string;
  /** Top-level section of this group. Set on every group, or on none. */
  section?: string;
}

/**
 * Per-language `navigation` value — either the legacy flat list or the F3
 * grouped form.
 *
 * Legacy (F1 and earlier; still accepted):
 *
 *   navigation:
 *     en:
 *       - { title: Quickstart, path: quickstart.md }
 *       - { title: Overview,   path: overview/overview.md }
 *
 * Grouped (F3):
 *
 *   navigation:
 *     en:
 *       - category: Getting Started
 *         items:
 *           - { title: Quickstart, path: quickstart.md }
 *       - category: Workloads
 *         items:
 *           - { title: Sessions, path: sessions/sessions.md }
 *
 * The two forms cannot be mixed within the same language — a non-grouped
 * entry inside an otherwise grouped list is dropped with a warning. Each
 * language can independently choose its form (e.g., `en` grouped, `th`
 * flat) so a translator who hasn't categorized yet doesn't block the rest
 * of the site.
 *
 * In every form a page may hold pages of its own, one level deep. The sidebar
 * of that language then folds only this third level:
 *
 *   - path: vfolder/vfolder.md
 *     items:
 *       - path: share_vfolder/share_vfolder.md
 */
export type RawNavigation = RawNavItem[] | RawNavGroup[] | RawNavSection[];

/** Grouped form before validation/normalization. */
interface RawNavGroup {
  category: string;
  /** Optional page of the category itself, e.g. `runbooks/index.md`. */
  path?: string;
  items: RawNavItem[];
}

/**
 * Top-level section: a tab in the site header. Pages and categories may be
 * mixed and keep their order. The first entry decides the form of a language's
 * list, so a sectioned list holds sections only.
 *
 *   - section: Operations
 *     items:
 *       - path: operations/deployment.md
 *       - category: Incident Runbooks
 *         path: operations/runbooks/index.md
 *         items:
 *           - path: operations/runbooks/usage-backlog.md
 */
interface RawNavSection {
  section: string;
  items: Array<RawNavItem | RawNavGroup>;
}

/**
 * Raw shape of `book.config.yaml`. Kept intentionally minimal — pipelines
 * that care about extra fields cast through `Record<string, unknown>` from
 * the same parsed object.
 */
export interface RawBookConfig {
  /**
   * Either a single title shared by every language, or a per-language map
   * keyed the same way `navigation` is. See {@link resolveBookTitle}.
   */
  title: string | Record<string, string>;
  description?: string;
  /**
   * One-sentence summary of the manual, used as the llms.txt blockquote.
   * A string or a per-language map with an optional `default` key.
   */
  summary?: string | Record<string, string>;
  languages: string[];
  navigation: Record<string, RawNavigation>;
}

/**
 * Normalized book config used by the build pipelines.
 *
 * `titleMultiline` always equals the raw value (post-`trim`, with newlines
 * preserved) so pipelines that need the visual line breaks have a stable
 * field to read. `title` is always single-line.
 *
 * `navigation` is always the flat per-language list (group ordering is
 * preserved when flattening). `navigationGroups` is the same data partitioned
 * into the F3 group form — pipelines that don't care about grouping (PDF,
 * cross-language slug map) keep using `navigation` unchanged.
 */
export interface NormalizedBookConfig {
  /**
   * Single-line, whitespace-collapsed. Safe for `<title>` and headers.
   *
   * This is the *default* title — the `default` key of a per-language map, or
   * its first entry. Language-aware pipelines should call
   * {@link resolveBookTitle} instead, so a translated build does not stamp the
   * source language onto every page.
   */
  title: string;
  /** Raw multi-line form. Use only where line breaks are part of the design. */
  titleMultiline: string;
  /**
   * Per-language titles, single-line. Always populated: a string `title`
   * yields `{ default: "..." }`.
   */
  titleByLang: Record<string, string>;
  /** Per-language titles, multi-line form preserved. */
  titleMultilineByLang: Record<string, string>;
  description: string;
  /** Per-language `summary`; a string `summary` yields `{ default: "..." }`. */
  summaryByLang: Record<string, string>;
  languages: string[];
  /** Flat per-language nav list (backward-compatible, used by PDF pipeline). */
  navigation: Record<string, NavItem[]>;
  /**
   * Per-language nav grouped into categories (F3). Always present — flat
   * input becomes a single group with `category: ""`. Web pipeline reads
   * this; PDF ignores it.
   */
  navigationGroups: Record<string, NavGroup[]>;
}

/**
 * Collapse runs of whitespace (including newlines) into a single space and
 * trim the result. Idempotent — calling twice gives the same output.
 */
export function normalizeTitle(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/**
 * Resolve the title for one language.
 *
 * Mirrors how `branding.subLabel` already resolves in `config.ts`: exact
 * language, then `default`, then the first entry. A `book.config.yaml` with a
 * plain string `title` resolves to that string for every language, so existing
 * projects are unaffected.
 */
export function resolveBookTitle(
  config: NormalizedBookConfig,
  lang: string,
): { title: string; titleMultiline: string } {
  const pick = (map: Record<string, string>, fallback: string): string =>
    map[lang] ?? map.default ?? Object.values(map)[0] ?? fallback;
  return {
    title: pick(config.titleByLang, config.title),
    titleMultiline: pick(config.titleMultilineByLang, config.titleMultiline),
  };
}

/**
 * Resolve the llms.txt summary for one language: exact language, then
 * `default`, then the book `description`. Empty when none is set.
 */
export function resolveBookSummary(
  config: NormalizedBookConfig,
  lang: string,
): string {
  return normalizeTitle(
    config.summaryByLang[lang] ??
      config.summaryByLang.default ??
      config.description,
  );
}

function normalizeSummary(
  raw: string | Record<string, string> | undefined,
): Record<string, string> {
  if (typeof raw === "string") return { default: raw };
  if (!raw || typeof raw !== "object") return {};
  const byLang: Record<string, string> = {};
  for (const [lang, value] of Object.entries(raw)) {
    if (typeof value === "string") byLang[lang] = value;
  }
  return byLang;
}

/**
 * Normalize the raw `title` into per-language maps plus the default pair.
 * A string collapses to a single `default` entry.
 */
function normalizeBookTitle(raw: string | Record<string, string> | undefined): {
  title: string;
  titleMultiline: string;
  titleByLang: Record<string, string>;
  titleMultilineByLang: Record<string, string>;
} {
  if (raw && typeof raw === "object") {
    const titleByLang: Record<string, string> = {};
    const titleMultilineByLang: Record<string, string> = {};
    for (const [lang, value] of Object.entries(raw)) {
      if (typeof value !== "string") {
        console.warn(
          `[book.config.yaml] title.${lang}: expected a string, dropping entry`,
        );
        continue;
      }
      const multiline = value.trimEnd();
      titleMultilineByLang[lang] = multiline;
      titleByLang[lang] = normalizeTitle(multiline);
    }
    const defaultMultiline =
      titleMultilineByLang.default ??
      Object.values(titleMultilineByLang)[0] ??
      "";
    return {
      title: normalizeTitle(defaultMultiline),
      titleMultiline: defaultMultiline,
      titleByLang,
      titleMultilineByLang,
    };
  }
  const titleMultiline = (raw ?? "").trimEnd();
  const title = normalizeTitle(titleMultiline);
  return {
    title,
    titleMultiline,
    titleByLang: { default: title },
    titleMultilineByLang: { default: titleMultiline },
  };
}

/**
 * Type guard — does this look like a grouped entry (has `category` and
 * `items`)? Soft check: if either field is missing the entry is treated as
 * a flat NavItem, which the validator below will reject if it lacks `path`.
 */
function isGroupedEntry(entry: unknown): entry is RawNavGroup {
  if (typeof entry !== "object" || entry === null) return false;
  const obj = entry as Record<string, unknown>;
  return "category" in obj && "items" in obj;
}

/** `title` is optional since FR-3277; only `path` is structurally required. */
function isNavItem(it: unknown): it is RawNavItem {
  if (typeof it !== "object" || it === null) return false;
  const { path: itemPath, title } = it as NavItem;
  return (
    typeof itemPath === "string" &&
    (title === undefined || typeof title === "string")
  );
}

/** A page entry and the pages under it, in reading order. */
function withSubpages(where: string, entry: RawNavItem): NavItem[] {
  if (!Array.isArray(entry.items)) return [entry];
  const { items, ...page } = entry;
  const subpages = items.flatMap((it: unknown): NavItem[] => {
    if (!isNavItem(it) || it.path === page.path) {
      console.warn(
        `[book.config.yaml] ${where}/${page.path}: dropping item missing path (or non-string title): ${JSON.stringify(it)}`,
      );
      return [];
    }
    const { items: deeper, ...subpage } = it;
    if (deeper !== undefined) {
      console.warn(
        `[book.config.yaml] ${where}/${page.path}: dropping the items of "${it.path}", pages go one level below a page only`,
      );
    }
    return [{ ...subpage, parentPath: page.path }];
  });
  return [page, ...subpages];
}

/** One `{ category, path?, items }` entry; null (with a warning) when unusable. */
function normalizeGroup(where: string, entry: RawNavGroup): NavGroup | null {
  const category = (entry.category ?? "").toString().trim();
  const items = Array.isArray(entry.items) ? entry.items : [];
  if (!category) {
    console.warn(
      `[book.config.yaml] ${where}: dropping group with empty category (${items.length} item(s) skipped)`,
    );
    return null;
  }
  const validItems = items.flatMap((it: unknown): NavItem[] => {
    if (isNavItem(it)) return withSubpages(`${where}/${category}`, it);
    console.warn(
      `[book.config.yaml] ${where}/${category}: dropping item missing path (or non-string title): ${JSON.stringify(it)}`,
    );
    return [];
  });
  const indexPath = typeof entry.path === "string" ? entry.path : undefined;
  if (indexPath && !validItems.some((it) => it.path === indexPath)) {
    validItems.unshift({ path: indexPath });
  }
  if (validItems.length === 0) {
    console.warn(
      `[book.config.yaml] ${where}: dropping group "${category}" with no valid items`,
    );
    return null;
  }
  return { category, items: validItems, ...(indexPath && { indexPath }) };
}

function isSectionEntry(entry: unknown): entry is RawNavSection {
  return typeof entry === "object" && entry !== null && "section" in entry;
}

/** Groups of a sectioned list; pages outside a category get `category: ""`. */
function normalizeSections(lang: string, raw: readonly unknown[]): NavGroup[] {
  const groups: NavGroup[] = [];
  const names = new Set<string>();
  const sectionByPath = new Map<string, string>();
  for (const entry of raw) {
    const section = isSectionEntry(entry)
      ? (entry.section ?? "").toString().trim()
      : "";
    if (!isSectionEntry(entry) || !section || names.has(section)) {
      console.warn(
        `[book.config.yaml] navigation.${lang}: dropping entry without a "section" name of its own: ${JSON.stringify(entry)}`,
      );
      continue;
    }
    names.add(section);
    const where = `navigation.${lang}/${section}`;
    // A page has one place in the header, sidebar and breadcrumb.
    const isFree = (page: NavItem): boolean => {
      const owner = sectionByPath.get(page.path);
      if (owner !== undefined && owner !== section) {
        console.warn(
          `[book.config.yaml] ${where}: dropping "${page.path}", already in section "${owner}"`,
        );
        return false;
      }
      sectionByPath.set(page.path, section);
      return true;
    };
    let loose: NavGroup | null = null;
    const before = groups.length;
    for (const it of Array.isArray(entry.items) ? entry.items : []) {
      if (isGroupedEntry(it)) {
        const group = normalizeGroup(where, it);
        const items = group?.items.filter(isFree) ?? [];
        if (group && items.length > 0) {
          const { indexPath, ...rest } = group;
          const keepsIndex = items.some((page) => page.path === indexPath);
          groups.push({
            ...rest,
            items,
            section,
            ...(keepsIndex && { indexPath }),
          });
        }
        loose = null;
      } else if (isNavItem(it)) {
        const pages = withSubpages(where, it).filter(isFree);
        if (pages.length === 0) continue;
        if (!loose) {
          loose = { category: "", items: [], section };
          groups.push(loose);
        }
        loose.items.push(...pages);
      } else {
        console.warn(
          `[book.config.yaml] ${where}: dropping item missing path (or non-string title): ${JSON.stringify(it)}`,
        );
      }
    }
    if (groups.length === before) {
      console.warn(
        `[book.config.yaml] navigation.${lang}: dropping section "${section}" with no valid items`,
      );
    }
  }
  return groups;
}

/**
 * Normalize a per-language navigation value into both the flat list (for
 * PDF / slug-map consumers) and the grouped list (for the F3 web sidebar).
 *
 * Soft-fails on per-entry problems: structurally invalid entries are
 * dropped with a console warning but never crash the build. This matches
 * F5's diagnostics-sink philosophy — the build keeps going so authors see
 * the maximum amount of feedback per run.
 */
function normalizePerLangNavigation(
  lang: string,
  raw: RawNavigation | undefined,
): { flat: NavItem[]; groups: NavGroup[] } {
  if (!raw || !Array.isArray(raw) || raw.length === 0) {
    return { flat: [], groups: [] };
  }

  if (isSectionEntry(raw[0])) {
    const groups = normalizeSections(lang, raw);
    return { flat: groups.flatMap((group) => group.items), groups };
  }

  // Decide form by inspecting the first entry. The two forms cannot be
  // mixed — entries that don't match the chosen form are dropped.
  const grouped = isGroupedEntry(raw[0]);

  if (grouped) {
    const groups: NavGroup[] = [];
    const flat: NavItem[] = [];
    for (const entry of raw) {
      if (!isGroupedEntry(entry)) {
        console.warn(
          `[book.config.yaml] navigation.${lang}: ignoring entry with no "category" inside a grouped list (mixed forms are not allowed): ${JSON.stringify(entry)}`,
        );
        continue;
      }
      const group = normalizeGroup(`navigation.${lang}`, entry);
      if (!group) continue;
      groups.push(group);
      for (const it of group.items) flat.push(it);
    }
    return { flat, groups };
  }

  // Legacy flat form. Wrap in a single anonymous group ("") so the F3 web
  // sidebar has a uniform shape to render — empty-string category gets a
  // visually-flat fallback path in `buildWebsiteSidebar`.
  const flat: NavItem[] = [];
  for (const entry of raw) {
    if (!isNavItem(entry)) {
      console.warn(
        `[book.config.yaml] navigation.${lang}: dropping flat entry missing path (or non-string title): ${JSON.stringify(entry)}`,
      );
      continue;
    }
    flat.push(...withSubpages(`navigation.${lang}`, entry));
  }
  const groups: NavGroup[] =
    flat.length > 0 ? [{ category: "", items: flat }] : [];
  return { flat, groups };
}

/**
 * Read `book.config.yaml` from the language-source root and return both the
 * normalized title (used everywhere except the PDF cover) and the original
 * multi-line title (used by the PDF cover renderer).
 */
export function loadBookConfig(srcDir: string): NormalizedBookConfig {
  const configPath = path.join(srcDir, "book.config.yaml");
  const raw = parseYaml(fs.readFileSync(configPath, "utf-8")) as RawBookConfig;

  const { title, titleMultiline, titleByLang, titleMultilineByLang } =
    normalizeBookTitle(raw.title);

  const navigation: Record<string, NavItem[]> = {};
  const navigationGroups: Record<string, NavGroup[]> = {};
  const rawNav = raw.navigation ?? {};
  for (const [lang, value] of Object.entries(rawNav)) {
    const { flat, groups } = normalizePerLangNavigation(lang, value);
    navigation[lang] = flat;
    navigationGroups[lang] = groups;
  }

  return {
    title,
    titleMultiline,
    titleByLang,
    titleMultilineByLang,
    description: raw.description ?? "",
    summaryByLang: normalizeSummary(raw.summary),
    languages: raw.languages ?? [],
    navigation,
    navigationGroups,
  };
}
