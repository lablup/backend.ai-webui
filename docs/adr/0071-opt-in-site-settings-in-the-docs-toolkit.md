# 0071 — Opt-in site settings in the docs toolkit

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `backend.ai-docs-toolkit` builds the WebUI user manual and is used by other Lablup products. A behaviour that only some sites need is a setting in `docs-toolkit.config.yaml` that is off by default.
- A site that sets none of these settings gets the same output as before. A PR that adds a setting proves this by building the WebUI manual and the example site with both toolkits and comparing every file.
- `website.pageUrls: folder` gives each page the address `<lang>/user-guide/fleet/`, taken from its source path. The default `filename` keeps `<lang>/fleet.html`.
- `markdown.headingIds: source` keeps heading ids as the author wrote them, and `markdown.fileLinks: true` turns links to other Markdown files into links to their pages.
- All address arithmetic is in `packages/backend.ai-docs-toolkit/src/page-address.ts`. No other step of the website build joins a [slug](#glossary) with `.html` or counts `../`. The exported `buildIndexPage`, which the build does not call, knows the default addresses only.
- Out of scope: the PDF pipeline, and the PR preview marks of `diff:web`, which read `filename` addresses only.

## Context

- **Toolkit**: `packages/backend.ai-docs-toolkit` turns a folder of Markdown per language into a static site. The toolkit on `main` also renders every archived version of the WebUI manual (ADR 0023), so a changed default reaches pages that were published long ago.
- **Existing addresses**: a page is written to `<lang>/<file name>.html`. The folder of the source file is dropped, so `api/admin.md` and `guide/admin.md` claim one address.
- **Existing heading ids**: a heading id starts with the page's slug, as in `fleet-pools`, and an id written in the source as `{#pools}` stays in the title as text.
- **Need**: a product that moves its docs to this toolkit has published addresses such as `/en/user-guide/fleet/#fallback-configuration`. Its own screens link to them, and released versions of the product cannot be changed. The addresses and ids have to survive the move.

## Diagram

```mermaid
flowchart LR
  cfg["docs-toolkit.config.yaml<br/>website.pageUrls, markdown.*"]
  nav["src/book.config.yaml<br/>navigation paths"]
  addr["page-address.ts<br/>slug, file, address, depth"]
  md["markdown-processor-web.ts<br/>heading ids, links in the text"]
  builder["website-builder.ts<br/>sidebar, breadcrumb, previous/next, versions"]
  gen["website-generator.ts<br/>writes files"]
  out["dist/web/lang/<br/>pages, .md files, sitemap, search index"]

  cfg -- "pageUrls" --> addr
  cfg -- "headingIds, fileLinks, callouts, diagrams" --> md
  nav -- "navigation path" --> addr
  addr -- "href from page to page" --> md
  addr -- "href from page to page" --> builder
  addr -- "output file, sitemap path" --> gen
  md -- "HTML of the page text" --> builder
  builder -- "whole page" --> gen
  gen -- "files" --> out
```

## Decision

### 1. A site-specific behaviour is a setting that is off by default

- **Where it is set**: settings about addresses and page chrome go under `website:`, settings about reading Markdown go under `markdown:`, both in `docs-toolkit.config.yaml`. `WebsiteConfig` and `MarkdownConfig` in `src/config.ts` declare them.
- **Unknown values**: a setting with a fixed list of values throws on any other value and names the setting.
- **Archived versions**: a setting applies to every version of the site, because the toolkit renders archives with the settings on `main`.
- **Proof**: the PR that adds a setting lists the files that differ on sites without it, with the reason for each. A changed shared script changes its content hash and therefore the script tag of every page; that is the only accepted difference in a page.

### 2. Folder addresses follow the source path

| source path           | `filename` (default) | `folder`                                      |
| --------------------- | -------------------- | --------------------------------------------- |
| `user-guide/fleet.md` | `<lang>/fleet.html`  | `<lang>/user-guide/fleet/`                    |
| `api/index.md`        | build error          | `<lang>/api/`                                 |
| `index.md`            | build error          | `<lang>/`, instead of the generated home page |

- **Slug**: in `folder` mode the slug is the whole path without the extension and without a last `/index`, capitals and dots kept. A name with other characters than `a-z`, `A-Z`, digits and `- _ . ~` stops the build. The slug stays the one identifier of a page in the navigation, the version switcher, and the search index.
- **Relative links**: every link stays relative to the page, so a site works under any path of a server. `pageHref(fromSlug, toSlug, pageUrls)` is the way to build a link between two pages of one language.
- **Script data**: a page below the language folder carries `data-lang-root` on `<body>`, and `search.js` loads the search index from there.
- **Markdown copies**: the published source of a page is `<lang>/<slug>.md` in both modes.

### 3. Heading ids and file links as written

- **Explicit ids**: with `headingIds: source`, `## Title {#id}` gives the heading the id `id`, underscores included. The `{#id}` does not show in the title, the sidebar, or the table of contents.
- **Derived ids**: a heading without an explicit id uses its title alone. An id that the page already has, from a heading or an HTML element, gets `_1`, then `_2`. An id written twice on a page is reported and stays, because a link opens the first one.
- **Other anchors**: with `headingIds: source`, the `id` of any element can be linked to, `<span id="pools">` included.
- **Ids of the page frame**: `FRAME_IDS` in `src/heading-ids.ts` lists the ids that the page frame looks up itself, such as `search-results`. A derived id never takes one, and an id written in the source that equals one stops the build. An element with an id that a script added to the frame looks up goes on that list.
- **File links**: with `fileLinks: true`, `[x](../api/admin.md#keys)` becomes a link to the page of that file. A file that is not a page in that language, or an anchor that the page does not have, is a `broken-link` diagnostic, which fails a strict build.

### 4. Section search scans plain text in the browser

- **Index**: with `website.searchUnit: section`, `<lang>/search-index.json` holds `pages` and `sections`, one entry per heading with its whole text. It holds no list of terms.
- **Search**: `search.js` loads the file when the search box gets focus and scans every section for each query. Sections that contain every word of the query come first.
- **Default**: with `searchUnit: page` the file and the search stay as they were.

### 5. Syntax of other generators is converted before parsing

- **Where**: `src/site-syntax.ts` rewrites `!!!` callouts (`markdown.callouts`) and diagram blocks (`markdown.diagrams`) before the other Markdown steps, and only outside fenced code.
- **Callouts**: they give the same HTML as `:::type[Title]`, so they need no stylesheet of their own. One inline style keeps a written title from being upper-cased.
- **Diagrams**: a diagram is an `<img>`, never inline SVG, because the styles and ids inside an SVG would apply to the whole page.

## Rejected alternatives

- **Folder addresses for every site**: one layout is simpler to maintain. It is rejected because every published address of the WebUI manual, in all versions, would change.
- **Hosting redirects from old addresses**: the toolkit would need no change. It is rejected because a redirect rule cannot see the `#id` part, and a site in an air-gapped network has no such hosting.
- **`<base href>` on each page**: links could then stay as they are. It is rejected because `<base>` also changes `#id` links on the page itself, which would leave the page.
- **A separate toolkit for other products**: it could take their conventions as defaults. It is rejected because each fix to search, navigation, and accessibility would have to be made twice.
- **An inverted index per section**: it needs no scan. It is rejected because its term lists made the Korean index of a 67-page manual about twice as large after compression as the plain text, and the scan takes a few milliseconds.

## Consequences

- A site can move to the toolkit and keep its addresses and anchors, and two pages may share a file name when their folders differ.
- The WebUI manual keeps its addresses. Moving it to `folder` later needs redirects for every published page.
- Each new setting adds a combination to test. `src/folder-addresses.test.ts` builds a site and follows every link, script, and image of every page.
- A folder address needs a web server that serves `index.html` for a folder. Pages opened from disk as files do not find each other in `folder` mode.

## Sources

- #12332 and #12334, decided on 2026-12-24.
- [Python-Markdown `toc` extension](https://python-markdown.github.io/extensions/toc/), whose rule for repeated ids decision 3 follows.

Related: [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.md)

## Glossary

| term         | meaning                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| slug         | The identifier of a page inside one language: `fleet` in `filename` mode, `user-guide/fleet` in `folder` mode. |
| strict build | A `build:web` run without `--no-strict`; it fails on broken links.                                             |
