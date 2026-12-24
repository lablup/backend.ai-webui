# 0060 — Lint rule for manual memoization hooks

> [ADR 0061](0061-react-compiler-in-infer-mode.md) replaces the **Compiler mode** item of Context and the React Compiler row of the Glossary: the compiler runs in its default infer mode and compiles every component and hook without a `'use memo'` directive. The lint rule and the remaining decisions stay in force.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The [React Compiler](#glossary) memoizes every component and hook body that starts with `'use memo'`, so new code in `react/` and `packages/backend.ai-ui/` does not call `useMemo` or `useCallback` (`.claude/rules/react-compiler-memoization.md`, rule 2).
- The custom ESLint rule `bai/no-manual-memoization` in `packages/eslint-config-bai/plugin.js` reports each reference to `useMemo` or `useCallback` from the `react` module, each re-export of the two hooks from `react`, and each export of a [React namespace](#glossary). `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` turn it on as `error`.
- The PR that turns the rule on records the 93 existing usages in the [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.md#glossary) of ADR 0054: 81 in 38 files of `react/` and 12 in 10 files of `packages/backend.ai-ui/`. #12066 empties the baseline.
- A callback an effect calls uses `useEffectEvent`, and a value that needs one identity across renders uses `useRef`. When neither fits, an `eslint-disable-next-line bai/no-manual-memoization -- <reason>` comment on that line stays allowed.

## Context

- **Compiler mode**: `@vitejs/plugin-react` runs the React Compiler with `compilationMode: 'annotation'` in `react/vite.config.ts`, `packages/backend.ai-ui/vite.config.ts` and both packages' `vitest.config.ts`. The compiler compiles only the bodies that start with `'use memo'`.
- **Rule without a check**: `.claude/rules/react-compiler-memoization.md` forbids new `useMemo` and `useCallback`, and no lint rule checked it (#11946).
- **Shared rule ids**: In this repository `no-restricted-imports` and `no-restricted-syntax` carry several unrelated restrictions each. ADR 0054 gives a restriction with a baseline a rule id of its own.
- **Ways to reach the hooks**: A module reaches `useMemo` through a named import, the `React` default or namespace import, destructuring of that namespace, `require("react")`, or `import("react")`. An `importNames` entry in `no-restricted-imports` sees only the named import.
- **Other packages**: `backend.ai-review-overlay`, `backend.ai-client` and `backend.ai-agent-cli` extend `eslint-config-bai` and do not depend on `react`.

## Diagram

```mermaid
flowchart LR
  forms["Module code in react/ or packages/backend.ai-ui/"] -- "useMemo or useCallback reached from react" --> rule["bai/no-manual-memoization<br/>packages/eslint-config-bai/plugin.js"]
  forms -- "export of the hooks or of a React namespace" --> rule
  rule -- "one error per reference or export" --> eslint["ESLint run in the package directory"]
  baseline["eslint-suppressions.json"] -- "allowed count per file and rule" --> eslint
  disable["eslint-disable-next-line comment with a reason"] -- "one line exempted" --> eslint
  eslint -- "a file over its count: exit 1" --> lintResult["Lint result"]
```

## Decision

### 1. Rule id and home

- **Plugin**: `baiPlugin` in `packages/eslint-config-bai/plugin.js` holds the rule `no-manual-memoization`. `packages/eslint-config-bai/index.js` exports `baiPlugin`, and each package config registers it under the key `bai`, which gives the rule id `bai/no-manual-memoization`.
- **Plugin version**: `baiPlugin.meta.version` is the first 12 hex digits of the SHA-256 of `plugin.js`. ESLint's cache keys a plugin by name and version, so after a change to the rule every cached lint run lints all files again.
- **Messages**: The `banned` message names the hook and points at `.claude/rules/react-compiler-memoization.md`. A property read from a React namespace is named `React.<hook>` whatever the identifier is called. The `reexport` message names the exported hook, `default`, `*`, or "the React namespace".

### 2. Forms the rule reports

| Form                    | Example                                                                                          | Report                           |
| ----------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------- |
| Named import            | `import { useMemo, useCallback as cb } from "react"`                                             | each reference to the binding    |
| Namespace member        | `React.useMemo`, `R["useCallback"]`, ``R[`useMemo`]``                                            | the property                     |
| Namespace destructuring | `const { useMemo, "useCallback": cb } = React`                                                   | each reference to the binding    |
| `require`               | `const { useMemo } = require("react")`, `const R = require("react")`, `require("react").useMemo` | each reference or the property   |
| Dynamic import          | `const { useMemo } = await import("react")`, `(await import("react")).default.useCallback`       | each reference or the property   |
| Dynamic import callback | `import("react").then(({ useMemo }) => …)`, `import("react").then((R) => R.useCallback)`         | each reference or the property   |
| Re-export from `react`  | `export { useMemo } from "react"`, `export { default } from "react"`, `export * from "react"`    | the export declaration           |
| Exported destructuring  | `export const { useMemo } = React`                                                               | the property, and each reference |
| Namespace export        | `export const R = React`, `export { React }`, `export default React`                             | the export                       |

- **Unreported forms**: The rule does not report other `react` exports, a computed key held in a variable (`React[key]`), or a hook of the same name imported from a module other than `react`.
- **Lint scope**: The rule runs on every file the package's lint scripts lint: `./src` and `./vite-plugins` in `react/`; `./src`, `./.storybook`, `./test` and `./vitest.visual.config.ts` in `packages/backend.ai-ui/`.
- **Tests**: `scripts/eslint-plugin-bai.test.ts` runs ESLint's `RuleTester` over each form in the table. `vitest-root.yml` runs it when a file under `packages/eslint-config-bai/` changes.

The rule treats these identifiers as a React namespace:

- the identifier `React`;
- each default, namespace or `default`-named specifier imported from `react`;
- a variable or `.then` callback parameter bound to `React`, `require("react")`, `import("react")` or `await import("react")`, or to the `default` property of one of them;
- a `default` destructured from one of them;
- a variable that an assignment such as `R = React` gives one of them.

### 3. Packages that turn it on

- **React and BUI configs**: `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` set `'bai/no-manual-memoization': 'error'` in a block of their own, with no `files` glob.
- **Shared config**: `packages/eslint-config-bai` does not turn the rule on, so the packages that do not depend on `react` do not run it.

### 4. Existing usages

- **Baseline entries**: when the rule was turned on, `react/eslint-suppressions.json` held 81 usages in 38 files and `packages/backend.ai-ui/eslint-suppressions.json` held 12 in 10 files, recorded with `lint:suppress bai/no-manual-memoization`.
- **Replacement**: #12066 replaced them with plain values and functions, or kept them behind the comment of section 5, and pruned the baseline. Neither file holds an entry of the rule any more, and none is added again, because the baseline only shrinks (ADR 0054).

### 5. Sites that need a stable identity

1. A callback that an effect calls and that must read the latest props uses `useEffectEvent`; the rule does not report it.
2. A value that must keep one identity across renders, such as a client object or a subscription that is installed once, uses `useRef` or a closure inside the effect.
3. When neither fits, the line carries `// eslint-disable-next-line bai/no-manual-memoization -- <reason>`. No lint rule forbids a comment that suppresses a report; the reviewer reads the reason. A comment that suppresses nothing fails lint, because ESLint reports an unused disable directive as a warning and every package lints with `--max-warnings=0`.

## Rejected alternatives

- **Entries in the shared `no-restricted-*` rules**: an `importNames` entry and a selector for `React.useMemo` need no custom code. Rejected, because a baseline count on those shared ids hides every restriction on the id (ADR 0054), and the two entries miss destructuring, `require` and `import()`.
- **Rule in the shared config**: one block in `packages/eslint-config-bai` would reach every package. Rejected, because the other packages would run a rule for a module they do not import.
- **Fixes before the rule**: replacing every usage before the rule is on needs no baseline. Rejected for the reason ADR 0054 gives: new usages keep arriving while the fixes land over many PRs.

## Consequences

- **New usages**: From the PR that turns the rule on, a new `useMemo` or `useCallback` in `react/` or `packages/backend.ai-ui/` fails lint-staged, `verify.sh` and CI.
- **Name-based tracking**: The rule tracks React namespaces by identifier name across the file, not by scope. A local variable that reuses such a name is reported like the namespace, and a namespace passed through a function argument other than a `.then` callback is not tracked.
- **Re-exports elsewhere**: The rule does not run outside `react/` and `packages/backend.ai-ui/`, so a re-export of the hooks in another package is not reported.

## Sources

- #11946 — the issue that adds the rule.
- #12066 — the replacement of the existing usages.
- #11852 — the structural review that listed the rule.
- `.claude/rules/react-compiler-memoization.md` — the working rule for `'use memo'`.
- Decided 2026-12-21.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline the existing usages go in), [ADR 0058](0058-unused-export-lint-rule-for-react-src.md) (another rule turned on with a baseline).

## Glossary

| Term            | Meaning                                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BUI             | `backend.ai-ui`, the component package in `packages/backend.ai-ui/`.                                                                                                                |
| React Compiler  | The build-time compiler that memoizes a component or hook body; in `compilationMode: 'annotation'` it compiles only the bodies that start with the `'use memo'` directive.          |
| React namespace | An identifier that the rule treats as bound to the `react` module object, so that a `useMemo` or `useCallback` property read from it is reported. Decision 2 lists the identifiers. |
