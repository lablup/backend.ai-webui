/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  HostedManual,
  MANUAL_FETCH_TIMEOUT_MS,
  MANUAL_PAGE_RETRY_MS,
  loadHostedManual,
  parseDocsSearchIndex,
  rankManualPages,
  tokenizeLikeDocsSite,
  type DocsSearchIndex,
} from './hostedManual';

const BASE = 'https://webui.docs.backend.ai/next/en/';

// The shape `search-index.json` has on the docs site, trimmed to three pages.
const siteIndex = {
  documents: [
    {
      slug: 'vfolder',
      title: 'Data',
      url: './vfolder.html',
      headings: ['Data'],
      body: '',
    },
    {
      slug: 'session_page',
      title: 'Sessions',
      url: './session_page.html',
      headings: ['Sessions'],
      body: '',
    },
    {
      slug: 'deployment',
      title: 'Deployments',
      url: './deployment.html',
      headings: ['Deployments'],
      body: '',
    },
  ],
  index: {
    folder: [
      { doc: 0, freq: 9 },
      { doc: 1, freq: 2 },
    ],
    mount: [
      { doc: 1, freq: 5 },
      { doc: 0, freq: 1 },
    ],
    token: [{ doc: 2, freq: 4 }],
    폴더: [{ doc: 0, freq: 3 }],
  },
  lang: 'en',
};

const PAGES: Record<string, string> = {
  vfolder: [
    '---',
    'navTitle: Data',
    '---',
    '# Data',
    'Storage folders hold your files.',
    '<a id="create-folder"></a>',
    '## Create a folder',
    'Press Create Folder and enter a folder name.',
  ].join('\n'),
  session_page: [
    '# Sessions',
    'A session runs your code.',
    '<a id="mount-folders"></a>',
    '## Mount folders',
    'In the Data step of the launcher, select the folders to mount.',
  ].join('\n'),
};

const response = (body: string, status = 200) => new Response(body, { status });

const fetcherFor = (pages: Record<string, string> = PAGES) =>
  vi.fn(async (url: string) => {
    if (url === `${BASE}search-index.json`) {
      return response(JSON.stringify(siteIndex));
    }
    const slug = url.slice(BASE.length).replace(/\.md$/, '');
    return slug in pages ? response(pages[slug]) : response('Not found', 404);
  });

/** A request that never answers, as on a network that drops packets, until it is aborted. */
const hanging = (_url: string, { signal }: { signal: AbortSignal }) =>
  new Promise<Response>((_resolve, reject) => {
    signal.addEventListener('abort', () =>
      reject(new DOMException('Aborted', 'AbortError')),
    );
  });

describe('tokenizeLikeDocsSite', () => {
  it('keeps every Latin word of two or more characters, stop words included', () => {
    expect(tokenizeLikeDocsSite('How do I mount a folder?')).toEqual([
      'how',
      'do',
      'mount',
      'folder',
    ]);
  });

  it('splits CJK and Thai runs into bigrams and a lone character into itself', () => {
    expect(tokenizeLikeDocsSite('폴더를 공유')).toEqual([
      '폴더',
      '더를',
      '공유',
    ]);
    expect(tokenizeLikeDocsSite('GPU를')).toEqual(['gpu', '를']);
    expect(tokenizeLikeDocsSite('เซส')).toEqual(['เซ', 'ซส']);
  });
});

describe('parseDocsSearchIndex', () => {
  it('accepts the docs site shape', () => {
    const parsed = parseDocsSearchIndex(siteIndex);
    expect(parsed.documents.map((doc) => doc.slug)).toEqual([
      'vfolder',
      'session_page',
      'deployment',
    ]);
  });

  it('rejects anything that is not an index', () => {
    expect(() => parseDocsSearchIndex('<html>')).toThrow();
    expect(() => parseDocsSearchIndex({ documents: [] })).toThrow();
    expect(() => parseDocsSearchIndex({ index: {} })).toThrow();
  });

  it('keeps document positions but never ranks a slug that is not a plain name', () => {
    const parsed = parseDocsSearchIndex({
      documents: [{ slug: '../admin', title: 'x' }, { slug: 'vfolder' }],
      index: {
        folder: [
          { doc: 0, freq: 9 },
          { doc: 1, freq: 1 },
        ],
      },
    });
    expect(parsed.documents[1]).toEqual({ slug: 'vfolder', title: 'vfolder' });
    expect(rankManualPages(parsed, 'folder')).toEqual(['vfolder']);
  });
});

describe('rankManualPages', () => {
  const index = parseDocsSearchIndex(siteIndex);

  it('ranks pages by the summed frequency of the query tokens', () => {
    expect(rankManualPages(index, 'mount a folder')).toEqual([
      'vfolder',
      'session_page',
    ]);
    expect(rankManualPages(index, 'mount mount mount folder')).toEqual([
      'session_page',
      'vfolder',
    ]);
    expect(rankManualPages(index, '폴더 만들기')).toEqual(['vfolder']);
  });

  it('breaks a tie in favour of the earlier page, as the site does', () => {
    const tied = parseDocsSearchIndex({
      documents: siteIndex.documents,
      index: {
        gpu: [
          { doc: 2, freq: 1 },
          { doc: 0, freq: 1 },
        ],
      },
    });
    expect(rankManualPages(tied, 'gpu')).toEqual(['vfolder', 'deployment']);
  });

  it('caps the number of pages', () => {
    expect(rankManualPages(index, 'folder mount token', 2)).toHaveLength(2);
  });

  it('ignores tokens that name object properties and malformed postings', () => {
    const odd: DocsSearchIndex = {
      documents: index.documents,
      index: { ...index.index, broken: [{ doc: 7, freq: 1 }, 'x'] },
    };
    expect(rankManualPages(odd, 'constructor toString broken')).toEqual([]);
  });
});

describe('HostedManual', () => {
  it('fetches only the ranked pages as Markdown and ranks their sections', async () => {
    const fetcher = fetcherFor();
    const manual = await loadHostedManual(BASE, fetcher);
    const hits = await manual.search('How do I mount folders?', 2);
    expect(hits?.[0]).toMatchObject({
      page: 'session_page',
      pageTitle: 'Sessions',
      heading: 'Mount folders',
      anchor: 'mount-folders',
    });
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([
      `${BASE}search-index.json`,
      `${BASE}session_page.md`,
      `${BASE}vfolder.md`,
    ]);
  });

  it('downloads a page once for the life of the manual', async () => {
    const fetcher = fetcherFor();
    const manual = await loadHostedManual(BASE, fetcher);
    await manual.search('folder', 3);
    await manual.search('mount folder', 3);
    const first = await manual.sectionsOf('vfolder');
    expect(await manual.sectionsOf('vfolder')).toBe(first);
    expect(
      fetcher.mock.calls.filter(([url]) => url === `${BASE}vfolder.md`),
    ).toHaveLength(1);
  });

  it('answers from the pages that loaded when one of them fails', async () => {
    const manual = await loadHostedManual(
      BASE,
      fetcherFor({ session_page: PAGES.session_page }),
    );
    const hits = await manual.search('mount a folder', 5);
    expect(hits?.length).toBeGreaterThan(0);
    expect(hits?.every((hit) => hit.page === 'session_page')).toBe(true);
  });

  it('reports the manual as unreadable when no ranked page loads', async () => {
    const manual = await loadHostedManual(BASE, fetcherFor({}));
    expect(await manual.search('mount a folder', 5)).toBeNull();
  });

  it('keeps an empty result for a query that ranks no page or matches no section', async () => {
    const manual = await loadHostedManual(
      BASE,
      fetcherFor({ ...PAGES, deployment: 'Nothing related here.' }),
    );
    expect(await manual.search('kubernetes', 5)).toEqual([]);
    // `token` ranks the deployment page, which loads but has no matching section here.
    expect(await manual.search('token', 5)).toEqual([]);
  });

  it('takes the page title from the index when the page has none', async () => {
    const manual = new HostedManual(
      BASE,
      parseDocsSearchIndex(siteIndex),
      fetcherFor({ deployment: 'Generate a token for a private deployment.' }),
    );
    expect(await manual.sectionsOf('deployment')).toEqual([
      {
        page: 'deployment',
        pageTitle: 'Deployments',
        heading: 'Deployments',
        anchor: undefined,
        text: 'Generate a token for a private deployment.',
      },
    ]);
    expect(manual.hasPage('deployment')).toBe(true);
    expect(manual.hasPage('statistics')).toBe(false);
  });

  it('returns nothing when no page matches', async () => {
    const fetcher = fetcherFor();
    const manual = await loadHostedManual(BASE, fetcher);
    expect(await manual.search('kubernetes', 3)).toEqual([]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe('loadHostedManual', () => {
  it('throws when the index is missing or not an index', async () => {
    await expect(
      loadHostedManual(BASE, async () => response('Not found', 404)),
    ).rejects.toThrow('HTTP 404');
    await expect(
      loadHostedManual(BASE, async () => response('<!doctype html>')),
    ).rejects.toThrow();
    await expect(
      loadHostedManual(BASE, async () => response('{"documents":[]}')),
    ).rejects.toThrow('Not a docs search index');
  });

  it('accepts the published index', async () => {
    const manual = await loadHostedManual(BASE, fetcherFor());
    expect(manual.baseURL).toBe(BASE);
    expect(manual.searchIndex.documents).toHaveLength(3);
  });
});

describe('fetch deadline', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('fails the index load when the index does not answer in time', async () => {
    const loading = loadHostedManual(BASE, hanging);
    const failed = expect(loading).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(MANUAL_FETCH_TIMEOUT_MS);
    await failed;
  });

  it('treats a page that does not answer in time as a failed page', async () => {
    const answers = fetcherFor();
    let stalled = true;
    const fetcher = vi.fn(
      (url: string, init: { signal: AbortSignal }): Promise<Response> =>
        stalled && url === `${BASE}vfolder.md`
          ? hanging(url, init)
          : answers(url),
    );
    const manual = new HostedManual(
      BASE,
      parseDocsSearchIndex(siteIndex),
      fetcher,
    );
    const searching = manual.search('mount a folder', 5);
    await vi.advanceTimersByTimeAsync(MANUAL_FETCH_TIMEOUT_MS);
    const hits = await searching;
    expect(hits?.length).toBeGreaterThan(0);
    expect(hits?.every((hit) => hit.page === 'session_page')).toBe(true);

    stalled = false;
    await vi.advanceTimersByTimeAsync(MANUAL_PAGE_RETRY_MS);
    const retried = await manual.sectionsOf('vfolder');
    expect(retried.map((section) => section.heading)).toContain(
      'Create a folder',
    );
  });
});

describe('failed page retry', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('does not ask for a failed page again until the retry delay passes', async () => {
    let isDown = true;
    const answers = fetcherFor();
    const fetcher = vi.fn(async (url: string): Promise<Response> =>
      isDown && url === `${BASE}vfolder.md`
        ? response('Bad gateway', 502)
        : answers(url),
    );
    const manual = new HostedManual(
      BASE,
      parseDocsSearchIndex(siteIndex),
      fetcher,
    );
    const vfolderCalls = () =>
      fetcher.mock.calls.filter(([url]) => url === `${BASE}vfolder.md`).length;

    expect(await manual.sectionsOf('vfolder')).toEqual([]);
    isDown = false;
    await vi.advanceTimersByTimeAsync(MANUAL_PAGE_RETRY_MS - 1);
    expect(await manual.sectionsOf('vfolder')).toEqual([]);
    expect(vfolderCalls()).toBe(1);

    await vi.advanceTimersByTimeAsync(1);
    expect((await manual.sectionsOf('vfolder')).length).toBeGreaterThan(0);
    expect(vfolderCalls()).toBe(2);
  });
});

describe('abort', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stops waiting on abort while the shared page load goes on for another question', async () => {
    let release: (() => void) | undefined;
    const answers = fetcherFor();
    const fetcher = vi.fn((url: string): Promise<Response> =>
      url === `${BASE}vfolder.md`
        ? new Promise((resolve) => {
            release = () => resolve(answers(url));
          })
        : answers(url),
    );
    const manual = new HostedManual(
      BASE,
      parseDocsSearchIndex(siteIndex),
      fetcher,
    );
    const stop = new AbortController();
    const stopped = manual.search('mount a folder', 5, stop.signal);
    const other = manual.search('mount a folder', 5);
    const rejected = expect(stopped).rejects.toMatchObject({
      name: 'AbortError',
    });
    stop.abort();
    await rejected;

    release?.();
    const hits = await other;
    expect(hits?.some((hit) => hit.page === 'vfolder')).toBe(true);
    expect(
      fetcher.mock.calls.filter(([url]) => url === `${BASE}vfolder.md`),
    ).toHaveLength(1);
    // The aborted question left nothing behind: the page is cached, not marked failed.
    expect((await manual.sectionsOf('vfolder')).length).toBeGreaterThan(0);
  });

  it('rejects at once when the question was already stopped', async () => {
    const manual = await loadHostedManual(BASE, fetcherFor());
    const stop = new AbortController();
    stop.abort();
    await expect(manual.search('folder', 5, stop.signal)).rejects.toMatchObject(
      { name: 'AbortError' },
    );
  });
});
