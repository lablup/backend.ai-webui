# 0062 — Lint rule for nested components and render functions

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A component body in `react/` or `packages/backend.ai-ui/` does not define another component or a `renderX()` function (`.claude/rules/extracting-functions-and-hooks.md`, rule 6).
- The custom ESLint rule `bai/no-nested-component` in `packages/eslint-config-bai/plugin.js` reports both by the name the function is bound to. `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` turn it on as `error` for UI source.
- The PR that turns the rule on records the 38 existing violations in the [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.md#glossary) of ADR 0054: 34 in 20 files of `react/` and 4 in 4 files of `packages/backend.ai-ui/`. #12272 empties the baseline.

## Context

- **Remount**: React compares element types by identity. A component defined inside another component's body can be a new type on a render of the outer component, and React then unmounts the old subtree and loses its state.
- **Hidden JSX**: A `renderX()` function inside a component body moves JSX away from the place it renders, so the reader opens the function to learn what the component shows.
- **Rule without a check**: `.claude/rules/extracting-functions-and-hooks.md` and `REVIEW.md` forbid both, and no lint rule checked them (#11947).

## Diagram

```mermaid
flowchart LR
  fn["Function in UI source of react/ or packages/backend.ai-ui/"] -- "name it is bound to" --> inner{"render* or component name?"}
  inner -- "no" --> pass["Not reported"]
  inner -- "yes" --> outer{"An enclosing function has a component name?"}
  outer -- "no" --> pass
  outer -- "yes" --> report["bai/no-nested-component error"]
  report -- "one violation" --> eslint["ESLint run in the package directory"]
  baseline["eslint-suppressions.json"] -- "allowed count per file" --> eslint
```

## Decision

### 1. Names the rule matches

| Term           | Match                                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Render name    | `render` alone, or `render` followed by an uppercase letter, a digit or `_`. `rendered` does not match.                                 |
| Component name | A name that starts with an uppercase letter and is not all uppercase letters, digits and `_`. `Row` matches; `MAX_ROWS` and `A` do not. |

The rule takes a function's name from these forms:

- a function declaration: `function Row() {}`;
- a variable the function is assigned to in its declaration: `const Row = () => …`;
- the same variable through a first argument of `memo`, `forwardRef` or `useCallback`, called directly or as a member such as `React.memo`;
- the same variable through a TypeScript `as`, `satisfies`, `!` or angle-bracket cast;
- the function expression's own name when it is the first argument of one of those three calls and no variable receives the result: `export default forwardRef(function Foo() {})`.

### 2. What the rule reports

- **Report**: A function with a render name or a component name is an error when any function around it has a component name. The error is on the inner function.
- **Object properties**: A function that is a property value, such as a column's `render:`, has no name for this rule and is not reported.
- **Factories and hooks**: A function whose enclosing functions all have lowercase names, such as `createBrandIcon` or `useFoo`, is not reported. A lowercase helper inside a component does not exempt what it defines, because the component still encloses it.
- **Unnamed outer components**: `export default () => …` and `export default memo(() => …)` have no name, so nothing inside them is reported. A class component's `render()` method is not an outer component either.
- **Unnamed inner components**: The rule does not report a class component, a function assigned after its declaration (`let Row; Row = () => …`), a function that `useMemo` returns without naming it, or one wrapped in a call other than the three in section 1, such as `lazy`.
- **Tests**: `scripts/eslint-plugin-bai.test.ts` runs ESLint's `RuleTester` over the main reported and unreported forms.

### 3. Files it runs on

`react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` set `'bai/no-nested-component': 'error'` in the block for UI source that also holds `suspenseRootRestriction`. That block excludes tests, stories, `*.doc.ts` files and generated files. The shared config `packages/eslint-config-bai` does not turn the rule on.

### 4. Fixing a report

1. Write the JSX where it renders.
2. When the piece has a job of its own, make it a component outside the body, with its own props.

A new violation is fixed and not added to the baseline (ADR 0054). When neither fix works, the last resort is `// eslint-disable-next-line bai/no-nested-component -- <reason>` on that line, and the reviewer reads the reason.

## Rejected alternatives

- **Selector in `no-restricted-syntax`**: a selector needs no custom code. Rejected, because a baseline count on that shared id hides every other restriction on it (ADR 0054).
- **Component detection by returned JSX**: the rule could report only functions that return JSX. Rejected, because a function that returns another function's result or a variable needs type or data-flow analysis, and the naming convention already marks components.
- **Fixes before the rule**: rewriting all 38 places first needs no baseline. Rejected for the reason ADR 0054 gives: new violations keep arriving while the fixes land over several PRs.

## Consequences

- **New violations**: From the PR that turns the rule on, a new nested component or `renderX()` function in UI source fails lint-staged, `verify.sh` and CI.
- **Name-based match**: A function with a component name that is not a component, such as a constructor function `function Point() {}` inside a component body, is reported too. The author renames it or moves it out.
- **Lowercase names**: A function that returns JSX under another name, such as `getRow`, is not reported. Review covers it.

## Sources

- #11947 — the issue that adds the rule.
- #12272 — the rewrite of the existing violations.
- #11852 — the structural review that listed the rule.
- `.claude/rules/extracting-functions-and-hooks.md` — the working rule.
- Decided 2026-12-24.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline the existing violations go in), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.md) (the other custom rule turned on with a baseline).

## Glossary

| Term      | Meaning                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------- |
| UI source | The files of `react/src` and `packages/backend.ai-ui/src` that the lint block in Decision 3 matches. |
