---
applyTo: "packages/backend.ai-webui-docs/**/*.md"
---

# Documentation Guidelines for Backend.AI WebUI User Manual

These instructions apply to the user manual in `packages/backend.ai-webui-docs/`. The rules
live in the guides below; read the one that covers what you are changing. The points after
them are the ones most often missed.

- `packages/backend.ai-webui-docs/TERMINOLOGY.md`: standardized terminology
- `packages/backend.ai-webui-docs/DOCUMENTATION-STYLE-GUIDE.md`: writing rules (yes/no
  questions), page patterns, structure, formatting, images, cross-references and anchors
- `packages/backend.ai-webui-docs/TRANSLATION-GUIDE.md`: translation rules per language
- `packages/backend.ai-webui-docs/SCREENSHOT-GUIDELINES.md`: image conventions

## Structure and formatting

- One H1 per file as the page title, H2 for major sections, H3 for subsections; never skip a
  level. Introduce a feature only when that adds something to the heading.
- Procedures are numbered lists. Describe a form field only when its name is not enough, as a
  bullet with a bold field name: `- **Field Name**: Description`.
- A note or warning is an admonition (`:::note`, `:::warning`), at most one per section.
- Images go after the introductory text: `![](images/filename.webp)`. A 2× component capture
  (modal, dropdown, card, …) narrower than 1640px adds a half-width hint:
  `![=520px](images/filename.webp)`.
- UI names are bold. Backticks are for what the reader types or reads as code: commands,
  paths, config values.
- Write to the reader as "you" or with a command ("Click **Create**."); "You can" is only for
  a real choice or permission. If a task is admin-only, say so before the steps.

## Cross-references

- `[Display Text](#anchor-id)`. **Never put angle brackets `<>` in a link URL**: `marked`
  cannot parse them and the link renders as plain text, admonitions included.
- Anchors stay in English in every language; translate only the display text
  (`[모델 서빙](#model-serving)`).
- A translated heading generates a translated anchor, and bold text generates none. Where an
  English anchor must work, put `<a id="generating-tokens"></a>` on its own line before the
  target, followed by a blank line.

## Terminology

Use the terms in `packages/backend.ai-webui-docs/TERMINOLOGY.md`. Check UI labels against
`resources/i18n/{lang}.json` instead of writing them from memory; precedence between sources
is in `AGENTS.md` (Terminology Precedence).

## Multilingual

- Write English (`en/`) first, then keep all four language versions structurally identical.
  Do not skip a language or leave untranslated English in a non-English file.
- An image has the same filename in every language, but each `src/{lang}/images/` holds its own
  capture in that language.
- A new page needs navigation entries in `book.config.yaml` for all languages.
- Korean: 합니다체 throughout, and a period after every sentence ending in a formal ending
  (`클릭합니다.`, `목록에 나타납니다.`).
