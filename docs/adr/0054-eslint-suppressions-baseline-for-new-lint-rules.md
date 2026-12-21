# 0054 — ESLint suppressions baseline for new lint rules

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The PR that turns on a lint rule which existing code already violates turns it on as `error` and records a [baseline](#glossary). `react/eslint-suppressions.json` and `packages/backend.ai-ui/eslint-suppressions.json` hold, per file and rule, how many violations the file had. ESLint passes a file while its violations of a rule stay within that count.
- The baseline only shrinks: a PR adds no violation of a rule that the baseline already holds, so a rule's total across files stays the same or goes down, and a rule enters the baseline only in the PR that turns it on. `.claude/rules/eslint-bulk-suppressions.md` states this, and the PR author and the reviewer check it in the `eslint-suppressions.json` diff.
- `lint:prune` removes fixed violations and deleted files from the baseline. `lint:ci` and `lint:files` fail a run that leaves a fixed violation recorded; the `lint` script that lint-staged runs does not.

## Context

- **Rules without a check**: CLAUDE.md, `.github/instructions/react.instructions.md` and `.claude/rules/` state rules that no lint rule checks, such as the `'use memo'` directive and the ban on new `useMemo`. The structural review of epic #11852 counted from about twenty to about three hundred existing violations per rule (#11945 to #11950).
- **No warning stage**: Every package lints with `--max-warnings=0`. A rule turned on as `warn` therefore fails at its first warning, and a rule turned on as `error` fails on every existing violation.
- **Per-site disables**: ADR 0051 kept its 32 existing violations with one `eslint-disable` comment each. A rule with hundreds of violations would add hundreds of such comments to source files.
- **ESLint bulk suppressions**: ESLint 9.24 added [bulk suppressions](#glossary). The workspace pins ESLint `^10.16.0` in the `pnpm-workspace.yaml` catalog.

## Diagram

```mermaid
flowchart LR
  scripts["lint:suppress and lint:prune"] -- "current counts" --> baseline["eslint-suppressions.json<br/>in the package directory"]
  src["Source files"] -- "violations per file and rule" --> eslint["ESLint run in the package directory<br/>lint, lint:ci, lint:files, lint-staged"]
  baseline -- "allowed count per file and rule" --> eslint
  eslint -- "a file over its count: exit 1<br/>a file under its count: exit 2" --> lintResult["Lint result"]
```

## Decision

### 1. Baseline files

| Item     | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Files    | `react/eslint-suppressions.json` and `packages/backend.ai-ui/eslint-suppressions.json`, committed. An empty baseline is `{}`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Location | ESLint reads `eslint-suppressions.json` from its working directory. Every lint entry point runs ESLint in the package directory: the `lint`, `lint:ci` and `lint:files` scripts, the two lint-staged commands (`pnpm run --prefix ./react lint`, `pnpm run --prefix ./packages/backend.ai-ui lint`), the Lint lane of `scripts/verify.sh`, and the lint jobs of `vitest-react.yml` and `vitest-backend-ai-ui.yml`. None of them passes a flag for it.                                                                                                                                                                                                                                                                                                      |
| Shape    | A file path relative to the package directory, then a rule id, then `{ "count": N }` with `N` an integer of at least 1. `lint:suppress` and `lint:prune` write the file.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Matching | ESLint compares, per file and rule, the violations of a run with the recorded count. At or under the count, ESLint hides all of them. Over the count, ESLint reports every violation of that rule in that file.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Severity | ESLint records and hides only `error` violations, so a rule with a baseline stays `error`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Packages | Only `react/` and `packages/backend.ai-ui/` keep a baseline. A rule added to `packages/eslint-config-bai` reaches every package that extends it, so violations in a package without a baseline (`backend.ai-review-overlay`, `backend.ai-client`, `backend.ai-agent-cli`) are fixed in the same PR, or the rule is wired only into the react and BUI configs.                                                                                                                                                                                                                                                                                                                                                                                              |
| Rule id  | ESLint counts per rule id, so a restriction with a baseline has a rule id of its own. In this repository the core rules `no-restricted-syntax` and `no-restricted-imports` carry several unrelated restrictions each, so neither gets a baseline entry: a restriction on them that needs a baseline gets its own id, for example a custom rule in `packages/eslint-config-bai`. A rule whose id carries one restriction may hold entries, whatever its name. `@eslint-community/eslint-comments/no-restricted-disable` set to `react-hooks/exhaustive-deps` is one: the disable comment that names no rule, which it also reports, is an error under `@eslint-community/eslint-comments/no-unlimited-disable` with no baseline, so a count cannot hide it. |

### 2. Adding a rule with its baseline

1. The author turns the rule on as `error` in `react/eslint.config.js` or `packages/backend.ai-ui/eslint.config.js`.
2. The author runs `pnpm --prefix react run lint:suppress <rule-id>` or `pnpm --prefix packages/backend.ai-ui run lint:suppress <rule-id>`, once per rule. ESLint records the rule's current violations in the package's baseline.
3. The author commits the config change and the baseline in the same PR.

### 3. Shrinking the baseline

- **Prune command**: `pnpm --prefix <package> run lint:prune` lints the package, lowers each entry to the file's current count, deletes the entries that reach zero, and deletes the entries of files that no longer exist.
- **Unpruned entry**: A `lint:ci` or `lint:files` run that finds a file under its recorded count exits 2 with "There are suppressions left that do not occur anymore", even when the run also found new violations.
- **lint-staged exception**: The `lint` script, which lint-staged runs over the whole package, passes `--pass-on-unpruned-suppressions`. A count left too high on `main` therefore does not stop every commit; the `lint:ci` job in CI fails until someone runs `lint:prune`.
- **Files not linted**: ESLint compares counts only for the files a run lints. The verify.sh Lint lane lints the changed files, so a recorded fixed violation in another file shows up in the full `lint:ci` run of CI.
- **Deleted file**: ESLint never lints a deleted file, so only `lint:prune` removes its entry. The PR that deletes the file runs `lint:prune`.

### 4. Growth of the baseline

| Item            | Value                                                                                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing rule   | A PR adds no violation of a rule that the baseline on `main` already holds: the author fixes a new violation and does not record it. The rule's total across the files of a baseline therefore stays the same or goes down. |
| Moved violation | A violation that moves to another file keeps the rule's total. The author reruns `lint:suppress <rule-id>` and then `lint:prune`, which records the violation under the new file and drops the old entry.                   |
| New rule        | A rule that the baseline on `main` does not hold is recorded only by the PR that turns it on in `<package>/eslint.config.js` or `packages/eslint-config-bai/`.                                                              |
| Check           | The PR author and the reviewer read the diff of `eslint-suppressions.json` against `main`. No script, `verify.sh` lane or CI step compares the two.                                                                         |

## Rejected alternatives

- **Per-site disable comments as in ADR 0051**: they need no new tooling. Rejected, because a rule such as `'use memo'` would add about three hundred comments, and each comment stays in the source until someone edits that line.
- **Warning first, error later**: the rule would be visible without failing. Rejected, because `--max-warnings=0` turns a warning into a failure, and relaxing it for one rule lets every other rule's warnings through.
- **Baselines for the shared `no-restricted-*` rules**: a new restriction could join an existing selector list. Rejected, because a count on a shared id hides the violations of every restriction on that id in that file, and a second restriction on the id could never be introduced.
- **Fix every violation before turning a rule on**: no baseline file would be needed. Rejected, because the rule stays unchecked while the fixes land over many PRs, and new violations keep arriving meanwhile.
- **A script that fails `verify.sh` and CI on growth**: a script comparing each rule's total with the base branch would catch growth without a reviewer. Rejected, because the written rule and the review of the baseline diff are tried first; the script is added if PRs are seen to grow a baseline.

## Consequences

- **New violations**: From the PR that adds a rule with its baseline, a new violation of that rule fails lint-staged, `verify.sh` and CI.
- **Trade between files**: A PR that adds a violation in one file while fixing one of the same rule in another keeps the rule's total, so the total does not show the new violation. The reviewer reads the per-file counts in the diff.
- **Stale count on main**: Two PRs that each prune the same entry by one merge as an identical change and leave a count above the file's violations. Until someone runs `lint:prune` on `main`, that file can gain a violation without an error, and the `lint:ci` job of every PR fails.
- **Growth without a failure**: `lint:suppress <rule-id>` writes the current count of every file with that rule's violations, so a rerun also records a new violation in an unrelated file. Only the `eslint-suppressions.json` diff shows it, because nothing fails a PR that raises a rule's total.
- **Merge block through ci-gate**: `ci-gate`, the one required check on `main`, fails when any `pull_request` workflow on the head commit failed. A `lint:ci` run that fails in `vitest-react.yml` or `vitest-backend-ai-ui.yml` therefore blocks the merge.

## Sources

- #11944 — the issue that adds the baselines.
- #11852 — the structural review that listed the rules (#11945 to #11950 add them).
- [ESLint bulk suppressions](https://eslint.org/docs/latest/use/suppressions) — the upstream feature.
- `.claude/rules/eslint-bulk-suppressions.md` — the working procedure.
- Decided 2026-12-16.

Related: [ADR 0051](0051-suspense-boundary-placed-by-the-caller.md) (per-site disables for the existing violations of one restriction).

## Glossary

| Term              | Meaning                                                                                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| baseline          | A package's `eslint-suppressions.json`: the number of `error` violations each file has for each rule, which ESLint compares with each lint run.                                                                                        |
| bulk suppressions | The ESLint feature that records existing violations in a file (`--suppress-rule`, `--suppress-all`), hides them on later runs while a file stays within its count, and lowers or removes the recorded counts (`--prune-suppressions`). |
