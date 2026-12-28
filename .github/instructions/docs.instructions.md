---
applyTo: "packages/backend.ai-webui-docs/**/*.md"
---

# Documentation Guidelines for Backend.AI WebUI User Manual

These instructions apply to user manual documentation in `packages/backend.ai-webui-docs/`.

## Reference Files

Always consult these before writing or editing documentation:

- `packages/backend.ai-webui-docs/TERMINOLOGY.md` - Standardized terminology
- `packages/backend.ai-webui-docs/DOCUMENTATION-STYLE-GUIDE.md` - Formatting conventions
- `packages/backend.ai-webui-docs/TRANSLATION-GUIDE.md` - Translation rules per language
- `packages/backend.ai-webui-docs/SCREENSHOT-GUIDELINES.md` - Image conventions

## Quick Rules

### Structure

- One H1 (`#`) per file as the page title
- H2 (`##`) for major sections, H3 (`###`) for subsections
- Never skip heading levels
- Follow the page patterns and the writing rules (yes/no questions) in `DOCUMENTATION-STYLE-GUIDE.md`

### Formatting

- Step-by-step procedures use numbered lists
- Form fields that need an explanation use bullet lists with bold field names: `- **Field Name**: Description`
- Notes/warnings are admonitions (`:::note`, `:::warning`), at most one per section
- Images: `![](images/filename.webp)` placed after introductory text; 2× component captures (modal, dropdown, card…) narrower than 1640px add a half-width hint: `![=520px](images/filename.webp)`
- Cross-references: `[Display Text](#anchor-id)` — never use `<>` in link URLs
- UI names in bold; backticks only for what the reader types or reads as code (commands, paths, config values)

### reStructuredText (RST) Directives
When converting from reST to Markdown, follow these general steps:

1. **Code Blocks**:
   - reST uses `.. code-block::` for code blocks.
   - Markdown uses triple backticks (```) to denote code blocks.
   - Example:
     ```rst
     .. code-block:: python

        print("Hello, world!")
     ```
     becomes
     ```markdown
     ```python
     print("Hello, world!")
     ```

2. **Tables**:
   - reST tables need to be manually converted to Markdown tables using `|` and `-`.
   - Example:
     ```rst
     +---------+---------+
     | Header  | Header  |
     +=========+=========+
     | Cell    | Cell    |
     +---------+---------+
     ```
     becomes
     ```markdown
     | Header  | Header  |
     |---------|---------|
     | Cell    | Cell    |
     ```

4. **Cross-References**:

   Use the `[Display Text](#anchor-id)` format for internal cross-references.

   1. **Utilize Automatically Generated Anchors in Headers**:
     - In Markdown, headers automatically generate anchors. For example, a header like `## Section Title` will automatically create an anchor `#section-title`.

   2. **Create a Markdown Link**:
     - Use these anchors to create links:

       ```markdown
       [Section Title](#section-title)
       ```

   Spaces are converted to hyphens (`-`) and everything is lowercase. `## Text Anchor` → `#text-anchor`.

   **CRITICAL: Do NOT use angle brackets `<>` in link URLs.** The `marked` parser (CommonMark-compliant) cannot parse `<>` inside link destinations. Links like `[Text <anchor>](#Text <anchor>)` will render as **plain text** instead of clickable links. This is especially problematic inside admonitions (`:::note`, `:::warning`, etc.).

   ```markdown
   <!-- ❌ BROKEN: angle brackets in URL break markdown link parsing -->
   [Create Storage Folder <create-storage-folder>](#Create Storage Folder <create-storage-folder>)

   <!-- ✅ CORRECT: simple anchor ID, no angle brackets -->
   [Create Storage Folder](#create-storage-folder)
   ```

   3. **Anchors Must Always Be in English**:
     - When translating cross-references for non-English documentation, **only translate the display text**, never the anchor.
     - Anchors are identifiers that must remain in English across all language versions to ensure consistent linking.
     - Example for Korean translation:
       ```markdown
       <!-- ✅ Good: Display text translated, anchor stays in English -->
       [모델 서빙](#model-serving)
       [사용자 자원 정책](#manage-resource-policy)

       <!-- ❌ Bad: Anchor translated to Korean -->
       [모델 서빙](#모델-서빙)
       [사용자 자원 정책](#사용자-자원-정책)
       ```

   4. **Custom Anchors for Non-Heading Targets**:
     - Markdown only auto-generates anchors from headings (`##`, `###`, etc.). Bold text (`**...**`) or other inline elements do **not** generate anchors.
     - For translated documents, heading anchors are auto-generated from the translated text (e.g., `#### 토큰 생성` → `#토큰-생성`), which won't match English anchor IDs like `#generating-tokens`.
     - To create a cross-reference target at a non-heading location, or to ensure English anchors work in translated pages, insert an HTML anchor tag:
       ```markdown
       <a id="generating-tokens"></a>

       #### 토큰 생성
       ```
     - The `<a id="..."></a>` tag must be placed **before** the target content, with a blank line between the tag and the content.
     - Use this pattern when:
       - The cross-reference target is bold text, not a heading
       - The heading is in a non-English language but the anchor must stay in English
       - Multiple cross-references need to point to the same location
 
### Terminology

- Use "compute session" (not "container" for runtime)
- Use "storage folder" / "vfolder" (not "data folder")
- Use "resource group" (not "scaling group")
- Use "keypair" (one word, no hyphen)
- Use "domain" (not "organization")
- Use "project" (not "group")
- Write "fractional GPU (fGPU)" on first mention, then "fGPU"

### Multilingual

- Always write English (`en/`) first
- Keep all 4 language versions structurally identical
- Verify UI labels against `resources/i18n/{lang}.json`
- Images are shared across languages (same filenames)
- New pages require navigation entries in `book.config.yaml` for all languages

#### Korean Language Rules

- **Period Usage**: Always add a period (.) after sentences ending with formal Korean endings (합니다, 됩니다, 있습니다, 습니다, etc.)
- **Formal Style**: Use 합니다체 (formal polite style) consistently throughout
- **Examples**:
  - ✅ "클릭합니다." (Click.)
  - ✅ "**생성**을 클릭합니다." (Click **Create**.)
  - ❌ "클릭합니다" (Missing period)
  - ❌ "생성할 수 있습니다." for a step ("can" only for a real choice or permission)

### Content Quality

- Write to the reader as "you", or with a command ("Click **Create**."). "You can" is only for a real choice or permission
- Use active voice
- Say who may do it and what must be true first, before the steps
- Describe a form field only when its name is not enough
- Cross-reference related documentation sections

### What NOT to Do

- Do not hard-code UI labels without checking i18n files
- Do not use "Note:" or "Warning:" prefixes for callouts
- Do not place images before introductory text
- Do not use inconsistent terminology across sections
- Do not leave untranslated English in non-English files
- Do not skip languages when adding or updating content
- Do not use angle brackets `<>` in cross-reference link URLs — `marked` cannot parse them and the link renders as plain text
