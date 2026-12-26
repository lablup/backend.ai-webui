---
description: The Astryx / ui-common component contract for react/ and packages/backend.ai-ui/ (generated UI-COMMON block and this repository's PROJECT LINES)
paths:
  - "react/**/*.{tsx,ts,css}"
  - "packages/backend.ai-ui/**/*.{tsx,ts,css}"
---

# AGENTS.md

Project-specific guidance for AI coding agents.

<!-- UI-COMMON:START -->
@lablup/ui-common v0.2.3-canary-20261216052320-4bd053ad3 · Astryx v0.7.17 · 174 components
CLI: run every command as `pnpm exec ui-common <cmd>` (shown below as `ui-common ...`).

SETUP (once, first in your entry stylesheet) — without these, components render unstyled:
  @layer reset, theme, base, astryx-base, astryx-theme, ui-common, components, utilities;
  @import "@lablup/ui-common/reset.css";
  @import "@lablup/ui-common/astryx.css";
  @import "@lablup/ui-common/theme/lablup/theme.css";
  @import "@lablup/ui-common/ui-common.css";

WORKFLOW — start every page from a template, never from scratch:
1. `ui-common build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `ui-common template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `ui-common component <Name>` to read props before using one; `ui-common template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `ui-common doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `ui-common docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then the xstyle prop / StyleX tokens. No raw hex/px.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `ui-common theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `ui-common docs theme`.
- SELF-CHECK: re-read the file; replace any className=, style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or the xstyle prop + a token.

`ui-common help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`ui-common docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `ui-common init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.

UI-COMMON (@lablup/ui-common v0.2.3-canary-20261216052320-4bd053ad3 wraps Astryx v0.7.17):
- Import only from @lablup/ui-common: the root, or the same subpath Astryx uses (@lablup/ui-common/Button, /theme/tokens.stylex, /lab). Never import @astryxdesign/* directly.
- Layers: declare `@layer reset, theme, base, astryx-base, astryx-theme, ui-common, components, utilities;` once, first, in the entry stylesheet. ui-common's styles sit in `ui-common`; yours go in `components` / `utilities`.
- Use AlertModal (@lablup/ui-common/AlertModal), not AlertDialog: ui-common hides AlertDialog.
- Use Modal (@lablup/ui-common/Modal), not Dialog: ui-common hides Dialog.
- CodeEditor (@lablup/ui-common/lab) comes from ui-common: Astryx's, wrapped, same API and import path. Keeps its own undo history (lab writes Tab, Enter and auto-closed brackets past the browser's), shows the empty line after a final newline, keeps indentation on Enter, types over a closing bracket or quote, leaves IME keys to the browser, keeps the first Escape in the editor, runs the caller's key handlers first, highlights Astryx's language values (TOML, GraphQL, Dockerfile, ...) by name, fills the height it is given, and adds isWrapped. Otherwise the API is lab's.
- CommandPalette (@lablup/ui-common/CommandPalette) comes from ui-common: Astryx's, wrapped, same API and import path. The palette sits at a fixed offset from the top of the viewport instead of centred, so its input stays put while the result list shrinks or grows. The API is Astryx's.
- ComplexSelector (@lablup/ui-common/ComplexSelector) comes from ui-common: its own copy of Astryx's, same API and import path. Adds hasClear and onClear, a clear button as Selector has (facebook/astryx#6362).
- Drawer (@lablup/ui-common/Drawer) comes from ui-common: its own copy of Astryx's, same API and import path. A scrimless drawer stays out of the top layer (show() and a z-index), so ui-common's Modal and notification stack paint above it; a Modal inside a scrimmed drawer opens above it; aria-modal passes through. DrawerHeader is Astryx's, re-exported unchanged.
- Popover (@lablup/ui-common/Popover) comes from ui-common: Astryx's, wrapped, same API and import path. Its content is not part of the Form.Item it opens from, as antd's: a control inside takes none of the item's status or label. The API is Astryx's.
- Tooltip (@lablup/ui-common/Tooltip) comes from ui-common: Astryx's, wrapped, same API and import path. The bubble is always a dark surface (a theme's components.tooltip background still wins and follows the page) and its content renders in MediaTheme mode="dark", so a code box, icon, ghost button or link in it reads on the bubble; a theme styles tooltip content through onDark. Tooltips Astryx components open themselves (IconButton's tooltip, truncation tips, the disabledMessage of controls and of the Switch, FileInput and ComplexSelector forks) keep Astryx's own bubble. The API is Astryx's.
- Stat (@lablup/ui-common/lab) comes from ui-common: its own copy of Astryx's, same API and import path. Adds deltaTooltip, a tooltip that explains the delta, anchored to it and reachable by keyboard, with media outside it.
- Tour (@lablup/ui-common/lab) comes from ui-common: its own copy of Astryx's, same API and import path. A step's highlight is promoted into the top layer once, so under StrictMode the spotlight dim no longer covers the callout.
- Form controls (CheckboxInput, CheckboxList, DateInput, DateRangeInput, DateTimeInput, FileInput, MultiSelector, NumberInput, RadioList, SegmentedControl, Selector, Slider, Switch, TextArea, TextInput, TimeInput, Tokenizer, Typeahead) are ui-common's Form.Item wrappers at Astryx's import paths: no label, description, isRequired or status message props. Use them inside Form.Item, which owns label, extra, rules and help; `status` is "error" | "warning" for the border only.
- Theme: <Theme theme={lablupTheme}> with lablupTheme from @lablup/ui-common/theme/lablup/built, plus @lablup/ui-common/theme/lablup/theme.css. A product palette is its own defineTheme over lablupTheme.
- Strings: every built-in string is a prop; defaults come from ui-common's catalog. Pass `await loadUiCommonMessages(locale)` from @lablup/ui-common/i18n-catalog to Astryx's InternationalizationProvider (uiCommonMessages bundles every locale). Never a product i18n runtime.
- ui-common's own components: AlertModal, Board, BoardItemTitle, BooleanToken, BulkEditFormItem, BulkErrorModal, ChartTooltipContent, ChartTooltipSurface, ColorPicker, ConfirmPopover, CountBadge, CountdownBorder, DataGrid, DateTimeRangeInput, TimeRangeInput, DeleteConfirmModal, DigitPopIn, DividedRow, DoubleBadge, DoubleToken, ErrorState, Form, IconWithTooltip, ImageWithFallback, ListBanner, Modal, NotificationItem, NotificationStack, OverlayScrollbar, PageHeader, PageLayout, PagedSelector, PasswordInput, ProgressWithLabel, SelectionLabel, SkeletonCard, SkeletonChart, SkeletonRow, SkeletonText, SmoothHeight, StatCard, Statistic, StepNumberInput, TagsInput, TextHighlighter, TokenList, TokenRow, UncontrolledInput, UnitGrid. `pnpm exec ui-common docs ui-common` explains them.
- Templates are ui-common's own: create-modal, dashboard-board, detail-drawer, info-modal, list-page, list-toolbar, settings-page, tabbed-page. They import only @lablup/ui-common, react and lucide-react. Astryx's templates are not offered (they import @astryxdesign/* directly).
- The `ui-common` bin is @lablup/ui-common-cli, a devDependency pinned to the same version as @lablup/ui-common; bump both together. Without it installed, `pnpm dlx @lablup/ui-common-cli <cmd>` (or `npx @lablup/ui-common-cli <cmd>`).
- After bumping @lablup/ui-common and @lablup/ui-common-cli: `pnpm exec ui-common upgrade --from <old version>`, then read ui-common-upgrade-report.md.
<!-- UI-COMMON:END -->
PROJECT LINES (this repo; outside the generated markers so `ui-common agents --write` keeps them, and they win where they disagree with the block):
- SETUP (this repo): `react/src/index.css` declares the layer order and imports only `reset.css` and `astryx.css`. The theme is webui's own Backend.AI theme family (`react/src/astryx-theme/`, a `defineTheme` over `neutralTheme`), not `lablupTheme` and not `theme/lablup/theme.css`. `ui-common.css` is not imported either: it holds only global scrollbar rules, and each ui-common component imports its own CSS.
- THEMES (this repo; overrides the THEMES line above): the theme is generated from the appearance document (`resources/theme.json`, or the one a domain saved) by the recipe in `react/src/astryx-theme/`. Change the document's seeds (the `theme-builder` skill) or that recipe; do not make or wire a theme with the Astryx theme editor or `ui-common theme add`. The default family's built artifacts are rebuilt as `react/src/astryx-theme/built/index.ts` says.
- CLI (this repo): the `ui-common` bin comes from `@lablup/ui-common-cli`, a `react/` devDependency pinned in the catalog next to `@lablup/ui-common`, so `pnpm exec ui-common <cmd>` works inside `react/`. From the repository root run `pnpm run ui-common <cmd>` (root `package.json` proxies it into `react/`); from `packages/backend.ai-ui/`, `pnpm -w run ui-common <cmd>`. `ui-common astryx <cmd>` runs the Astryx CLI without rewriting its output.
- MIGRATION RELAXATION (antd → Astryx): the className=/style={{…}} part of the SELF-CHECK is relaxed for files carried over from the antd era, which are still full of `className` / inline `style` and `useTheme().token('--…')` reads (the former `theme.useToken()` reads; FR-3605 retired the theme-shim). Do not rewrite those wholesale — convert a file's idioms when you are already changing it for another reason. A style that props/xstyle cannot express goes in a co-located `.css` file the component imports (P17), with `var(--…)` Astryx tokens; never a runtime style engine. In a style position, prefer `'var(--…)'` over a `token()` read: `token()` is for values JS must compute with (numeric props, SVG attributes).
- STATUS SEMANTICS (this repo; overrides "Status = StatusDot/Token; Badge = counts only" above — ADR 0007): Badge = a value the system changes on its own over time (lifecycle/health status, in-progress markers, live tickers, counts). Token = a value that changes only when a user edits it, or a category/classification label (names, types, permissions, tags, versions, on/off settings, recorded outcomes). StatusDot stays for dot-only status. BUI chips are named *Badge / *Token by the primitive they render; "Tag" is only a domain noun. Rule: .claude/rules/badge-vs-token.md.
- BUI INTEGRATION (this repo): `backend.ai-ui` is registered as an Astryx integration, so `ui-common component`, `ui-common search` and `ui-common component --list` cover the `BAI*` wrappers next to ui-common's and core's components, and `ui-common docs backend-ai-ui` explains the layer. The component count in the block's first line is core's own, so the live catalog is larger; run the command to see it. When a `BAI*` component and a ui-common or core component both fit, use the `BAI*` one — it carries the project defaults, and it imports from `backend.ai-ui`. A new `BAI*` component ships a same-stem `{Name}.doc.ts` beside its source; a new product-neutral component goes to ui-common instead (.claude/rules/bui-component-home.md).
- FORM CONTROLS (this repo; overrides the "Form controls … at Astryx's import paths" line above for `react/` — ADR 0014): import ui-common's Form.Item-aware controls from `backend.ai-ui` as `BAI<X>` (`BAITextInput`, `BAINumberInput`, `BAISwitch`, `BAICheckboxInput`, `BAITagsInput`, `BAIRadioList`/`BAIRadioListItem`, `BAISegmentedControl`/`BAISegmentedControlItem`, …). They are plain re-exports, so the props are ui-common's; ESLint blocks the component names from the ui-common subpaths, while their types stay importable there. `Selector` has no re-export: the single select is the antd-shaped `BAISelect` (ADR 0017).

The UI-COMMON block above is `ui-common agents` output, generated from `react/` (StyleX mode is detected there) — **do not hand-edit it**. After every `@lablup/ui-common` / `@lablup/ui-common-cli` bump (they move together), regenerate it from `react/`: `pnpm exec ui-common agents --write AGENTS.md`. `scripts/verify.sh` fails when it is stale (`ui-common agents --check`). This file is the only copy: the root `AGENTS.md` points here, and `.claude/rules/ui-common.md` is a symlink to it, so the frontmatter above scopes it to the two UI source trees for Claude Code. The PROJECT LINES right after the markers are this repository's and survive a rewrite (ADR 0009). The different markers keep `astryx init` / `astryx upgrade` from overwriting the block — do not re-add an `ASTRYX` block.
