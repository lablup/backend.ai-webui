---
description: A lint rule existing code violates lands as error with a baseline in eslint-suppressions.json, and the baseline only shrinks
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
  - "**/eslint.config.js"
  - "**/eslint-suppressions.json"
  - "packages/eslint-config-bai/**"
---

# ESLint Bulk Suppressions Baseline

**A lint rule that existing code already violates is turned on as `error` with a
baseline, and the baseline only shrinks.** The baseline is the package's
`eslint-suppressions.json` (`react/`, `packages/backend.ai-ui/`): ESLint skips
the violations it records and fails on any new one. The decision is ADR 0054
(`docs/adr/0054-eslint-suppressions-baseline-for-new-lint-rules.md`).

## Why

Lint runs with `--max-warnings=0`, so a rule cannot start as `warn`, and as
`error` it fails on every existing violation. One `eslint-disable` comment per
site does not scale to a rule with hundreds of sites. The baseline lets the
rule hold for new code from the day it lands while the old sites are fixed
over time.

## Rules

1. **Add a rule with its baseline in one PR.** Turn the rule on as `error` in
   the package's `eslint.config.js`, then record its current violations:

   ```bash
   pnpm --prefix react run lint:suppress <rule-id>
   pnpm --prefix packages/backend.ai-ui run lint:suppress <rule-id>
   ```

   `--suppress-rule` takes one rule, so run it once per rule. Commit the
   config change and `eslint-suppressions.json` together.

2. **Never grow the baseline for a rule it already holds.** In every PR a
   rule's total across files stays the same or goes down. Fix a new violation
   instead of recording it, and do not rerun `lint:suppress` to make a new
   violation pass. No script checks this, so read the diff against `main`
   before you commit a change to `eslint-suppressions.json`:

   ```bash
   git diff main -- react/eslint-suppressions.json packages/backend.ai-ui/eslint-suppressions.json
   ```

   A rule whose counts add up to more than on `main` has a new violation to
   fix. So does a file whose count went up without code moving into it, even
   when another file's count went down by as much.
3. **Prune after fixing.** When a linted file has fewer violations than its
   entry, `lint:ci` and `lint:files` exit 2 ("There are suppressions left that
   do not occur anymore"), even if the run also found new violations. The
   `lint` script that lint-staged runs lets the commit through, so prune before
   you push. Run:

   ```bash
   pnpm --prefix react run lint:prune
   pnpm --prefix packages/backend.ai-ui run lint:prune
   ```

4. **Prune after deleting a file.** ESLint never lints a deleted file, so
   only `lint:prune` removes its entry. Run it in the PR that deletes the
   file.
5. **Moving code keeps the count.** When a suppressed violation moves to a
   file with no entry, rerun `lint:suppress <rule-id>`, then `lint:prune` to
   drop the old file's entry. The rule's total stays the same, which rule 2
   allows. `lint:suppress` rewrites the count of every file with that rule's
   violations, so it also records a new violation elsewhere: when the total
   grew, fix that violation and rerun instead of committing the count.
6. **Do not edit the file by hand.** `lint:suppress` and `lint:prune` write
   it.
7. **A restriction with a baseline has its own rule id.** ESLint counts per
   rule id, and `no-restricted-syntax` / `no-restricted-imports` carry many
   unrelated restrictions, so a count on them would hide violations of the
   others. Do not record an entry for any `no-restricted-*` rule; give the
   restriction its own rule (for example a custom rule in
   `packages/eslint-config-bai`).
8. **A rule enters the baseline only when it is turned on.** Record a rule the
   baseline did not hold only in the PR that turns it on in
   `<package>/eslint.config.js` or `packages/eslint-config-bai/`. Do not
   record a rule that is already enforced.
9. **A stale count on `main` blocks every PR's `lint:ci`.** Run `lint:prune` on
   `main` and land the result.
10. **Do not add an `eslint-disable` comment** to get past a rule that has a
    baseline. Fix the violation first. The one exception is a last resort that
    the rule's own document allows (for example rule 6 of
    `react-compiler-memoization.md`): one `eslint-disable-next-line` that names
    the rule and gives the reason after `--`.
11. **A rule in `packages/eslint-config-bai` reaches every package that extends
    it.** Only `react/` and `packages/backend.ai-ui/` have a baseline; fix the
    violations in the other packages in the same PR, or wire the rule only into
    the react and BUI configs.

## Verification

- `bash scripts/verify.sh` passes, including the `Lint` lane.
- The diff of `eslint-suppressions.json` against `main` raises no total of a
  rule the baseline already held.
- A PR that adds a rule shows the config change and the baseline together.

## Related

- ADR 0054 — the decision.
- [ESLint bulk suppressions](https://eslint.org/docs/latest/use/suppressions) — the upstream feature.
