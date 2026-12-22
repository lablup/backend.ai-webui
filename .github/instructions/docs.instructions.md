---
applyTo: "packages/backend.ai-webui-docs/**/*.md"
---

# Documentation Guidelines for Backend.AI WebUI User Manual

These instructions apply to the user manual in `packages/backend.ai-webui-docs/`. The rules
live in the guides below; read the one that covers what you are changing. The points after
them are the ones most often missed.

- `packages/backend.ai-webui-docs/TERMINOLOGY.md`: standardized terminology
- `packages/backend.ai-webui-docs/DOCUMENTATION-STYLE-GUIDE.md`: structure, formatting,
  images, cross-references and anchors
- `packages/backend.ai-webui-docs/TRANSLATION-GUIDE.md`: translation rules per language
- `packages/backend.ai-webui-docs/SCREENSHOT-GUIDELINES.md`: image conventions

## Structure and formatting

- One H1 per file as the page title, H2 for major sections, H3 for subsections; never skip a
  level. Introduce a feature before showing its procedure.
- Procedures are numbered lists. Form fields are bullets with a bold field name:
  `- **Field Name**: Description`. Document every form field of a dialog.
- A note or warning is an indented block (3 spaces) with no `Note:` / `Warning:` prefix.
- Images go after the introductory text: `![](images/filename.webp)`. A 2× component capture
  (modal, dropdown, card, …) narrower than 1640px adds a half-width hint:
  `![=520px](images/filename.webp)`.
- UI elements, paths and config values are in backticks.
- Write from the user's side ("You can…"), in the active voice. Mark admin-only features.

## Cross-references

- `[Display Text](#anchor-id)`. **Never put angle brackets `<>` in a link URL**: `marked`
  cannot parse them and the link renders as plain text, admonitions included.
- Anchors stay in English in every language; translate only the display text
  (`[모델 서빙](#model-serving)`).
- A translated heading generates a translated anchor, and bold text generates none. Where an
  English anchor must work, put `<a id="generating-tokens"></a>` on its own line before the
  target, followed by a blank line.

## Terminology

"compute session" (not "container" for the runtime), "storage folder" / "vfolder" (not
"data folder"), "resource group" (not "scaling group"), "keypair" (one word), "domain" (not
"organization"), "project" (not "group"), "fractional GPU (fGPU)" on first mention and then
"fGPU". Check UI labels against `resources/i18n/{lang}.json` instead of writing them from
memory; precedence between sources is in `AGENTS.md` (Terminology Precedence).

## Multilingual

- Write English (`en/`) first, then keep all four language versions structurally identical.
  Do not skip a language or leave untranslated English in a non-English file.
- Images are shared across languages (same filenames).
- A new page needs navigation entries in `book.config.yaml` for all languages.
- Korean: 합니다체 throughout, and a period after every sentence ending in a formal ending
  (`클릭합니다.`, `생성할 수 있습니다.`).
