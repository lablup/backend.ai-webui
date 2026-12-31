# Documentation Style Guide

How the Backend.AI WebUI user manual is written, structured and formatted.

## Writing Rules

Each rule is a yes/no question, for the writer before the PR and for the reviewer after it. "No" is a finding.
The examples come from our manual as it was before its rewrite in December 2026, so many are no longer in it; "rewrite" marks a line written for this guide. Two things come before every rule:

- **Facts first.** Never drop a condition, a limit or a name to make a sentence smoother.
- **Write for the reader who has a task.** They may not know the terms: explain one at its first use, or link to it.

1. **Does the first sentence say what the reader can do or decide here?** No praise, no announcement, no repeat of the heading. If nothing needs saying before step 1, start with step 1.
   - Bad: "Let's learn how to share your personal storage folder with other users."
   - Good: "Use it to check how much CPU, memory, and accelerator capacity remains before you create a compute session."
2. **Is a task of two or more actions a numbered list, with one action per step?** The result of a step stays in that step. A single action is a sentence, not a list.
   - Bad: "select User B in the user selector, set **Permission** and **Mount Permission**, then click **Invite**."
   - Good (rewrite): "1. In **Permission**, select what the recipient can do. 2. Click **Invite**. The invitation waits as **Pending** until it is accepted."
3. **Does the goal or condition come before the action?** Write "To do X, click Y", not "You can do X by clicking Y".
   - Bad: "you can create a new one for the user by clicking the …"
   - Good: "To add a panel, click the **Add** button in the sidebar."
4. **If not everyone can do it, does the text say who can, before the steps?**
   - Bad: "In the user resource policy page, users can set restrictions on various settings" (it is an administration page)
   - Good: "A folder can be shared by its owner, a superadmin, or an admin of the project the folder belongs to."
5. **Is every name on the screen spelled as in that language's i18n file, and bold?** Code font is only for what the reader types or reads as code: see [Inline Formatting](#inline-formatting).
   - Bad: "click `Terminate` button in the dialog."
   - Good: "To add a new comparison chat card, click **Add comparison chat** in the chat card's header."
6. **Does one thing have one name on the whole page?** Use *dialog*, not *modal* or *pop-up*. Better still, name it: "**Share Folder** opens."
   - Bad: "A Share Folder modal opens." (the same page also says "dialog")
   - Good: "to open the **Import Image from Registry** dialog"
7. **Is the reader "you", or the subject of a command?** "Users" are other people, for example the ones an administrator manages.
   - Bad: "users can add, update and delete written preopen ports."
   - Good: "If you do not have permission to create folders in the current project, a warning appears"
8. **Would the reader fail, or choose wrongly, without this sentence?** If not, delete it. Do not say anything twice. [What NOT to Document](#what-not-to-document) lists the usual cases.
   - Bad: "Please note that Read & Write permission does not include renaming the folder." (the sentence before it says the same)
   - Good: "it cannot start with a dot (`.`)."
9. **Is every sentence 30 words or shorter, with one idea, in the present tense?** For Korean, Japanese and Thai: can it be read aloud in one breath? The passive is fine when nobody cares who acts.
   - Bad: "The selected folder will be mounted with its name under `/home/work/` inside the compute session, by its default."
   - Good: "A new folder's **Default mount permission** is **Read only**."
10. **Is each admonition something the reader could miss and regret?** At most one per section, never two in a row. Links, prerequisites and steps are normal text. What cannot be undone is a `:::danger` **before** the step; a loss the reader can repair is a `:::warning`.
    - Bad: a note about the `+` button directly after a note about the folder name.
    - Good: "The secret key is displayed only once. Copy or download it before you close the dialog." (a `:::warning`: the reader can create another keypair)
11. **Does a link say in its own words where it goes?** One short sentence, no "for more information, please refer to".
    - Bad: "For more detailed instructions related to folders, please refer [Explore Folder](#explore-folder) section."
    - Good: "To change the resource group of an agent, see [Set schedulable status of agent nodes](#set-schedulable-status-of-agent-nodes)."
12. **Does each picture help the reader find or recognize something?** At most one per dialog, none that only proves a step worked. The sentence before the picture must work without it.
    - Bad: "Inside the `tests` folder you can see files and directories" (then a picture of them)
    - Good (rewrite): "Click **See App Dialog**. It lists the apps you can open." (then the dialog)
13. **Are headings in sentence case, and does a task heading start with a verb?** No "How to", no "-ing", no question. Product and screen names keep their capitals. A page about one screen is named with the UI label of that screen, in every language.
    - Bad: "How to add environment variable before creating a session"
    - Good: "Delete a compute session"
14. **Is the text free of rhythm tricks?** No "not only X but also Y", no list of three made for its sound, no dash where a full stop or a comma works.
    - Bad: "to understand what's going on not only in `main` container but also `sub` containers."
    - Good (rewrite): "to see what happens in the `main` and `sub` containers."

[TRANSLATION-GUIDE.md](TRANSLATION-GUIDE.md) adds four rules each for Korean and Japanese and five for Thai.

### Phrases to Delete

Remove the phrase, then read the sentence again. If nothing is left, the sentence goes too. One phrase proves nothing by itself: keep it where the sentence would lose a fact.

| | Phrases |
|---|---|
| en | please; please note that; note that; simply; easily; just; conveniently; let's; in this section; this document will cover; as shown below; as follows; in order to; allows you to; allows users to; enables you to; enables users to; lets you; provides a feature that; various; a variety of; and so on; for more information, please refer to; by using this feature; this way; desired; utilize; leverage; powerful; flexible; seamless; robust; currently; at this time |
| ko | 알아보겠습니다; 살펴보겠습니다; 해 보겠습니다; 이를 위해; 이처럼; 이렇게; 통해; 에 의해; 에 대한; 에 대해; 수행합니다; 수행할 수; 진행합니다; 진행할 수; 기능을 제공합니다; 할 수 있도록 지원합니다; 해당 (→ 이, 그, or the name); 다양한; 유연한; 손쉽게; 효율적으로; 가지고 있습니다; 되어집니다; 사용자들; 원하는; 하십시오; 자세한 내용은 … 섹션을 참고하세요 (→ a link in its own words) |
| ja | することができます; を通じて; を通して; することにより; 〜を行います (→ the verb); 〜に対して; 〜に関して; 様々な; 多様な; 便利に; 簡単に; 柔軟な; この目的のために; 見ていきます; 学びましょう; しましょう; あなた; かもしれません; 機能を提供します; 詳細については…を参照してください (→ a link in its own words) |
| th | คุณสามารถ; ทำการ; ดำเนินการ (before a verb); โดยการ; ในการ (→ เพื่อ, or nothing); มีความ (+ adjective); ถูก (neutral passive); เพื่อให้แน่ใจว่า; เพื่อให้มั่นใจว่า; สำหรับวัตถุประสงค์นี้; มาเรียนรู้; ไม่ว่าจะเป็น; นอกจากนี้; หลากหลาย; ยืดหยุ่น; อย่างง่ายดาย; กรุณา; โปรด (keep in warnings) |

`pnpm --filter backend.ai-webui-docs run report:prose [file…]` lists these phrases and the English sentences of more than 30 words, by default in the pages your branch changed. It is a report and never fails: a hit is a line to read again. It reads the phrases from this table: `;` separates two phrases, `…` stands for any words in the same sentence, and what is in parentheses is a hint.

## Page Patterns

A long page may hold several patterns, one per section, never mixed inside a section.

**Task page**: the reader wants something done. The title is a verb and an object. How it works is a link, not a paragraph.

```markdown
# Share storage folders

One or two sentences: what you get, who can do it, what must be true first.

## Share a folder

1. On the **Data** page, click **Share** next to the folder's name.
2. In **Permission**, select … (a choice: a list or table under the step)
3. Click **Invite**. What happens now.

## Stop sharing

(one section per goal, in the order of real use)
```

**Concept page**: the reader wants to understand, or to choose. The title is a noun. No steps.

```markdown
# Compute sessions

What it is, in one sentence. Why the reader should care, in one more.

## How it works

What stays, what is lost, who sees it.

## Which one to choose

(a table: when you want … | use … | because …)
```

**Reference page**: the reader looks one thing up. The title is the name on the screen. It follows the order of the screen, gives no advice, and uses the same shape for every entry.

```markdown
# Session launcher fields

Where this is, and which task uses it (link).

| Field | What it does | Values and limits |
|-------|--------------|-------------------|

(only fields whose name does not say enough)
```

**Administration page**: an administrator changes something for other people. A task page that first says who, where, and whom it affects.

```markdown
# Manage resource policies

Who can do this, where it is in the administration pages, who feels the change and when.

## Create a policy

(numbered steps)

## Delete a policy

(`:::danger` before step 1: what is lost, for whom)
```

When only part of a page is for administrators, put it in a section of its own after the part for everyone, and say so in its first sentence.

## Document Structure

### Heading Rules

| Level | Usage | Example |
|-------|-------|---------|
| H1 `#` | Page title. **Exactly one** per file | `# Sessions` |
| H2 `##` | Major sections within the page | `## Create a storage folder` |
| H3 `###` | Subsections under H2 | `### Manage SSH keypairs` |

- Use sentence case (rule 13). A heading in the old Title Case changes when its page is rewritten
- Old addresses of pages and headings keep working ([ADR 0073](../../docs/adr/0073-forwards-from-old-manual-addresses.md)). When you reword or move a heading, keep the `<a id>` in front of it and move it along. If it has none, add one with an English id. Then run `pnpm run check:addresses`: for each old address that leads nowhere it prints a line for `src/moved.yaml`. Replace `<new page>.md` in it with the page and the section, for example `vfolder.md#old-id: folder_transfer.md#new-id`. One line serves all four languages. Do not add a second `<a id>` only to keep an old address
- Always leave a blank line before and after headings
- Never skip heading levels (e.g., H1 directly to H3)

### Sidebar Nav Label vs Page H1

The sidebar label (the page's frontmatter `navTitle:`, FR-3277) and the
page H1 serve different purposes and MAY differ **by design, never by
accident**:

- **Sidebar label** — a short navigation label: ≤ 3 words / ~24 chars for
  English, ~12 chars for CJK. Example: `Mount Storage Folders`.
- **H1** — the full descriptive title. Example:
  `Mount storage folders in a session`.
- The label lives at the top of the page file:

  ```markdown
  ---
  navTitle: Mount Storage Folders
  ---

  # Mount storage folders in a session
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
- When renaming a page H1, revisit the same file's `navTitle` in the same
  change.

## Formatting Elements

### Inline Formatting

Standard inline styles:

| Syntax | Result | Usage |
|--------|--------|-------|
| `**bold**` | **bold** | Every name on the screen (buttons, menus, fields, tabs, statuses); rarely, emphasis |
| `*italic*` | *italic* | First use of a term, titles |
| `~~strikethrough~~` | ~~strikethrough~~ | Deprecated items |
| `` `inline code` `` | `inline code` | What the reader types or reads as code |

Use backticks for:
- Commands and values the reader types: `` `ls` ``
- File/directory paths: `` `/home/work/` ``
- Configuration values: `` `config.toml` ``
- Keyboard shortcuts: `` `Ctrl-R` ``
- Technical identifiers: `` `__NOT_TRANSLATED__` ``

### Step-by-Step Procedures

Use numbered lists for ordered procedures:

```markdown
1. On the **Data** page, click **Create Folder**.
2. Enter the **Folder name**.
3. Click **Create**.
```

For single actions, use narrative prose:

```markdown
To see your storage folders, click **Data** in the sidebar.
```

### Form Field / Dialog Documentation

Describe a field when its name does not tell the reader what to enter or what follows from the choice (rule 8). Use a bullet list:

```markdown
- **Usage Mode**: What the folder is for.
   * **General**: Any files.
   * **Models**: Models to serve.
- **Folder name**: Up to 64 characters. It cannot start with a dot (`.`).
```

Rules:
- Use `-` (dash) for primary field names
- Use `*` (asterisk) for nested options or sub-items
- Bold the field name: `**Field Name**:`
- Indent sub-items with 3 spaces

### Admonitions

Admonitions are callout blocks for what the reader could miss and regret. Rule 10 limits them: at most one per section, never two in a row.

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
The folder is mounted read-only until its owner changes the permission.
:::

:::warning[Copy the secret key now]
It is displayed only once. If you lose it, you have to create another keypair.
:::

:::danger
You cannot undo this. All data in the folder is lost.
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
A sentence that works without the picture and says what to look for.

![](images/feature_screenshot.webp)
```

Rules:
- Place images **after** the introductory text, not before
- Leave blank lines before and after the image reference
- Do not write alt text: the build uses that slot for the width. Leave it empty, except for the width hint of 2× component captures: `![=520px](images/foo_modal.webp)` (half the PNG width — see `SCREENSHOT-GUIDELINES.md` → "Display Width for Component Captures")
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
To make a folder first, see [Create a storage folder](#create-storage-folder).
```

For translated documents, only translate the display text — the anchor must stay in English:

```markdown
[스토리지 폴더 생성](#create-storage-folder)
```

Rules:
- Anchor IDs use lowercase English with hyphens
- Link text names the target section or says what the reader finds there (rule 11)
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
- Use a table when every entry has the same two or more facts (a reference page, a set of permissions); otherwise use a bullet list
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

### What NOT to Document

These exclusion rules are distilled from human review of the automated
documentation PRs (2026-08, #8601–#9293) and the Teams docs-autoupdate
thread. Several PRs were closed without merge (#8993, #9032) or had their
prose changes fully reverted (#9117) because they only *narrated the UI*.
The manual tells users **what they can do and how to do it** — it does not
describe how the interface is rendered.

Rule 8 is the test for every sentence: would the reader fail, or choose
wrongly, without it? These are the cases that come back in review.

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
matters (data loss, security), it belongs in an admonition — otherwise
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

### Review Checklist

- [ ] Every [writing rule](#writing-rules) is answered with yes, and `report:prose` hits were read
- [ ] Each section follows one [page pattern](#page-patterns)
- [ ] A reader can finish each task from the text alone, including who may do it and what must be true first
- [ ] Labels match `resources/i18n/{lang}.json`
- [ ] Limits, side effects and what cannot be undone are stated
- [ ] All four languages have the same structure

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
| Starting with an image before any text | Put a sentence before it that works without the image |
| Mixing `-` and `*` at the same nesting level | Use `-` for primary, `*` for nested |
| Hard-coded UI labels without checking i18n | Verify against `resources/i18n/{lang}.json` |
| Using "Note:" or "Warning:" prefixes | Use an admonition, or plain text when rule 10 says so |
| Inconsistent terminology | Follow `TERMINOLOGY.md` |
| Narrating widget rendering ("opens full-screen", "expands inline") | Name the control and its purpose — see [What NOT to Document](#what-not-to-document) |
| Enumerating every table column / filter field | Mention only what a task depends on — see [What NOT to Document](#what-not-to-document) |
| Editing one locale and leaving the other three behind | Apply every change to en/ko/ja/th in the same commit |
| Using 3-space indented notes for new content | Prefer admonitions (`:::note`, `:::warning`, etc.) |
| Using `<>` in cross-reference URLs `[Text <anchor>](#...)` | Use `[Text](#anchor-id)` — angle brackets break `marked` link parsing |
| Missing blank line after `<summary>` | Always leave blank line for markdown processing |
| Translating anchor IDs in non-English docs | Anchors must always remain in English |
| Code blocks without language identifier | Always specify the language (e.g., `shell`, `toml`, `python`) |
