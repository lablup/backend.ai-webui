# 0051 — Suspense boundary placed by the caller

> [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) narrows the **Caller** item of Decision section 1 for a modal whose query a button's action preloads: the caller still places the boundary, but mounts it before the click and never together with the modal.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The [suspension](#glossary) a component causes is handled where the component is used. A component never wraps its own output in `<Suspense>`; each caller places the [boundary](#glossary) with the fallback that fits that place.
- A component's file never works around this: no second component, helper or render function in the same file exists to put the `<Suspense>` around the first, and no return is reshaped to escape the lint selector.
- The ESLint restriction `suspenseRootRestriction` in `packages/eslint-config-bai/react.js` enforces this for `react/` and `packages/backend.ai-ui/`. The code that already wrapped itself when the restriction landed carries a `grandfathered` disable; new code adds none.

## Context

- **Self-wrapping components**: When the restriction landed, 32 places in `react/src` returned `<Suspense>` around a component's own output (#11528). Most were a pair: a `FooInner` or `FooContent` that suspends, and an exported `Foo` whose whole body is `<Suspense fallback={…}><FooInner {...props} /></Suspense>`. Others put the boundary in a `switch` case or after a ternary.
- **What the caller loses**: The caller cannot see that `Foo` suspends, cannot choose the fallback or where the boundary sits, and gets a boundary nested inside the one it already has. The `Inner` twin exists only to host the boundary.
- **Existing convention**: `.claude/rules/use-bai-card.md` already puts a card's boundary inside the `BAICard`, placed by the page that renders the card. Route boundaries in `react/src/routes.tsx` are placed by the route table, not by the page.

## Diagram

```mermaid
flowchart TB
  subgraph rejected["Rejected: the component's file places it"]
    callerA["Caller"] -- "renders Foo" --> fooA["Foo<br/>root is Suspense, or a same-file wrapper is"]
    fooA -- "fallback chosen by Foo's file" --> innerA["FooInner<br/>suspends"]
  end
  subgraph chosen["Chosen: the caller places it"]
    callerB["Caller<br/>Suspense with its own fallback"] -- "renders Foo" --> fooB["Foo<br/>suspends"]
  end
```

## Decision

### 1. The caller owns the boundary

- **Component**: A component that suspends returns its own output. No return shape puts `<Suspense>` around that output: a plain return, an arrow body, an early return inside `if` or `switch`, a ternary or `&&`, or a definition wrapped in `React.memo` or `forwardRef`.
- **No same-file workaround**: The component's file holds no other component, helper or render function whose job is to put `<Suspense>` around the first one, such as a `FooInner` / `FooContent` twin, a `Suspended*` control or a `*WithSuspense` export. The boundary leaves the file and goes to the caller.
- **Caller**: Each call site renders the component inside a `<Suspense>` whose fallback keeps the surrounding layout: `null` for an icon or a closed modal, a skeleton the size of the content for a card body or a table cell. A call site already inside a boundary that gives the right fallback adds none.
- **Lazy modules**: A module loaded with `React.lazy` keeps the lazy load. The module that declares the lazy component exports it without a boundary, and its caller wraps it.
- **Partial boundaries**: A component may wrap one child it renders from another module in `<Suspense>` so the rest stays visible, for example the body under a `BAICard` header or one table cell. There the component is the caller of that child.

### 2. The lint restriction

| Item              | Value                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Export            | `suspenseRootRestriction` in `packages/eslint-config-bai/react.js`, re-exported from `packages/eslint-config-bai/index.js`                                                                                                                                                                                                                                                                                    |
| Wired into        | the UI-source `no-restricted-syntax` blocks of `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` (`src/**`, the blocks that also carry `iconGlyphRestrictions`). Tests (`*.test.*`, `__test__/`, `__tests__/`), stories (`*.stories.*`) and `.storybook/` are not checked: a test wrapper or a story decorator wraps the `children` it is given, which is placing a boundary as a caller |
| Functions checked | a top-level `function` declaration (plain, `export`, `export default`), and a function or arrow expression that is a top-level `const` / `export const` initializer or `export default` value, directly or as the argument of up to two calls (`React.memo(…)`, `memo(forwardRef(…))`)                                                                                                                        |
| Flags             | `<Suspense>` or `<React.Suspense>` as the arrow body, or as a return value at the top of the body or inside an `if`, `switch` or `try` (not inside a function nested there), either directly or as a branch of `?:` or `&&` / `\|\|`; and `Suspense` imported from `react` under another name                                                                                                                 |
| Not seen          | a function defined inside another function or passed as a callback, and a `<Suspense>` nested inside another returned element (an `ErrorBoundary` around it, which ADR 0049 does not give an inline piece); review covers both under Decision 1                                                                                                                                                               |

### 3. Code that predates the restriction

- **Grandfathered disables**: Every place the restriction flagged when it landed carries `// eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)` on the line before the `<Suspense>`. The code itself is unchanged.
- **No new disables**: New code never adds a disable for this restriction, with that reason or any other.
- **Retiring one**: A change that touches a grandfathered component for another reason moves its boundary to the callers and deletes the disable.
- **Amended ADRs**: Two grandfathered sites were decisions of their own. This decision amends [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) Decision 6 "Own Suspense" (`STokenLoginBoundary`) and [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.md) Decision 1 "Mount point" (`ProductAnalyticsGate`): both stay as they are until their component is next changed, and then move their boundary to the callers like any other grandfathered site.

## Rejected alternatives

- **Keep the self-wrapping pair and document it**: the caller would not need a boundary. Rejected, because the caller still cannot choose the fallback or see that the component suspends, and the extra boundary stays nested inside the caller's.
- **Fix every existing place in the same change**: the tree would carry no disable. Rejected, because moving 32 boundaries changes loading states across many screens in one review; each one moves when its component is next changed.
- **A custom ESLint rule that follows the wrapped element to a same-file component**: it could flag only true wrappers and see nested functions. Rejected for now, because `no-restricted-syntax` covers every shape in the tree with no plugin to maintain, and what it does not see is listed in Decision 2.
- **Review-only convention**: no lint change. Rejected, because the pattern spread to more than thirty places without anyone stopping it in review.

## Consequences

- A reader of a call site sees every place that can show a fallback.
- A component that suspends can be rendered in a new place without bringing a fallback that does not fit there.
- Every call site of such a component needs a boundary, so rendering a component in a new place means adding one.
- The grandfathered disables stay until each component is next changed; until then those components still wrap themselves.

## Sources

- #11528 — the issue that added the restriction and grandfathered the existing places.
- `.claude/rules/suspense-boundary-at-caller.md` — the working rule.
- `.claude/rules/use-bai-card.md` — the card-body boundary convention.
- Decided 2026-12-07.

Related: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) (the shared ESLint config also carries its import restrictions), [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) and [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.md) (amended by Decision 3).

## Glossary

| Term       | Meaning                                                                                                                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| boundary   | A `<Suspense>` element. While anything below it suspends, React renders its `fallback` in its place.                                                                                |
| suspension | What happens when a component reads data or code that is not loaded yet (`useLazyLoadQuery`, `React.lazy`, `use`): React renders the nearest boundary's fallback until it is ready. |
