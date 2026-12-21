# 0056 — 'use memo' directive required by a lint rule

## Summary

- Every module-level component and custom hook in the react and backend.ai-ui UI sources starts with the `'use memo'` directive. The ESLint rule `bai/require-use-memo` (`packages/eslint-config-bai/rules/require-use-memo.js`) reports one that does not, as `error`, and `--fix` adds the directive.
- A function the [React Compiler](#glossary) must not compile starts with `'use no memo'` and a one-line comment that says why. The rule accepts it in place of `'use memo'`.

## Context

- **Annotation mode**: `react/vite.config.ts` runs the compiler with `compilationMode: 'annotation'`, so it compiles only functions that carry `'use memo'`. A function without the directive is left as written.
- **Unchecked rule**: CLAUDE.md and `.claude/rules/react-compiler-memoization.md` asked for the directive in every component and hook, but nothing checked it. The structural review of epic #11852 counted about 180 bodies in react and 130 in backend.ai-ui without it; the rule found 217 and 140.
- **Compiled reads**: The compiler caches a value by the inputs it can see. A read through a stable object (a form instance's `getFieldValue`, a ref, a module variable) is cached on that object and does not update when the value behind it changes. Turning the compiler on for such a function changes what it shows.

## Decision

### 1. What the rule checks

| Item        | Value                                                                                                                                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Component   | A module-level function with a PascalCase name that renders JSX or calls a hook: a function declaration, or a `const` that holds an arrow or function expression directly or through `memo` / `forwardRef` (`React.` too). |
| Hook        | A module-level function named `use` followed by an upper-case letter or a digit, held the same way.                                                                                                                        |
| Not checked | Functions nested in another function (the compiler compiles them with their parent), async functions, generators, anonymous default exports, and a function passed to any other call (a hook factory's argument).          |
| Directive   | The function's directive prologue contains `'use memo'` or `'use no memo'`.                                                                                                                                                |
| Fix         | Inserts `'use memo';` right after the body's `{`, before any leading comment; an expression-bodied arrow becomes a block that returns the expression.                                                                      |

### 2. Where it runs

- `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` turn it on for `src/**`, except tests, stories, `*.doc.ts` and generated theme files. The rule is not part of the shared `react` config, so other packages that extend `eslint-config-bai` are not affected.
- The existing violations went through the baseline of [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) and were then fixed in the same PR, so both baselines hold no entry for the rule.

### 3. Opting out

- A function that reads a changing value through a stable object during render, writes module state during render, or is also called outside render, starts with `'use no memo'` and a one-line comment that names the reason.
- Moving the read into a subscription (`Form.useWatch`, a `Form.Item` render function, state) and removing `'use no memo'` is the preferred follow-up.

## Rejected alternatives

- **`compilationMode: 'infer'`**: the compiler would pick components and hooks by itself and no directive would be needed. Rejected for this change, because it switches the whole tree at once with no per-file record, and the directive is the convention the code already follows.
- **Checking every function with a PascalCase or `use` name, nested ones included**: closer to the compiler's own detection. Rejected, because a nested function is compiled with its parent, and a directive there is noise.
- **Recording the violations and fixing them over later PRs**: smaller PRs. Rejected, because the autofix is mechanical and the compiler-backed `react-hooks/*` rules and the tests check the result in one pass.

## Consequences

- **New code**: A new component or hook without the directive fails lint-staged, `verify.sh` and CI; `eslint --fix` adds it.
- **Behaviour**: The functions that gained the directive are compiled from this change on. A compiled function that reads through a stable object shows a cached value until an input the compiler sees changes; review checks such reads, and `'use no memo'` keeps the old behaviour.
- **Opt-outs**: Each `'use no memo'` is a known gap in memoization with its reason next to it.

## Sources

- #11945 — the issue that adds the rule.
- #11852 — the structural review that counted the missing directives.
- `.claude/rules/react-compiler-memoization.md` — the working rule.
- Decided 2026-12-18.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (how a new lint rule records existing violations).

## Glossary

| Term           | Meaning                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| React Compiler | The build step (`@vitejs/plugin-react`'s `compiler` option, Oxc) that adds memoization to components and hooks at build time. |
