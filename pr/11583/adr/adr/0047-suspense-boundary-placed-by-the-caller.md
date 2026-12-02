# 0047 — Suspense boundary placed by the caller

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A component does not wrap its whole output in `<Suspense>`. It exports the component that suspends, and the caller places the [boundary](#glossary) with the fallback that fits the place it renders it.
- A component may still put `<Suspense>` around one part of what it renders, such as a card body, a table cell or a section, while the rest stays on screen.
- The ESLint restriction `suspenseRootRestriction` in `packages/eslint-config-bai/react.js` enforces this for `react/` and `packages/backend.ai-ui/`.

## Context

- **Self-wrapping components**: Some components were written as a pair: a `FooInner` or `FooContent` that suspends, and an exported `Foo` whose whole body is `<Suspense fallback={…}><FooInner {...props} /></Suspense>`. Seventeen top-level components in `react/src` had this shape (#11528).
- **What the caller loses**: The caller cannot see that `Foo` suspends. It cannot choose the fallback or where the boundary sits, and it gets a second boundary nested inside the one it already has. The `Inner` twin exists only to host the boundary.
- **Existing convention**: `.claude/rules/use-bai-card.md` already puts a card's boundary inside the `BAICard`, placed by the page that renders the card. Route boundaries in `react/src/routes.tsx` are placed by the route table, not by the page.

## Diagram

```mermaid
flowchart TB
  subgraph before["Before: the component places it"]
    callerA["Caller"] -- "renders Foo" --> fooA["Foo<br/>root is Suspense"]
    fooA -- "fallback chosen by Foo" --> innerA["FooInner<br/>suspends"]
  end
  subgraph after["After: the caller places it"]
    callerB["Caller<br/>Suspense with its own fallback"] -- "renders Foo" --> fooB["Foo<br/>suspends"]
  end
```

## Decision

### 1. The caller owns the boundary

- **Component**: A component that suspends returns its own output. Its root element is not `<Suspense>`, and it has no `Inner` or `Content` twin that exists only to sit inside a boundary.
- **Caller**: Each call site renders the component inside a `<Suspense>` whose fallback keeps the surrounding layout: `null` for an icon or a closed modal, a skeleton the size of the content for a card body or a table cell. A call site already inside a boundary that gives the right fallback adds none.
- **Lazy modules**: A module loaded with `React.lazy` keeps the lazy load. The component that renders the lazy module does not wrap it in `<Suspense>`; its caller does.
- **Partial boundaries**: A component may wrap one part of its output in `<Suspense>` so the rest stays visible, for example the body under a `BAICard` header. This decision restricts only a boundary around the whole output.
- **Caller-side roots**: A component that is itself the caller of a suspending component from another module, and renders nothing else, places that boundary as its root: `STokenGuard` in `react/src/routes.tsx` around `STokenLoginBoundary`, and the Storybook harness in `packages/backend.ai-ui/.storybook/decorators.tsx`. It disables the restriction on that line with `eslint-disable-next-line no-restricted-syntax -- <reason>`; reshaping the return so the selector misses it is not allowed.

### 2. The lint restriction

| Item          | Value                                                                                                                                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Export        | `suspenseRootRestriction` in `packages/eslint-config-bai/react.js`, re-exported from `packages/eslint-config-bai/index.js`                                                                                                                                     |
| Wired into    | the shared `react` config's `no-restricted-syntax` list (so `packages/backend.ai-ui/eslint.config.js` inherits it), and `react/eslint.config.js`, whose own `no-restricted-syntax` list replaces the shared one                                                |
| Flags         | a top-level arrow function (`const` or `export const`) whose body is `<Suspense>` or whose block body returns `<Suspense>` directly, and a top-level `function` declaration (plain, `export`, `export default`) whose block body returns `<Suspense>` directly |
| Does not flag | a return inside `if` or a conditional expression, a definition wrapped in `React.memo` or `forwardRef`, a render callback, and a nested function                                                                                                               |

The selector checks the root element, not what it wraps, so a top-level component that returns `<Suspense>` for any reason is flagged.

## Rejected alternatives

- **Keep the self-wrapping pair and document it**: the caller would not need a boundary. Rejected, because the caller still cannot choose the fallback or see that the component suspends, and the extra boundary stays nested inside the caller's.
- **A custom ESLint rule that follows the wrapped element to a same-file component**: it would flag only true wrappers and could cover conditional returns. Rejected for now, because `no-restricted-syntax` catches every case in the tree with no plugin to maintain, and the cases it misses are listed in Decision 2.
- **Review-only convention**: no lint change. Rejected, because the pattern had spread to seventeen components without anyone noticing it in review.

## Consequences

- A reader of a call site sees every place that can show a fallback.
- A component that suspends can be rendered in a new place without bringing a fallback that does not fit there.
- Every call site of such a component now needs a boundary, so moving a component to a new caller means adding one.
- The restriction misses conditional returns and `React.memo` or `forwardRef` definitions; review covers those.

## Sources

- #11528 — the issue that removed the seventeen self-wrapping components and added the restriction.
- `.claude/rules/use-bai-card.md` — the card-body boundary convention.
- Decided 2026-12-02.

Related: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) (the shared ESLint config also carries its import restrictions).

## Glossary

| Term     | Meaning                                                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| boundary | A `<Suspense>` element. While anything below it suspends, React renders its `fallback` in its place.                                                                  |
| suspend  | A component suspends when it reads data or code that is not loaded yet (`useLazyLoadQuery`, `React.lazy`, `use`); React then renders the nearest boundary's fallback. |
