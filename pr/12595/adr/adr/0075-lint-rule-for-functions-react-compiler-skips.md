# 0075 — Lint rule for functions React Compiler skips

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The custom ESLint rule `bai/no-react-compiler-skip` in `packages/eslint-config-bai/plugin.js` runs the [React Compiler](#glossary) of the build on each linted file and reports every component or hook the compiler [skips](#glossary), with the compiler's reason.
- `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` turn it on as `error` for `src/`, except tests, stories and generated files.
- A function with `'use no memo'` (ADR 0061) is not reported. A hook that has to stay uncompiled for another reason carries an `eslint-disable-next-line` comment with that reason. Nine hooks do.
- The build and the rule take `oxc-transform-react` from the same catalog entry in `pnpm-workspace.yaml`.

## Context

- **Silent skips**: The compiler leaves a whole function uncompiled when it meets one construct it does not support, for example a `finally` in an event handler. The build does not ask for these diagnostics, so `vite build`, `verify.sh` and CI showed nothing. #12471 found 45 such functions.
- **No memoization left**: ADR 0060 forbids `useMemo` and `useCallback`, so a skipped function recomputes its values and passes new objects to its children on every render.
- **Existing lint rules**: The `react-hooks` rules the configs turn on do not report such a construct: a component with `finally` in a handler passes them.

## Diagram

```mermaid
flowchart TD
  file["Source file in src/"] --> compiler["bai/no-react-compiler-skip runs oxc-transform-react"]
  compiler --> found{"Diagnostic?"}
  found -- "no" --> pass["No report"]
  found -- "yes" --> optout{"'use no memo' in the function or the file?"}
  optout -- "yes" --> pass
  optout -- "no" --> report["Report on the function's name, or on the comment that stops the file"]
```

## Decision

### 1. What the rule reports

- **Compiler options**: The rule calls `transformSync` with the default options, as `react({ compiler: true })` does, plus `reportDiagnostics: true`, and discards the output.
- **Location**: One report per component or hook, on its name, so one disable comment above the declaration covers it. The message names the line of the first diagnostic. A disable comment that stops the whole file is reported on the comment.
- **Not selected**: A function `infer` mode does not select, such as an anonymous default export, is not reported (ADR 0061, Decision 2).
- **Files**: `src/**/*.{ts,tsx}` of `react/` and `packages/backend.ai-ui/`, without `*.test.*`, `*.stories.*`, `*.doc.*`, `__test__/`, `__tests__/` and `__generated__/`.

### 2. What the code does instead

`.claude/rules/react-compiler-memoization.md`, rule 8, lists the replacement for each construct.

### 3. Exceptions

- **`'use no memo'`**: Only for a body whose behaviour changes when it is compiled (ADR 0061, Decision 3).
- **Disable comment**: It is not needed next to `'use no memo'`. A hook whose job needs the construct carries `// eslint-disable-next-line bai/no-react-compiler-skip -- <reason>` above its declaration.

| Hook                                                                                                                                       | Reason                                |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `useLatest`, `useControllableValue`, `usePrevious`, `useLazyPaginatedQuery`, `useSuspenseTanQuery`, `useDebounceFn`, `useThrottleFn` (BUI) | uses a ref during render              |
| `useUpdateEffect` (BUI), `useMemoWithPrevious` (`react/`)                                                                                  | forwards the caller's dependency list |

- **No baseline entry**: The other functions were rewritten in #12488 and #12591, so neither [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.md#glossary) holds an entry.

### 4. One compiler version

`react/`, `packages/backend.ai-ui/` and `packages/eslint-config-bai/` depend on `oxc-transform-react` through `catalog:`. The plugin's `version`, which keys ESLint's cache, includes the compiler's `package.json`, so an upgrade lints every file again.

## Rejected alternatives

- **`logDiagnostics` in the Vite config**: prints the diagnostics during the build without a new rule. Rejected, because a printed line does not fail a PR.
- **A separate script with its own baseline file**: a `verify.sh` lane that compares the skipped functions with a list, with no ESLint dependency on the compiler. Rejected, because ESLint already has the disable comment, the baseline (ADR 0054), the editor integration and the changed-files scope.
- **`panicThreshold` in the build**: makes the build fail on a skipped function, so no second compiler run is needed. Rejected, because the nine hooks would need `'use no memo'`, which ADR 0061 keeps for bodies that compiling changes.

## Consequences

- **New skips**: A change that makes the compiler skip a function fails lint-staged and `verify.sh`.
- **`react-hooks` disable comments**: A disable comment for `react-hooks/exhaustive-deps` or `react-hooks/rules-of-hooks` makes the compiler skip the component it is in, so it now fails lint too. A block comment (`/* eslint-disable … */`) stops every component and hook in the file, wherever it is and even with a matching `eslint-enable`, and is reported on the comment.
- **Compiler upgrades**: A new version can support more constructs or skip a function it compiled before. The upgrade PR sees both, a new report or a disable comment that is no longer needed, because the workflows that lint the two packages also run when the catalog, the lockfile or `packages/eslint-config-bai/` changes.
- **Lint time**: Compiling the 1,253 source files of both packages takes about 5 seconds on one core.

## Sources

- #12592 — the issue that adds the rule.
- #12471 — the count of skipped functions and their causes.
- #12488, #12591 — the issues of the rewrites.
- React documentation: [`"use no memo"`](https://react.dev/reference/react-compiler/directives/use-no-memo).
- Decided 2026-12-29.

Related: [ADR 0061](0061-react-compiler-in-infer-mode.md) (the compiler mode and the opt-out), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.md) (the rule against `useMemo` and `useCallback`), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline for new rules).

## Glossary

| Term           | Meaning                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| BUI            | `backend.ai-ui`, the component package in `packages/backend.ai-ui/`.                                                                        |
| React Compiler | The build-time compiler that memoizes a component or hook body, run by `@vitejs/plugin-react` through `oxc-transform-react`.                |
| Skip           | The compiler selects a component or hook, cannot compile it, and writes it to the output unchanged. The build succeeds and reports nothing. |
