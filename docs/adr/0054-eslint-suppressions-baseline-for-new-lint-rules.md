# 0054 — ESLint suppressions baseline for new lint rules

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The PR that turns on a lint rule which existing code already violates turns it on as `error` and records a [baseline](#glossary). `react/eslint-suppressions.json` and `packages/backend.ai-ui/eslint-suppressions.json` hold, per file and rule, how many violations the file had. ESLint passes a file while its violations of a rule stay within that count.
- The baseline only shrinks. `scripts/check-eslint-suppressions.mjs` fails `scripts/verify.sh` and CI when a rule that the base branch's baseline already holds grows in total, when a new rule appears without a change to the package's ESLint config, when an entry names a shared `no-restricted-*` rule, and when an entry names a file that no longer exists.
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
  baseBaseline["Baseline on the base branch"] -- "base baseline JSON" --> gate["scripts/check-eslint-suppressions.mjs<br/>verify.sh lane, typecheck.yml step"]
  baseline -- "baseline JSON in the change" --> gate
  gate -- "a rule total grew, or a stale entry: exit 1" --> gateResult["Gate result"]
```

## Decision

### 1. Baseline files

| Item     | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Files    | `react/eslint-suppressions.json` and `packages/backend.ai-ui/eslint-suppressions.json`, committed. An empty baseline is `{}`.                                                                                                                                                                                                                                                                                                                         |
| Location | ESLint reads `eslint-suppressions.json` from its working directory. Every lint entry point runs ESLint in the package directory: the `lint`, `lint:ci` and `lint:files` scripts, the two lint-staged commands (`pnpm run --prefix ./react lint`, `pnpm run --prefix ./packages/backend.ai-ui lint`), the Lint lane of `scripts/verify.sh`, and the lint jobs of `vitest-react.yml` and `vitest-backend-ai-ui.yml`. None of them passes a flag for it. |
| Shape    | A file path relative to the package directory, then a rule id, then `{ "count": N }` with `N` an integer of at least 1. `lint:suppress` and `lint:prune` write the file.                                                                                                                                                                                                                                                                              |
| Matching | ESLint compares, per file and rule, the violations of a run with the recorded count. At or under the count, ESLint hides all of them. Over the count, ESLint reports every violation of that rule in that file.                                                                                                                                                                                                                                       |
| Severity | ESLint records and hides only `error` violations, so a rule with a baseline stays `error`.                                                                                                                                                                                                                                                                                                                                                            |
| Packages | Only `react/` and `packages/backend.ai-ui/` keep a baseline. A rule added to `packages/eslint-config-bai` reaches every package that extends it, so violations in a package without a baseline (`backend.ai-review-overlay`, `backend.ai-client`, `backend.ai-agent-cli`) are fixed in the same PR, or the rule is wired only into the react and BUI configs.                                                                                         |
| Rule id  | ESLint counts per rule id, so a restriction with a baseline has a rule id of its own. In this repository the core rules `no-restricted-syntax` and `no-restricted-imports` carry several unrelated restrictions each, and the gate rejects an entry for any `no-restricted-*` rule. A restriction that needs a baseline gets its own id, for example a custom rule in `packages/eslint-config-bai`.                                                   |

### 2. Adding a rule with its baseline

1. The author turns the rule on as `error` in `react/eslint.config.js` or `packages/backend.ai-ui/eslint.config.js`.
2. The author runs `pnpm --prefix react run lint:suppress <rule-id>` or `pnpm --prefix packages/backend.ai-ui run lint:suppress <rule-id>`, once per rule. ESLint records the rule's current violations in the package's baseline.
3. The author commits the config change and the baseline in the same PR. The gate prints the rule as introduced with its count.

### 3. Shrinking the baseline

- **Prune command**: `pnpm --prefix <package> run lint:prune` lints the package, lowers each entry to the file's current count, deletes the entries that reach zero, and deletes the entries of files that no longer exist.
- **Unpruned entry**: A `lint:ci` or `lint:files` run that finds a file under its recorded count exits 2 with "There are suppressions left that do not occur anymore", even when the run also found new violations.
- **lint-staged exception**: The `lint` script, which lint-staged runs over the whole package, passes `--pass-on-unpruned-suppressions`. A count left too high on `main` therefore does not stop every commit; the `lint:ci` job in CI fails until someone runs `lint:prune`.
- **Files not linted**: ESLint compares counts only for the files a run lints. The verify.sh Lint lane lints the changed files, so a recorded fixed violation in another file shows up in the full `lint:ci` run of CI.
- **Deleted file**: ESLint never lints a deleted file, so only `lint:prune` removes its entry. The gate fails until the entry is gone.

### 4. The growth gate

| Item           | Value                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Script         | `scripts/check-eslint-suppressions.mjs [--base <ref>]`, which reads each package's baseline in the working tree and `git show <ref>:<package>/eslint-suppressions.json`                                                                                                                                                                                                                                                                          |
| verify.sh      | the `ESLint suppressions` lane, with the merge-base with `main` (or `VERIFY_BASE`) as the base                                                                                                                                                                                                                                                                                                                                                   |
| CI             | the last step of `typecheck.yml`, with `github.event.pull_request.base.sha` as the base. The pull-request checkout is the merge commit, so the comparison covers only what the PR adds. A push to `main` runs without a base.                                                                                                                                                                                                                    |
| Fails          | a rule that has entries in the base baseline has a larger total across files; a rule with no entries in the base baseline appears while neither `<package>/eslint.config.js` nor `packages/eslint-config-bai/` changed since the base; an entry names a `no-restricted-*` rule; an entry names a file that does not exist; the baseline in the change is not valid JSON of the shape in Decision 1; the base ref is not a commit in the checkout |
| Passes         | a rule's total stays the same or shrinks, including a violation that moves to another file; a rule with no entries in the base baseline when the change also edits `<package>/eslint.config.js` or `packages/eslint-config-bai/`, which the gate prints as introduced                                                                                                                                                                            |
| Without a base | only the shape and the stale-entry checks run                                                                                                                                                                                                                                                                                                                                                                                                    |

## Rejected alternatives

- **Per-site disable comments as in ADR 0051**: they need no new tooling. Rejected, because a rule such as `'use memo'` would add about three hundred comments, and each comment stays in the source until someone edits that line.
- **Warning first, error later**: the rule would be visible without failing. Rejected, because `--max-warnings=0` turns a warning into a failure, and relaxing it for one rule lets every other rule's warnings through.
- **Growth checked per file**: the gate would also catch a violation added in one file while one is fixed in another. Rejected, because renaming a file or splitting a large component moves its entry, and the gate would fail although no violation was added.
- **Baselines for the shared `no-restricted-*` rules**: a new restriction could join an existing selector list. Rejected, because a count on a shared id hides the violations of every restriction on that id in that file, and a second restriction on the id could never be introduced.
- **Fix every violation before turning a rule on**: no baseline file would be needed. Rejected, because the rule stays unchecked while the fixes land over many PRs, and new violations keep arriving meanwhile.

## Consequences

- **New violations**: From the PR that adds a rule with its baseline, a new violation of that rule fails lint-staged, `verify.sh` and CI.
- **Trade between files**: A PR can add a violation in one file while fixing one of the same rule in another. The rule's total holds, so the gate passes, and nothing but review checks it.
- **Emptied rule**: When a rule's baseline reaches zero, the gate treats new entries for it as an introduction, and nothing but review checks such a PR when it also edits the ESLint config.
- **Config edit as the signal**: The gate checks that the package's ESLint config changed, not that the change turned the introduced rule on. A PR that edits the config for another reason can introduce a baseline for a rule that was already enforced, and nothing but review checks it.
- **Stale count on main**: Two PRs that each prune the same entry by one merge as an identical change and leave a count above the file's violations. Until someone runs `lint:prune` on `main`, that file can gain a violation without an error, and the `lint:ci` job of every PR fails.
- **Moved violation**: When code with a suppressed violation moves to a file with no entry, ESLint fails on the new file. The author reruns `lint:suppress <rule-id>` and then `lint:prune`.
- **Rerun records everything**: `lint:suppress <rule-id>` writes the current count of every file with that rule's violations, so it also records a new violation in an unrelated file. The gate's total check is what fails such a run.
- **Merge block through ci-gate**: `ci-gate`, the one required check on `main`, fails when any `pull_request` workflow on the head commit failed. A failing gate step in `typecheck.yml` and a `lint:ci` run that exits 2 in `vitest-react.yml` or `vitest-backend-ai-ui.yml` therefore block the merge.

## Sources

- #11944 — the issue that adds the baselines and the gate.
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
