# Screenshot Guidelines

Standards for capturing, naming, and maintaining screenshots in the Backend.AI WebUI user manual.

## File Naming

### Convention

- Use `snake_case`. Capture as `.png`; the docs store and reference the image as lossless `.webp` (see [Copying Captures Into the Docs](#copying-captures-into-the-docs))
- Descriptive, noun-based names reflecting what the screenshot shows
- Keep names concise: 2-5 words

### Naming Patterns

| Category | Pattern | Examples |
|----------|---------|---------|
| Page overview | `{page_name}.webp` | `dashboard.webp`, `session_page.webp` |
| Admin variant | `admin_{page_name}.webp` | `admin_dashboard.webp`, `admin_user_page.webp` |
| Dialog / Modal | `{feature}_{dialog/modal}.webp` | `vfolder_create_modal.webp`, `login_dialog.webp` |
| Action step | `{action}_{target}.webp` | `click_folder_name.webp`, `mounted_folders_in_terminal.webp` |
| UI component | `{component_name}.webp` | `session_table_settings.webp`, `header.webp` |
| Sequential | `{feature}{number}.webp` | `service_launcher1.webp`, `service_launcher2.webp` |
| State / Status | `{feature}_{state}.webp` | `session_created.webp`, `pending_to_running.webp` |

### Naming Rules

- All lowercase
- Underscores between words (not hyphens)
- Avoid abbreviations unless they are standard (e.g., `ssh`, `sftp`)
- Acronyms in lowercase: `ssh_sftp_connection.webp`, `llm_chat.webp`

## File Location and Localization

- All screenshots go in `src/{lang}/images/`
- All four language directories (`en/`, `ko/`, `ja/`, `th/`) use **identical filenames** for the same screen — the filename is the contract; only the rendered UI language differs.
- **Each language directory MUST contain screenshots captured in that language's UI locale.** Switch the UI language before capturing so that labels (sidebar menus, buttons, dialog titles, table headers, breadcrumbs, etc.) appear in the correct language for each version.
   * Korean docs (`src/ko/images/`) → capture with UI language set to **한국어**
   * Japanese docs (`src/ja/images/`) → capture with UI language set to **日本語**
   * Thai docs (`src/th/images/`) → capture with UI language set to **ภาษาไทย**
   * English docs (`src/en/images/`) → capture with UI language set to **English**
- **Single-language exceptions** (one capture shared across all 4 directories) are allowed only when the image is purely visual with no UI text — e.g., architecture diagrams, terminal/CLI output, third-party tool screenshots (VS Code, MLflow, etc.), version-print outputs.
- For all other screenshots (any image showing Backend.AI WebUI chrome — sidebar, header, modals, forms, tables), the file in each language directory **must be a separate capture in that language**, even if the underlying screen layout is identical.

### Switching Languages In-Place

The WebUI exposes a global function `window.switchLanguage(lang)` that updates the UI language **without reloading the page** (added in PR #5796 / FR-2230). Use this for screenshot capture instead of navigating to `/usersettings` each time — it preserves the current page state (open modals, populated forms, applied filters, etc.) and lets you capture the **same screen** in all four languages from a single setup.

Available locale codes: `'en'`, `'ko'`, `'ja'`, `'th'`.

**Recommended capture pattern (4 languages from one page state):**

```javascript
// In Playwright MCP (via browser_evaluate):
() => { window.switchLanguage('ko'); return 'ok'; }
// → take screenshot, save to ko/images/<file>.png

() => { window.switchLanguage('ja'); return 'ok'; }
// → take screenshot, save to ja/images/<file>.png

() => { window.switchLanguage('th'); return 'ok'; }
// → take screenshot, save to th/images/<file>.png

() => { window.switchLanguage('en'); return 'ok'; }
// → take screenshot, save to en/images/<file>.png  (and reset to English at end of session)
```

Per-image workflow:
1. Navigate to the screen, set up necessary state (open modal, fill form, populate data).
2. Hide developer overlays (e.g., React Grab toolbar) once.
3. Apply 2× zoom: `document.body.style.zoom = '2'` (see [2× zoom capture procedure](#2-zoom-capture-procedure)).
4. Resize viewport to fit the zoomed element.
5. Loop through the 4 languages: `switchLanguage(lang)` → re-apply zoom (it can reset on language switch) → take screenshot → save as `<file>.png` in that language's capture directory (the gate stores it as `src/{lang}/images/<file>.webp`).
6. Reset zoom (`document.body.style.zoom = ''`) before moving to the next screen.

This pattern is ~4× faster than re-navigating to `/usersettings` for each language and avoids repeating the page setup four times.

## Capture Standards

### Resolution and Size

- **Always capture at 2× CSS zoom for sharper text rendering** when capturing via Playwright MCP. Apply `document.body.style.zoom = '2'` and resize the viewport to fit the zoomed layout (e.g., `2000×1500` for full-page captures, or sized to the target element) before taking the screenshot. This effectively doubles the pixel density of the captured PNG without requiring a Retina display or `deviceScaleFactor` change to the browser context.
- Crop to show only the relevant UI area, not the entire browser window
- Include enough surrounding context for users to identify where they are in the app
- Target file size: under 500KB per image where possible (2× zoom captures may exceed this for large pages — that is acceptable when text legibility benefits)

#### 2× zoom capture procedure

```javascript
// 1. Apply 2× zoom to body before capture
document.body.style.zoom = '2';

// 2. Resize viewport so the zoomed element fits
//    (use browser_resize with width/height roughly 2× the natural CSS dimensions)

// 3. Switch language and remove dev overlays as usual, then capture via element ref:
//    await browser_take_screenshot({ ref: '<dialog ref>' })

// 4. After all four language captures for a screen, reset zoom before moving on:
document.body.style.zoom = '';
```

The resulting PNG will be ~2× the natural CSS dimensions in pixels (e.g., a 450×700 modal becomes a 900×1400 PNG), giving noticeably sharper text and icons in the docs.

> **Set the display width.** A 2× component capture must be referenced with a width hint equal to its natural CSS width (`![=450px](images/foo_modal.webp)` for the 900px PNG above), or the web manual shows it at double size. See [Display Width for Component Captures](#display-width-for-component-captures-2-zoom).

> **Note on `Match the Existing Screenshot's Framing`** (below): the framing *scope* contract is unchanged — only the pixel density doubles. A modal that was 450×700 at 1× zoom becomes 900×1400 at 2× zoom; both show the same modal-only scope.

### Content

- Use realistic but non-sensitive sample data
- Avoid showing personal information, real email addresses, or API keys
- Clear the browser address bar of internal/development URLs if visible
- Use light theme as the default (unless documenting dark mode features)
- For UI language, see **[File Location and Localization](#file-location-and-localization)** — capture in the locale that matches the destination directory (do not capture in English and copy across all languages)

### Focused Cropping

- **Prefer element-level screenshots over full-page captures** when documenting a specific feature or interaction
- **For modals and dialogs: capture only the modal element itself**, not the full page. Use the modal's DOM element as the screenshot target (e.g., `.ant-modal-wrap .ant-modal`, `[role="dialog"]`)
- Use `ref` parameter in `browser_take_screenshot` to capture only the relevant element (e.g., a modal, a toolbar section, a specific panel)
- Full-page captures are appropriate for page overview screenshots, but for feature-specific documentation, crop to the relevant area so users can clearly identify what is being described
- Include just enough surrounding context for users to orient themselves

### Match the Existing Screenshot's Framing (for re-captures)

When **replacing an existing screenshot** (same filename), the new image MUST match the previous image's framing scope. The filename encodes a contract about what the image shows.

**Before recapturing**, run the following preflight on the file you intend to replace:

```bash
# 1. Inspect the previous version's dimensions and visual scope
#    The images are in Git LFS and .lfsconfig excludes them, so `git cat-file --filters`
#    prints the pointer text; smudge the pointer explicitly instead (needs git-lfs on PATH;
#    it downloads the object when it is not local)
p=packages/backend.ai-webui-docs/src/en/images/foo.webp
(set -o pipefail; git cat-file blob "main:$p" | git -c lfs.fetchexclude= lfs smudge -- "$p") > /tmp/old.webp
pnpm --filter backend.ai-docs-toolkit build   # image:size runs from the toolkit's dist/
pnpm --filter backend.ai-webui-docs exec docs-toolkit image:size /tmp/old.webp   # WIDTHxHEIGHT
# 2. Open /tmp/old.webp and identify:
#    - Is it a header strip? (very wide, very short — e.g., 2358x222)
#    - Is it a modal/dialog only? (medium, no chrome — e.g., 988x804)
#    - Is it a sidebar segment? (narrow column — e.g., 1500x1098)
#    - Is it a full page? (~viewport width × viewport height — e.g., 2880x1800)
```

Then capture the new screenshot at the **same scope**:

| Old image scope | Capture method |
|---|---|
| Header strip (e.g., `header.webp`) | `ref` of `header`/top-bar element only — never `fullPage: true` |
| Modal/dialog only | `ref` of `.ant-modal-wrap .ant-modal` or `[role="dialog"]` |
| Sidebar segment | `ref` of the sidebar element |
| Page region (e.g., a step in a wizard) | `ref` of the specific panel, not the whole layout |
| Full page overview | `fullPage: true` is acceptable |

**Anti-pattern observed in PR #6708**: `header.webp` was 2358×222 (header strip only) on `main`, recaptured as 2880×1800 (full viewport including sidebar + main content + breadcrumbs). The filename promises "header" but the new image shows everything. **Always run the preflight above before re-capturing.**

If the framing genuinely needs to change (e.g., the feature now spans more of the page), update the filename to reflect the new scope (e.g., `header.webp` → `top_bar_with_session_timer.webp`) rather than silently broadening an existing image.

### Copying Captures Into the Docs

A re-capture is byte-different from the committed image even when nothing on screen changed, and every committed byte stays in the repository history. Never `cp` captures over `src/{lang}/images/`; pass them through the visual-change gate, which skips captures that look the same as the existing file and stores the rest as lossless WebP (`foo.png` → `foo.webp`: identical pixels, about a third of the bytes):

```bash
pnpm run accept:images --from "<capture dir for one language>" --to "src/<lang>/images"
```

It prints `new` / `changed` / `unchanged` per file (`--json` adds the measured difference) and copies only `new` and `changed`. To replace an `unchanged` image anyway, pass `--force <file.png>` and say why in the PR, naming the stored file (`<file>.webp`, the right side of the gate's `->` line).

The images are in Git LFS, so the gate needs the real files: run `git lfs install --skip-repo` once, then `pnpm run images:pull` before it (the gate refuses to compare a capture with a pointer). Commit and push the accepted images as usual: they are committed as LFS pointers, and `.husky/pre-push` uploads them; it refuses a push that carries an image committed as raw bytes.

### Cleanup After Capture

- **Always delete any resources created during screenshot capture** (folders, files, sessions, etc.)
- If you created a test folder, file, or session to demonstrate a feature, remove it after capturing
- This prevents test artifacts from accumulating in the live environment

### What to Capture

| Scenario | What to Include |
|----------|-----------------|
| Full page | The complete page content visible in the viewport |
| Dialog/Modal | The modal with enough background to show context |
| Form | The form with all fields visible, some filled with example data |
| Action result | The state after the action (e.g., success notification, new item in list) |
| Menu/Dropdown | The expanded menu with options visible |

## Markdown Reference Format

```markdown
![](images/filename.webp)
```

- No alt text (current convention) — the only allowed alt content is a width hint (below)
- Relative path from the document file
- Blank lines before and after the image reference

### Display Width for Component Captures (2× zoom)

The web manual renders an image at its **pixel width**, capped at the
content column (820px). A 2× capture therefore shows at **twice its real
on-screen size** unless the reference says otherwise: a 520px-wide modal is
captured as a 1040px PNG and stretched to the full column, and a 192px
menu captured at 384px shows as a 384px menu. Readers see buttons and
text much larger than in the app.

Pin every **2× capture narrower than 1640px** to its real CSS width with the
toolkit's size hint — half the PNG width:

```markdown
![=520px](images/user_detail_dialog.webp)        <!-- 1040×1108 PNG, 2× -->
![=192px](images/endpoint_detail_more_menu.webp)  <!-- 384×174 PNG, 2× -->
```

| Capture | Hint |
|---|---|
| Modal / dialog / drawer, dropdown / menu / popover, card, toolbar, header strip, sidebar segment, page region — captured at 2× | `=<png width ÷ 2>px` |
| Full-page / full-viewport capture (PNG ≥ 1640px wide) | none — it fills the column anyway |
| 1× capture (older images, third-party apps at 1×) | none — it already shows at real size |

Rules:

- Compute the hint **per language** from that language's own image
  (`pnpm --filter backend.ai-webui-docs exec docs-toolkit image:size src/ko/images/foo.webp`, after `pnpm --filter backend.ai-docs-toolkit build`), since locale captures can differ in width.
  Write the same hint into every locale's markdown only when the PNGs match.
- When you **recapture** an image, re-check its width and update the hint in
  all four locales; when you change a 1× image to a 2× capture, add the hint.
- Not sure whether an image is 1× or 2×? Open it at 100%: body text around
  14px tall is 1×, around 28px is 2×.
- The hint also drives the PDF (it overrides the PDF's default 0.5 scale with
  the same value), so the two outputs stay consistent.
- Do not use `%` hints or upscale (`=` larger than half the PNG width) — the
  goal is real size, not "fit the column".

## When to Update Screenshots

Screenshots should be updated when:
- UI layout changes significantly (new buttons, reorganized sections)
- A documented dialog adds or removes fields
- Navigation structure changes (new sidebar items, reorganized menus)
- A feature is redesigned with a new look

Screenshots do NOT need updating for:
- Minor styling changes (color tweaks, font changes)
- Internal refactoring with no visual change
- Backend-only changes

## Placeholder for Missing Screenshots

When a screenshot needs to be captured but isn't available yet:

```markdown
![](images/new_feature_dialog.webp)
<!-- TODO: Capture screenshot of the new feature dialog -->
```

This allows the documentation to be merged while flagging the image for later capture.

## Maintenance

### Identifying Stale Screenshots

A screenshot may be stale if:
- The referenced UI elements no longer exist
- The UI layout has changed significantly since capture
- New features visible in the UI are not reflected in the screenshot

### Removing Unused Screenshots

Before deleting an image file:
1. Search all `.md` files across all languages for references to the filename
2. Confirm no documentation references the image
3. Remove the file from all language `images/` directories
