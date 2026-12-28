/**
 * Forwards from old page and heading addresses (ADR 0073).
 *
 * `src/addresses.json` lists the addresses to keep, written by
 * `docs-toolkit check:addresses --write`. `src/moved.yaml` holds what cannot be
 * found from it, one line for every language:
 *
 *   admin.md: users.md                    # the page left the navigation
 *   admin.md#roles: users.md#permissions  # title and <a id> both changed
 *
 * The anchor on the left is any listed id of the section; the one on the right
 * is an `<a id>`, which is the same in every language.
 */
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { idPrefix, pageSlug, type PageUrls } from "./page-address.js";

export const ADDRESSES_FILE = "addresses.json";
export const MOVED_FILE = "moved.yaml";

/** A heading below the page title, or an `<a id>` with no heading after it. */
export interface Section {
  /** The `<a id>` in front of the heading. */
  id?: string;
  /** Languages that have the `<a id>`, when not all do. */
  idLanguages?: string[];
  /** Heading id per language, without the page's name in front. */
  headings?: Record<string, string>;
  /** Languages the page is in, when not all; an entry of its own, first on the page. */
  pageLanguages?: string[];
  /** Slug of the page the section had moved to when the list was last written. */
  page?: string;
}

/** Sections to keep, by page slug. */
export type Addresses = Record<string, Section[]>;

export interface Target {
  slug: string;
  anchor?: string;
}

export interface MovedAddresses {
  addresses: Addresses;
  /** Lines of `moved.yaml`: `slug` or `slug#anchor` to its target. */
  lines: Map<string, { target: Target; text: string }>;
}

/** The parts of a rendered page this module reads. */
export interface PageContent {
  slug: string;
  htmlContent: string;
}

export interface Forwards {
  /** Where the address without an anchor goes; unset while the page exists. */
  page?: Target;
  /** Old ids that are not on the page any more. */
  anchors: Map<string, Target>;
}

function parseAddress(text: string, pageUrls: PageUrls): Target {
  const match = /^([^#\s]+\.md)(?:#([^#\s]+))?$/i.exec(text);
  if (!match) {
    throw new Error(
      `${MOVED_FILE}: expected "page.md" or "page.md#anchor", got ${JSON.stringify(text)}`,
    );
  }
  return { slug: pageSlug(match[1], pageUrls), anchor: match[2] };
}

const keyOf = ({ slug, anchor }: Target): string =>
  anchor === undefined ? slug : `${slug}#${anchor}`;

/** Undefined when the docs source keeps no list, as archives and other sites do. */
export function loadMovedAddresses(
  srcDir: string,
  pageUrls: PageUrls,
): MovedAddresses | undefined {
  const listFile = path.join(srcDir, ADDRESSES_FILE);
  const movedFile = path.join(srcDir, MOVED_FILE);
  if (!fs.existsSync(listFile)) {
    if (fs.existsSync(movedFile)) {
      throw new Error(`${MOVED_FILE} needs ${ADDRESSES_FILE} beside it.`);
    }
    return undefined;
  }
  const addresses = JSON.parse(fs.readFileSync(listFile, "utf-8")) as Addresses;
  const lines: MovedAddresses["lines"] = new Map();
  const raw: unknown = fs.existsSync(movedFile)
    ? parseYaml(fs.readFileSync(movedFile, "utf-8"))
    : null;
  if (raw !== null && (typeof raw !== "object" || Array.isArray(raw))) {
    throw new Error(`${MOVED_FILE} must hold "old address: new address" lines.`);
  }
  for (const [from, to] of Object.entries(raw ?? {})) {
    if (typeof to !== "string") {
      throw new Error(`${MOVED_FILE}: "${from}" must have one new address.`);
    }
    lines.set(keyOf(parseAddress(from, pageUrls)), {
      target: parseAddress(to, pageUrls),
      text: from,
    });
  }
  return { addresses, lines };
}

/** What is in front of a derived heading id. */
const prefixOf = (slug: string, sourceIds: boolean): string =>
  sourceIds ? "" : `${idPrefix(slug)}-`;

/** Sections of a rendered page in reading order; the page title is the page itself. */
export function sectionsOf(
  page: PageContent,
  lang: string,
  sourceIds: boolean,
): Section[] {
  const prefix = prefixOf(page.slug, sourceIds);
  const sections: Section[] = [];
  let markerEnd = -1;
  const tags =
    /<a\s(?:[^<>]*\s)?id="([^"<>]+)"[^<>]*>(?:\s*<\/a>)?|<h([1-6])\s(?:[^<>]*\s)?id="([^"<>]+)"/gi;
  for (const match of page.htmlContent.matchAll(tags)) {
    const [text, marker, level, heading] = match;
    if (marker !== undefined) {
      sections.push({ id: marker, idLanguages: [lang] });
      markerEnd = match.index + text.length;
      continue;
    }
    if (level === "1") continue;
    const id = heading.startsWith(prefix) ? heading.slice(prefix.length) : heading;
    const between =
      markerEnd === -1 ? "text" : page.htmlContent.slice(markerEnd, match.index);
    const last = sections.at(-1);
    if (last && !last.headings && /^(?:\s|<\/?p>|<br\s*\/?>)*$/.test(between)) {
      last.headings = { [lang]: id };
    } else {
      sections.push({ headings: { [lang]: id } });
    }
  }
  return sections;
}

interface Located {
  /** Elements by page: `<a id>` and heading ids as they are in the HTML. */
  ids: Map<string, Set<string>>;
  /** What the list already had on a page, so that it is not taken for a moved section. */
  listed: Map<string, Set<string>>;
  /** Both anchors of a section by page, to the one that names it. */
  names: Map<string, Map<string, string>>;
  lang: string;
  sourceIds: boolean;
}

/** The section's anchor on `slug`: its `<a id>`, else its heading. */
function anchorOn(
  slug: string,
  section: Section,
  { ids, lang, sourceIds }: Located,
): string | undefined {
  const here = ids.get(slug);
  if (section.id !== undefined && here?.has(section.id)) return section.id;
  const heading = section.headings?.[lang];
  if (heading === undefined) return undefined;
  const id = prefixOf(slug, sourceIds) + heading;
  return here?.has(id) ? id : undefined;
}

/** Pages the section can be on now: its own, else every page it is new on. */
function findSection(home: string, section: Section, at: Located): Target[] {
  const own = anchorOn(home, section, at);
  if (own !== undefined) return [{ slug: home, anchor: own }];
  const found: Target[] = [];
  for (const slug of at.ids.keys()) {
    const anchor = anchorOn(slug, section, at);
    if (anchor !== undefined && !at.listed.get(slug)?.has(anchor)) {
      found.push({ slug, anchor });
    }
  }
  // An `<a id>` names the section; a title can be on several pages.
  const byId = found.filter((t) => t.anchor === section.id);
  return byId.length > 0 ? byId : found;
}

/** The ids a section had on its old page, as they are in the HTML. */
function idsOn(
  slug: string,
  section: Section,
  lang: string,
  sourceIds: boolean,
): string[] {
  const { id, idLanguages, headings } = section;
  const heading = headings?.[lang];
  return [
    ...(id !== undefined && (idLanguages?.includes(lang) ?? true) ? [id] : []),
    ...(heading !== undefined ? [prefixOf(slug, sourceIds) + heading] : []),
  ];
}

/** Languages the page had an address in; undefined for all of them. */
const pageLanguagesOf = (sections: readonly Section[]): string[] | undefined =>
  sections.find((s) => s.pageLanguages)?.pageLanguages;

export interface ResolvedForwards {
  forwards: Map<string, Forwards>;
  /** Listed addresses that lead nowhere, and wrong lines. */
  problems: string[];
  /** Page lines this language does not need. Wrong when no language does. */
  unused: string[];
  kept: number;
}

/** Every forward one language needs. */
export function resolveForwards(args: {
  moved: MovedAddresses;
  lang: string;
  chapters: readonly PageContent[];
  sourceIds: boolean;
}): ResolvedForwards {
  const { moved, lang, chapters, sourceIds } = args;
  const { addresses, lines } = moved;
  const problems: string[] = [];
  const forwards = new Map<string, Forwards>();

  const at: Located = {
    ids: new Map(),
    listed: new Map(),
    names: new Map(),
    lang,
    sourceIds,
  };
  for (const chapter of chapters) {
    const ids = new Set<string>();
    for (const m of chapter.htmlContent.matchAll(/\sid="([^"<>]+)"/g)) {
      ids.add(m[1]);
    }
    at.ids.set(chapter.slug, ids);
    const names = new Map<string, string>();
    for (const section of sectionsOf(chapter, lang, sourceIds)) {
      const anchors = idsOn(chapter.slug, section, lang, sourceIds);
      for (const anchor of anchors) names.set(anchor, anchors[0]);
    }
    at.names.set(chapter.slug, names);
  }
  const oldIds = (slug: string, section: Section): string[] =>
    idsOn(slug, section, lang, sourceIds);
  let kept = 0;
  for (const [slug, sections] of Object.entries(addresses)) {
    const ids = new Set(sections.flatMap((s) => oldIds(slug, s)));
    const had = pageLanguagesOf(sections)?.includes(lang) ?? true;
    kept += (had ? 1 : 0) + ids.size;
    // A section may become the title of a new page, but not of one that was there.
    const title = chapters.find((c) => c.slug === slug)?.htmlContent;
    const titleId = title && /<h1\s(?:[^<>]*\s)?id="([^"<>]+)"/i.exec(title)?.[1];
    at.listed.set(slug, titleId ? new Set([...ids, titleId]) : ids);
  }

  const used = new Set<string>();
  const follow = (key: string): Target | undefined => {
    const line = lines.get(key);
    if (!line) return undefined;
    used.add(key);
    const { slug, anchor } = line.target;
    if (at.ids.get(slug) && (!anchor || at.ids.get(slug)?.has(anchor))) {
      return line.target;
    }
    problems.push(`${line.text}: the new address is not in the manual`);
    return line.target;
  };

  // Any listed id may stand on the left of a line, in any language.
  const namesOf = (slug: string, section: Section): string[] => [
    ...(section.id !== undefined ? [section.id] : []),
    ...Object.values(section.headings ?? {}).flatMap((h) => [
      h,
      prefixOf(slug, sourceIds) + h,
    ]),
  ];
  const lineOf = (slug: string, section: Section): string | undefined =>
    namesOf(slug, section)
      .map((name) => `${slug}#${name}`)
      .find((key) => lines.has(key));
  const locate = (slug: string, section: Section): Target[] =>
    findSection(section.page ?? slug, section, at);
  const placeOf = ({ slug, anchor }: Target): string =>
    keyOf({ slug, anchor: at.names.get(slug)?.get(anchor ?? "") ?? anchor });

  /** Listed pages this language never had. */
  const never = new Set<string>();

  // Pages whose sections claim the same place: a title alone cannot tell which moved.
  const claims = new Map<string, Set<string>>();
  for (const [slug, sections] of Object.entries(addresses)) {
    for (const section of sections) {
      if (oldIds(slug, section).every((id) => at.ids.get(slug)?.has(id))) continue;
      const found = locate(slug, section);
      if (found.length !== 1) continue;
      const line = lineOf(slug, section);
      const place = placeOf(found[0]);
      const sentTo = line === undefined ? undefined : lines.get(line)?.target;
      if (
        sentTo &&
        (sentTo.anchor === undefined
          ? sentTo.slug !== found[0].slug
          : placeOf(sentTo) !== place)
      ) {
        continue;
      }
      claims.set(place, (claims.get(place) ?? new Set()).add(section.page ?? slug));
    }
  }

  for (const [slug, sections] of Object.entries(addresses)) {
    const current = at.ids.get(slug);
    if (!current && pageLanguagesOf(sections)?.includes(lang) === false) {
      never.add(slug);
      continue;
    }
    const entry: Forwards = { anchors: new Map() };
    if (!current) {
      entry.page = follow(slug);
      if (!entry.page) {
        problems.push(
          `the page is gone, add "${slug}.md: <new page>.md"`,
        );
      }
    }
    for (const section of sections) {
      const key = lineOf(slug, section);
      const line = key === undefined ? undefined : follow(key);
      const missing = oldIds(slug, section).filter((id) => !current?.has(id));
      if (missing.length === 0) continue;
      const found = line ? [line] : locate(slug, section);
      const rivals =
        line || found.length !== 1 || found[0].anchor === section.id
          ? []
          : [...(claims.get(placeOf(found[0])) ?? [])].filter(
              (home) => home !== (section.page ?? slug),
            );
      if (found.length === 1 && rivals.length === 0) {
        for (const id of missing) entry.anchors.set(id, found[0]);
        continue;
      }
      const why =
        found.length === 0
          ? "was not found"
          : rivals.length > 0
            ? `has the title of one from ${rivals.join(", ")}, now on ${found[0].slug}`
            : `is on several pages (${found.map((t) => t.slug).join(", ")})`;
      problems.push(
        `the section ${why}, add "${slug}.md#${namesOf(slug, section)[0]}: <new page>.md"`,
      );
    }
    if (entry.page || entry.anchors.size > 0) forwards.set(slug, entry);
  }

  const unused: string[] = [];
  for (const [key, line] of lines) {
    if (used.has(key)) continue;
    const [slug, anchor] = key.split("#");
    if (never.has(slug) && anchor !== undefined) continue;
    if (never.has(slug) || at.ids.has(key)) {
      unused.push(`${line.text}: the page is still in the navigation`);
    } else {
      problems.push(`${line.text}: ${ADDRESSES_FILE} has no such address`);
    }
  }
  const named = (list: string[]) => list.map((p) => `${MOVED_FILE}: ${p}`);
  return { kept, forwards, problems: named(problems), unused: named(unused) };
}

/** Pair the languages' sections: by `<a id>`, and by position between two of those. */
function pairLanguages(perLang: Section[][]): Section[] {
  const join = (into: Section, from: Section) => {
    if (from.headings) Object.assign((into.headings ??= {}), from.headings);
    into.idLanguages?.push(...(from.idLanguages ?? []));
  };
  const merged = structuredClone(perLang[0] ?? []);
  for (const sections of perLang.slice(1)) {
    let done = 0;
    let from = 0;
    const pair = (end: number, to: number) => {
      const mine = merged.slice(done, end);
      const theirs = sections.slice(from, to);
      const same = mine.length === theirs.length;
      theirs.forEach((section, i) => {
        if (same && mine[i].id === undefined && section.id === undefined) {
          join(mine[i], section);
        } else {
          merged.splice(end++, 0, structuredClone(section));
        }
      });
      done = end;
      from = to;
    };
    sections.forEach((section, i) => {
      if (section.id === undefined) return;
      const k = merged.findIndex((s, n) => n >= done && s.id === section.id);
      if (k === -1) return;
      pair(k, i);
      join(merged[done], section);
      done += 1;
      from = i + 1;
    });
    pair(merged.length, sections.length);
  }
  for (const section of merged) {
    if (section.idLanguages?.length === perLang.length) {
      delete section.idLanguages;
    }
  }
  return merged;
}

/**
 * The list with every address of today's manual added. Nothing is dropped: an
 * address that forwards today keeps its place, with the page it leads to.
 */
export function updateAddresses(args: {
  moved: MovedAddresses | undefined;
  chaptersByLang: ReadonlyMap<string, readonly PageContent[]>;
  sourceIds: boolean;
}): Addresses {
  const { moved, chaptersByLang, sourceIds } = args;
  const result: Addresses = structuredClone(moved?.addresses ?? {});
  for (const [lang, chapters] of chaptersByLang) {
    if (!moved) break;
    const { forwards } = resolveForwards({ moved, lang, chapters, sourceIds });
    for (const [slug, sections] of Object.entries(result)) {
      for (const section of sections) {
        const target = idsOn(slug, section, lang, sourceIds)
          .map((id) => forwards.get(slug)?.anchors.get(id))
          .find((t) => t !== undefined && t.slug !== slug);
        if (target) section.page = target.slug;
      }
    }
  }
  const languages = [...chaptersByLang.keys()];
  const languagesOf = ({ id, idLanguages }: Section): string[] =>
    id === undefined ? [] : (idLanguages ?? languages);
  const slugs = new Set(
    [...chaptersByLang.values()].flatMap((c) => c.map((p) => p.slug)),
  );
  for (const slug of slugs) {
    const listed = (result[slug] ??= []);
    const known = (section: Section) =>
      listed.some(
        (s) =>
          s.id === section.id &&
          Object.entries(section.headings ?? {}).every(
            ([lang, h]) => s.headings?.[lang] === h,
          ) &&
          languagesOf(section).every((lang) => languagesOf(s).includes(lang)),
      );
    // A page a language lacks counts as an empty one.
    const today = pairLanguages(
      [...chaptersByLang].map(([lang, chapters]) => {
        const page = chapters.find((p) => p.slug === slug);
        return page ? sectionsOf(page, lang, sourceIds) : [];
      }),
    );
    listed.push(...today.filter((section) => !known(section)));

    const before =
      moved?.addresses[slug] && (pageLanguagesOf(listed) ?? languages);
    const pageLanguages = languages.filter(
      (lang) =>
        before?.includes(lang) ||
        chaptersByLang.get(lang)?.some((page) => page.slug === slug),
    );
    result[slug] = [
      ...(pageLanguages.length < languages.length ? [{ pageLanguages }] : []),
      ...listed.filter((section) => !section.pageLanguages),
    ];
  }
  return result;
}

/** One section per line, so that a diff names the sections it touches. */
export function formatAddresses(addresses: Addresses): string {
  const pages = Object.entries(addresses).map(([slug, sections]) => {
    const lines = sections.map((s) => `    ${JSON.stringify(s)}`);
    const body = lines.length > 0 ? `[\n${lines.join(",\n")}\n  ]` : "[]";
    return `  ${JSON.stringify(slug)}: ${body}`;
  });
  return `{\n${pages.join(",\n")}\n}\n`;
}
