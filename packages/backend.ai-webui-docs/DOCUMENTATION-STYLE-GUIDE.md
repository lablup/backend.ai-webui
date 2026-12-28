# Documentation Style Guide

Formatting, structure, and writing conventions for the Backend.AI WebUI user manual.

## Writing Tone and Voice

- **Perspective**: Second person ("You can...", "Click the...")
- **Voice**: Active voice preferred ("Click the button" not "The button should be clicked")
- **Tone**: Professional, instructional, user-friendly
- **Sentences**: Clear and concise. Avoid jargon; explain technical terms on first use
- **Audience**: End users who may not have deep technical backgrounds

## Document Structure

Every documentation page follows this general flow:

```markdown
# Page Title

Brief introduction explaining the feature and its purpose (1-3 paragraphs).

![](images/feature_overview.webp)

## Major Section

Description with context.

### Subsection

Detailed content...
```

### Heading Rules

| Level | Usage | Example |
|-------|-------|---------|
| H1 `#` | Page title. **Exactly one** per file | `# Session Page` |
| H2 `##` | Major sections within the page | `## Create Storage Folder` |
| H3 `###` | Subsections under H2 | `### SSH Keypair Management` |

- Use Title Case for headings
- Always leave a blank line before and after headings
- Never skip heading levels (e.g., H1 directly to H3)

### Sidebar Nav Label vs Page H1

The sidebar label (the page's frontmatter `navTitle:`, FR-3277) and the
page H1 serve different purposes and MAY differ **by design, never by
accident**:

- **Sidebar label** — a short navigation label: ≤ 3 words / ~24 chars for
  English, ~12 chars for CJK. Example: `SFTP to Container`.
- **H1** — the full descriptive title. Example:
  `SSH/SFTP Connection to a Compute Session`.
- The label lives at the top of the page file:

  ```markdown
  ---
  navTitle: SFTP to Container
  ---

  # SSH/SFTP Connection to a Compute Session
  ```

  When `navTitle` is omitted, the H1 is used as-is. (A `title:` on the
  `book.config.yaml` nav item is legacy fallback only — do not add new
  ones; the config holds structure, not labels.)
- The label must remain a recognizable shortening of the H1 (they share a
  meaningful word/substring). Zero-relation pairs like the historical
  `Sessions All` label on the `Compute Sessions` page are drift, not design.
- Enforced by `pnpm run check:nav-titles`
  (`scripts/check-nav-titles.mjs`, runs in CI via `docs-checks.yml`).
  Intentional exceptions go in that script's `ALLOWLIST` with a comment.
- When renaming a page H1, revisit the same file's `navTitle` (and the
  language's `index.md` table of contents) in the same change.

## Formatting Elements

### Inline Formatting

Standard inline styles:

| Syntax | Result | Usage |
|--------|--------|-------|
| `**bold**` | **bold** | UI element names, field names, emphasis |
| `*italic*` | *italic* | First use of a term, titles |
| `~~strikethrough~~` | ~~strikethrough~~ | Deprecated items |
| `` `inline code` `` | `inline code` | Paths, config values, technical identifiers |

Use backticks for:
- UI button labels: `` `SIGN UP` ``
- File/directory paths: `` `/home/work/` ``
- Configuration values: `` `config.toml` ``
- Keyboard shortcuts: `` `Ctrl-R` ``
- Technical identifiers: `` `__NOT_TRANSLATED__` ``

### Step-by-Step Procedures

Use numbered lists for ordered procedures:

```markdown
1. Click the **Create Folder** button on the Data page
2. Fill in the required fields in the creation dialog
3. Click **Create** to confirm

![](images/vfolder_create_modal.webp)
```

For single actions, use narrative prose:

```markdown
To access your storage folders, select **Data** from the sidebar menu.
```

### Form Field / Dialog Documentation

Use bullet lists with field name followed by colon and description:

```markdown
The creation dialog contains the following fields:

- **Usage Mode**: Set the purpose of the folder.
   * General: A folder for storing various data in a general-purpose manner.
   * Models: A folder specialized for model serving and management.
   * Auto Mount: Automatically mounted when a session is created.
- **Folder name**: The name of the folder (up to 64 characters).
- **Location**: Select the storage host where the folder will be created.
```

Rules:
- Use `-` (dash) for primary field names
- Use `*` (asterisk) for nested options or sub-items
- Bold the field name: `**Field Name**:`
- Indent sub-items with 3 spaces

### Admonitions

Admonitions are callout blocks for highlighting important information. They render with distinctive colors, icons, and titles.

**Syntax:**

````markdown
:::type
Content here. Supports **bold**, *italic*, `code`, lists, tables, and other markdown.
:::
````

**With custom title:**

````markdown
:::type[Custom Title]
Content here.
:::
````

**Supported types:**

| Type | Usage | Color |
|------|-------|-------|
| `:::note` | General information users should take into account | Blue |
| `:::tip` | Helpful suggestions and best practices | Green |
| `:::info` | Supplementary context or background information | Blue |
| `:::warning` | Potential issues or pitfalls to watch out for | Yellow |
| `:::caution` | Situations requiring extra care | Yellow |
| `:::danger` | Critical warnings about destructive or irreversible actions | Red |

**Examples:**

````markdown
:::note
This is a general note. Use it to highlight information that users
should take into account, even when skimming.
:::

:::warning[Important Configuration]
Make sure to configure `apiEndpoint` in `config.toml` before connecting.
:::

:::danger
Deleting a storage folder is **irreversible**. All data in the folder
will be permanently lost.
:::
````

**Rich content inside admonitions:**

Admonitions can contain lists, tables, code blocks, and other markdown:

````markdown
:::info[Resource Allocation Guide]
When creating a new session, consider the following:

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| CPU      | 1 core  | 4 cores     |
| Memory   | 1 GB    | 8 GB        |

```toml title="config.toml"
[resources]
maxCPU = 8
maxMemory = "64g"
```
:::
````

Rules:
- Opening `:::type` and closing `:::` must be on their own lines
- Nested admonitions are supported (inner blocks track depth automatically)
- Prefer admonitions over 3-space indented notes for new documentation

### Notes via Indented Blocks (Legacy)

3-space indented blocks are automatically converted to blockquotes during processing. This is a legacy convention; prefer [Admonitions](#admonitions) for new content.

```markdown
Previous paragraph content here.

   Quota is only available on storage systems that support quota settings
   (e.g. XFS, CephFS, NetApp, Purestorage). For quota configuration,
   refer to the Quota Setting Panel section.

Next paragraph content here.
```

Rules:
- Indent with **3 spaces**
- No prefix markers (no "Note:", "Warning:", etc.)
- Blank line before and after the indented block
- Not applied inside list contexts or code blocks

### Blockquotes

Use standard `>` syntax for quoted content or supplementary notes:

```markdown
> Your administrator must configure the `apiEndpoint` in `config.toml`
> before you can connect to the Backend.AI server.
```

Multi-line and nested blockquotes are supported:

```markdown
> Backend.AI is an open-source platform for managing AI/ML computing resources.
>
> > This is a nested blockquote with additional context.
>
> Back to the outer level.
```

### Images

Format: `![](images/filename.webp)`

```markdown
Introductory sentence explaining the context.

![](images/feature_screenshot.webp)

Explanation or next steps after the image.
```

Rules:
- Place images **after** the introductory text, not before
- Leave blank lines before and after the image reference
- No alt text (current convention), except a width hint for 2× component captures: `![=520px](images/foo_modal.webp)` (half the PNG width — see `SCREENSHOT-GUIDELINES.md` → "Display Width for Component Captures")
- Use relative paths: `images/filename.webp`
- Image paths are resolved relative to the markdown file's directory during build
- If a screenshot doesn't exist yet, add a TODO comment:
  ```markdown
  ![](images/new_feature.webp)
  <!-- TODO: Capture screenshot of the new feature -->
  ```

### Cross-References (Internal Links)

Format: `[Display Text](#anchor-id)`

```markdown
For details, refer to the
[Create Storage Folder](#create-storage-folder) section.
```

For translated documents, only translate the display text — the anchor must stay in English:

```markdown
[스토리지 폴더 생성](#create-storage-folder)
```

Rules:
- Anchor IDs use lowercase English with hyphens
- Link text should be descriptive and match the target section title
- During build, cross-references are processed to include chapter-slug prefixes

:::danger
**Do NOT use angle brackets `<>` in link URLs.** The `marked` parser (CommonMark-compliant)
cannot parse `<>` inside link destinations. Links like `[Text <anchor>](#Text <anchor>)` will
render as **plain text** instead of clickable links — especially inside admonitions (`:::note`, etc.).

```markdown
<!-- ❌ BROKEN: angle brackets in URL break markdown link parsing -->
[Create Storage Folder <create-storage-folder>](#Create Storage Folder <create-storage-folder>)

<!-- ✅ CORRECT: simple anchor ID, no angle brackets -->
[Create Storage Folder](#create-storage-folder)
```
:::

#### HTML Anchors for Non-Heading Targets

Markdown only auto-generates anchors from headings. For non-heading targets, or to ensure English anchors work in translated pages, insert an HTML anchor tag:

```markdown
<a id="generating-tokens"></a>

#### Generating Tokens
```

In translated documents, heading anchors are auto-generated from the translated text. Use HTML anchors to provide stable English IDs:

```markdown
<a id="generating-tokens"></a>

#### 토큰 생성
```

Rules:
- Place `<a id="..."></a>` on its own line **before** the target content
- Leave a blank line between the anchor tag and the content
- Anchor IDs must always be in English, even in translated documents
- Only translate the display text in cross-reference links, never the anchor

### Code Blocks

#### Basic Code Block

Use fenced code blocks with a language identifier:

````markdown
```bash
pip install backend.ai-client
```
````

#### Choosing the right language identifier

| Situation | Fence | Notes |
|---|---|---|
| Runnable command or shell script | ` ```bash ` | Default for most snippets. Don't include a `$ ` prompt — the snippet should be ready to copy-and-paste. |
| Terminal session transcript (prompt + output) | ` ```shellsession ` | Use this when showing what the user types **and** what the program prints. Lines starting with `$ ` or `# ` are treated as commands; everything else is treated as program output. The `$` / `#` prompt is rendered visually but **excluded from the clipboard** — readers can copy the block and paste runnable commands without manual cleanup. |
| POSIX-only script (no bashisms) | ` ```sh ` | Use when the snippet must run under any POSIX shell. |
| zsh / fish-specific snippet | ` ```zsh ` / ` ```fish ` | Reserve for shell-specific syntax. |
| Other languages | ` ```python `, ` ```toml `, ` ```javascript `, etc. | Use the language's canonical Shiki name. |

##### shellsession example

````markdown
```shellsession
$ docker pull lablup/backend.ai-client
$ docker run --rm -it lablup/backend.ai-client bash
Hello, world!
$ exit
```
````

In the rendered web page, the `$` prompts and the `Hello, world!` output line are visible, but **clicking the copy button (or drag-selecting and copying) yields only the runnable commands and output text — never the `$` prompts**:

```
docker pull lablup/backend.ai-client
docker run --rm -it lablup/backend.ai-client bash
Hello, world!
exit
```

> **PDF note:** the printed PDF shows the `$` prompts visually too, but text-extraction behavior on PDF copy depends on the viewer. Most viewers include the prompt characters that the page renders, including content injected via CSS `::before`. The web copy button is the guaranteed path for prompt-free clipboard text.

#### How to choose: bash or shellsession?

Ask: **does the block include any program output, error messages, or a follow-up shell prompt?**

- **No** → ` ```bash `. Strip any decorative `$ ` from each line. The reader's copy button gives them runnable commands directly.
- **Yes** → ` ```shellsession `. Author the transcript as the user would actually see it (prompts, commands, output). The toolkit hides the `$` / `#` from the clipboard automatically.

A multi-line command joined by `\` line continuations is still a single command — keep it in ` ```bash `:

````markdown
```bash
curl -H "Content-Type: application/json" -X GET \
  -H "Authorization: Bearer $TOKEN" \
  https://api.example.com/v1/resource
```
````

#### Placeholders in bash blocks

In shells like `bash`, an unquoted `<word>` in a command can be parsed as **input redirection**, even when it appears mid-token. A naive copy-paste of `docker pull image:<version>` will fail because the shell tries to read from a file named `version`. Two safe patterns:

| Pattern | Use when |
|---|---|
| `${VARIABLE}` (with an `export VAR="<placeholder>"` companion) | The placeholder appears multiple times, or the block is meant to be edited then run end-to-end. |
| Quoted string `"<placeholder>"` | A single-occurrence placeholder where the reader will replace the whole quoted token. |

````markdown
```bash
# ✅ safe — VERSION is a real shell variable
export VERSION="<the version you want, e.g. 24.09>"
docker pull lablup/backend.ai-client:${VERSION}
```
````

````markdown
```bash
# ✅ safe — quoted; reader replaces the literal token
docker pull "lablup/backend.ai-client:<version>"
```
````

````markdown
```bash
# ❌ broken — bash parses <version> as input redirection
docker pull lablup/backend.ai-client:<version>
```
````

The same rule applies to `<token>`, `<endpoint>`, `<path>`, etc. — and not just inside ` ```bash ` blocks. ` ```shellsession ` blocks also have a copy button, and readers paste the resulting command text into a real shell; an unquoted `<placeholder>` in a shellsession command line will fail in their terminal too. Apply the placeholder-safety rule whenever you expect readers to copy and run the command, regardless of fence type.

#### Code-block authoring checklist

Before merging a doc page that contains code blocks, verify:

1. The fence language matches the **content type** (single command vs transcript).
2. There is no decorative `$ ` prefix in ` ```bash ` blocks. Use ` ```shellsession ` if you need to show the prompt.
3. No unquoted `<placeholder>` at the start of a token in a bash block.
4. **Inline comments inside the code block are localized**: if the source `.md` is in `ko/`, `ja/`, or `th/`, any `# comment` lines must be translated to that locale (the comment is part of the user-facing rendered code, not a build-time directive). See [TRANSLATION-GUIDE.md](TRANSLATION-GUIDE.md#inline-code-comments).
5. Pasting the rendered (web copy-button) output into a real shell would actually run.

#### Common mistakes

| Mistake | Why it's wrong | Fix |
|---|---|---|
| Decorative `$ ` in ` ```bash ` | The reader's copy includes `$ ` which is not a command — paste fails. | Drop the `$ `, or move to ` ```shellsession ` if showing transcript intent. |
| Unquoted `<placeholder>` | Bash parses `<…>` as redirection. | Use `${VARIABLE}` or quoted form (see above). |
| English `# comment` in a translated locale | Reader sees an untranslated string in the middle of otherwise-localized prose. | Translate the comment to the locale's language. |
| ` ```shellsession ` for a single command with no output | Adds prompt visual noise without transcript value. | Use ` ```bash ` without prompt. |
| ` ```shell ` (legacy alias) | Deprecated in this manual; avoid using it in new or updated pages. | Use ` ```bash ` (or ` ```sh ` for explicit POSIX-only intent). |

#### Code Block with Title

Add `title="filename"` after the language to display a filename label above the code block:

````markdown
```python title="train.py"
import torch
model = torch.nn.Linear(784, 10)
```
````

````markdown
```toml title="config.toml"
[general]
apiEndpoint = "https://api.backend.ai"
```
````

#### Code Block with Line Highlighting

Add `{lineNumbers}` to highlight specific lines. Supports individual lines and ranges:

````markdown
```javascript title="config.js" {2,4-6}
const config = {
  apiEndpoint: 'https://api.backend.ai',  // highlighted
  version: '26.2.0',
  features: {                              // highlighted
    gpu: true,                             // highlighted
    multiNode: true,                       // highlighted
  },
};
```
````

Line highlighting can be used without a title:

````markdown
```python {1,3-4}
import torch
import numpy as np
from backend.ai import Client  # highlighted
client = Client()               # highlighted
```
````

**Line number syntax:**
- Single line: `{3}`
- Multiple lines: `{1,3,5}`
- Range: `{3-5}`
- Combined: `{1,3-5,7}`

### Collapsible Sections (Details/Summary)

Use HTML5 `<details>` and `<summary>` elements for collapsible content:

```markdown
<details>
<summary>Click to expand</summary>

Hidden content here. Supports **markdown formatting**, lists, code blocks,
tables, and even admonitions.

</details>
```

**Example with rich content:**

````markdown
<details>
<summary>Advanced Configuration Options</summary>

You can configure Backend.AI WebUI using `config.toml`:

```toml title="config.toml"
[general]
apiEndpoint = "https://api.backend.ai"
allowSignup = false
```

:::tip
These settings are loaded on application startup.
:::

</details>
````

Rules:
- Leave a blank line after `<summary>` and before `</details>`
- Markdown inside `<details>` is fully processed (including admonitions, code blocks, etc.)
- Use descriptive summary text

### Tables

Use standard Markdown tables for structured comparisons:

```markdown
| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Value 1  | Value 2  | Value 3  |
```

Column alignment is supported:

```markdown
| Left     | Center   | Right    |
|----------|:--------:|---------:|
| text     | text     | text     |
```

Rules:
- Use tables sparingly; prefer bullet lists for field descriptions
- RST-style grid tables (`+---+---+`) are auto-converted to Markdown tables during build

### Horizontal Rules

Use `---` to create a horizontal rule (thematic break):

```markdown
Content above the rule.

---

Content below the rule.
```

### Task Lists

Use checkbox syntax for checklists:

```markdown
- [x] Install Backend.AI WebUI
- [x] Configure `config.toml`
- [ ] Set up SSL certificates
- [ ] Create user accounts
```

### Template Variables

Sphinx-style template variables are substituted during build:

| Variable | Replaced With | Example Output |
|----------|---------------|----------------|
| `\|year\|` | Current year | `2026` |
| `\|version\|` | Documentation version | `26.03` |
| `\|version_date\|` | Version date (YYYY.MM.DD) | `2026.02.12` |
| `\|date\|` | Current date (YYYY/MM/DD) | `2026/02/12` |

These are primarily used in `disclaimer.md` and similar metadata pages.

## Content Guidelines

### Feature Introduction Pattern

Always introduce a feature before diving into procedures:

```markdown
## Model Serving

Backend.AI supports model serving to deploy trained models as API endpoints.
Model serving allows you to create inference endpoints that can be accessed
via HTTP requests. This feature is available from version 23.09 onwards.

![](images/model_serving_page.webp)
```

### Admin vs User Content

When documenting admin-specific features:

```markdown
## User Dashboard

Description of what regular users see...

![](images/dashboard.webp)

For superadmins, additional panels are available:

![](images/admin_dashboard.webp)

- **Active Sessions**: Shows the total number of active sessions across all projects...
```

Rules:
- Document user-facing features first
- Clearly mark admin-only features: "For superadmins..." or "Logging in with an admin account will reveal..."
- Use separate screenshots for admin views when they differ significantly

### What NOT to Document

These exclusion rules are distilled from human review of the automated
documentation PRs (2026-08, #8601–#9293) and the Teams docs-autoupdate
thread. Several PRs were closed without merge (#8993, #9032) or had their
prose changes fully reverted (#9117) because they only *narrated the UI*.
The manual tells users **what they can do and how to do it** — it does not
describe how the interface is rendered.

Apply this litmus test to every sentence before adding it:

> **If this sentence disappeared, would a user fail to accomplish a task?**
> If not, leave it out.

#### 1. No widget-rendering or layout details

How a control is *drawn* — full-screen vs. inline modal, centered layout,
dividers, whether a section "expands", where a button sits on the screen —
is not documentation content. Name the control and say what it does.

```markdown
<!-- ❌ Removed in review (#9118) -->
이 모달도 전체 화면으로 열리며, 세부단계는 [스케줄링 기록](#scheduling-history-substeps)에서
설명한 것과 동일한 인라인 표로 확장됩니다.

<!-- ❌ Positional detail removed in review (#9292) -->
**배포** 카드 헤더 오른쪽 위의 **배포 생성** 버튼을 클릭합니다.

<!-- ✅ The control's name is enough -->
**배포 생성** 버튼을 클릭합니다.
```

#### 2. No micro-affordance notes

Small interaction affordances — "(copyable)", hover tooltips, focus
behavior, whether a value can be selected — do not need to be written down.

```markdown
<!-- ❌ "(복사 가능)" removed in review (#9118) -->
- **키**: 값이 전달되는 환경 변수 이름 또는 커맨드라인 인자입니다(복사 가능).

<!-- ✅ -->
- **키**: 값이 전달되는 환경 변수 이름 또는 커맨드라인 인자입니다.
```

#### 3. No exhaustive column / filter enumerations, no implementation or performance claims

Do not list every table column or every filterable field, and never
describe implementation details ("sorting and paging are handled
server-side") or performance ("the tab stays fast with many policies").
Generic table mechanics — click a header to sort, use the pagination
controls — need no explanation anywhere in the manual. (#9293, #9117)

Mention a specific column or filter only when a task depends on it
(e.g., a newly added column that changes what the user can do).

#### 4. Self-evident controls get a name, not a paragraph

A search box, an obvious filter, a standard list — naming them in passing
is enough. If a change only adds self-evident UI, the right amount of new
documentation is often **none** (#8993 and #9032 were closed for this).

#### 5. No rare edge-case or fallback narration

Uncommon fallback behaviors and one-off confirmation nuances add length
without helping the typical reader (#8601). If an edge case genuinely
matters (data loss, security), it belongs in a `:::warning` — otherwise
omit it.

#### 6. Localization follow-through

- In translated pages, use the **translated** menu/page names from
  `resources/i18n/{lang}.json`, not the English ones (#9118).
- Avoid machine-translation tone; when a sentence is not strictly
  necessary, deleting it reads better than polishing it (#8623).
- Every addition, edit, or removal applies to **all four locales in the
  same change** — a reviewer should never have to ask "apply this to the
  other languages too" (#9118, #9120, #9158, #9292).

#### 7. Screenshot content

- Use realistic sample data — a deployment list showing a single `test`
  entry was rejected in review (#9158).
- Redact personal identity rows (name / email / role) in captures that
  show real accounts (#9026), per `SCREENSHOT-GUIDELINES.md`.

### Completeness Checklist

For each documented feature, ensure:
- [ ] Introduction explains what the feature is and why it's useful
- [ ] Screenshot of the main UI state is included
- [ ] All form fields in dialogs are described
- [ ] Step-by-step procedures for common workflows
- [ ] Notes for limitations, prerequisites, or special conditions
- [ ] Cross-references to related sections
- [ ] Admin-specific aspects documented separately

Completeness means covering the **workflow**, not narrating every widget —
"all form fields are described" means each field's purpose is stated, not
its rendering or affordances. See [What NOT to Document](#what-not-to-document).

## File Organization

### File Naming

- Directory and file names: `snake_case`
- Pattern: `feature_name/feature_name.md`
- Examples: `vfolder/vfolder.md`, `session_page/session_page.md`, `admin_users/admin_users.md`

### Adding New Pages

1. Create the directory and file under each language: `src/{lang}/new_feature/new_feature.md`
2. Add navigation entries in `src/book.config.yaml` for all 4 languages
3. Ensure the page structure follows this guide
4. Add cross-references from related existing pages

## Supported Markdown Syntax Summary

Quick reference of all supported syntax:

| Feature | Syntax | Notes |
|---------|--------|-------|
| Headings | `# H1` through `###### H6` | One H1 per file |
| Bold | `**text**` | |
| Italic | `*text*` | |
| Strikethrough | `~~text~~` | |
| Inline code | `` `code` `` | |
| Links | `[text](url)` | |
| Images | `![alt](path)` | Relative paths resolved during build |
| Ordered lists | `1. item` | |
| Unordered lists | `- item` | |
| Task lists | `- [x] done` / `- [ ] todo` | |
| Blockquotes | `> text` | Supports nesting |
| Code blocks | ` ```lang ` | With language identifier |
| Code block title | ` ```lang title="file" ` | Displays filename label |
| Line highlighting | ` ```lang {1,3-5} ` | Highlight specific lines |
| Tables | `\| col \| col \|` | Supports alignment |
| Horizontal rules | `---` | |
| Admonitions | `:::note` through `:::danger` | 6 types, custom titles |
| Collapsible sections | `<details>/<summary>` | HTML5 elements |
| HTML anchors | `<a id="name"></a>` | For non-heading targets |
| Cross-references | `[text](#anchor-id)` | Chapter-aware; no `<>` in URLs |
| Template variables | `\|year\|`, `\|version\|`, etc. | Sphinx-style |
| Indented notes | 3-space indent | Legacy; prefer admonitions |

## Common Mistakes to Avoid

| Mistake | Correct |
|---------|---------|
| Multiple H1 headings in one file | Exactly one H1 per file |
| Skipping heading levels (H1 to H3) | Use sequential levels (H1, H2, H3) |
| Starting with an image before any text | Always introduce the context first |
| Mixing `-` and `*` at the same nesting level | Use `-` for primary, `*` for nested |
| Hard-coded UI labels without checking i18n | Verify against `resources/i18n/{lang}.json` |
| Using "Note:" or "Warning:" prefixes | Use admonitions or indented blocks |
| Inconsistent terminology | Follow `TERMINOLOGY.md` |
| Narrating widget rendering ("opens full-screen", "expands inline") | Name the control and its purpose — see [What NOT to Document](#what-not-to-document) |
| Enumerating every table column / filter field | Mention only what a task depends on — see [What NOT to Document](#what-not-to-document) |
| Editing one locale and leaving the other three behind | Apply every change to en/ko/ja/th in the same commit |
| Using 3-space indented notes for new content | Prefer admonitions (`:::note`, `:::warning`, etc.) |
| Using `<>` in cross-reference URLs `[Text <anchor>](#...)` | Use `[Text](#anchor-id)` — angle brackets break `marked` link parsing |
| Missing blank line after `<summary>` | Always leave blank line for markdown processing |
| Translating anchor IDs in non-English docs | Anchors must always remain in English |
| Code blocks without language identifier | Always specify the language (e.g., `shell`, `toml`, `python`) |
