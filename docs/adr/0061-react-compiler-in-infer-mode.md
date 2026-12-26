# 0061 — React Compiler in infer mode

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The [React Compiler](#glossary) runs with its default options, `react({ compiler: true })`, in the Vite and Vitest configs of `react/` and `packages/backend.ai-ui/`. Its default [compilation mode](#glossary) is `infer`, which compiles every top-level function named like a component or a hook that renders JSX or calls a hook.
- Source in `react/`, `packages/backend.ai-ui/` and `packages/backend.ai-graphql-devtools/` carries no `'use memo'` directive.
- A component whose behaviour changes when it is compiled starts with `'use no memo'` and a one-line reason. Decision 3 lists the three causes and the components that have the directive.
- The working rules listed in Decision 4 state the infer-mode rule instead of the `'use memo'` requirement.

## Context

- **Annotation mode**: Since #4404 (FR-1557) the configs passed `compilationMode: 'annotation'`, so the compiler compiled only a function whose body starts with `'use memo'`. The React documentation names `annotation` the mode for incremental adoption and `infer` the default.
- **Unchecked directive**: The working rule asked for `'use memo'` in every component and hook body, and nothing checked it. Before the switch, 363 top-level functions in 314 files of `react/` and `packages/backend.ai-ui/` had no directive and were not compiled.
- **Manual memoization**: ADR 0060 forbids `useMemo` and `useCallback`. #12066 replaced the existing usages with plain values, except the few kept behind a disable comment (ADR 0060, section 5). A component the compiler skips therefore has no memoization beyond those few usages.

## Diagram

```mermaid
flowchart LR
  subgraph before["Annotation mode, before"]
    a1["Component or hook"] -- "body that starts with 'use memo'" --> k1["React Compiler"]
    a1 -- "body without the directive" --> p1["Uncompiled output"]
    k1 -- "memoized code" --> m1["Compiled output"]
  end
  subgraph after["Infer mode, after"]
    b1["Top-level component or hook"] -- "every body" --> k2["React Compiler"]
    b1 -- "body that starts with 'use no memo'" --> p2["Uncompiled output"]
    k2 -- "memoized code" --> m2["Compiled output"]
  end
```

## Decision

### 1. Compiler options

| File                                               | Plugin call                 |
| -------------------------------------------------- | --------------------------- |
| `react/vite.config.ts`                             | `react({ compiler: true })` |
| `react/vitest.config.ts`                           | `react({ compiler: true })` |
| `packages/backend.ai-ui/vite.config.ts`            | `react({ compiler: true })` |
| `packages/backend.ai-ui/vitest.config.ts`          | `react({ compiler: true })` |
| `packages/backend.ai-ui/.storybook/vite.config.ts` | `react({ compiler: true })` |

- **Default options**: `@vitejs/plugin-react` turns `compiler: true` into an empty options object, and the compiler's default `compilationMode` is `infer`. No config names a mode.
- **Fatal diagnostics**: The plugin fails the transform when the compiler reports a fatal diagnostic, so `vite build` and the Vitest run fail on one.
- **Devtools package**: `packages/backend.ai-graphql-devtools` has no config of its own. Its `vite-plugin.mjs` serves `src/Panel.tsx` through the dev server of `react/`, so the file goes through the same plugin call.

### 2. No `'use memo'` directive

- **Directive**: Source writes no `'use memo'` directive.
- **New code**: A new component or hook is a named top-level function, which the compiler selects.
- **Functions infer skips**: The compiler does not select an anonymous inline component, a hook defined inside a factory, or a hook that calls no hook other than `use`. These six stay uncompiled, and nothing converts them:

| Function                       | File                                                                                              | Why infer skips it         |
| ------------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------- |
| two route `Component: () => …` | `react/src/routes.tsx`                                                                            | anonymous inline component |
| `useGlobalStorageState`        | `react/src/hooks/useLocalStorageGlobalState.tsx`                                                  | defined inside a factory   |
| `useBAIIconPath`               | `packages/backend.ai-ui/src/components/provider/BAIMetaDataProvider/hooks/useBAIIconPath.ts`      | calls only `use`           |
| `useBAIResourceSlots`          | `packages/backend.ai-ui/src/components/provider/BAIMetaDataProvider/hooks/useBAIResourceSlots.ts` | calls only `use`           |
| `useBAIWebMCPActive`           | `packages/backend.ai-ui/src/components/provider/BAIWebMCPProvider/hooks/useWebMCPTool.ts`         | calls only `use`           |

- **Made selectable**: Two functions that annotation mode compiled were changed so infer selects them. `ChatMessageContent` (`react/src/components/Chat/ChatMessageContent.tsx`) returns its blocks inside a fragment instead of as a bare array. `useMemoizedJSONParse` (`packages/backend.ai-ui/src/hooks/index.ts`) parses inside `useMemo`, behind a reasoned `bai/no-manual-memoization` disable (ADR 0060), because its callers need one parsed object per string.
- **Stable setter**: `useGlobalStorageState` returns jotai's `setStored` as its setter, so the setter keeps one identity without the compiler.

### 3. Opt-out with `'use no memo'`

A body starts with `'use no memo'` only when compiling it changes what it does. A one-line comment above the directive gives the cause, and the directive is the first statement of the body.

| Cause                                                                                                                                  | What the compiler does                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| A read through a form instance during render (`getFieldValue`, `getFieldError`, `getFieldWarning`, …)                                  | keys the result on the form instance, which never changes, so the rendered value stops updating            |
| A read of the current time during render (`dayjs()`, `Date.now()`, …)                                                                  | keys the result on nothing, so the rendered time stops moving                                              |
| A component defined inside another function, such as a test body, whose effect or callback reads or writes a variable of that function | moves the callback to module scope, where the variable does not exist, so the call throws `ReferenceError` |

| Component                | File                                                                        | Cause            |
| ------------------------ | --------------------------------------------------------------------------- | ---------------- |
| `SessionLauncherPreview` | `react/src/pages/SessionLauncherPage/components/SessionLauncherPreview.tsx` | form read        |
| `SessionTemplateModal`   | `react/src/components/SessionTemplateModal.tsx`                             | current time     |
| `DeploymentSummaryCard`  | `react/src/pages/DeploymentDetailPage/components/DeploymentSummaryCard.tsx` | current time     |
| `Harness`                | `packages/backend.ai-ui/src/app-shim/appShim.test.tsx`                      | nested component |
| `Fallback`               | `packages/backend.ai-ui/src/locale/__tests__/lazyCatalog.test.tsx`          | nested component |
| `Fallback`               | `react/src/components/MainLayout/AccountThemeFamilyGate.test.tsx`           | nested component |

- **Removing an opt-out**: A change that makes `SessionLauncherPreview` read the form through `Form.useWatch` or a `Form.Item` with `shouldUpdate` (ADR 0040), or makes `SessionTemplateModal` render the time from a ticking value, removes the directive in the same change.

### 4. Working rules

| File                                          | Change                                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `.claude/rules/react-compiler-memoization.md` | rule 1 forbids the directive; rule 7 defines the `'use no memo'` opt-out                            |
| `.github/instructions/react.instructions.md`  | the React Compiler section and the review checklist describe infer mode                             |
| `AGENTS.md`                                   | the React Essentials line replaces "Never remove existing `'use memo'`"                             |
| `REVIEW.md`                                   | a compiled component that reads form values or the clock during render replaces a missing directive |
| `.claude/rules/use-effect-event.md`           | the plain-function guidance no longer names the directive                                           |

## Rejected alternatives

- **Annotation mode with a lint rule**: a rule `bai/require-use-memo` reports a component or hook without the directive and adds it, which keeps compilation visible in each body. Rejected, because it writes one line into every body to get what the default mode does, and the rule carries its own definition of a component and a hook that can differ from the compiler's: its autofix put the directive into storage getters that run outside render (#12016 review).
- **Annotation mode with the directives added once**: adding the directive to the 363 functions needs no new tooling. Rejected, because nothing would keep new code from leaving it out, which is how the 363 came about.
- **`compilationMode: 'all'`**: compiles every top-level function, whatever its name. Rejected, because the React documentation does not recommend it: it compiles functions that are not components or hooks.

## Consequences

- **New code**: A new top-level component or hook is compiled without any directive.
- **Newly compiled functions**: The 363 functions are compiled now, and a component among them that reads a value the compiler does not track renders differently. The five components of Decision 3 are the ones found; a missed one shows as a value that stops updating on screen.
- **Uncompiled functions**: The six functions of Decision 2 return a new object or function on every render, except `useBAIWebMCPActive`, which returns a boolean. A compiled caller that depends on such a value recomputes on every render.
- **Opt-out lifetime**: The React documentation describes `'use no memo'` as a temporary escape hatch, and the two application components keep it until a change of Decision 3 removes it.

## Sources

- #11945 — the issue, first proposed as a lint rule that requires the directive.
- #12016 — the PR, with its review of the rule's autofix and of `SessionLauncherPreview`.
- #4404 (FR-1557) — the PR that enabled the compiler in annotation mode.
- React documentation: [`compilationMode`](https://react.dev/reference/react-compiler/compilationMode), [`"use memo"`](https://react.dev/reference/react-compiler/directives/use-memo), [`"use no memo"`](https://react.dev/reference/react-compiler/directives/use-no-memo).
- Decided 2026-12-24.

Related: [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.md) (the lint rule against `useMemo` and `useCallback`), [ADR 0040](0040-form-store-ownership.md) (reading a form through `Form.useWatch` instead of the instance).

## Glossary

| Term             | Meaning                                                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React Compiler   | The build-time compiler that memoizes a component or hook body, run by `@vitejs/plugin-react` through `oxc-transform-react`.                                                        |
| Compilation mode | The compiler option that decides which functions it compiles. `infer` selects components and hooks by name and body; `annotation` selects only bodies that start with `'use memo'`. |
