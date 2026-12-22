---
description: An export under react/src that no other file imports is a lint error; delete it or the export keyword
paths:
  - "react/**/*.{tsx,ts}"
  - "react/eslint.config.js"
  - "react/eslint-suppressions.json"
---

# No Unused Exports in react/src

**An export of a script under `react/src` that no other file imports is a lint
error.** The rule is `import-x/no-unused-modules` in `react/eslint.config.js`.
The decision is ADR 0058
(`docs/adr/0058-unused-export-lint-rule-for-react-src.md`).

## Why

`tsc` and ESLint passed with exports nothing imported, and with whole modules
nothing imported. #11941 deleted 29 such modules, about 4,100 lines, and the
rule found 496 more exports in modules that are in use.

## Rules

1. **Export a name in the PR that first imports it from another file.** A
   name only its own file uses is not exported: delete the `export` keyword.
2. **Delete a declaration nothing uses**, in the PR that removes its last
   import, and delete a module left with no importer. Lint may not report it
   in that PR, because the Lint lane and CI lint the files that changed; it
   reports when the exporting file is next linted.
3. **Delete a module with the tests that import only it.** A test's import
   counts as a use, so the rule does not report a module only tests import.
   Then run `pnpm run relay`: it removes the Relay artifacts of the `graphql`
   tags that went with the module.
4. **Do not import a name only to make the rule pass.** Import it where it is
   used, or delete it.
5. **The existing violations are in `react/eslint-suppressions.json`.** That
   baseline only shrinks (`eslint-bulk-suppressions.md`): fix a new violation,
   do not record it and do not add an `eslint-disable` comment.
6. **A file whose exports something reads without an import** (an entry
   file, a build input) goes in the `ignores` of the rule's block in
   `react/eslint.config.js`, not in the baseline.
7. **A tree outside `react/src` that imports from it** is added to the rule's
   `src` option, as `e2e/` and `e2e-agent/` are.

## How to fix a failure

```
src/hooks/useFoo.ts
  12:1  error  exported declaration 'fooOptions' not used within other modules  import-x/no-unused-modules
```

- The file itself uses the name: delete the `export` keyword.
- Nothing uses the name: delete the declaration and the code only it used.
- Another file should use it: import it there.
- The file had an entry in the baseline and the count went down: run
  `pnpm --prefix react run lint:prune`.

## What the rule does not report

- A module that only tests import, and a module that only an unused module
  imports. Check for both when you delete a module.
- An export of a module loaded with `import()`, `import * as` or
  `export * as`: each counts as a use of every export of that module.
- A stylesheet nothing imports.

## Verification

- `bash scripts/verify.sh` passes, including the `Lint` lane.
- The diff of `react/eslint-suppressions.json` against `main` raises no file's
  count for `import-x/no-unused-modules`.
- A PR that deletes a module shows the deleted `__generated__` files of its
  `graphql` tags (`REVIEW.md`, "What not to post", item 6).

## Related

- ADR 0058 — the decision: what is reported, which imports count, the
  baseline.
- ADR 0054 and `eslint-bulk-suppressions.md` — the baseline.
- #12055 — removes the exports recorded in the baseline.
