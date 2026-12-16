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
   config change and `eslint-suppressions.json` together. The
   `ESLint suppressions` lane prints the rule as introduced with its count.

2. **Never grow the baseline for a rule it already holds.** Fix a new
   violation instead of suppressing it. `scripts/check-eslint-suppressions.mjs`
   fails `verify.sh` and CI when a rule's total count grows.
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
   only `lint:prune` removes its entry; the gate fails until it is gone.
5. **Moving code keeps the count.** When a suppressed violation moves to a
   file with no entry, rerun `lint:suppress <rule-id>`, then `lint:prune` to
   drop the old file's entry. The rule's total stays the same, so the gate
   passes. `lint:suppress` rewrites the count of every file with that rule's
   violations, so it also records a new violation elsewhere; the gate then
   fails on the grown total.
6. **Do not edit the file by hand.** `lint:suppress` and `lint:prune` write
   it.
7. **A restriction with a baseline has its own rule id.** ESLint counts per
   rule id, and `no-restricted-syntax` / `no-restricted-imports` carry many
   unrelated restrictions, so a count on them would hide violations of the
   others. The gate rejects entries for any `no-restricted-*` rule; give the
   restriction its own rule (for example a custom rule in
   `packages/eslint-config-bai`).
8. **Change the config in the same PR.** The gate fails a newly introduced
   rule unless the PR also changes `<package>/eslint.config.js` or
   `packages/eslint-config-bai/`.
9. **A stale count on `main` blocks every PR's `lint:ci`.** Run `lint:prune` on
   `main` and land the result.
10. **Do not add an `eslint-disable` comment** to get past a rule that has a
    baseline.
11. **A rule in `packages/eslint-config-bai` reaches every package that extends
    it.** Only `react/` and `packages/backend.ai-ui/` have a baseline; fix the
    violations in the other packages in the same PR, or wire the rule only into
    the react and BUI configs.

## Verification

- `bash scripts/verify.sh` passes, including the `Lint` and
  `ESLint suppressions` lanes.
- A PR that adds a rule shows the config change and the baseline together,
  and the lane's `introduces <rule-id>: <count>` line matches the baseline.

## Related

- ADR 0054 — the decision, the gate's pass and fail conditions.
- `scripts/check-eslint-suppressions.mjs` — the growth gate.
- [ESLint bulk suppressions](https://eslint.org/docs/latest/use/suppressions) — the upstream feature.
