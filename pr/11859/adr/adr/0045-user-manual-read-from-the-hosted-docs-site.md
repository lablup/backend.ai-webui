# 0045 — User manual read from the hosted docs site

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The WebUI build ships no copy of the user manual. This ADR replaces ADR 0032, which copied the manual's Markdown into every build.
- The WebUI Assistant reads the manual from the hosted docs site, at the base URL the help button already uses (`https://webui.docs.backend.ai/<version>/<lang>/`).
- The Assistant reads the manual in two stages. The site's [search index](#glossary) picks three pages for a question, and the Assistant fetches those pages as `<slug>.md` and ranks their sections with [BM25](#glossary).
- When the search index cannot be loaded, the Assistant does not offer `search_manual` and answers without manual excerpts. It shows no warning.
- The `search_manual` query is written in the manual's language, because the search index holds the manual's own words.

## Context

- **Previous copy**: Under ADR 0032 every build carried the manual's Markdown under `resources/manual/<lang>/`, about 2.4 MB across four languages. When the Assistant panel opened, `loadManual` fetched all 27 pages of one language and built a BM25 index over every section in the browser.
- **Site search index**: The docs toolkit (`packages/backend.ai-docs-toolkit`) writes `search-index.json` next to the pages of each version and language. The site's search box ranks pages with it in `templates/assets/search.js`. The builder (`src/search-index-builder.ts`) counts a token in the page title three times, in a heading twice and in the body once, and indexes only the first 1,000 characters of a page's body.
- **Markdown on the site**: Issue #11512 makes the docs site publish each page's Markdown source as `<slug>.md` next to `<slug>.html`, and answer `.md`, `.txt` and `.json` requests with `Access-Control-Allow-Origin: *`. This decision needs both.
- **Measurements**: 18 questions in `en`, `ko`, `ja` and `th`, each asked as a natural question and as keywords, against the `next` channel of the docs site on 2026-12-01. A hit is the expected section among the top three results.

| Approach | Natural questions, hits of 18 (en / ko / ja / th) | Keyword queries, hits of 18 (en / ko / ja / th) | Download (gzip) |
| --- | --- | --- | --- |
| Bundled copy, BM25 over every section | 12 / 13 / 14 / 11 | 13 / 11 / 12 / 11 | 145–181 KB once: all 27 pages |
| Site index, three pages as Markdown, BM25 | 11 / 12 / 11 / 8 | 14 / 11 / 12 / 12 | 24–57 KB once for the index, then a median of 24–70 KB per question |
| Pagefind 1.6.0 | 8 / 7 / 8 / 3–5 | not measured | a median of 80–119 KB per question |

## Diagram

```mermaid
flowchart LR
  chat["WebUIAssistantChat<br/>query on mount"]
  site["docs site<br/>webui.docs.backend.ai/&lt;version&gt;/&lt;lang&gt;/"]
  manual["HostedManual<br/>keeps fetched pages"]
  rank["rankManualPages<br/>the site's scoring"]
  bm25["createManualIndex, searchManual<br/>BM25 over sections"]
  model["model"]
  chat -- "GET search-index.json" --> site
  site -- "search index, or a failed request" --> chat
  chat -- "parsed search index" --> manual
  manual -- "question" --> rank
  rank -- "three page slugs" --> manual
  manual -- "GET slug.md, once per page" --> site
  manual -- "sections of the three pages" --> bm25
  bm25 -- "best sections as excerpts or tool results" --> model
  model -- "reference links to slug.html#anchor" --> site
```

## Decision

### 1. The manual base is the help button's base

- **Base URL**: `useManualBaseURL` in `react/src/hooks/useHelpURL.ts` returns `https://webui.docs.backend.ai/<version>/<lang>/`. `<version>` is `next` for a prerelease build and `major.minor` for a release, and `<lang>` is one of `DOCS_LANGUAGES` with `en` as the fallback.
- **One base for everything**: The Assistant fetches the search index and the pages from that base, and the reference links it writes point at `<slug>.html#<anchor>` under the same base.
- **Self-hosted copy (#11570)**: When the System Settings key `manualUrl` holds an http(s) URL, it replaces `https://webui.docs.backend.ai` as the root. With `isManualUrlFixed` on, the URL is a single page instead: the base is `null`, the Assistant loads no manual and answers without excerpts, and the prompt names that URL as the manual to link.

### 2. The site's search index picks three pages

- **Load**: `WebUIAssistantChat` loads `<base>search-index.json` with `loadHostedManual` (`react/src/components/WebUIAssistant/hostedManual.ts`) in a query that runs when the chat mounts. The query key is `['webui-assistant-manual', <base>]` with `staleTime: Infinity` and `retry: false`, so a change of UI language loads the other language's index.
- **Shape check**: `response.json()` rejects a body that is not JSON, such as an HTML error page. `parseDocsSearchIndex` then accepts an object with a `documents` array and an `index` object, returns it as `DocsSearchIndex`, and throws on any other shape.
- **Scoring**: `rankManualPages` ports `tokenize` and `search` from the toolkit's `search.js`. The tokenizer keeps Latin words of two or more characters and cuts CJK and Thai runs into character bigrams. A page's score is the sum of `freq` over the query's tokens, and a tie goes to the page earlier in `documents`, as on the site.
- **Page count**: `MANUAL_PAGES_PER_QUERY` is 3.

| Field | Type | How the Assistant uses it |
| --- | --- | --- |
| `documents[].slug` | `string` | The page name in `<slug>.md` and `<slug>.html`. A slug that is not `[A-Za-z0-9_-]+` is never ranked. |
| `documents[].title` | `string` | The page title when the page's Markdown has neither a `navTitle` nor an h1. A title that is not a string becomes the slug. |
| `index[<token>]` | `Array<{ doc: number; freq: number }>` | The pages a token occurs in. `doc` is a position in `documents`. Entries of another shape are skipped. |

### 3. The chosen pages are fetched as Markdown and ranked by section

- **`HostedManual` surface**: `baseURL`, `searchIndex`, `hasPage(slug)`, `sectionsOf(slug)` and `search(query, limit)`, all in `hostedManual.ts`. The chat keeps one instance per base URL as the query's data.
- **Fetch**: `HostedManual.sectionsOf` fetches `<base><slug>.md` and splits it into h1–h3 sections with `splitManualMarkdown` (`manualSearch.ts`).
- **Deadline**: Every request for the search index or a page is aborted after `MANUAL_FETCH_TIMEOUT_MS` (8 seconds), body included, through an `AbortController`, because `AbortSignal.timeout` is newer than the build targets. A timed-out request counts as a failed one.
- **Page cache**: `HostedManual` keeps each page's sections while the chat's query keeps its data, so the chat downloads a page once. A page that fails to load contributes no section. For `MANUAL_PAGE_RETRY_MS` (60 seconds) after the failure no question asks for it again, so a broken network costs one deadline per page, not one per question; a later successful load clears the mark.
- **Abort**: `search` and `sectionsOf` take the question's `AbortSignal`: the chat request's signal on the prompt-only path, the tool call's `abortSignal` on the tool path. An abort ends that question's wait, not the page load. The load is shared by every question that needs the page and runs to its deadline, so an abort neither marks the page as failed nor rejects another question's wait.
- **Ranking**: `HostedManual.search` builds a BM25 index with `createManualIndex` over the sections of the three pages only, and returns the best sections with `searchManual`.
- **Excerpt count**: Both paths ask `search` for `WEBUI_ASSISTANT_EXCERPT_COUNT` (5) sections (`webUIAssistantPrompt.ts`). The tool path returns at most 3 of them, each cut to 1500 characters, as ADR 0041 fixes.
- **Current page**: The [prompt-only path](0041-webui-assistant-calls-page-webmcp-tools.md) also adds the section the help URL points at (`parseManualTarget` in `webUIAssistantPrompt.ts`): the section with the URL's anchor, or the page's first section. It replaces the fifth excerpt unless it is already among them. When that page is not among the three and the search index lists it, `pickExcerpts` in `WebUIAssistantChat.tsx` fetches it as well.

### 4. Without the search index there is no manual search

- **Tool path**: `toolSetOf` (`assistantToolChat.ts`) takes an optional `ManualSearchTool` (`{ search, lang }`) and offers `search_manual` only when the chat passes one, which it does once the search index loaded. Without it the chat sends `WEBUI_ASSISTANT_TOOL_PROFILE.systemPromptWithoutManual` (`webUIAssistantProfile.ts`) instead of the prompt that tells the model to call `search_manual`. The page tools stay.
- **Prompt-only path**: `buildAssistantSystemPrompt` receives `excerpts: null` and writes its line saying the manual is not available.
- **Unreadable pages**: When the search index ranks pages for a question but none of them loads, `HostedManual.search` returns `null` instead of `[]`. The tool returns `MANUAL_UNREADABLE` (`{ error: { code: 'manual_unavailable', message } }`), and the tool prompt tells the model to say the manual could not be read, never that it lacks the topic. The prompt-only path passes `excerpts: null`, or, when the current page's section did load, that one section with `isSearchUnreadable`, which adds a line saying the rest of the manual could not be read. A query that ranks no page, or whose pages load and match no section, stays an empty result.
- **No warning**: The chat shows no banner when the search index is missing, because on an installation without internet access the banner would never go away.
- **Retry**: A question asked after a failed load starts the load again. The question itself does not wait for it.

### 5. The search query is in the manual's language

- **Tool description**: `search_manual` and its `query` parameter name the manual's language, such as "Korean" for `ko` (`languageNameOf` in `assistantToolChat.ts`).
- **Prefetched search**: The `search_manual` call the chat makes before the first model call (`prefetchFor`, ADR 0041) passes the user's message as written, in whatever language the user wrote it.
- **Reason**: English queries against the `ko` and `th` search indexes found the expected section in only 5–6 of 18 questions.

### 6. The WebUI build ships no manual

- **Removed files and scripts**: `scripts/copy-manual.mjs`, the root `manual` script, and its call in `copyresource` and in `scripts/dev.mjs`. The `resources/manual/` entry stays in `.gitignore`, so a copy left by earlier builds does not show as untracked.
- **Module boundary**: `manualSection.ts` holds `ManualSection` and `manualSectionURL`, which the always-mounted Assistant shell imports through `webUIAssistantPrompt.ts`. Only the lazy `WebUIAssistantChat` chunk imports `hostedManual.ts` and `manualSearch.ts`.

## Rejected alternatives

- **Bundled copy with a prebuilt index**: The build would keep ADR 0032's copy and add a section index built at build time, so the Assistant would work without the docs site. It is rejected because every build would still carry about 2.4 MB of manual plus a second format derived from it, and the browser would still download a whole language before the first answer.
- **Pagefind**: Pagefind is a static-site search library that splits its index into chunks a browser fetches on demand. It is rejected because Pagefind 1.6.0 requires every query word to match: the natural questions found the expected section in 8, 7, 8 and 3–5 of 18 for `en`, `ko`, `ja` and `th`, 7 of the 18 Korean questions returned nothing, and each question downloaded a median of 80–119 KB.
- **Serving the whole docs site from the WebUI**: The WebUI would serve the site's pages and search index from its own origin, which works without internet access and needs no [CORS](#glossary). It is rejected because the site's images alone are about 190 MB.
- **Fetching HTML pages**: The site already serves `<slug>.html`, so pages would not wait for #11512. It is rejected because three pages per question are a median of 47–108 KB gzip as HTML against 24–70 KB as Markdown, and the Assistant would have to strip layout markup before splitting sections.

## Consequences

- **First panel open**: The Assistant downloads one search index of 24–57 KB gzip instead of a page list and 27 pages.
- **Per question**: A question downloads only the pages among its three that the chat has not fetched yet.
- **Hit rate**: Against the bundled copy, natural questions find the expected section 1–3 times fewer out of 18, and keyword queries as often or once more.
- **No network path to the docs site**: An installation without internet access, or behind a Content-Security-Policy whose `connect-src` leaves out `https://webui.docs.backend.ai`, gets no manual search. The Assistant still answers and still acts through the page tools. `CSP.md`'s recommended policy includes the host in `connect-src`, with the reason it is not a CSS-exfil sink.
- **Older docs versions**: On a docs version published before #11512 the search index loads but no `<slug>.md` page does, so every question gets the unreadable result of Decision 4.
- **Ranking depth**: Text deep in a long page does not influence which pages are picked, because the search index holds only the first 1,000 characters of each page's body.
- **Manual updates**: A release build reads its own `major.minor` manual from the site, so a manual fix published to that version reaches installed WebUIs without a WebUI release.
- **Tokenizer copy**: `tokenizeLikeDocsSite` copies the tokenizer in the toolkit's `search.js`. A change to one without the other makes page ranking disagree with the search index.

## Sources

- #11513, the WebUI change. #11512, the docs site's `<slug>.md` pages and CORS headers.
- The measurements in the Context table.
- Decided on 2026-12-01.
- Related: ADR 0032, which this ADR replaces and which is deleted (git history keeps it). [ADR 0041](0041-webui-assistant-calls-page-webmcp-tools.md) defines `search_manual` and the tool path. [ADR 0029](0029-user-manual-images-in-git-lfs.md) keeps the manual's images in Git LFS.

## Glossary

| Term | Meaning |
| --- | --- |
| search index | `search-index.json`, the file the docs toolkit writes for each version and language: a list of pages and, for each token, the pages it occurs in with a count. |
| BM25 | A ranking formula that scores a text by how often the query's terms occur in it, weighted by how rare each term is across all texts and adjusted for the text's length. |
| CORS | Cross-Origin Resource Sharing: a browser reads a response from another origin only when the response carries an `Access-Control-Allow-Origin` header that allows the reading page's origin. |
