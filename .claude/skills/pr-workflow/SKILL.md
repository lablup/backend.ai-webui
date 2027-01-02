---
name: pr-workflow
description: >
  Issue, branch and pull request rules of this repository. Read before creating
  an issue, a branch or a PR, before editing a PR or marking it ready, and before
  reviewing one. Covers title, body and branch formats, gh stack, e2e-flow, the
  dev server and walkthrough, and the draft to ready gate.
---

# PR Workflow

## Additional Workflow Description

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

## PR Review Checklist

When reviewing PRs (especially agent-generated ones), check:

- Verification results (`scripts/verify.sh` output in PR description)
- Semantic correctness: does the code do what the issue asks? (lint/tsc passing is not enough)
- i18n keys match actual UI text and follow naming conventions
- No unintended scope creep (files changed beyond what the issue requires)
- `TODO(needs-backend)` markers are properly placed with issue references
- No hardcoded strings, magic numbers, or debug artifacts left behind
