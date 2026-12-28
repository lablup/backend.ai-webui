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
}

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
 */
export type RawNavigation = RawNavItem[] | RawNavGroup[];

/** A page entry as written; `items` are the pages under it. */
type RawNavItem = NavItem & { items?: RawNavItem[] };

/**
 * Grouped form before validation/normalization. Unlike the toolkit on main,
 * this one draws no header tabs, so it reads a `section` as a `category`.
 */
interface RawNavGroup {
  category?: string;
  section?: string;
  items: RawNavItem[];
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
  return ("category" in obj || "section" in obj) && "items" in obj;
}

/** Dropping an entry that holds pages would leave them out of the PDF. */
function assertHoldsNoPages(where: string, entry: unknown): void {
  if (Array.isArray((entry as RawNavItem | null)?.items)) {
    throw new Error(
      `[book.config.yaml] ${where}: entry of an unknown form holds pages: ${JSON.stringify(entry)}`,
    );
  }
}

/** The valid pages of a list, each followed by the pages under it. */
function flattenPages(
  where: string,
  problem: string,
  entries: readonly unknown[],
): NavItem[] {
  return entries.flatMap((entry): NavItem[] => {
    const { items, ...page } = (entry ?? {}) as RawNavItem;
    // `title` is optional since FR-3277 (frontmatter `navTitle` / H1
    // supply the label); only `path` is structurally required.
    if (
      typeof page.path === "string" &&
      (page.title === undefined || typeof page.title === "string")
    ) {
      return Array.isArray(items)
        ? [page, ...flattenPages(`${where}/${page.path}`, problem, items)]
        : [page];
    }
    assertHoldsNoPages(where, entry);
    console.warn(
      `[book.config.yaml] ${where}: ${problem} missing path (or non-string title): ${JSON.stringify(entry)}`,
    );
    return [];
  });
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

  // Decide form by inspecting the first entry. The two forms cannot be
  // mixed — entries that don't match the chosen form are dropped.
  const grouped = isGroupedEntry(raw[0]);

  if (grouped) {
    const groups: NavGroup[] = [];
    const flat: NavItem[] = [];
    for (const entry of raw) {
      if (!isGroupedEntry(entry)) {
        assertHoldsNoPages(`navigation.${lang}`, entry);
        console.warn(
          `[book.config.yaml] navigation.${lang}: ignoring entry with no "category" inside a grouped list (mixed forms are not allowed): ${JSON.stringify(entry)}`,
        );
        continue;
      }
      const category = (entry.category ?? entry.section ?? "")
        .toString()
        .trim();
      const items = Array.isArray(entry.items) ? entry.items : [];
      if (!category) {
        console.warn(
          `[book.config.yaml] navigation.${lang}: dropping group with empty category (${items.length} item(s) skipped)`,
        );
        continue;
      }
      const validItems = flattenPages(
        `navigation.${lang}/${category}`,
        "dropping item",
        items,
      );
      if (validItems.length === 0) {
        console.warn(
          `[book.config.yaml] navigation.${lang}: dropping group "${category}" with no valid items`,
        );
        continue;
      }
      groups.push({ category, items: validItems });
      for (const it of validItems) flat.push(it);
    }
    return { flat, groups };
  }

  // Legacy flat form. Wrap in a single anonymous group ("") so the F3 web
  // sidebar has a uniform shape to render — empty-string category gets a
  // visually-flat fallback path in `buildWebsiteSidebar`.
  const flat = flattenPages(`navigation.${lang}`, "dropping flat entry", raw);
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
