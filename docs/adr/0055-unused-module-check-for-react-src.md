# 0055 — Unused module check for react/src

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `react/src` held 29 modules that the app never loaded: no import led to them from the [entry point](#glossary), and for six of them the only importer was their own unit test. TypeScript, ESLint and Vitest all passed with those modules in the tree.
- `scripts/check-unused-modules.mjs` follows imports from `react/src/index.tsx` and fails when a [checked module](#glossary) under `react/src` is not [reached](#glossary). It runs as the `Unused modules` lane of `scripts/verify.sh`. No CI workflow runs it.
- An import written in a [test-only file](#glossary) of `react/src` does not count. A module that only such files import is an [unused module](#glossary), and the author deletes it together with those tests.
- `scripts/unused-modules.allowlist.json` lists, each with a reason, the files that something loads without an import.
- The check covers the files of `react/src` only. An export that nothing imports inside a reached module is reported by the lint rule of ADR 0058, and the other packages are out of scope.

## Context

- **Unused modules on `main`**: The structural review of epic #11852 found modules under `react/src` that only tests imported. #11941 deleted 29 of them, with the six tests that imported only them and the 14 Relay artifacts that `relay-compiler` had generated from their `graphql` tags.
- **Checks that pass**: `tsc --noEmit` type-checks every file that `react/tsconfig.json` includes, whether or not another file imports it. No ESLint rule in use looked at which files import a file. Vitest runs the test of an unused module, and the test passes.
- **Test-only importer**: A unit test imports a module without making the app load it, so a module with a passing test can be absent from every bundle.
- **Loads without an import**: The Relay transform in `react/vite-plugins/relay.ts` loads the artifacts under `react/src/__generated__/` for a `graphql` tag, and the `astryx theme build` CLI reads `react/src/astryx-theme/built/backendai-default.ts` by its path. No import statement shows either load.

## Diagram

```mermaid
flowchart LR
  entry["react/src/index.tsx<br/>the entry point"] -- "import, export from, import(), require()" --> reached["Reached modules"]
  outside["Code under e2e/ and e2e-agent/"] -- "import of a react/src file" --> reached
  reached -- "import, export from, import(), require(), CSS @import" --> reached
  tests["Test-only files of react/src"] -- "import that does not count" --> unreached["Checked module that is not reached"]
  unreached -- "path listed in the allowlist" --> pass["Check passes"]
  unreached -- "path not listed" --> fail["Reported as unused, exit 1"]
```

## Decision

### 1. Checked modules

The check reports a file only when it is a checked file and none of the three rows below it applies.

| Item             | Value                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tree             | `react/src`.                                                                                                                                                                          |
| Checked files    | Scripts (`.ts`, `.tsx`, `.js`, `.jsx`, and their `.mts`, `.cts`, `.mjs`, `.cjs` forms) and stylesheets (`.css`). The check reports no other file type, such as Markdown, JSON or SVG. |
| Test-only files  | Scripts named `*.test.*`, `*.spec.*` or `*.stories.*`, `setupTests.ts`, and every file under `__test__/`, `__tests__/`, `__fixtures__/`, `__mocks__/` or `__snapshots__/`.            |
| Generated output | Files under `__generated__/` and `react/src/generated/`. `relay-compiler` removes an artifact when its `graphql` tag is deleted, and ADR 0003 covers the search index.                |
| Declarations     | `*.d.ts` files.                                                                                                                                                                       |

### 2. Reached modules

- **Entry point**: `react/src/index.tsx`, which `react/index.html` loads, is reached. The `entryPoints` list in the `CONFIG` object of `scripts/check-unused-modules.mjs` names it. A second file that an HTML page or a build config loads as an entry is added to that list.
- **Followed imports**: From each reached file the check follows `import` and `export … from` declarations, type-only ones included, `import()` and `require()` calls, and `@import` in a stylesheet. Every file under `react/src` that such an import names is reached.
- **Resolution**: The check resolves a specifier with TypeScript's module resolution under `react/tsconfig.json`, after removing a Vite query suffix such as `?worker`. A relative specifier that TypeScript does not resolve, such as a stylesheet path, is taken as a file path.
- **Declaration files**: When TypeScript resolves an import to `x.d.ts`, the check also marks the file the declaration describes as reached: `x.js`, `x.jsx`, `x.mjs` or `x.cjs` for `x.d.ts`, and `x.css` for `x.css.d.ts`.
- **Outside importers**: Code under `e2e/` and `e2e-agent/`, spec files included, imports helpers from `react/src` by relative path, so the check reads those two trees and counts their imports. The `outsideImporters` list in `CONFIG` names them, and a new tree that imports from `react/src` is added to it.
- **Test-only importers**: The check does not start from a test-only file of `react/src`. An import written in one counts only when a reached module imports that file.
- **Computed specifiers**: The check follows an `import()` or `require()` call only when its argument is a string literal, so it cannot follow a specifier computed at run time. `react/src` has none; a module loaded that way goes in the allowlist.

### 3. Failing run

- **Report**: The check prints each checked module that is not reached and not in the allowlist, with the test-only files that import it, and each allowlist problem of section 4.
- **Exit code**: The check exits 1 when it printed an unused module or an allowlist problem, and 0 otherwise. `--json` prints the same result as JSON.
- **Unused module**: The author deletes the module and the tests that import only it, then runs `pnpm run relay`, which removes the Relay artifacts of the deleted `graphql` tags.
- **Module that is used**: When the module should be part of the app, the author imports it where it is used. The author does not add it to the allowlist.
- **Test helper**: The author places a helper that only tests import under `__tests__/` or `__fixtures__/`.

### 4. Allowlist

| Item              | Value                                                                                                                                                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File              | `scripts/unused-modules.allowlist.json`.                                                                                                                                                                                          |
| Shape             | `{ "allow": [{ "path": "...", "reason": "..." }] }`, with `path` relative to the repository root.                                                                                                                                 |
| Use               | A file that something loads without an import: a build input a CLI reads by path, a file a config names. The `reason` says what loads it.                                                                                         |
| Entry today       | `react/src/astryx-theme/built/backendai-default.ts`, the input of `astryx theme build`.                                                                                                                                           |
| Imports           | The check follows the imports of an allowlisted file as it follows those of a reached file, so a module that only an allowlisted file imports is reached and needs no entry of its own.                                           |
| Allowlist problem | An entry with no reason, an entry whose file does not exist, and an entry whose file the check would not report anyway: a file that imports reach, or a file that is not a checked module. The author removes or fixes the entry. |

### 5. Where the check runs

- **verify.sh**: `scripts/verify.sh` runs `node scripts/check-unused-modules.mjs` as the gate lane `Unused modules`.
- **CI**: No workflow runs the check. An unused module is in no bundle and breaks no build or test, so it does not block a merge.
- **Dependencies**: The script loads the `typescript` package that `react/` already installs and adds no dependency.
- **Tests**: `scripts/check-unused-modules.test.ts` runs the exported `findUnusedModules` function against temporary trees, in the root Vitest suite.

## Rejected alternatives

- **knip**: knip reports unused files, exports and dependencies in one tool. Rejected, because it adds a devDependency and a configuration that has to describe the Vite, Vitest and Relay setup, while this check needs only TypeScript's module resolution.
- **ESLint rule as the only check**: `import-x/no-unused-modules` (ADR 0058) reports every export of a module that no file imports, in the editor and in the lint job. Rejected as a replacement for this check, because the rule counts a test's import as a use, it counts importers per export, so it does not report a module that only another unused module imports, it does not read stylesheets, and a lint run that lints changed files skips the file that became unused.
- **Importer count per file**: A script that counts how many files import each module is shorter. Rejected, because a module that only an unused module imports has one importer and passes. Following imports from the entry point reports both in one run.
- **Test imports that count**: A module with its own test would pass. Rejected, because six of the 29 deleted modules had a test as their only importer.
- **CI step**: A step in the Typecheck workflow would fail every PR that leaves a module unused, and `ci-gate` would keep it from merging. Rejected, because an unused module breaks nothing a user or a build depends on; the lane of `scripts/verify.sh`, which authors and agents run before a PR, reports it.
- **Report-only lane**: A lane that prints the list without failing, as the Astryx token gate does. Rejected, because `react/src` has no unused module after #11941, so a gate fails only on a newly added one, and a report-only lane lets the list grow again.

## Consequences

- **Last import removed**: A PR that removes the last import of a module without deleting the module fails `scripts/verify.sh` on its branch. No required check runs the lane, so the PR can still merge.
- **Unused module on `main`**: After such a PR merges, `scripts/verify.sh` fails on every branch that contains the merge, on a module that branch did not change. The report names the module, and a PR that deletes or imports it fixes every branch.
- **Module without an importer**: A PR that adds a module before any code imports it fails the check. The author adds the module in the PR that first imports it.
- **Unrendered component**: A component stays reached while a reached module imports it, even when no route renders it. ESLint's unused-variable rule reports an import whose name the importing file never uses.
- **Last import in the e2e trees**: A PR that removes the last import of a `react/src` module from `e2e/` or `e2e-agent/` makes that module unused, although the PR changes nothing under `react/`.

## Sources

- #11941 — the issue that deleted the unused modules and added the check.
- #11852 — the structural review that listed the unused modules.
- `.claude/rules/no-unused-modules.md` — the working procedure.
- Decided 2026-12-18.

Related: [ADR 0003](0003-committed-search-index-artifact.md) (the committed search index under `react/src/generated/`), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline for lint rules from the same review), [ADR 0058](0058-unused-export-lint-rule-for-react-src.md) (the lint rule for an export nothing imports).

## Glossary

| Term           | Meaning                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| entry point    | The file the app starts from. `react/index.html` loads `react/src/index.tsx`, and every module the app runs is imported from it, directly or through other modules.                                           |
| checked module | A file under `react/src` that the check reports when it is not reached: a script or stylesheet that is not a test-only file, not generated output and not a declaration file.                                 |
| test-only file | A file of `react/src` that exists for tests: a `*.test.*`, `*.spec.*` or `*.stories.*` script, `setupTests.ts`, or a file under `__test__/`, `__tests__/`, `__fixtures__/`, `__mocks__/` or `__snapshots__/`. |
| reached        | A file is reached when a chain of counted imports leads to it from the entry point or from code under `e2e/` or `e2e-agent/`.                                                                                 |
| unused module  | A checked module that is not reached. The app never loads it, even when a unit test imports it.                                                                                                               |
