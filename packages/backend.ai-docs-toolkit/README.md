# backend.ai-docs-toolkit

Reusable documentation engine for converting multilingual Markdown into production-ready PDF and HTML. Provides a CLI (`docs-toolkit`), config-driven pipeline, and Handlebars-based Claude AI agent template system.

## Getting started — copy the example

The fastest way to evaluate the toolkit is to copy the [example/boilerplate package](https://github.com/lablup/backend.ai-webui/tree/main/packages/backend.ai-docs-toolkit-example) and edit it. It is a minimal, runnable project that exercises every consumer-tunable knob (custom logo, brand color, multi-version selector, grouped sidebar, en + ko content for CJK font verification).

Run the commands below **from the monorepo root** (`backend.ai-webui/`):

```bash
cp -r packages/backend.ai-docs-toolkit-example/ ../my-docs/
cd ../my-docs
# Edit docs-toolkit.config.yaml, src/book.config.yaml, src/<lang>/*.md
pnpm install
pnpm build:web
```

> See the example's [`README.md`](https://github.com/lablup/backend.ai-webui/blob/main/packages/backend.ai-docs-toolkit-example/README.md#using-the-example-outside-this-monorepo) for the standalone-repo recipe (the `pnpm --filter` build step needs to be replaced).

### Troubleshooting: `docs-toolkit: not found`

`docs-toolkit` is the `bin` of this workspace package. pnpm creates the `node_modules/.bin/docs-toolkit` symlink **at install time**, and only if the toolkit's compiled entrypoint (`dist/cli.js`) already exists. In a fresh clone or new git worktree, `pnpm install` usually runs _before_ the toolkit is built, so pnpm skips the symlink. Building the toolkit afterwards (`pnpm --filter backend.ai-docs-toolkit build`) produces `dist/cli.js` but does **not** re-link the bin — so every `docs-toolkit …` invocation (including the `preview:html`, `build:web`, `serve:web` scripts) fails with `docs-toolkit: not found`.

A plain `pnpm install` (even `pnpm install --force`) reports _"Already up to date"_ and skips bin-linking, so it does not fix this. Re-link the bin by rebuilding the **consumer** package that depends on the toolkit:

```bash
# from the monorepo root — replace the package name with your docs package
pnpm --filter backend.ai-webui-docs rebuild
```

Verify the command resolves:

```bash
pnpm --filter backend.ai-webui-docs exec docs-toolkit --help
```

## Quick Start

```bash
# Initialize a new documentation project
docs-toolkit init

# Generate PDFs
docs-toolkit pdf --lang all
docs-toolkit pdf --lang en

# Preview (PDF, live-reload)
docs-toolkit preview
docs-toolkit preview --mode document --lang ko

# Preview (HTML, live-reload)
docs-toolkit preview:html --lang en

# Build a static multi-page website
docs-toolkit build:web --lang all
docs-toolkit build:web --lang en --optimize-images

# Serve the static website (live-reload)
docs-toolkit serve:web --lang en

# Mark a head build against a base build (PR preview)
docs-toolkit diff:web --base dist/base --head dist/web --lang en,ko

# Generate Claude AI agent files
docs-toolkit agents
docs-toolkit agents --force   # overwrite existing
```

## Configuration

All settings are defined in `docs-toolkit.config.yaml` at the project root:

```yaml
title: "My Documentation"
company: "My Company"
logoPath: "assets/logo.svg"

srcDir: "src"
distDir: "dist"
versionSource: "./package.json"

languageLabels:
  en: "English"
  ko: "한국어"

pdfFilenameTemplate: "{title}_{version}_{lang}.pdf"
pdfMetadata:
  author: "My Company"
  subject: "Documentation"
  creator: "docs-toolkit PDF Generator"

# Optional: register @font-face fonts for the PDF and reference them from
# the theme override (`cjkFontPaths` above covers header/footer stamping).
pdfFontFaces:
  - family: "MyFont"
    path: "assets/fonts/MyFont-Regular.ttf"
    weight: 400
  - family: "MyFont"
    path: "assets/fonts/MyFont-Bold.ttf"
    weight: 700
theme: # partial override merged over the default PDF theme
  fontFamily: "MyFont" # body text
  coverTitleFontFamily: "MyFont" # cover H1

# Website brand colors (optional). `dark` overrides them in the dark theme:
# set it when the light theme's colors are hard to read on a dark page.
branding:
  primaryColor: "#0B57D0"
  primaryColorHover: "#1A6BE0"
  primaryColorActive: "#0842A0"
  primaryColorSoft: "#E8F0FE"
  dark:
    primaryColor: "#A8C7FA" # links; also the fill of the home page button
    primaryColorHover: "#C2D7FB" # inline code
    primaryColorActive: "#7CACF8" # hovered links

# Claude AI agent template variables (optional)
agents:
  projectTitle: "My Project"
  docsRoot: "."
  languages:
    - code: en
      label: English
  terminologyFile: "TERMINOLOGY.md"
  styleGuideFile: "STYLE-GUIDE.md"
  imagesPullCommand: "pnpm run images:pull" # images in Git LFS: the screenshot agent runs this first
```

### Top-level sections

A large site can add one level above the categories in `src/book.config.yaml`. Each
section is a tab in a second header row and opens its first page; the sidebar then lists
that section only. On narrow screens the sections are a menu in the drawer.

```yaml
navigation:
  en:
    - section: Operations
      items:
        - path: operations/deployment.md # a page outside a category
        - category: Runbooks
          path: operations/runbooks.md # optional: the category name opens this page
          items:
            - path: operations/runbooks/full-disk.md
```

If the first entry of a language has `section`, every entry must have one with a name of
its own; other entries are dropped with a warning, and so is a page that an earlier
section already lists. An `index.md` as the page of a category needs
`website.pageUrls: folder` (next section). Categories may have a `path` without
sections too. The PDF keeps the order of the pages and does not show sections.
`packages/backend.ai-docs-toolkit-example/sections` is a small working site.

### Page addresses, heading ids and links

By default a page is `<lang>/<file name>.html` and a heading id starts with the
page name. A site that has to keep other addresses, for example after a move
from MkDocs, turns on what it needs. A site without these settings is built
exactly as before (ADR 0071).

```yaml
website:
  # user-guide/fleet.md → /en/user-guide/fleet/ , api/index.md → /en/api/
  # A root index.md becomes the home page instead of the generated one.
  pageUrls: folder # default: filename
markdown:
  # "## Pools {#pools}" → id "pools"; other headings use their title alone.
  # Any element's id can be linked to, <span id="pools"> included.
  headingIds: source # default: prefixed
  # [Pools](fleet.md#pools) → a link to that page. A missing file or anchor
  # is reported as a broken link and fails a strict build.
  fileLinks: true # default: false
```

A `#anchor` link opens the `<a id>` of that name, on this page first, then on another.
Only when no page has one does it open the heading whose title makes that name.
With `headingIds: source` it always means this page.

With `pageUrls: folder` file and folder names are used as written, capitals and dots
included, so they may hold only `a-z`, `A-Z`, digits and `- _ . ~`; the build stops at
any other name. With `headingIds: source` some ids belong to the page itself:
`search-results`, `search-input`, `version-switcher`, `doc-toc-heading` and
`chapter-<page>`. A title that would give one of them gets `_1`; writing one as `{#id}`
stops the build. `[x](#pools)` then means the page it is written on, and is reported
when that page has no such id; use `[x](fleet.md#pools)` for another page.
`preview:html` shows all pages as one document and keeps the page name in front.

Folder addresses need a web server that serves `index.html` for a folder, as
`docs-toolkit serve:web` does. `diff:web` reads `filename` addresses only, and
the PDF ignores all three settings.

### Pages and headings that move

A site can keep the addresses of pages and headings that move to another page
(ADR 0073). `docs-toolkit check:addresses --write` lists today's addresses in
`src/addresses.json`; commit it before you move anything. After that the build
finds each listed section by its `<a id>` or its title and forwards the old
address, in every language. Only what it cannot find needs a line in
`src/moved.yaml`:

```yaml
# The page left the navigation. A target may be a section.
admin.md: users.md
# The title and the <a id> both changed, or the section was removed.
# Left: any listed id of the section. Right: an <a id>, or the page alone.
admin.md#roles: users.md#permissions
```

`docs-toolkit check:addresses` fails when a listed address leads nowhere and
prints the line to add. A forward does not show in the menu, the search, the
sitemap, `llms.txt` or the PDF. A site without `src/addresses.json` is built
exactly as before.

### Callouts, diagrams, shared images and section search

More settings of the same kind: off by default, website only.

```yaml
website:
  # Images that languages and pages share. ../shared/images/a.png on a page of `en`
  # is read from src/shared/images, unless src/en/shared/images has a file of that name.
  sharedImageDirs: [shared/images]
  # One search entry per heading with all of its text; a result opens at the heading.
  # The index loads when the search opens, not with the page.
  searchUnit: section # default: page (the first 1,000 characters of each page)
markdown:
  # !!! info "Title" with a body indented by 4, also inside a list item.
  callouts: true
  # The folder of the files that diagram blocks name. It is published like the ones above.
  diagrams: shared/images
```

A type of callout that the toolkit does not have is shown as a note under its own name.
A diagram block is replaced by the image, with the `alt` text as its caption and the
`<desc>` of an SVG as its description for screen readers. The image has a white
background in both themes. Lines between the two markers are dropped. A missing file or
closing marker is reported as a broken link and fails a strict build. `preview:html`
leaves the blocks as they are.

```markdown
<!-- diagram: diagrams/topology.svg alt="How the parts connect" -->
<!-- /diagram -->
```

### Wrapped lines in Japanese and Chinese

On Japanese and Chinese pages, two source lines are joined without a space when both sides
of the break are Japanese or Chinese text, on the website, in the search index and in the
PDF. Code and `<br>` stay. These languages break lines between characters, Korean only at
its spaces. Table cells on the website break at punctuation, so a wide table scrolls.
The published `.md` files keep the source's lines. In other languages a break is shown as
a space. Thai has spaces only between phrases, so write each Thai paragraph on one line.

### Welcome page, third level, footer, PDF menu and question panel

Five parts of a page, website only. Each is off until you set it, and a site without
them builds to the same files as before
([ADR 0072](../../docs/adr/0072-optional-page-parts-in-the-docs-toolkit.md)).
`packages/backend.ai-docs-toolkit-example/sections` uses the first three.

```yaml
website:
  # src/<lang>/welcome.yaml replaces the generated home page, across the full width.
  # A language or an archived version without the file keeps the generated one.
  welcomePage: welcome.yaml
  # Groups of links at the end of every page. `link` is a navigation path, with an
  # optional #anchor, or an https:// address. Texts are one string or one per language.
  footer:
    groups:
      - title: { en: Manual, ko: 매뉴얼 }
        links:
          - { label: { en: Quickstart, ko: 빠른 시작 }, link: quickstart.md }
          - {
              label: GitHub,
              link: "https://github.com/lablup/backend.ai-webui",
            }
```

**Welcome page.** `src/welcome-page.ts` describes the file: a title, a list of `tasks`
with an optional heading (`tasksTitle`), an optional line above the title (`eyebrow`),
and `sections` of the types `cards`, `goals`, `steps` and `links`. An unknown key, type
or icon stops the build, and so does a link that is neither a navigation path nor an
https:// address. A link to a page or an anchor that the language does not have is
reported as a broken link, and the item is left out. `index.md` is the home page.
The browser tab shows the document title, and share cards show it after the page title.

**Footer.** A link to a page or an anchor that the language or version does not have is
left out. `index.md` is the home page. Any other form of link stops the build.

**Third level.** A page in `src/book.config.yaml` may have `items`, the pages under it:

```yaml
- category: Storage
  items:
    - path: folders.md
      items:
        - path: share.md
```

The sidebar then keeps categories and pages open and folds only this third level, except
around the current page. Addresses, search, previous and next, `llms.txt` and the PDF
stay as if the pages were in one list.

**PDF menu.** The header has a menu with the PDFs attached to the version's release
([ADR 0023](../../docs/adr/0023-multi-version-docs-site-from-source-archive-branches.md)):

```yaml
website:
  # The folder of the files. {tag} is the version's `pdfTag`.
  pdfBaseUrl: "https://github.com/acme/docs/releases/download/{tag}"
```

The build looks there for the file named by `pdfFilenameTemplate` and for its `.min.pdf`
variant (`pdf --min`), and shows their sizes. `{version}` in the name is the `pdfTag` with
its `v`, so a `version:` set in this file needs the `v` too when the PDFs are built. A
file that is not there is left out; a version without files or without a `pdfTag` has no
menu. The build goes on, with a warning, when it cannot read a file. The names of the
items and the icon are at the top of `src/release-pdfs.ts`. An offline copy
(`--standalone`) has no menu.

**Question panel.** The panel sends a reader's question to an API of yours and shows the
answer with its sources. It appears only when the build has an address:

```bash
DOCS_ASSISTANT_ENDPOINT=https://ask.example.com/v1 docs-toolkit build:web --lang all
```

`website.assistant.endpoint` in the config does the same; the environment variable wins,
and an empty one turns the panel off. `website.assistant.timeoutSeconds` (default 60)
limits the wait for the next sign of the answer. The address is written into public
files, so the build stops at anything that looks like a key: keep keys on the server
behind the address. ADR 0072 defines the request and the answer. The panel tells readers
where the question goes and that answers can be wrong. An offline copy
(`--standalone`) has no panel.

## CLI Commands

| Command                      | Description                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs-toolkit pdf`           | Generate PDF documents                                                                                                                                                                                         |
| `docs-toolkit preview`       | PDF preview server with live-reload                                                                                                                                                                            |
| `docs-toolkit preview:html`  | HTML preview server with live-reload (no PDF)                                                                                                                                                                  |
| `docs-toolkit build:web`     | Generate a static multi-page website                                                                                                                                                                           |
| `docs-toolkit serve:web`     | Static website dev server with live-reload                                                                                                                                                                     |
| `docs-toolkit diff:web`      | Diff two website builds and mark the changed blocks                                                                                                                                                            |
| `docs-toolkit check:addresses` | Check that every address in `src/addresses.json` still leads somewhere; `--write` adds the addresses of today |
| `docs-toolkit init`          | Scaffold a new documentation project                                                                                                                                                                           |
| `docs-toolkit agents`        | Generate Claude AI agent files from templates                                                                                                                                                                  |
| `docs-toolkit accept:images` | Store re-captured PNG screenshots in an images directory, as lossless WebP, only where they visibly changed (`--from`, `--to`, `--force <file>`, `--format <webp\|png>`, `--dry-run`, `--json`; needs `sharp`) |
| `docs-toolkit image:size`    | Print the pixel size of PNG / WebP files (`<width>x<height>  <file>`)                                                                                                                                          |
| `docs-toolkit help`          | Show the CLI help message                                                                                                                                                                                      |

### Common Options

```bash
# PDF generation
docs-toolkit pdf --lang <all|en|ko|...> --theme <name> \
  --chapters <comma,separated,names> --note <cover-page note> \
  --min --min-max-mb <n>

# PDF preview
docs-toolkit preview --mode <sample|catalog|document> --lang <lang> --port <port>

# HTML preview
docs-toolkit preview:html --mode <document|catalog> --lang <lang> --port <port>

# Static website build
docs-toolkit build:web --lang <all|en|ko|...> \
  --strict|--no-strict --optimize-images --optimize-images-avif

# Static website dev server
docs-toolkit serve:web --lang <lang> --port <port>

# PR preview marks
docs-toolkit diff:web --base <dir> --head <dir> \
  --lang <all|en,ko> --label <text> --src <dir> --json

# Agent generation
docs-toolkit agents --force   # overwrite existing files
```

Notes:

- `pdf --chapters` limits the build to the listed chapter names (default: all chapters).
- `pdf --note` prints a short note on the cover page (e.g. `"Draft — internal review"`).
- `pdf --min` builds the low-size variant `<name>.min.pdf` for email attachments. Each raster image is re-encoded as a JPEG (quality 70) just wide enough for the width it is drawn at, starting at 120 dpi and stepping down to 110, 96 and 80 dpi until the file fits `--min-max-mb` (default 10 MiB). A language that does not fit even at 80 dpi fails and leaves no file. Layout, outline and tagged structure match the full PDF. Requires the optional `sharp` peer dependency.
- `build:web --strict` (default) fails the build on `#anchor` links that do not resolve, links to `.md` files (the build converts only `#anchor` links), images it did not copy, and two pages with the same address (`a/x.md` and `b/x.md` both become `x.html`); `--no-strict` downgrades them to warnings. It copies images from `src/<lang>/images/` and from the `images/` folder next to a chapter.
- `accept:images` stores a capture `foo.png` as `foo.webp` (lossless: identical pixels, about a third of the bytes), so pages reference `images/foo.webp`. `--format png` copies the capture unchanged. It refuses to write `foo.webp` next to an existing `foo.png`, and with `--format png` to write `foo.png` next to an existing `foo.webp`.
- `build:web --optimize-images` generates `.webp` variants for PNGs over 50 KB and wraps them in `<picture>`; `--optimize-images-avif` adds `.avif` variants. Both require the optional `sharp` peer dependency.
- Default ports: `preview` → `3456`, `preview:html` → `3457`, `serve:web` → `3458`.
- `diff:web` compares two `dist/web` roots at markdown-block level and writes into the head build: a `<slug>.changes.json` sidecar per page, a `changes-manifest.json` per channel, `base-images/` copies of the replaced images, and the `pr-preview` overlay that marks the changed blocks in the browser. The overlay's popover takes a comment per change (kept in the browser's `localStorage`, scoped to the deployment); the change navigator copies every comment of the preview — reference block plus quoted note, in reading order — as one PR comment. Every built page carries the navigator, the language index included, and its panel lists every pin of the language being read: a row opens that pin on its own page, so what changed is reachable from wherever the reviewer landed. `--json` prints the manifest to stdout (the summary then goes to stderr).

## Hosting the Website Build

`build:web` writes UTF-8 text files, among them a `.md` copy of every page and `llms.txt`. Unlike HTML, plain text cannot declare its own encoding, so the host has to send it: without `charset=utf-8` in `Content-Type`, a browser that opens these files directly garbles non-ASCII text. Programs that read them as UTF-8 are not affected.

| Host                    | What to do                                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub Pages            | Nothing: it sends `charset=utf-8` for `.md` and `.txt`.                                                                                                                                                   |
| AWS Amplify Hosting     | Sends no charset. Set `Content-Type` for `**/*.md` and `**/*.txt` in `customHttp.yml`, as this repository's [`customHttp.yml`](https://github.com/lablup/backend.ai-webui/blob/main/customHttp.yml) does. |
| Amazon S3               | Set the type at upload: `aws s3 cp dist/web s3://<bucket> --recursive --exclude "*" --include "*.md" --content-type "text/markdown; charset=utf-8"`, and the same for `*.txt` with `text/plain`.          |
| nginx                   | See below.                                                                                                                                                                                                |
| `python -m http.server` | Sends no charset, and has no option for it. To look at a build locally, use `docs-toolkit serve:web --lang <lang>` or `npx serve dist/web`.                                                               |

```nginx
charset utf-8;
location ~ \.md$ {
  types {}
  default_type "text/markdown; charset=utf-8";
}
```

## Agent Template System

The `agents` command generates Claude Code agent files (`.claude/agents/`) and `CLAUDE.md` from Handlebars templates. Templates use variables from the `agents` section of `docs-toolkit.config.yaml`.

Generated agents:

| Agent                      | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `docs-update-planner`      | Analyzes PR changes to create documentation update plans   |
| `docs-update-writer`       | Writes documentation content across all languages          |
| `docs-update-reviewer`     | Reviews for accuracy, consistency, and translation quality |
| `docs-screenshot-capturer` | Captures screenshots using Playwright MCP                  |

Generated files include a marker comment and can be customized after generation:

```markdown
<!-- Generated by docs-toolkit. You may customize this file. -->
<!-- Re-run `docs-toolkit agents` to regenerate from template. -->
```

## PDF Pipeline

The PDF is generated through a multi-stage pipeline:

1. **Markdown Processing** — Parses `.md` files, extracts headings, resolves image paths, processes admonitions, generates chapter-scoped heading IDs
2. **HTML Assembly** — Builds a single HTML document with cover page, TOC, and all chapters
3. **PDF Rendering** — Multi-pass Playwright rendering with TOC page number injection and layout stabilization
4. **Post-processing** — pdf-lib stamps headers/footers on all pages, writes the bookmark titles (chapters as `N. Title`), sets PDF metadata, and embeds CJK fonts

## Project Structure

```
packages/backend.ai-docs-toolkit/
├── src/
│   ├── cli.ts                    # CLI entry point
│   ├── config.ts                 # DocConfig interface + YAML loader
│   ├── index.ts                  # Public API exports
│   ├── generate-pdf.ts           # PDF generation orchestrator
│   ├── markdown-processor.ts     # Markdown → HTML (PDF)
│   ├── markdown-processor-web.ts # Markdown → HTML (web preview)
│   ├── markdown-extensions.ts    # Admonitions, figures, code blocks
│   ├── html-builder.ts           # Cover + TOC + chapters (PDF)
│   ├── html-builder-web.ts       # Sidebar + content (web)
│   ├── pdf-renderer.ts           # Playwright PDF rendering
│   ├── pdf-outline.ts            # PDF bookmark titles
│   ├── preview-server.ts         # PDF preview with live-reload
│   ├── preview-server-web.ts     # HTML preview with live-reload
│   ├── styles.ts                 # PDF CSS generation
│   ├── styles-web.ts             # Web CSS generation
│   ├── theme.ts                  # Theme interface and defaults
│   ├── version.ts                # Version resolution (semver + git)
│   ├── sample-content.ts         # Sample chapters for preview
│   └── sample-content-markdown.ts
├── templates/                    # Handlebars templates for scaffolding
│   ├── CLAUDE.md.hbs
│   ├── docs-toolkit.config.yaml.hbs
│   └── agents/
│       ├── docs-update-planner.md.hbs
│       ├── docs-update-writer.md.hbs
│       ├── docs-update-reviewer.md.hbs
│       └── docs-screenshot-capturer.md.hbs
├── package.json
└── tsconfig.json
```

## Programmatic API

```typescript
import {
  loadToolkitConfig,
  resolveConfig,
  generatePdf,
  generateWebsite,
  startPreviewServer,
  startHtmlPreviewServer,
} from "backend.ai-docs-toolkit";

const config = resolveConfig(loadToolkitConfig(process.cwd()));

// PDF (CLI equivalent: docs-toolkit pdf --lang en)
await generatePdf(config, { lang: "en" });

// Static website (CLI equivalent: docs-toolkit build:web --lang all)
await generateWebsite(config, { lang: "all", optimizeImages: true });
```

## Consumer Project Structure

A project using this toolkit looks like:

```
my-docs/
├── docs-toolkit.config.yaml    # Engine configuration
├── src/
│   ├── book.config.yaml        # Navigation config
│   ├── en/                     # English content
│   │   ├── quickstart.md
│   │   └── images/
│   └── ko/                     # Korean content
├── assets/
│   └── logo.svg
├── CLAUDE.md                   # Generated by docs-toolkit agents
├── .claude/agents/             # Generated agent files
└── package.json                # devDep: backend.ai-docs-toolkit
```
