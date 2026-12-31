# 0073 — Forwards from old manual addresses

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A docs site can keep the addresses of pages and headings that move. The build of `backend.ai-docs-toolkit` writes the [forwards](#glossary), so they work on any static host and in the offline copy.
- `src/addresses.json` lists the addresses to keep: every page, and every heading id and `<a id>` in every language. `docs-toolkit check:addresses --write` writes it.
- The build finds where each listed [section](#glossary) is now by its `<a id>` or its title. A section that moves with either of them unchanged needs no declaration.
- `src/moved.yaml` holds the rest, one line per page or section for all languages.
- `docs-toolkit check:addresses` fails when a listed address leads nowhere. The `docs-checks` workflow runs it on every PR that changes the manual.
- Out of scope: archived versions, which have no list and stay as they are, and the PDF.

## Context

- **Links from outside**: search results, chat messages and the help buttons of the WebUI link to pages and headings of the manual.
- **Heading ids**: a heading id is the page name and the title in the reader's language, for example `admin_menu-manage-users`. A section that moves to another page gets a new id in every language, even when its title stays.
- **Hosting**: the site is a folder of static files. A host's redirect rule does not see the `#` part of an address, and the offline copy has no such rules (ADR 0071).
- **Deployment**: the public site is built with `--no-strict`, so a problem the build only reports is still published.

## Diagram

```mermaid
flowchart LR
  list["src/addresses.json<br/>addresses to keep"]
  moved["src/moved.yaml<br/>one line per exception"]
  pages["pages of today,<br/>rendered per language"]
  find["moved-addresses.ts<br/>finds each listed section"]
  stub["old page address<br/>small page that forwards"]
  script["page that stays<br/>script for moved sections"]
  check["check:addresses<br/>fails in docs-checks"]

  list --> find
  moved --> find
  pages --> find
  find -- "page left the navigation" --> stub
  find -- "section left the page" --> script
  find -- "address leads nowhere" --> check
```

## Decision

### 1. The list of kept addresses is a file in the docs source

- **Content**: `src/addresses.json` maps a page [slug](#glossary) to its sections. A section holds its `<a id>` and its heading id per language, without the page name in front. The page title is not listed, because its address opens the page itself. A page that not every language has starts with an entry that names its languages.
- **Opt-in**: a source folder without the file builds to the same files as before. That holds for archived versions and other sites.
- **Updating**: `check:addresses --write` adds the addresses of today and drops none. When a section has moved, it records the page the section is on as `page`, so a second move is followed too.
- **When**: run it before pages are rearranged, never during that work, because it would then list addresses that were never published.

### 2. The build finds a moved section by its id or its title

- **Order**: a line of `moved.yaml` wins. Without one, the section is looked for on its own page, then on all pages, by `<a id>` first and by heading second.
- **One match only**: a section found on several pages is a problem to solve with a line, never a guess. So is a title that sections of two pages lost and one page gained.
- **Old sections do not count**: a heading that the list already has on another page is a section of its own, so "Overview" on one page never receives the visitors of a deleted "Overview" on another.

### 3. `src/moved.yaml` holds the exceptions

```yaml
# The page left the navigation. A target may be a section.
admin_menu.md: admin_users.md
# The title and the <a id> both changed, or the section was removed.
admin_menu.md#manage-users: admin_users.md#user-accounts
```

- **Left side**: a page file name, or one with any listed id of the section, in any language.
- **Right side**: a page of the navigation, with an `<a id>` when the section has one. An `<a id>` is the same in every language, so one line serves all.
- **Errors**: a line that is not needed, has a typo, or points at nothing is a problem.

### 4. An old address is a page that forwards, and nothing else

- **A page that left the navigation**: its address holds a small page with `noindex`. A script opens the new address of the anchor in the browser's address, or the page's own target when the anchor is unknown. Without scripts the page opens the page's target. `<slug>.md` holds a link to the new page.
- **A page that stays**: it carries a script with only the anchors that left it.
- **Relative targets**: a forward stays in its version and language.
- **Invisible**: menu, search index, sitemap, `llms.txt` and PDF read the navigation, which does not hold these pages. The version switcher may open one, because it forwards.

### 5. An address that leads nowhere fails a check

- **Check**: `check:addresses` renders the Markdown without building the site and prints the line to add. `build:web` reports the same problems and fails in strict mode.
- **Help buttons**: `scripts/check-help-anchors.mjs` accepts a target of `react/src/helper/helpAnchors.json` that `src/addresses.json` lists. It prints a warning when the address is an old one, because the WebUI Assistant looks the page up in the search index, which has no forwards. Update the entry in the PR that moves the page.

## Rejected alternatives

- **Redirect rules of the host**: they need no code. They are rejected because they do not see the heading, live outside the build, and do not exist in the offline copy.
- **A full table from old to new address**: it needs no search. It is rejected because the manual has about 2,400 addresses in four languages, and each line would be written by hand.
- **A list of old addresses in each page's front matter**: it keeps the forward beside the text. It is rejected because the same list would be repeated in four files, and a removed section has no page to hold it.
- **A single 404 page that searches for the address**: one file serves every address. It is rejected because the answer is a guess and the status is an error for search engines.

## Consequences

- Pages can be split, merged and renamed without a dead link. Whoever does it runs `check:addresses` and pastes the lines it prints.
- A section keeps its address through later title changes when its `<a id>` moves with it.
- `src/addresses.json` is about 70 KB, is generated, and is not edited by hand.
- A page of an archived version names the same page of the newest version as its canonical address. After a move that is the forwarding page.
- An address published after the list was written is not protected until `--write` runs again.

## Sources

- #12497
- Decided 2026-12-28.

Related: [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.md), [0071 — Opt-in site settings in the docs toolkit](0071-opt-in-site-settings-in-the-docs-toolkit.md)

## Glossary

| term    | meaning                                                                                     |
| ------- | ------------------------------------------------------------------------------------------- |
| forward | A page or script at an old address that opens the new address in the browser.               |
| section | A heading below the page title together with the `<a id>` in front of it.                   |
| slug    | The identifier of a page inside one language, which its address is made from: `admin_menu`. |
