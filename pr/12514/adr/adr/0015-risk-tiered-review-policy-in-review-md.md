# 0015 — Risk-tiered review policy in REVIEW.md

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- This repository keeps its PR review policy in one file, `REVIEW.md` at the root. Every reviewer reads this file, whether the reviewer is a person, an agent, or a bot.
- The ready gate (`fw:pr-ready-gate`) sets the [risk tier](#glossary) by matching the paths a PR changed against the `## Risk tiers` lists in `REVIEW.md`, and the tier sets the review depth and the recommended number of approvals.
- Every finding carries one tag out of Important, Nit, and Pre-existing, and the gate answers every finding.

## Context

- **Previous instructions**: The review instructions were in `.github/copilot-instructions.md`, which only Copilot read, and every PR was reviewed at the same depth.
- **Gate change**: claude-mp's `fw:pr-ready-gate` (fw 29.0.0) runs Claude Code's `/code-review` instead of Copilot, and it reads the review policy from the repository's `REVIEW.md`.
- **Source pattern**: Anthropic's [Solving code review at Anthropic](https://claude.dev/blog/solving-code-review-at-anthropic/) describes the method of setting a risk tier from the changed paths and varying the review depth per tier.

## Diagram

```mermaid
flowchart LR
  pr["The PR's list of changed paths"]
  review["REVIEW.md<br/>## Risk tiers"]
  tier["risk-tier.sh<br/>fw:pr-ready-gate"]
  cr["/code-review"]
  sec["/security-review"]
  body["fw-risk-tier block in the PR body"]
  pr -- "gh pr diff --name-only" --> tier
  review -- "High and Low glob lists" --> tier
  tier -- "effort medium, high, or xhigh" --> cr
  tier -- "only for the High tier" --> sec
  tier -- "writes tier, matched path, recommended approvals" --> body
  review -- "failures to report, tags, what not to report" --> cr
```

## Decision

### 1. The review policy lives in REVIEW.md

- **Single file**: `REVIEW.md` holds the failure types to report, the evidence rule, what not to report, the tags, and the risk tier lists. The build and component conventions stay in `AGENTS.md`.
- **Ignored paths**: The list of generated files stays identical to `.claude/rules/review-ignored-paths.md`, and a PR that changes either file changes both.

### 2. The risk tier sets the review depth

- **Classification**: If any one changed file matches a High glob, the tier is High. If every file matches a Low glob, the tier is Low. Otherwise the tier is Medium.
- **Review depth**: The table below shows the review the gate runs and the recommended number of approvals for each tier. The number of approvals is a recommendation, and branch protection sets the actual requirement.

| tier   | `/code-review` effort | `/security-review` | Recommended approvals |
| ------ | --------------------- | ------------------ | --------------------- |
| Low    | medium                | None               | 0                     |
| Medium | high                  | None               | 1                     |
| High   | xhigh                 | Runs               | 2                     |

- **Override scope**: The `### High` and `### Low` lists in `REVIEW.md` replace the gate's default lists entirely. A glob from the default lists that should stay must be written again in `REVIEW.md`.
- **Dropped defaults**: The `REVIEW.md` lists deliberately drop or narrow some of the gate's default globs. `**/auth*` was dropped because it matches unrelated files such as `AuthorIcon.tsx`. The repository-wide `*credential*`, `*purge*`, and `*delete*` were narrowed to `react/src` and the BUI `src`, because they matched manual screenshots. `**/electron*/**` was changed to the real path, `electron-app/**`. `packages/backend.ai-client/**` was narrowed to `src/**`, so the client package's docs and tests fall to Low.
- **Filename stems**: The scope stem matches a module that works out a scope (`*scope.{ts,tsx}`, for example `useRouteScope.ts`) and the scope layouts (`*scopelayout*`), and it does not match every `Scoped*` select. Logout, sign-out, password, and TOTP files have stems of their own (`*logout*`, `*signout*`, `*password*`, `*totp*`), and the token stems are `*accesstoken*`, `*proxytoken*`, and `*deploymenttoken*`, because `*token*` alone matches every `BAI*Token` chip. The e2e globs match the sign-in helpers (`utils/*login*`, `auth.setup*`), and the login specs are Low like other tests.
- **Decision records**: The ADRs and `docs/ARCHITECTURE.md` are on neither list. `.claude/rules/adr.md` puts an ADR in the same PR as its code, so that PR takes the tier of its code, and a PR that changes only ADRs is Medium. The Low list names the Markdown it covers by location (`*.md` at the root, and `**/*.md` under `changes`, `packages`, `react`, and `resources`) so that it does not match `docs/**`. The ADR viewer, `docs/index.html`, is on the High list, because it renders Markdown as HTML on the published preview.

### 3. Every finding carries a tag and gets an answer

- **Tags**: Important covers wrong behavior, permission leaks, contract violations, and violations of documented rules. Nit covers anything else on lines the PR changed, with at most 3 per review. Pre-existing covers defects on lines the PR did not change, and the reviewer does not ask for them to be fixed in this PR.
- **Every finding answered**: The gate takes the PR out of draft only after it has answered each finding by fixing it, handing it to a person's judgment, or giving the reason it does not apply.

## Rejected alternatives

- **Keep Copilot instructions**: This alternative keeps `.github/copilot-instructions.md`. Its advantage is that the setup already exists. It is rejected because the gate no longer calls Copilot, and other reviewers do not read that file.
- **One depth for every PR**: This alternative reviews every PR at the same effort with no tiers. Its advantage is a simple rule. It is rejected because a PR that only changes docs and a PR that changes authentication or configuration would be reviewed at the same cost and the same depth.

## Consequences

- **Steering files are High**: `REVIEW.md`, `AGENTS.md`, `CLAUDE.md`, `.claude/**`, `.github/**`, the verification harness, and the lint, build, and test configuration are High even though some are Markdown. High takes precedence over Low.
- **Measured split**: Over the last 200 first-parent commits on `main` (2026-12-02 to 2026-12-22), the lists rated 85 High, 58 Medium, and 57 Low. Before the filename stems were tightened and `docs/adr/**` and `docs/ARCHITECTURE.md` left the High list, the same commits rated 90 High, 53 Medium, and 57 Low.
- **Stem limit**: The other stems (`*login*`, `*keypair*`, `*role*`, `*delete*`, `*terminate*`, and the rest) match by name alone, and a glob cannot exclude a path. A test, a generated file, or an unrelated file whose name carries one of them (`LoginView.test.tsx`, `KeypairResourcePolicySelect.tsx`, `resolveRoleTheme.ts`) is High.
- **Path-based limit**: The tier looks only at paths, so a PR that changes risky code in a path not on the High list is reviewed as Medium. The Medium tier reviewer checks the security items in `REVIEW.md` directly.
- **Plugin dependency**: A gate that ships `skills/pr-ready-gate/scripts/risk-tier.sh` runs this policy; that started at fw 29.0.0, and fw has since moved to calendar versions (26.11.x), so a session checks for the script, not the version number. A gate without it does not read `REVIEW.md`.

## Sources

- GitHub: #10640, #10641, #12100. Implementation: lablup/claude-mp#169 (`plugins/fw/skills/pr-ready-gate/`, `scripts/risk-tier.sh`).
- Source of the method: https://claude.dev/blog/solving-code-review-at-anthropic/
- Decision date: 2026-10-27.
- Related: `.claude/rules/review-ignored-paths.md`, `.claude/rules/adr.md`. No neighbouring ADR exists.

## Glossary

| Term      | Meaning                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| risk tier | A risk tier is the High, Medium, or Low grade that the paths a PR changed decide. The ready gate uses this grade to set the review effort, whether a security review runs, and the recommended number of approvals. |
