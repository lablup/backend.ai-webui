# 0072 — Optional page parts in the docs toolkit

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A docs site can add five parts: a full-width welcome page, a third sidebar level, a footer with groups of links, a header menu with the PDFs of a release (ADR 0023), and a [question panel](#glossary). Each is off by default under the rules of ADR 0071.
- The welcome page and the third level are content. They follow the version and the language that hold them, so an archived version without them keeps its look.
- The question panel is a thin client. It sends the question, the page address and the language to one address that the deployment sets, and shows the answer. The model, its key and its limits belong to the server behind that address.
- No secret can be in the settings: a setting that looks like one stops the build.
- The answer is untrusted. The panel adds it as text nodes, and only `http` and `https` addresses become links.
- Out of scope: the server that answers, and the PDF pipeline, which ignores all five parts.

## Context

- **Home page**: the generated home page of a language lists categories with page counts and shares the article layout.
- **Sidebar**: a navigation has groups and pages. A page that belongs to another page stands beside it.
- **Archives**: the toolkit on `main` renders every archived version with the settings on `main` (ADR 0023), and an archive keeps its own `src/`.
- **Static output**: a built site is public files on a static host. Whatever the build writes, every reader can read.

## Diagram

```mermaid
sequenceDiagram
  participant R as Reader
  participant P as assistant.js in the page
  participant S as Server at the endpoint
  participant M as Model and its key

  R->>P: question
  P->>S: POST question, page, language
  S->>M: question with the pages the server found
  M-->>S: answer
  S-->>P: delta, delta, sources, done
  P-->>R: text nodes and http(s) links
```

## Decision

### 1. Each part has its own files, written only when it is used

- **Assets**: `welcome.css`, `nav-tree.css`, `nav-tree.js`, `site-footer.css`, `pdf-menu.css`, `pdf-menu.js`, `assistant.css` and `assistant.js` in `templates/assets/` are written and linked only for pages that use the part. Shared stylesheets and scripts do not change, so other sites build to the same files.
- **Look**: the parts use the `--bai-*` tokens and define no color of their own.

### 2. A page can hold pages in the navigation, one level deep

- **Form**: a page entry in `src/book.config.yaml` may have `items`. There is no separate setting.
- **Flat list**: the loader keeps `NavGroup.items` flat, parent first, and marks a lower page with `parentPath`. Previous and next, search, the sitemap, `llms.txt` and the PDF read the flat list and do not change. Only the sidebar and the breadcrumb read `parentPath`.
- **Sidebar**: once a language of a version nests a page, all its groups and pages stay open and only the third level folds. The branch of the current page is open. The parent is a link, and a separate button with `aria-expanded` unfolds its pages without leaving the page.

### 3. The navigation of each version decides whether its first level is in the header

- **Rule**: an entry written `section:` in the version's own `src/book.config.yaml` is a tab in the header, and an entry written `category:` is a group in the sidebar. No setting turns groups into sections, so an archived version that has only categories keeps its look.
- **Empty tabs**: a section without a page that was built has no tab.
- **Unchanged**: section names are not part of an address. The flat list stays the same, so page addresses, the order of previous and next, and the PDF stay the same.
- **Home page**: it belongs to no section and has no tab. The logo and the first item of the breadcrumb open it, and a sidebar with sections has no Introduction entry.

### 4. The footer is a setting for all versions

- **Setting**: `website.footer.groups` holds the links, with one text per language. The groups replace the copyright line at the end of the article and include it.
- **Links**: a link is a navigation path with an optional `#anchor`, or an `https://` address. The anchor is the one a Markdown link uses, and `index.md` is the home page of the language. Any other form stops the build.
- **Missing pages**: a link to a page or anchor that a version or language does not have is left out, because one footer serves them all.

### 5. The question panel exists only with an endpoint

- **Setting**: `website.assistant.endpoint`, or the environment variable `DOCS_ASSISTANT_ENDPOINT`, which wins. An empty variable turns the panel off. Without an endpoint the output holds no trace of the panel.
- **Address**: `https://`, a path on the same server, or `http://` on the same computer. A user name, a `?` part or a `#` part stops the build.
- **Secrets**: `src/assistant.ts` accepts `endpoint` and `timeoutSeconds` only. A name or value that looks like a key stops the build (the host name of the endpoint is not checked: it may start like a key), and the message does not repeat the value.
- **Offline copy**: a standalone build has no panel and no links to other sites in the footer.

### 6. The panel and the server speak one small format

- **Request**: `POST` with JSON, without cookies or a referrer.

  ```json
  {
    "question": "How do I start a session?",
    "page": {
      "url": "https://docs.example/next/en/login.html",
      "title": "Login"
    },
    "language": "en"
  }
  ```

- **Streamed answer**: `Content-Type: text/event-stream`. An answer without `done` is shown as cut off, and so is any answer over 40,000 characters, after its first 40,000.

  | event     | data                                      |
  | --------- | ----------------------------------------- |
  | `delta`   | `{"text": "part of the answer"}`          |
  | `sources` | `{"sources": [{"title": "", "url": ""}]}` |
  | `error`   | `{}`; the panel shows its own message     |
  | `done`    | `{}`                                      |

- **Whole answer**: `Content-Type: application/json` with `{"answer": "", "sources": [{"title": "", "url": ""}]}`.
- **Status**: `429` means too many questions; any other status outside `2xx` is a failure.
- **Text**: the panel shows paragraphs, lists, bold, code and links of Markdown. HTML in an answer stays visible as characters.
- **Duties of the server**: it allows the site's origin when it is another one, limits the number and the length of questions, and treats the page address as input that anyone can forge.

### 7. The welcome page is a file in the language folder

- **Setting**: `website.welcomePage: welcome.yaml` names a file in `src/<lang>/`. A language or version without the file gets the generated home page. A language that has both this file and a root `index.md` stops the build.
- **Content**: `src/welcome-page.ts` defines the format: a title, tasks with an optional heading, and sections of the types `cards`, `goals`, `steps` and `links`. An unknown key, type or icon stops the build.
- **Links**: the form is the one of the footer. A page or anchor that the language does not have is left out and is a `broken-link` diagnostic, because the file belongs to one language. The deploy only warns about it, so `scripts/check-help-anchors.mjs` checks the links of the manual in CI. An offline copy has no links to other sites: a step keeps its text, any other item is left out.
- **Layout**: the page has no sidebar beside it. The narrow-screen drawer still lists the pages, and the version switcher stands at the top of the page.

## Rejected alternatives

- **The widget of one vendor**: it needs no code of ours. It is rejected because its script runs in every page, and it does not work in an air-gapped network.
- **A call from the page to a model API**: it needs no server. It is rejected because the key would be in a public file.
- **A setting for the third level**: it would follow ADR 0071 to the letter. It is rejected because an archived version has no nested pages, so the navigation already says whether to show them.
- **A setting that turns every group into a header section**: it is one line and covers all versions. It is rejected because it would also change archived versions, whose groups were not chosen as tabs.
- **The welcome page as a Markdown file with HTML**: it needs no new format. It is rejected because each language would repeat the markup, and a broken link would not be reported.

## Consequences

- A site turns on each part alone. `src/site-parts.test.ts` builds a site with each of them and one with none.
- The toolkit cannot check the answers. A site that sets an endpoint is responsible for what the server says and stores.
- The panel keeps the last ten questions and answers in the tab's `sessionStorage`; closing the tab removes them.
- An operator who changes the endpoint has to build the site again.

## Sources

- #12404, decided on 2026-12-25.
- #12438, the welcome page, decided on 2026-12-28.
- [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html), the format of the streamed answer.

Related: [0071 — Opt-in site settings in the docs toolkit](0071-opt-in-site-settings-in-the-docs-toolkit.md), [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.md)

## Glossary

| term             | meaning                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| question panel   | The panel at the right edge of a page where a reader writes a question and reads the answer.    |
| endpoint         | The address that receives the questions, set by the deployment.                                 |
| archived version | An older version of the manual, kept on its own branch and built together with the current one. |
