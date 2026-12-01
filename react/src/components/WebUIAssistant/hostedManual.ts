/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  createManualIndex,
  searchManual,
  splitManualMarkdown,
} from './manualSearch';
import type { ManualSection } from './manualSection';

/** The parts of the docs site's `search-index.json` the Assistant reads. */
export interface DocsSearchIndex {
  documents: Array<{ slug: string; title: string }>;
  /** token -> the pages it occurs in */
  index: Record<string, unknown>;
}

/** Pages fetched per question; three keeps the download near two pages of HTML (ADR 0045). */
export const MANUAL_PAGES_PER_QUERY = 3;
const INDEX_FILE = 'search-index.json';
// A slug becomes part of a URL, so only the names the docs toolkit writes pass.
const SLUG = /^[\w-]+$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Checks the shape; throws on anything else, such as an HTML error page served as 200. */
export function parseDocsSearchIndex(value: unknown): DocsSearchIndex {
  if (
    !isRecord(value) ||
    !Array.isArray(value.documents) ||
    !isRecord(value.index)
  ) {
    throw new Error('Not a docs search index');
  }
  return {
    documents: value.documents.map((doc) =>
      isRecord(doc) && typeof doc.slug === 'string' && SLUG.test(doc.slug)
        ? {
            slug: doc.slug,
            title: typeof doc.title === 'string' ? doc.title : doc.slug,
          }
        : // Keeps the positions the postings refer to; an empty slug is never ranked.
          { slug: '', title: '' },
    ),
    index: value.index,
  };
}

// Mirrors `tokenize` in packages/backend.ai-docs-toolkit/templates/assets/search.js.
const SITE_CJK = /[一-鿿가-힯぀-ゟ゠-ヿ]/;
const SITE_THAI = /[฀-๿]/;

/** The docs site's tokenizer: Latin words of 2+ characters, bigrams for CJK and Thai runs. */
export function tokenizeLikeDocsSite(text: string): string[] {
  const tokens: string[] = [];
  const lower = text.toLowerCase();
  let segment = '';
  let kind: 'latin' | 'cjk' | 'thai' = 'latin';
  const flush = () => {
    if (!segment) return;
    if (kind === 'latin') {
      for (const word of segment.split(/[^\p{L}\p{N}]+/u)) {
        if (word.length >= 2) tokens.push(word);
      }
    } else {
      for (let i = 0; i < segment.length - 1; i++) {
        tokens.push(segment.slice(i, i + 2));
      }
      if (segment.length === 1) tokens.push(segment);
    }
    segment = '';
  };
  for (let i = 0; i < lower.length; i++) {
    const char = lower[i];
    const next = SITE_CJK.test(char)
      ? 'cjk'
      : SITE_THAI.test(char)
        ? 'thai'
        : 'latin';
    if (next !== kind) {
      flush();
      kind = next;
    }
    segment += char;
  }
  flush();
  return tokens;
}

/**
 * The page slugs the docs site's own search ranks first for `query`: the sum of
 * each query token's frequency in the page (`search` in the same search.js).
 */
export function rankManualPages(
  searchIndex: DocsSearchIndex,
  query: string,
  limit = MANUAL_PAGES_PER_QUERY,
): string[] {
  const scores = new Map<number, number>();
  for (const token of tokenizeLikeDocsSite(query)) {
    // `Object.hasOwn`: a token such as `constructor` must not reach the prototype.
    const entries = Object.hasOwn(searchIndex.index, token)
      ? searchIndex.index[token]
      : undefined;
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      if (
        !isRecord(entry) ||
        typeof entry.doc !== 'number' ||
        typeof entry.freq !== 'number' ||
        !searchIndex.documents[entry.doc]?.slug
      ) {
        continue;
      }
      scores.set(entry.doc, (scores.get(entry.doc) ?? 0) + entry.freq);
    }
  }
  // A tie goes to the earlier page, as the site's numeric-key order does.
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, limit)
    .map(([doc]) => searchIndex.documents[doc].slug);
}

/** The deadline of each manual request, body included; a network that drops packets would otherwise hold the answer. */
export const MANUAL_FETCH_TIMEOUT_MS = 8_000;

type Fetcher = (
  url: string,
  init: { signal: AbortSignal },
) => Promise<Response>;

const defaultFetcher: Fetcher = (url, init) => fetch(url, init);

// AbortController, not `AbortSignal.timeout`: the build targets (chrome87, safari14) predate it.
async function fetchWithDeadline<T>(
  fetcher: Fetcher,
  url: string,
  read: (response: Response) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MANUAL_FETCH_TIMEOUT_MS);
  try {
    const response = await fetcher(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await read(response);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The manual on the docs site at `baseURL` (`.../<version>/<lang>/`): its search
 * index picks pages, and each page is fetched once as `<slug>.md` and kept.
 */
export class HostedManual {
  private readonly pages = new Map<string, Promise<ManualSection[]>>();

  constructor(
    readonly baseURL: string,
    readonly searchIndex: DocsSearchIndex,
    private readonly fetcher: Fetcher = defaultFetcher,
  ) {}

  hasPage(slug: string): boolean {
    return this.searchIndex.documents.some((doc) => doc.slug === slug);
  }

  /** A page's sections; a page that fails to load has none and is asked for again next time. */
  sectionsOf(slug: string): Promise<ManualSection[]> {
    let sections = this.pages.get(slug);
    if (!sections) {
      sections = this.loadPage(slug).catch(() => {
        this.pages.delete(slug);
        return [];
      });
      this.pages.set(slug, sections);
    }
    return sections;
  }

  /** The best `limit` sections of the pages the site index ranks first, by BM25. */
  async search(query: string, limit: number): Promise<ManualSection[]> {
    const pages = await Promise.all(
      rankManualPages(this.searchIndex, query).map((slug) =>
        this.sectionsOf(slug),
      ),
    );
    return searchManual(createManualIndex(pages.flat()), query, limit).map(
      (hit) => hit.section,
    );
  }

  private async loadPage(slug: string): Promise<ManualSection[]> {
    const markdown = await fetchWithDeadline(
      this.fetcher,
      `${this.baseURL}${slug}.md`,
      (response) => response.text(),
    );
    const { pageTitle, sections } = splitManualMarkdown(markdown);
    const title =
      pageTitle ||
      this.searchIndex.documents.find((doc) => doc.slug === slug)?.title ||
      slug;
    return sections.map((section) => ({
      page: slug,
      pageTitle: title,
      heading: section.heading || title,
      anchor: section.anchor,
      text: section.text,
    }));
  }
}

/** Fetches and checks the site's search index; throws when it cannot be read. */
export async function loadHostedManual(
  baseURL: string,
  fetcher: Fetcher = defaultFetcher,
): Promise<HostedManual> {
  const searchIndex = await fetchWithDeadline(
    fetcher,
    `${baseURL}${INDEX_FILE}`,
    (response) => response.json() as Promise<unknown>,
  );
  return new HostedManual(baseURL, parseDocsSearchIndex(searchIndex), fetcher);
}
