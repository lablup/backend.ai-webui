# 0058 — Unused export lint rule for react/src

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `react/src` held 496 exports that no other file imported. TypeScript and ESLint passed with them in the tree.
- The ESLint rule `import-x/no-unused-modules` is an error in `react/eslint.config.js`. It reports an [unused export](#glossary), type exports included.
- The rule comes from `eslint-plugin-import-x`, which replaces `eslint-plugin-import` in every package of the workspace. `eslint-plugin-import` has no release for ESLint 10, and its rule of the same name throws there.
- The 496 violations that existed when the rule was turned on were recorded in the [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.md#glossary), `react/eslint-suppressions.json` (ADR 0054). #12055 removed them, so the baseline holds no entry for the rule.
- An import written in a test counts as a use of an export, so the rule does not report a module that only tests import.

## Context

- **Unused code on `main`**: #11941 deleted 29 modules of `react/src` that no import reached from `react/src/index.tsx`, six of them imported only by their own unit test. The modules still in use held 496 exports that no other file imported.
- **Checks that pass**: `tsc --noEmit` does not report an export without an importer. ESLint's unused-variable rule reports an unused import or local, not an unused export.
- **`eslint-plugin-import`**: Its latest release, 2.32.0, declares ESLint 2 to 9 as its peer range, and the workspace runs ESLint 10. Its `import/no-unused-modules` rule lists the project's files with `FileEnumerator`, an internal ESLint API that ESLint 10 no longer exports, so the rule throws when ESLint runs it on a file. The workspace used one rule of the plugin, `import/no-duplicates`.
- **`eslint-plugin-import-x`**: A fork of `eslint-plugin-import` that declares ESLint 8.57, 9 and 10 as its peer range. Its `no-unused-modules` rule lists files with its own directory walk.

## Diagram

```mermaid
flowchart LR
  list["Importer files<br/>e2e/, e2e-agent/, react/src without __generated__"] -- "import, export from, import()" --> map["Names each file imports from each module"]
  linted["Linted file of react/src"] -- "its exports" --> check["import-x/no-unused-modules"]
  map -- "importers of each export" --> check
  check -- "another file imports the export" --> pass["No report"]
  check -- "no other file imports the export" --> report["Violation"]
  report -- "count within the file's baseline entry" --> skipped["Skipped by ESLint"]
  report -- "count above the file's baseline entry" --> fail["Lint fails"]
```

## Decision

### 1. Plugin

- **Replacement**: `eslint-plugin-import-x` replaces `eslint-plugin-import` in the catalog of `pnpm-workspace.yaml` and in the four packages that declared it (`react`, `packages/backend.ai-ui`, `packages/backend.ai-review-overlay`, `packages/eslint-config-bai`). No config loads `eslint-plugin-import`.
- **Rule prefix**: `packages/eslint-config-bai/react.js` and `packages/backend.ai-review-overlay/eslint.config.js` register the plugin as `import-x`. `import-x/no-duplicates` replaces `import/no-duplicates` with the same severity.
- **New rule of the plugin**: A rule that reads one file at a time is added to the shared config as any other rule. A rule that reads other files, as `no-unused-modules` does, is added per package, because its file list is that package's.

### 2. Rule

| Item            | Value                                                                                                                                                                                                                               |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config          | `react/eslint.config.js`.                                                                                                                                                                                                           |
| Rule            | `import-x/no-unused-modules`, severity `error`, option `unusedExports: true`.                                                                                                                                                       |
| Reported        | Every export of a linted file that no other importer file imports: values, types, interfaces, the default export, and a re-export of a name from another module.                                                                    |
| Type exports    | Reported. The option `ignoreUnusedTypeExports` is not set.                                                                                                                                                                          |
| Linted files    | Scripts under `react/src`.                                                                                                                                                                                                          |
| Not linted      | `src/index.tsx`, `src/setupTests.ts`, `src/astryx-theme/built/**`, `*.d.ts`, `*.test.*`, `*.spec.*`, `*.stories.*`, and files under `__test__/`, `__tests__/` or `__fixtures__/`. The base config already ignores `__generated__/`. |
| Use in own file | Does not count. An export that only its own file uses is reported.                                                                                                                                                                  |

### 3. Importer files

- **List**: The rule's `src` option names the [importer files](#glossary), the files whose imports count: the scripts of `react/src` outside `__generated__/`, and the trees `e2e/` and `e2e-agent/`, which import helpers from `react/src` by relative path.
- **Tests**: The list includes the tests of `react/src`, so an export that only a test imports is used.
- **Counted imports**: `import` and `export … from` declarations, type-only ones included, and `import()` with a string literal.
- **Whole-module imports**: `import()`, `import * as` and `export * as` count as a use of every export of the module they name, and `export * from` as a use of every export but the default. No export of a page that `react/src/routes.tsx` loads with `import()` is reported.
- **Resolution**: `createNodeResolver` of the plugin resolves a specifier with the extensions `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs` and `.cjs`. `react/src` imports its own files by relative path, so no path alias has to be resolved.
- **Absolute paths**: The rule resolves the `src` globs from the working directory of the ESLint process, so `react/eslint.config.js` builds each one from its own directory.
- **New tree**: A tree outside `react/src` that starts importing from it is added to `src`.

### 4. Baseline

- **Recorded violations**: `react/eslint-suppressions.json` held 496 violations in 249 files when the rule was turned on. #12055 removed them, and the file holds no entry for the rule.
- **Rules**: ADR 0054 applies. The total does not grow, a fixed file is pruned with `pnpm --prefix react run lint:prune`, and no `eslint-disable` comment excuses a violation.
- **Fix**: The author deletes the `export` keyword when the file itself uses the name, and the declaration when nothing does. The author does not add an import to make the rule pass.
- **File loaded without an import**: A file whose exports something reads without an import, such as a second entry file or a build input, is added to the `ignores` of the rule's block in `react/eslint.config.js`, as `src/index.tsx` is.

### 5. Where the rule runs

| Place               | Command                                                         | Files linted                                                                       |
| ------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Editor              | The ESLint extension.                                           | The open file.                                                                     |
| Commit              | `lint-staged` runs the `lint` script of `react` with `--cache`. | Files whose modification time or size changed since the cached run.                |
| `scripts/verify.sh` | The `Lint` lane runs `lint:files`.                              | Files the branch changed; every file when the lint config or dependencies changed. |
| CI                  | `lint:ci` in `.github/workflows/vitest-react.yml`.              | Files whose content changed since the restored cache.                              |

- **Cached result**: The rule reports on the file that holds the export, and a cached run skips a file that did not change. A PR that removes the last import of an export without changing the exporting file passes every place above. The violation is reported when that file is next linted.
- **Workflow paths**: The CI workflow runs for a PR that changes `react/src/**`, `react/vite-plugins/**`, `react/package.json` or `react/eslint-suppressions.json`. A PR that changes only `react/eslint.config.js`, `packages/eslint-config-bai/` or the e2e trees does not run this lint in CI.
- **Cost**: The rule reads every importer file once per ESLint worker. On the development box a full lint of `react` took 45 s with the rule and 32 s without it, and a lint of three files took 17 s and 4.5 s. The parse cache below brings a lint of one file from about 4 s to about 1 s.
- **Parse cache**: The plugin parses every importer file with the full TypeScript parser to read its imports and exports. The setting `import-x/parsers-next` hands the plugin `react/scripts/eslint-import-surface-parser.mjs` for `.ts`, `.tsx` and `.jsx` files instead. That parser keeps only the fields of the tree the plugin reads, and stores them by content hash in `react/node_modules/.cache/import-x-surface/`, so a run parses only the files that changed. A file with a `@deprecated` marker or `export =` gets the full parse. The cache is off when `CI` is set, so CI runs the plugin's own parse. `scripts/eslint-import-surface-parser.test.ts` fails when the plugin reads different facts from the cached tree than from the full parse in any importer file, which is how an upgrade of the plugin that reads a new field is caught.

## Rejected alternatives

- **`eslint-plugin-import` kept beside `eslint-plugin-import-x`**: The existing `import/no-duplicates` line would stay unchanged. Rejected, because the two plugins hold the same rules under two prefixes, and `eslint-plugin-import` does not support the ESLint version in use.
- **knip**: knip reports unused files, exports and dependencies in one run. Rejected, because it adds a tool with its own configuration and its own place in CI, while an ESLint rule reports in the editor, at commit and in the existing lint job.
- **Reachability script**: A script would follow imports from `react/src/index.tsx` and fail, as a lane of `scripts/verify.sh`, on a file no import reaches. It reports a module only tests import, a module only an unused module imports, and a stylesheet nothing imports, none of which the rule reports. Rejected, because it is a second check with its own script, allowlist and lane beside the lint that `scripts/verify.sh` already runs.
- **Test imports that do not count**: The rule would report an export only a test imports, and with it a module only tests import, 193 violations more than the 496. Rejected, because a unit test that imports a function uses it, and whether a function is tested through its export is a question about tests, not about unused code.
- **`ignoreUnusedTypeExports`**: The baseline would hold 196 violations instead of 496. Rejected, because an exported type that nothing imports misleads a reader the same way an exported function does.
- **Uncached lint in CI for this rule**: A second lint run without `--cache` would report the PR that removes the last import of an export. Rejected, because it lints `react` twice in every PR for a violation that breaks no build, and the next lint of the exporting file reports it.
- **Rule in the shared config**: `packages/eslint-config-bai` would turn the rule on for every package. Rejected, because the exports of `packages/backend.ai-ui` and `packages/backend.ai-client` are their public API, imported from other packages.

## Consequences

- **New unused export**: A PR that adds an export nothing imports fails lint, also in a file that has a baseline entry.
- **Export added ahead of its use**: An export added for a later PR fails lint. The author adds it in the PR that first imports it.
- **Last import removed elsewhere**: The violation appears in a later PR that changes the exporting file, in the first full lint after the lint config or the dependencies change, or in a CI run that restores no cache.
- **First import added elsewhere**: A PR that adds the first import of an export recorded in the baseline, without changing the exporting file, leaves that file's count one too high. The next lint of that file exits 2 with "There are suppressions left that do not occur anymore", and its author runs `lint:prune`. For this rule the full `lint:ci` run of CI does not report such a count while its cache holds the file (ADR 0054, section 3).
- **Re-exporting index file**: A name re-exported from an index file that nothing imports through that file is reported.
- **Module only tests import**: Nothing reports it. The author who removes a module's last import outside tests deletes the module and those tests.
- **Module only an unused module imports**: The rule reports the exports of the unused module, not those of the module it imports. Deleting the first makes the rule report the second.
- **Stylesheets**: The rule reads scripts. A stylesheet nothing imports is not reported.
- **Native dependency**: `eslint-plugin-import-x` depends on `unrs-resolver`, which installs a prebuilt binary for the platform. `eslint-plugin-import` had no native dependency.
- **Other packages**: `packages/backend.ai-ui` and `packages/backend.ai-review-overlay` get `import-x/no-duplicates` only. The other packages load no rule of the plugin.

## Sources

- #11941 — the issue under which the rule was turned on.
- #12055 — removed the exports recorded in the baseline.
- [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x) — the plugin; its `no-unused-modules` rule.
- `.claude/rules/no-unused-exports.md` — the working procedure.
- Decided 2026-12-21.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline the violations are recorded in).

## Glossary

| Term          | Meaning                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| unused export | A name a file exports that no other importer file imports. The file may still use the name itself.                                                |
| importer file | A file whose imports the rule counts: a script of `react/src` outside `__generated__/`, tests included, or a script under `e2e/` or `e2e-agent/`. |
