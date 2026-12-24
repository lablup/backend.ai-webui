# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands worth knowing (the rest are standard `package.json` scripts)

- `pnpm run dev` - dev environment (TypeScript watch + Relay watch + React dev server under Portless on `*.localhost:1355`)
- `pnpm run relay` - compile GraphQL queries (`relay:watch` for watch mode)
- `bash scripts/verify.sh` - the verification harness (see Core Guidelines)
- `make i18n` - extract translation strings
- `pnpm --filter backend.ai-webui-docs run images:pull` - fetch the manual's screenshots from Git LFS (needs git-lfs, set up once with `git lfs install --skip-repo`; only for building the manual or changing its images)
- E2E tests (`/e2e/`, Playwright) require a full Backend.AI cluster running first

## Architecture Overview

### Architecture

This is a **React web application** using React 19 + Astryx + Relay 20 (GraphQL). Astryx is
imported only through `@lablup/ui-common` (`@lablup/ui-common/<X>`); ESLint rejects
`@astryxdesign/*` imports (ADR 0009).

**Astryx is the component system, and the only one.** New UI is written against Astryx
directly (see the `UI-COMMON` block below for the discover-don't-guess workflow). antd is not
a dependency of this workspace, directly or transitively (versions are pinned exactly), so
any `from 'antd'` import fails `tsc`.

Tech stack, dependencies, and directory layout are what the manifests and the tree say —
read `package.json` / `pnpm-workspace.yaml` / `ls` rather than expecting a list here.

### Development Workflow

1. **Dev Server**: Run `pnpm run dev` (TypeScript watch + Relay watch + React dev server under [Portless](https://github.com/vercel-labs/portless)). Portless is a `devDependency`, no global install needed; `dev.mjs` auto-starts the daemon on port 1355 (HTTPS by default).
2. **URL**: For branches matching `FR-XXXX` the dev URL is `https://fr-XXXX.localhost:1355` (`gh-N` → `https://gh-N.localhost:1355` for a GitHub-native issue, see below); otherwise Portless derives a branch-based subdomain (printed on startup). See `DEV_ENVIRONMENT.md` for theme color and troubleshooting.
3. **Parallel sessions**: several agent sessions often share one checkout, so code changes happen in a worktree, never in the shared checkout; investigation, Q&A and review may stay there. Do not `checkout`, `stash`, `reset` or commit in a checkout another session is using. A fresh worktree has no git-ignored config: run `pnpm install`, then `pnpm run dev-env use` (`dev-server` section 2f), or list the files in a local `.worktreeinclude` so Claude Code copies them when it creates the worktree.

# Additional Workflow Description

- Work items are GitHub issues in this repository, created directly on GitHub and planned on [GitHub Project 41](https://github.com/orgs/lablup/projects/41) (its Iteration field is the sprint). Jira is not used for new work items. For issue number `N`:
  - PR title: `prefix(#N): title` — for example `fix(#10144): keep the drawer header visible`. Write `#N`, never `GH-N`: an automation reads any `ABC-123`-shaped token in a PR title as a Jira key.
    - prefix
      - feat: New features or feature improvements and changes
      - fix: Bug fixes
      - refactor: Refactoring
      - style: Design changes without functional changes
      - chore: Other small tasks
  - PR content starts with `Resolves #N` — no parenthesized key after it.
  - Branch: `type/gh-N-slug` — for example `fix/gh-10144-drawer-header`.
  - Dev server: `gh-N` in the app name (`gh-10144-pr10150-drawer`).
  - Teams thread: read from the issue's `Teams thread` field — an organization-level Issue field visible to organization members only, filled automatically when the issue is created. The repository is public, so the thread URL is never written into an issue or PR comment.
- An issue whose body ends with `JIRA Issue: FR-XXXX` is a clone of a legacy Jira issue. Work on it exactly the same way: `prefix(#N): title`, `Resolves #N`, `type/gh-N-slug`. Do **not** put the FR key in the PR title — an automation closes the Jira side when the GitHub issue closes.

- **Tool Requirements**:
  - **Jira**: read-only legacy. Use the `jira-workflow` skill (fw plugin; config in `.jira.config`) only to inspect existing FR issues — never to create work items.
  - **GitHub**: Use `gh` CLI (preferred) or GitHub MCP (`mcp__github__*`)
  - **Git/PR**: Use **GitHub Stacked PRs** via the `gh stack` CLI (`github/gh-stack` extension) for all stacked branch/PR work. The command reference lives in the `gh-stack` skill (`.claude/skills/gh-stack/`) and the project conventions (naming, draft→ready lifecycle, bottom-up merge, sync/rebase/conflict loops, non-interactive agent rules) in the `fw:stacked-pr-workflow` skill — load both before stack work.
    - **Graphite (`gt`) is banned in this repository (FR-3391).** Never run any `gt` command; the `Bash(gt:*)` permissions deny rule blocks `gt` invocations. Stack metadata lives on GitHub itself.
    - Open and update PRs with `gh stack submit --auto`, which creates them as drafts. For a genuinely single, unstacked PR, plain `git push` + `gh pr create` is acceptable. Leave them as drafts — marking a PR ready (`--open` / `gh pr ready`) belongs to the gate below, not here.
    - **Draft → ready goes through the `fw:pr-ready-gate` skill (FR-3508; fw moved from semver to calendar versions, so check that the installed copy ships `skills/pr-ready-gate/scripts/risk-tier.sh`, which reads `REVIEW.md`, instead of comparing version numbers), never a bare `gh pr ready` / `--open`.** The gate runs Claude Code's `/code-review` (hunt + verify) at an effort set by the PR's risk tier from `REVIEW.md`, adds a security review on High-tier PRs, and posts the findings as threads tagged Important / Nit / Pre-existing. It fixes what is objectively wrong, brings anything needing a human decision back to you with the thread left open, replies to and resolves the rest, and only then flips the PR out of draft — at most two review rounds. The agent is the first reader; humans are the second.
    - **Reviewing a PR here? Follow `REVIEW.md`** — what failure looks like in this repo, the evidence rule, the skip list, the Nit cap, and the risk tiers the gate reads.
  - **Before the PR exists: check user flows with the `e2e-flow` skill** before `gh stack submit --auto` / `gh pr create`. A PreToolUse hook (`.claude/scripts/require-e2e-flow.sh`) refuses both until the skill has recorded the branch HEAD. The PR only defines changed flows in `e2e-agent/`; automation runs them.
  - **After the PR exists: dev server, then walkthrough when it is needed.** First decide with `walkthrough` section 0 whether the PR needs one: it does when a reviewer would have to hunt for the change or set up a state to see it (a dialog or step, several places, data-dependent display). Then, right after `gh stack submit --auto` / `gh pr create`, boot the branch's dev server with the `dev-server` skill — or reuse the live one its boot record already names for the branch; one server per branch — so `advertise.sh` writes the record and the dev-server comment; and, when section 0 said so, run the `walkthrough` skill (`.claude/skills/walkthrough/`) as the last step. It mints the PR's review stops against that server, upserts one walkthrough comment, and gives you the `[Walkthrough](<set link>) · N stops` line for the final message — a markdown link, so chat and PR bodies render it short. Do not wait to be asked: nothing else in this workflow boots a server or makes that call. The endpoint and credentials follow `dev-server` sections 2c–2d as written there.
    - Skips, each named in the final message with its one-line reason (`walkthrough` section 0): the PR changes nothing a person can recognize on screen (schema, tests, docs, generated files, i18n key plumbing, a same-render refactor), in which case boot no dev server either; the change is one spot a reader finds on landing (a relabel, copy, icon or spacing tweak), which gets a `Where to look:` line in the PR body instead; the connected backend can show none of it, which gets its value → what shows condition in the PR body; the backend is unreachable or kills the app shell after login. A change behind a `config.toml` switch is not a skip: the PR body carries a `Config: <section>.<key> = <value>` line and the dev server is booted with it (`dev-server` section 2f, `pnpm run dev-env use … --set`). `Config:` covers only the keys `config.toml` still owns (ADR 0028, section 3); a change behind a System Settings value names that setting in the PR body instead, and the reviewer uses the backend's own System Settings (`/admin/system-settings`) — nothing seeds it.
    - What the PR shows is **English**, whatever language the chat is in: each stop's base fields (`ch`, `ck`, `old`/`new`) are English with `"lng": "en"`, and so is the "Not shown" list. The stop itself carries a Korean translation under `i18n.ko`, so the reviewer can switch the popover between English and Korean (`walkthrough` section 5).
    - A stack submitted in one sitting gets one walkthrough per layer with on-screen changes: the top layer's server serves the lower ones (their heads are contained in it), so mint each lower layer with `/walkthrough <pr>` (`walkthrough` section 1a) against that same server — no second boot. The same command serves a PR opened by another session or on another day, from any checkout.
    - When the PR is done with, `advertise.sh stop --app <name>` after killing the server (`dev-server` section 5); a server nobody stopped is a ~1 GB process and a boot record every reader has to distrust (FR-3993).
    - The skill list is fixed when a session starts: a session that began before a skill landed on `main` needs `/reload-plugins` (or a fresh session) before this step can call it — observed on 2026-09-18, when `walkthrough` appeared only after the reload.
- Follow the GitHub Stacked PRs strategy. Write work by appropriately stacking individual PRs. Each layer resolves an issue of its own: split the work into sub-issues first, one per layer, and start each PR body with its own `Resolves #N` (`REVIEW.md`, Scope).
- When amending a PR with significant changes, update the PR description to reflect the new scope. Minor fixes don't need description updates, but new features, deleted files, or changed approach should be reflected.
- **GitHub Project**: https://github.com/orgs/lablup/projects/41 (lablup/41) — Iteration = sprint

### Configuration

- Main config: `config.toml` (copied from `config.toml.sample`)
- Multiple environments supported via `configs/` directory
- Electron app config: `build/electron-app/app/config.toml`

### Internationalization

- JSON translation files in `resources/i18n/` (22 languages supported)
- **Host** components (`react/src/**`) use `useTranslation()` / `<Trans>` from `react-i18next`
- **BUI** components (`packages/backend.ai-ui/src/**`) use `useBAIi18n()` / `<BAITrans>` — they bind explicitly to BUI's own i18next instance, bypassing React Context lookup. Direct imports of `useTranslation` / `Trans` / `withTranslation` / `Translation` / `I18nextProvider` from `react-i18next` inside BUI are blocked by ESLint (FR-2986).
- Backend.AI UI package has own locale files in `packages/backend.ai-ui/src/locale/`
- Run `make i18n` to extract translation strings

## Important Notes

- Husky hooks: pre-commit runs lint-staged (linting and formatting); pre-push uploads Git LFS objects and refuses LFS-tracked files committed as raw bytes (`scripts/git-hooks/lfs-pre-push.sh`)
- Use `make clean` before building if encountering issues
- Electron app requires special build process with `make dep`
- React components use Relay; ensure GraphQL schema in `/data/` is up to date
- Backend.AI client library is a workspace package at `packages/backend.ai-client/` (built with tsup)

## Core Guidelines

### React Essentials (detail: `.github/instructions/react.instructions.md`)

- The React Compiler compiles every component and hook in its default infer mode (ADR 0061): write no `'use memo'` directive, and start a body that must stay uncompiled with `'use no memo'` and its reason.
- Use `BAIButton` `action` prop for async operations (auto loading state). Reach for Astryx first, then a `BAI*` wrapper when it adds real behaviour; never introduce a new Ant Design import.
- Follow Relay fragment architecture: query orchestrator (useLazyLoadQuery) + fragment component (useFragment).
- Fragment prop naming: `queryRef` for Query types, `{typeName}Frgmt` for others.
- Suspense (ADR 0051): a component never wraps its own output in `<Suspense>` — not in any return shape, not through another component or helper in its file. Whoever renders it places the boundary. No new `eslint-disable` for `suspenseRootRestriction` (`.claude/rules/suspense-boundary-at-caller.md`).
- Use `useBAILogger` instead of `console.log`. Never give an error boundary a `null` fallback (ESLint error): a card or tab panel gets `BAIErrorBoundary`, everything else lets the error propagate, and an expected error is handled in the component (ADR 0049, `.claude/rules/error-boundary-fallback.md`).
- Use Jotai for global state, Relay for GraphQL state.
- Forms (ADR 0040): `<Form ref={formRef}>` by default; keep `Form.useForm()` only when the instance is read during render outside the `<Form>` or the input must survive a brief unmount (`.claude/rules/form-store-ownership.md`).
- Comment only what the code cannot say — ≤2 lines by default; the reasoning behind a change goes in the commit body and the PR, not the source file (`.claude/rules/comment-density.md`). The long justification blocks already in the tree are migration-era history: trim a file's blocks when you edit it, don't sweep.

### Architecture Decision Records (detail: `.claude/rules/adr.md`, auto-loaded)

- Architecture-level decisions live in `docs/adr/`, indexed by `docs/ARCHITECTURE.md`. A decision on `main` is in force: read the ADRs covering an area before changing it, and never implement against one.
- A change that makes a new decision other code must follow records an ADR in the same PR and proceeds; the PR is where a human reviews it. A reversal of an ADR in force is flagged to a human before landing.

### Unit Tests (detail: `docs/adr/0036-component-unit-test-conventions.md`)

- Applies to Vitest unit tests of components and hooks under `react/src` and `packages/backend.ai-ui/src`.
- Mock every API and network boundary, for example Relay through `createMockEnvironment`, the Backend.AI client through a `vi.mock` of the hook that returns it, `fetch` through `vi.stubGlobal`; the ADR lists the other paths. No unit test reaches a manager: the setup files make an unstubbed `fetch` throw.
- Hooks beside the client hook in `react/src/hooks` (`useCurrentDomainValue`, …) call the real client hook: replace each one the component calls in the same `vi.mock`.
- Test what the component is meant to do, with props its type allows. Do not add cases for misuse (forbidden props, `@ts-expect-error` input, missing providers); add one only with the fix for a bug it caused.

### On-Demand Skills (loaded only when needed)

- **Storybook**: `storybook-patterns` skill (fw plugin; CSF 3, meta config, story patterns, checklists)
- **i18n**: `i18n-patterns` skill (fw plugin; translation keys, casing rules, language-specific guidelines)
- **Documentation**: `docs-writing-guide` skill (fw plugin; user manual structure, terminology, multilingual rules). Implementation work leaves the user manual (`packages/backend.ai-webui-docs/`) untouched: a separate automated process updates it from merged changes. Edit the manual, or run `docs-lead` and the `docs-update-*` agents, only when a task explicitly asks for documentation work.
- **ADR**: `adr-writing` skill (file conventions, section skeleton, writing rules, landing checks; when a change needs one is `.claude/rules/adr.md`)
- **Backend.AI live data, field meanings, GraphQL**: `bai-agent` skill (preflight/login, the `search` -> `docs show`/`schema show`/`explain` -> `query` loop, and pointing the user at the `webui_url` the query result already carries). It ships with the CLI (`packages/backend.ai-agent-cli/skill/`), not as a repository skill: install it per user with `pnpm run bai-agent init --skill --no-login`. Its workflow contract is the generated `BAI-AGENT` block at the bottom of this file.
- **Relay mutations**: `relay-mutation-store-updates` skill (when a mutation can skip the refetch — update mutations must return their changed fields so Relay patches the normalized store; refetch only when list membership changes)
- **Changing ui-common, or moving its pin**: `ui-common-change` skill (ui-common edited in its own worktree through a subagent, its PR's `pr-<N>` preview pinned with `pnpm run ui-common:pin`, verified in the webui PR, repinned to the canary after it merges; a stable webui tag pins a plain `X.Y.Z` ui-common release, checked by `create-release`; never edit the catalog pins by hand)
- **WebUI theme from a brand**: `theme-builder` skill (brand extraction from a URL / hex colours, the v2 appearance document field map, contrast-checked light/dark seeds, schema validation, and the dev-server / Branding-page preview steps)

Component-authoring patterns (Relay tables, selects, modals, forms, layout) have no
dedicated skills: read `react.instructions.md` for the project deltas, then copy the
nearest existing sibling component.

### Terminology Precedence

When terms disagree, precedence is: (1) the live UI i18n label in `resources/i18n/{lang}.json`, (2) `terminology.json`, (3) `DOCUMENTATION-STYLE-GUIDE.md`. The higher-precedence source wins; fix the lower one to match (or open an FR to change the label). See `packages/backend.ai-webui-docs/TERMINOLOGY.md` for the term owner, new-term gate, and the atomic rename/deprecation checklist.

### Instruction Files (read before editing matching files)

`.github/instructions/` holds the project's deltas per area. How a file reaches an agent depends on the agent:

- **GitHub Copilot** applies a file to the paths in its `applyTo` front matter.
- **Claude Code** does not read `applyTo`. The path-scoped rule `.claude/rules/instruction-files.md` loads when a matching file is opened and tells the session to read the instruction file.
- **Any other agent** reads the file for the paths below before editing them.

- `react.instructions.md` → `react/**/*.tsx,react/**/*.ts,packages/backend.ai-ui/src/**/*.tsx,packages/backend.ai-ui/src/**/*.ts`
- `storybook.instructions.md` → `packages/backend.ai-ui/**/*.stories.tsx,packages/backend.ai-ui/**/*.stories.ts`
- `i18n.instructions.md` → `resources/i18n/**/*.json,packages/backend.ai-ui/src/locale/**/*.json` (use `i18n-patterns` skill for tsx/ts context)
- `e2e.instructions.md` → `e2e/**/*.ts`
- `docs.instructions.md` → `packages/backend.ai-webui-docs/**/*.md`
- `adr.instructions.md` → `docs/adr/**/*.md,docs/ARCHITECTURE.md`

### Verification Harness

Run `bash scripts/verify.sh` from project root to check Relay, Lint, Format, and TypeScript (plus the Astryx, agent-CLI and terminology gates). Output ends with `=== ALL PASS ===` on success. Agents should use this script instead of running checks individually. Every check is a parallel lane with its own log under `node_modules/.cache/verify/`; only the TypeScript and Vitest lanes wait for the Relay lane (Vitest for react also for the search index). A warm checkout finishes in ~3s, a branch with a few changed files in ~5s, and a cold worktree or a branch that touches lint config or `package.json` (which forces the full lint) in ~15s. A lane whose result depends on a known set of files is stamped: after a pass it records a hash of those files and of the installed packages under `node_modules/.cache/verify-stamps/`, and the next run prints `>> … inputs unchanged since the last pass — skipped` instead of running it; `VERIFY_FRESH=1` ignores the stamps, and a fresh checkout and CI have none. A new lane is stamped only when every file it reads is in its path list. A passing lane prints its `>>` scope notes, so the output says whether Lint ran on changed files or fell back to the full tree. Lint (react, backend.ai-ui), Format and the Vitest lanes look only at what the branch changed relative to `main` — the same set lint-staged formats at commit — and fall back to the whole tree when there is no `main` to compare against or the lint config / dependencies changed; `VERIFY_BASE=<ref>` compares against a stack parent instead. `VERIFY_TESTS=1` adds the Vitest suites CI runs, limited to tests that import a changed file — worth running when you touched code that has tests; `VERIFY_SERIAL=1` runs the lanes one at a time. The `Lint` lane fails on an export of a `react/src` script that no other file imports: delete the `export` keyword, or the declaration when nothing uses it, and delete a module with its tests in the PR that removes its last import (ADR 0058, `.claude/rules/no-unused-exports.md`). The `Compat floor` lane is report-only: it runs `pnpm run dev-env compat` (the supported manager floor from the team dev catalog and the version gates at or below it, ADR 0011) with a 1.5 s timeout, skips when `~/.config/fw/dev-gw.json` is absent (CI), and never affects `=== ALL PASS ===`.

**The Astryx token gate is report-only in `verify.sh`**: it prints the counts and the undeclared usages but never affects `=== ALL PASS ===`, because it has pre-existing findings. The bar is **no new findings** — the list must not grow relative to `main`. After touching CSS, theme tokens, or any `var(--…)` — anywhere in the repository, `react/src` and `packages/backend.ai-ui/src` alike — run the full gate for the fix hints:

```bash
node scripts/migration-gates/astryx-token-gate.mjs --strict
```

It catches a failure mode nothing else reports: an **undeclared** `var(--name)` produces no compiler, lint or runtime error. With a fallback (`var(--radius-md, 6px)`) the literal wins forever and the token never participates in theming; without one the whole declaration is invalid at computed-value time. The declared set is not guessable — Astryx has no `--color-text-tertiary` (only the brand theme's custom vocabulary declares it), and `--color-text-error` exists only since Astryx 0.7.7 — so run the gate rather than assuming a name.

### PR Review Checklist

When reviewing PRs (especially agent-generated ones), check:

- Verification results (`scripts/verify.sh` output in PR description)
- Semantic correctness: does the code do what the issue asks? (lint/tsc passing is not enough)
- i18n keys match actual UI text and follow naming conventions
- No unintended scope creep (files changed beyond what the issue requires)
- `TODO(needs-backend)` markers are properly placed with issue references
- No hardcoded strings, magic numbers, or debug artifacts left behind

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

The UI-COMMON block above is `ui-common agents` output, generated from `react/` (StyleX mode is detected there) — **do not hand-edit it**. After every `@lablup/ui-common` / `@lablup/ui-common-cli` bump (they move together), regenerate both copies from `react/`: `pnpm exec ui-common agents --write ../AGENTS.md` and `pnpm exec ui-common agents --write AGENTS.md`. `scripts/verify.sh` fails when either is stale (`ui-common agents --check`). The PROJECT LINES right after the markers are this repository's and survive a rewrite (ADR 0009). The different markers keep `astryx init` / `astryx upgrade` from overwriting the block — do not re-add an `ASTRYX` block.

<!-- BAI-AGENT:start -->
bai-agent · 14 commands
Agent-facing CLI over this checkout: the user manual, the GraphQL schema, the i18n stores and — once logged in — the live manager.
CLI: run every command as `pnpm run bai-agent <cmd>` from the repository root (shown below as `bai-agent ...`).
The proxy runs the bundle, so build it first: `pnpm --filter backend.ai-agent-cli build`. Without the proxy, still from the repository root: `node packages/backend.ai-agent-cli/dist/cli.js <cmd>`.
Preflight, answer-or-link rules and a ready-to-run query cookbook: the `bai-agent` skill, shipped with the CLI (`packages/backend.ai-agent-cli/skill/SKILL.md`, cookbook at `packages/backend.ai-agent-cli/skill/references/query-cookbook.md`) and installed per user by `pnpm run bai-agent init --skill --no-login`.

WORKFLOW — discover, don't guess. Before answering anything about Backend.AI data:
1. `bai-agent doctor --brief` (`doctor --json` for a specific field) — run it ONCE: checkout and stored session in one pass; exit 0 means the environment is ok. Run `bai-agent whoami` only when doctor's session check is `warn` — exit 3 means log in (see RULES).
2. `bai-agent search "<english UI term>"` — START HERE: one ranked list over manual + schema + terminology. Every hit carries the `command:` that opens it.
3. `bai-agent docs show <id>` · `schema show <Type>.<field>` · `explain <Type>.<field>=<VALUE>` — the hit in full. `schema show` is what the SDL declares; `explain` is what it means to a user.
4. `bai-agent query '<document>'` — ask the manager. Validated against the checkout's SDL before any network call. Rows come back carrying `webui_path` / `webui_url` under `data.links` — hand that to the user so they can open it themselves.

OUTPUT: `--json` prints one envelope on stdout — {"apiVersion":"bai-agent/v1","type":…,"data":…}; a failure prints {"apiVersion","error","code","suggestions?","hint?"} on stderr and nothing on stdout. Text is the same data as aligned `key: value` records. `hint` is a concrete next step — a command to run, or for a refused mutation, the WebUI page to do it on — never prose.
`query` results: rows are at `data.result.<rootField>`, links at `data.links[]` (`webui_path` / `webui_url`); the same fields are also inlined on each linked row. When you post-process the envelope (jq/python), print `data.links` too — a filter that drops it drops the answer's link.
Piping through `| head` hides the exit code and truncates doctor's alignment/session checks — read the JSON `code` field or the exit status instead.
EXIT: 0 ok · 1 error (schema_mismatch, version_mismatch, repo_not_found, repo_incomplete, internal) · 2 usage · 3 auth_required · 4 mutation_refused · 5 not_found.

RULES:
- Search in the ENGLISH terms the UI shows ("Resource Group", not "scaling_group"). The index is English-only; a non-English query is normalised through the i18n stores, never translated.
- Never mix GraphQL pagination modes: `first`+`after` XOR `last`+`before` XOR `limit`+`offset`. The `*V2` connections reject a mix at runtime, and page-number paging is `limit`+`offset`. See `.claude/rules/graphql-pagination.md`.
- `schema_mismatch` is YOUR document, not the manager: the checkout's SDL rejected it locally, before any request. Fix it with `schema show <Type>`; never retry it unchanged.
- A mutation runs only with `--allow-mutation` AND a field on the allow-list (`packages/backend.ai-agent-cli/src/mutation-allowlist.ts`). Either miss exits 4 `mutation_refused` before the network. Do not route around it — extend the list in a reviewed PR, or use the WebUI.
- Destructive actions (delete, purge, terminate, revoke) are never run from here. Give the human the WebUI page from the refusal's `hint` and let them press the button.
- Exit 3 `auth_required` → `bai-agent login --endpoint <url>`; take the endpoint and the account from the `webui-connection-info` skill. The CLI never handles a password: `login` borrows the browser's session, and `--paste` covers a browser that cannot reach this machine.
- Cite what the CLI returned: `search`, `docs show` and `explain` carry a deployed-docs `url`. `explain` prints `MISSING` for a piece nothing curates — report that, never fill it in from memory.
- Empty `data.links` means the resource has no addressable page: say so, never compose a WebUI path by hand. A row carrying `webui_link_hint` is the other case — the id you selected cannot build a link; re-run selecting `row_id`. When several rows share a name, pick the link by `id`.
- Never read the session store (`~/.config/backend.ai-agent/sessions`) or reuse its session id outside `bai-agent` — the mutation gate only applies to calls that go through the CLI.
- Run `bai-agent` from wherever you already are, never `cd` first. The synced data copy holds schema, i18n and docs only — no React source, so do not grep it for `.tsx`.
- Re-run `bai-agent init --features agents` after any CLI change and re-sync this block.

COMMANDS:
  version   Print the CLI version and the detected checkout.
  manifest  Print the CLI capability manifest (commands and their flags).
  init      Set this machine up (endpoint, data sync, login, skill), or with --features print the CLAUDE.md agent block.
  doctor    Diagnose the CLI environment and the detected checkout.
  sync      Fetch the checkout data (SDL, i18n, manual) for use outside a WebUI checkout.
  search    Rank manual sections, schema entries and terminology for a query.
  docs      Search the user manual, or print one of its sections.
  schema    Search the GraphQL schema, print one type / field / enum value, or sync the SDL from a backend release.
  login     Hand this machine a WebUI session, through the browser or by pasting one.
  logout    Delete the stored session file. The manager is not contacted.
  whoami    Show the account the stored session belongs to.
  query     Run a raw GraphQL document against the manager, pre-validated against the checkout SDL.
  cookbook  Print a ready-to-run query from the skill cookbook, by entry number or root field.
  explain   Explain what a schema type, field or value means to a WebUI user, tagged by where each piece came from.
<!-- BAI-AGENT:end -->

The BAI-AGENT block above is `bai-agent init --features agents` output, generated from the CLI's own command registry (`packages/backend.ai-agent-cli/src/registry.ts`) — **do not hand-edit it**. Re-run `pnpm --filter backend.ai-agent-cli build && pnpm run bai-agent init --features agents --write` after any change to the CLI; `src/init/block.test.ts` fails when the committed block and the generator disagree. The prose outside the markers survives a re-write.
