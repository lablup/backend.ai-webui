# No Unused Modules in react/src

**Every script and stylesheet under `react/src` is reached by imports from
`react/src/index.tsx`. An import in a test does not count.** A module that
only its own test imports is unused: the app never loads it. The check is
`scripts/check-unused-modules.mjs`, the `Unused modules` lane of
`scripts/verify.sh`. The decision is ADR 0055
(`docs/adr/0055-unused-module-check-for-react-src.md`).

## Why

`tsc`, ESLint and Vitest all pass with an unused module in the tree, so
nothing reported them. #11941 deleted 29 of them, about 4,100 lines; six had
a unit test as their only importer, so each of them was compiled and tested
while the app never loaded it.

## Rules

1. **Delete a module in the PR that removes its last import.** Delete the
   tests that import only it too, then run `pnpm run relay`: it removes the
   Relay artifacts of the `graphql` tags that went with the module.
2. **One run reports the whole chain.** A module that only an unused module
   imports is reported with it, because the check follows imports from the
   entry point instead of counting importers. Delete both.
3. **Add a module in the PR that first imports it.** A module nothing imports
   yet fails the check.
4. **Do not import a module only to make the check pass.** Import it where it
   is used, or delete it.
5. **Put a helper only tests import under `__tests__/` or
   `__fixtures__/`.** The check does not report files there, nor
   `*.test.*`, `*.stories.*`, `*.d.ts`, `__generated__/` and
   `react/src/generated/`. An import written in a test-only file does not
   count; the imports of `e2e/` and `e2e-agent/` do.
6. **The allowlist is for files loaded without an import**, such as a build
   input a CLI reads by path. Add `{ "path", "reason" }` to
   `scripts/unused-modules.allowlist.json`, and say in `reason` what loads the
   file. The check follows the imports of a listed file, so what it imports
   needs no entry. A module that is only unused does not go there.
7. **Remove an allowlist entry when it stops being needed.** The check fails
   on an entry with no reason, an entry whose file is gone, and an entry whose
   file it would not report anyway (reached by imports, or not a checked
   module).
8. **A module loaded by `import()` with a path computed at run time needs an
   allowlist entry.** The check follows `import()` only when its argument is
   a string literal.

## Unused exports

An export that no other file imports is a lint error:
`import-x/no-unused-modules` in `react/eslint.config.js` (ADR 0058,
`docs/adr/0058-unused-export-lint-rule-for-react-src.md`).

1. **Export a name in the PR that first imports it from another file.** A
   name only its own file uses is not exported: delete the `export` keyword.
2. **Delete a declaration nothing uses**, in the PR that removes its last
   import. Lint may not report it in that PR, because the Lint lane and CI
   lint the files that changed; it reports when the exporting file is next
   linted.
3. **A test's import counts for an export**, unlike for a module: an export
   that a unit test imports passes the rule.
4. **The existing violations are in `react/eslint-suppressions.json`.** That
   baseline only shrinks (`eslint-bulk-suppressions.md`): fix a new violation,
   do not record it and do not add an `eslint-disable` comment.
5. **A file whose exports something reads without an import** (an entry
   file, a build input) goes in the `ignores` of the rule's block in
   `react/eslint.config.js`, not in the baseline.

## How to fix a failure

```bash
node scripts/check-unused-modules.mjs
#   unused: react/src/hooks/useFoo.tsx  (only imported by react/src/hooks/useFoo.test.tsx)
```

- The module is not part of the app: delete it and the tests that import only
  it (the report names the tests that import it), run `pnpm run relay`, run
  the check again.
- The module should be part of the app: import it where it is used.
- Something loads the file without an import: add it to the allowlist with
  the reason.

## Verification

- `node scripts/check-unused-modules.mjs` prints `unused modules: none`.
- `bash scripts/verify.sh` passes, including the `Unused modules` lane.
- A deletion PR shows the deleted `__generated__` files of the module's
  `graphql` tags (`review-ignored-paths.md`, rule 3).

## Related

- ADR 0055 — the decision: what is checked, which imports count, the
  allowlist.
- ADR 0058 — the lint rule for an export nothing imports, and its baseline.
- `scripts/check-unused-modules.mjs` — the check; its `CONFIG` block names the
  entry point and the outside importers (`e2e/`, `e2e-agent/`).
- `scripts/unused-modules.allowlist.json` — the allowlist.
