# Backend.AI WebUI Docs

Multilingual user manual for Backend.AI WebUI. Uses [backend.ai-docs-toolkit](../backend.ai-docs-toolkit/) to convert Markdown documentation into production-ready PDF with cover page, table of contents, headers/footers, and themeable styling.

## Prerequisites

- Node.js 18+
- pnpm (workspace is managed from the monorepo root)
- Playwright Chromium (installed automatically on first run)

```bash
# Install dependencies from the monorepo root
pnpm install

# Build the toolkit (required before first use)
cd packages/backend.ai-docs-toolkit && pnpm run build
```

The manual images are in [Git LFS](https://git-lfs.com): a clone holds only pointer files
for the images under `src/` (`.lfsconfig` keeps it that way even with git-lfs installed), and the PDF,
web build and previews stop with an error naming them. To build the manual or change its
screenshots, install git-lfs, set it up once with `--skip-repo` (Husky owns the hooks, so a plain
`git lfs install` stops at `Hook already exists: pre-push`), then fetch the images:

```bash
git lfs install --skip-repo
pnpm --filter backend.ai-webui-docs run images:pull
```

Editing Markdown only needs none of this.

Add or replace images, then commit and push as usual: the filters commit them as pointers and
`.husky/pre-push` runs `git lfs pre-push`, which uploads them. The hook refuses a push in which
an image was committed as raw bytes (added without git-lfs set up), and prints the commands that
rewrite that commit with `git add --renormalize`.

From a fork, the same applies; `git push` uploads the images to your
fork's LFS storage. Builds of this repository's branches fetch images from this repository
only, so when your PR's images are not here yet, the PR's `docs` check builds them from your
fork and then fails with the command a maintainer runs to copy them over before merging.
Fork PRs get no published docs preview.

## Quick Start

```bash
cd packages/backend.ai-webui-docs

# Generate PDF for all languages
pnpm run pdf

# Generate PDF for a specific language
pnpm run pdf:en
pnpm run pdf:ko
pnpm run pdf:ja
pnpm run pdf:th
```

Output files are written to `dist/`:

```
# Release build (26.2.0)
dist/Backend.AI_WebUI_User_Guide_v26.2.0_en.pdf

# Pre-release build (26.2.0-alpha.0, commit abc1234)
dist/Backend.AI_WebUI_User_Guide_v26.2.0-alpha.0+abc1234_en.pdf
```

## Preview Server

### PDF Preview

The preview server generates real PDFs through the same Playwright pipeline as production, with live-reload on file changes.

```bash
# Sample content preview (~1s generation)
pnpm run preview

# Style catalog with theme reference (~1s)
pnpm run preview:catalog

# Full document preview (~15-30s)
pnpm run preview:doc        # English
pnpm run preview:doc:ko     # Korean
pnpm run preview:doc:ja     # Japanese
pnpm run preview:doc:th     # Thai
```

Open `http://localhost:3456` to view the PDF in the browser. The page auto-refreshes when the PDF is rebuilt.

### HTML Preview

A lightweight HTML preview without Playwright rendering. Faster iteration for content editing.

```bash
pnpm run preview:html       # English
pnpm run preview:html:ko    # Korean
pnpm run preview:html:ja    # Japanese
pnpm run preview:html:th    # Thai
pnpm run preview:html:catalog
```

Open `http://localhost:3457` to view.

### Preview Modes

| Mode | Command | Content | Speed |
|------|---------|---------|-------|
| `sample` | `pnpm run preview` | Sample chapters exercising all styling elements | ~1s |
| `catalog` | `pnpm run preview:catalog` | Theme variable reference + sample chapters | ~1s |
| `document` | `pnpm run preview:doc` | Real Markdown content from `src/{lang}/` | ~15-30s |

In `document` mode, editing any `.md` file under `src/{lang}/` triggers an automatic rebuild.

## AI Agent Workflow

Four Claude Code agents handle the documentation lifecycle. They are in `.claude/agents/` at the repository root: read and change them there.

| Agent | Purpose |
|-------|---------|
| `docs-update-planner` | Analyzes PR changes to create documentation update plans |
| `docs-update-writer` | Writes documentation content across all 4 languages |
| `docs-update-reviewer` | Reviews for accuracy, consistency, and translation quality |
| `docs-screenshot-capturer` | Captures screenshots using Playwright MCP |

In this package's own `.claude/agents/`, the three `docs-update-*` files only point to the root. `pnpm run agents` leaves existing files alone. Do not run `pnpm run agents:force` here: it replaces them, and this package's `CLAUDE.md`, with the toolkit's general templates, which do not have this manual's writing rules.

## Configuration

All engine settings are defined in [`docs-toolkit.config.yaml`](docs-toolkit.config.yaml):

- Title, company, logo path
- Language labels
- PDF filename template and metadata
- Agent template variables (languages, i18n paths, guide file references, app routes)

## Theme System

Themes control all visual aspects of the PDF: colors, typography, cover page, code blocks, tables, blockquotes, and header/footer templates. The theme interface is defined in the toolkit package (`backend.ai-docs-toolkit/src/theme.ts`). Currently only the `default` theme is built-in.

## Versioning

The document version is derived from the monorepo root `package.json` version field.

| Package Version | Cover Page | Filename |
|----------------|------------|----------|
| `26.2.0` (release) | `v26.2.0` | `..._v26.2.0_en.pdf` |
| `26.2.0-alpha.0` (pre-release) | `v26.2.0-alpha.0 (abc1234)` | `..._v26.2.0-alpha.0+abc1234_en.pdf` |

For pre-release versions, the git short hash is appended so that PDFs generated from different commits are distinguishable.

## Release Runbook

When publishing a new version, the docs site requires a few release-time steps
(archive the released minor on its orphan branch, verify the per-language PDFs,
and update `versions:` in `docs-toolkit.config.yaml`). See
[`RELEASE-RUNBOOK.md`](RELEASE-RUNBOOK.md) for the full release-manager checklist.

## Project Structure

```
packages/backend.ai-webui-docs/
├── docs-toolkit.config.yaml      # Engine configuration
├── src/
│   ├── book.config.yaml          # Book metadata, languages, navigation
│   ├── en/                       # English Markdown source
│   ├── ko/                       # Korean
│   ├── ja/                       # Japanese
│   └── th/                       # Thai
├── .claude/agents/               # See "AI Agent Workflow": the agents are at the repository root
├── dist/                         # Generated output (gitignored)
├── CLAUDE.md                     # AI agent instructions
├── TERMINOLOGY.md                # Standardized terms across languages
├── DOCUMENTATION-STYLE-GUIDE.md  # Writing conventions
├── TRANSLATION-GUIDE.md          # Translation rules per language
└── SCREENSHOT-GUIDELINES.md      # Image conventions
```

## Writing Documentation

### Adding a New Page

1. Create a Markdown file under `src/{lang}/` (e.g., `src/en/new_feature/new_feature.md`)
2. Add a navigation entry in `src/book.config.yaml` for **all 4 languages**
3. Create the corresponding files in `src/ko/`, `src/ja/`, `src/th/`

### Moving a Page or a Section

Old addresses keep working (ADR 0073). Move the section in all 4 languages together with
the `<a id>` in front of its heading, then run `pnpm run check:addresses`. It prints the
lines to paste into `src/moved.yaml`, one per page that is gone or section it cannot find.
`src/addresses.json` is generated; do not edit it or write it again during the move.

### Markdown Conventions

- One `# H1` per file as the page title
- `## H2` for major sections, `### H3` for subsections
- Images: `![](images/filename.webp)` — place image files in `src/{lang}/images/`. Images under `src/` are in Git LFS: commit them with git-lfs set up (`git lfs install --skip-repo`, see above); `.husky/pre-push` and the `lfs-pointer-check` CI job reject images committed as raw bytes
- Cross-references: `[Link Text](#heading-id)`
- Inline code for UI elements: `` `Settings` ``, `` `config.toml` ``

Refer to the following guides for detailed conventions:

- [TERMINOLOGY.md](TERMINOLOGY.md) — Standardized terms across languages
- [DOCUMENTATION-STYLE-GUIDE.md](DOCUMENTATION-STYLE-GUIDE.md) — Formatting rules
- [TRANSLATION-GUIDE.md](TRANSLATION-GUIDE.md) — Translation guidelines
- [SCREENSHOT-GUIDELINES.md](SCREENSHOT-GUIDELINES.md) — Image conventions

## Supported Languages

| Code | Language |
|------|----------|
| `en` | English |
| `ko` | Korean (한국어) |
| `ja` | Japanese (日本語) |
| `th` | Thai (ภาษาไทย) |

All languages must have identical page structure and navigation entries in `book.config.yaml`.
